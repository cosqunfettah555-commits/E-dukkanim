// e-dukkanim.com · Otomasyon işçisi (Supabase Edge Function: "otomasyon")
//
// Görevleri:
//   1) Zamanlayıcıdan (pg_cron + pg_net ya da harici cron) gelen çağrıda:
//        automation_tick()  → terk edilen sepet taraması + iş kuyruğunun işlenmesi
//        automation_outbox_claim() → gönderilecek e-posta / SMS / webhook kayıtlarını alır
//        gerçek sağlayıcıyla gönderir → automation_outbox_done() ile sonucu bildirir
//      (yeniden deneme, üstel bekleme ve dead-letter veritabanı fonksiyonlarında yönetilir)
//   2) Mağaza sahibinin panelinden GET ?status=1 çağrısında: hangi sağlayıcıların
//      yapılandırıldığını döner (anahtarların kendisini asla döndürmez).
//
// Ortam değişkenleri (Supabase › Edge Functions › Secrets):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY   (Supabase otomatik verir)
//   CRON_SECRET          zamanlayıcı çağrısını doğrulamak için rastgele uzun bir metin (zorunlu)
//   RESEND_API_KEY       e-posta için Resend API anahtarı (yoksa e-postalar "sağlayıcı yok" ile dead-letter'a düşer)
//   MAIL_FROM            ör. "E-Dükkanım <bildirim@e-dukkanim.com>"  (Resend'de doğrulanmış alan adı)
//   NETGSM_USERCODE, NETGSM_PASSWORD, NETGSM_HEADER   SMS için Netgsm API kullanıcısı ve onaylı başlık
//
// Kurulum:  supabase functions deploy otomasyon --no-verify-jwt
//   (JWT doğrulaması kapalıdır; zamanlayıcı x-cron-secret, panel ise kullanıcı oturumuyla doğrulanır)

declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Response | Promise<Response>): unknown };

const SB_URL = (Deno.env.get("SUPABASE_URL") || "").replace(/\/+$/, "");
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const CRON = Deno.env.get("CRON_SECRET") || "";
const RESEND = Deno.env.get("RESEND_API_KEY") || "";
const FROM = Deno.env.get("MAIL_FROM") || "";
const NG_USER = Deno.env.get("NETGSM_USERCODE") || "", NG_PASS = Deno.env.get("NETGSM_PASSWORD") || "", NG_HEAD = Deno.env.get("NETGSM_HEADER") || "";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-cron-secret", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });

export type Outbox = { id: number; channel: "email" | "sms" | "webhook"; recipient: string; subject: string | null; body: string; meta: Record<string, unknown>; attempts: number };
export type SendResult = { ok: boolean; id?: string; error?: string; permanent?: boolean };

async function rpc(fn: string, args: Record<string, unknown> = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}
function timingSafeEq(a: string, b: string) { if (!a || a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; }
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
async function hmacHex(secret: string, body: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(body)));
  return Array.from(sig).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const withTimeout = (ms: number) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms); return { signal: c.signal, done: () => clearTimeout(t) }; };
/* HTTP durumundan kalıcı/geçici hata ayrımı: 4xx (429 hariç) kalıcıdır, 5xx ve ağ hataları yeniden denenir */
const permanentFor = (st: number) => st >= 400 && st < 500 && st !== 408 && st !== 429;

export async function sendEmail(o: Outbox, f: typeof fetch = fetch): Promise<SendResult> {
  if (!RESEND || !FROM) return { ok: false, permanent: true, error: "E-posta sağlayıcısı yapılandırılmadı (RESEND_API_KEY / MAIL_FROM)" };
  const store = String(o.meta?.store || "");
  const marketing = !!o.meta?.marketing;
  /* iletişim formu bildirimi: "Yanıtla" denince müşteriye gitsin (yalnızca geçerli tek bir e-posta adresi) */
  const rt = String(o.meta?.reply_to || "").trim();
  const replyTo = /^[^@\s<>"',;]+@[^@\s<>"',;]+\.[A-Za-z]{2,}$/.test(rt) && rt.length <= 160 ? rt : "";
  const html = `<div style="font:15px/1.6 system-ui,Segoe UI,Roboto,sans-serif;color:#0A2540;max-width:560px">${esc(o.body).replace(/\n/g, "<br>")}`
    + `<hr style="border:0;border-top:1px solid #e3e9f0;margin:24px 0"><p style="font-size:12px;color:#56677d">${esc(store)}${marketing ? " · Bu iletiyi ticari ileti izniniz olduğu için aldınız. İzninizi mağazadaki Hesabım sayfasından geri çekebilirsiniz." : ""}</p></div>`;
  const tm = withTimeout(12000);
  try {
    const r = await f("https://api.resend.com/emails", { method: "POST", signal: tm.signal, headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [o.recipient], subject: o.subject || store || "Bildirim", html, text: o.body, ...(replyTo ? { reply_to: replyTo } : {}) }) });
    const j = await r.json().catch(() => ({} as Record<string, unknown>));
    if (r.ok && (j as { id?: string }).id) return { ok: true, id: String((j as { id: string }).id) };
    return { ok: false, permanent: permanentFor(r.status), error: `Resend ${r.status}: ${String((j as { message?: string }).message || "").slice(0, 160)}` };
  } catch (e) { return { ok: false, error: `Resend bağlantı hatası: ${(e as Error).message}` }; } finally { tm.done(); }
}

export function normalizeGsm(n: string) { const d = n.replace(/\D/g, ""); if (/^905\d{9}$/.test(d)) return d.slice(2); if (/^05\d{9}$/.test(d)) return d.slice(1); if (/^5\d{9}$/.test(d)) return d; return ""; }
export async function sendSms(o: Outbox, f: typeof fetch = fetch): Promise<SendResult> {
  if (!NG_USER || !NG_PASS || !NG_HEAD) return { ok: false, permanent: true, error: "SMS sağlayıcısı yapılandırılmadı (NETGSM_USERCODE / NETGSM_PASSWORD / NETGSM_HEADER)" };
  const no = normalizeGsm(o.recipient);
  if (!no) return { ok: false, permanent: true, error: "Geçersiz cep telefonu numarası" };
  const tm = withTimeout(12000);
  try {
    const r = await f("https://api.netgsm.com.tr/sms/rest/v2/send", { method: "POST", signal: tm.signal,
      headers: { Authorization: "Basic " + btoa(`${NG_USER}:${NG_PASS}`), "Content-Type": "application/json" },
      body: JSON.stringify({ msgheader: NG_HEAD, encoding: "TR", iysfilter: o.meta?.marketing ? "11" : "0", messages: [{ msg: o.body.slice(0, 480), no }] }) });
    const j = await r.json().catch(() => ({} as Record<string, unknown>)) as { code?: string; jobid?: string; description?: string };
    if (r.ok && j.code === "00") return { ok: true, id: String(j.jobid || "") };
    /* 30: kimlik/IP, 40: başlık, 70: parametre → kalıcı; diğerleri geçici */
    const perm = ["30", "40", "50", "51", "70", "85"].includes(String(j.code)) || permanentFor(r.status);
    return { ok: false, permanent: perm, error: `Netgsm ${r.status} kod ${j.code ?? "?"} ${String(j.description || "").slice(0, 120)}` };
  } catch (e) { return { ok: false, error: `Netgsm bağlantı hatası: ${(e as Error).message}` }; } finally { tm.done(); }
}

export async function sendWebhook(o: Outbox, f: typeof fetch = fetch): Promise<SendResult> {
  if (!/^https:\/\/[^\s<>"']+$/.test(o.recipient)) return { ok: false, permanent: true, error: "Webhook adresi https olmalı" };
  const host = new URL(o.recipient).hostname;
  if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|\[?::1)/.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host) || host.endsWith(".internal") || host.endsWith(".local"))
    return { ok: false, permanent: true, error: "İç ağ adreslerine webhook gönderilmez" };
  const secret = String(o.meta?.secret || "");
  const headers: Record<string, string> = { "Content-Type": "application/json", "User-Agent": "e-dukkanim-otomasyon/1", "X-Edk-Delivery": String(o.id) };
  if (secret) headers["X-Edk-Signature"] = "sha256=" + await hmacHex(secret, o.body);
  const tm = withTimeout(10000);
  try {
    const r = await f(o.recipient, { method: "POST", signal: tm.signal, headers, body: o.body, redirect: "manual" });
    if (r.status >= 200 && r.status < 300) return { ok: true, id: `HTTP ${r.status}` };
    return { ok: false, permanent: permanentFor(r.status), error: `HTTP ${r.status}` };
  } catch (e) { return { ok: false, error: `Bağlantı hatası: ${(e as Error).message}` }; } finally { tm.done(); }
}

export async function deliver(o: Outbox, f: typeof fetch = fetch): Promise<SendResult> {
  if (o.channel === "email") return sendEmail(o, f);
  if (o.channel === "sms") return sendSms(o, f);
  if (o.channel === "webhook") return sendWebhook(o, f);
  return { ok: false, permanent: true, error: "Bilinmeyen kanal" };
}

export async function runTick(f: typeof fetch = fetch) {
  const tick = await rpc("automation_tick");
  let sent = 0, failed = 0;
  for (let round = 0; round < 4; round++) {
    const rows = (await rpc("automation_outbox_claim", { p_limit: 25 })) as Outbox[];
    if (!rows || !rows.length) break;
    await Promise.all(rows.map(async (o) => {
      const r = await deliver(o, f);
      r.ok ? sent++ : failed++;
      await rpc("automation_outbox_done", { p_id: o.id, p_ok: r.ok, p_provider_id: r.id || null, p_error: r.error || null, p_permanent: !!r.permanent });
    }));
  }
  return { ...tick, sent, failed };
}

async function ownerFrom(req: Request) {
  const a = req.headers.get("authorization") || "";
  if (!a.startsWith("Bearer ")) return null;
  const r = await fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: SRK, Authorization: a } });
  return r.ok ? await r.json() : null;
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const url = new URL(req.url);
  if (req.method === "GET" && url.searchParams.get("status")) {
    if (!(await ownerFrom(req))) return json({ error: "Oturum gerekli" }, 401);
    return json({ email: !!(RESEND && FROM), sms: !!(NG_USER && NG_PASS && NG_HEAD), webhook: true, scheduler: !!CRON });
  }
  if (req.method === "POST") {
    if (!CRON || !timingSafeEq(req.headers.get("x-cron-secret") || "", CRON)) return json({ error: "Yetkisiz" }, 401);
    try { return json(await runTick()); } catch (e) { return json({ error: (e as Error).message }, 500); }
  }
  return json({ error: "Desteklenmeyen istek" }, 405);
}

if (typeof Deno !== "undefined" && typeof Deno.serve === "function") Deno.serve(handler);
