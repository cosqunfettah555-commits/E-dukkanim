// e-dukkanim.com · v48 · müşteri Edge Function'larının ortak modülü
// Gizli değişkenler (Supabase › Edge Functions › Secrets):
//   LOGIN_PEPPER    zorunlu, en az 32 rastgele karakter (deneme sayacı ve doğrulama kodu özetleri için)
//   RESEND_API_KEY  zorunlu (doğrulama kodu ve bağlantı e-postaları) · MAIL_FROM (isteğe bağlı)
//   EDK_PUBLIC_KEY  isteğe bağlı: eski "anon" anahtarı kapatılmışsa yayınlanabilir (sb_publishable_…) anahtar
//   TRUST_PROXY     isteğe bağlı: "cf" (Cloudflare arkasında)
// Otomatik gelenler: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY — service role yalnızca burada, sunucuda kullanılır.

export const SB_URL = Deno.env.get("SUPABASE_URL")!;
export const ANON = Deno.env.get("EDK_PUBLIC_KEY") || Deno.env.get("SUPABASE_ANON_KEY")!;
export const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
export const PEPPER = Deno.env.get("LOGIN_PEPPER") || "";
const RESEND = Deno.env.get("RESEND_API_KEY") || "";
const FROM = Deno.env.get("MAIL_FROM") || "e-dukkanim.com <bildirim@e-dukkanim.com>";
const TRUST = (Deno.env.get("TRUST_PROXY") || "").toLowerCase();

export class UErr extends Error { status: number; code: string; constructor(m: string, status = 400, code = "") { super(m); this.status = status; this.code = code; } }
export const GENERIC = "Giriş bilgileri hatalı.";
export const PW_MSG = "Şifre en az 8 karakter olmalı, harf ve rakam içermeli.";
export const pwOk = (p: string) => p.length >= 8 && p.length <= 72 && /[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(p) && /\d/.test(p);
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const HEX64 = /^[0-9a-f]{64}$/;

// Kimlik bilgisi çerezde değil istek gövdesinde taşındığı için CSRF söz konusu değildir; CORS yetki aracı DEĞİLDİR.
export const CORS = { "Access-Control-Allow-Origin": "*", "Vary": "Origin", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };

export function start(req: Request) {
  const t0 = Date.now();
  return async (o: unknown, status = 200, minMs = 0) => {
    const w = minMs - (Date.now() - t0); if (w > 0) await new Promise((r) => setTimeout(r, w));
    return new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  };
}
export async function body(req: Request): Promise<Record<string, unknown>> {
  const t = await req.text(); if (t.length > 300000) throw new UErr("İstek çok büyük.", 413);
  try { const j = JSON.parse(t || "{}"); return j && typeof j === "object" ? j : {}; } catch { throw new UErr("İstek okunamadı.", 400); }
}
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
export const sha256 = async (s: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
export const pep = (s: string) => sha256(PEPPER + "|" + s);   // tuzlanmış özet (sayaç, kod, cihaz)
export function newTicket() { const b = crypto.getRandomValues(new Uint8Array(32)); return "edkb_" + btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
export function newCode() { const b = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000; return String(b).padStart(6, "0"); }
export function clientIp(req: Request) {
  if (TRUST === "cf") { const c = req.headers.get("cf-connecting-ip"); if (c) return c.trim(); }
  const x = req.headers.get("x-forwarded-for"); return x ? x.split(",")[0].trim() : "";
}
export function needSecrets() { if (!PEPPER || PEPPER.length < 32) throw new UErr("Giriş servisi yapılandırılmadı.", 503); }

export async function srv(fn: string, args: unknown) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const t = await r.text(); let j: any = null; try { j = t ? JSON.parse(t) : null; } catch { j = t; }
  if (!r.ok) throw new UErr(String((j && (j.message || j.msg)) || "Sunucu hatası.").replace(/^EDK_OTURUM:\s*/, ""), r.status >= 500 ? 503 : 400, /EDK_OTURUM/.test(String(j && j.message)) ? "oturum" : "");
  return j;
}
export async function anonRpc(fn: string, args: unknown) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const t = await r.text(); let j: any = null; try { j = t ? JSON.parse(t) : null; } catch { j = t; }
  if (!r.ok) throw new UErr(String((j && j.message) || "Sunucu hatası.").replace(/^EDK_OTURUM:\s*/, ""), 400, /EDK_OTURUM/.test(String(j && j.message)) ? "oturum" : "");
  return j;
}
// Supabase Auth: oturum yalnızca sunucuda tutulur ve iş biter bitmez kapatılır.
export async function auth(path: string, o: { method?: string; body?: unknown; token?: string; service?: boolean; ip?: string } = {}) {
  const key = o.service ? SRK : ANON;
  const h: Record<string, string> = { apikey: key, "Content-Type": "application/json" };
  h.Authorization = `Bearer ${o.token || key}`; if (o.ip) h["x-forwarded-for"] = o.ip;
  const r = await fetch(`${SB_URL}/auth/v1/${path}`, { method: o.method || "POST", headers: h, body: o.body === undefined ? undefined : JSON.stringify(o.body) });
  const j: any = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j };
}
export async function closeSession(token: string) { try { await auth("logout?scope=local", { token }); } catch { /* yut */ } }

export async function limit(keys: string[], limits: number[], windowSec: number) {
  const ok = await srv("login_attempt_hit", { p_keys: keys, p_limits: limits, p_window_sec: windowSec });
  if (!ok) throw new UErr("Çok fazla deneme yapıldı. Lütfen 15 dakika sonra tekrar deneyin.", 429, "sinir");
}
export async function mail(to: string, subject: string, html: string, text: string) {
  if (!RESEND) throw new UErr("E-posta gönderim servisi henüz ayarlanmamış. Lütfen daha sonra tekrar deneyin.", 503);
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: FROM, to: [to], subject, html, text }) });
  if (!r.ok) throw new UErr("E-posta gönderilemedi. Lütfen biraz sonra tekrar deneyin.", 503);
}
const escH = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
export function mailBox(store: string, title: string, lines: string[], cta?: { label: string; url: string }, big?: string) {
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#1b1b1b"><p style="color:#666;font-size:13px;margin:0 0 8px">${escH(store)}</p><h2 style="margin:0 0 14px">${escH(title)}</h2>${lines.map((l) => `<p style="line-height:1.55">${escH(l)}</p>`).join("")}${big ? `<p style="font-size:30px;letter-spacing:6px;font-weight:700;margin:18px 0">${escH(big)}</p>` : ""}${cta ? `<p style="margin:22px 0"><a href="${escH(cta.url)}" style="background:#111;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none">${escH(cta.label)}</a></p><p style="font-size:12px;color:#777;word-break:break-all">${escH(cta.url)}</p>` : ""}<p style="font-size:12px;color:#888;margin-top:24px">Bu işlemi siz yapmadıysanız bu e-postayı dikkate almayın; hesabınızda değişiklik yapılmaz.</p></div>`;
  const text = [store, title, ...lines, big || "", cta ? `${cta.label}: ${cta.url}` : ""].filter(Boolean).join("\n");
  return { html, text };
}
export const maskEmail = (e: string) => { const [u, d] = e.split("@"); return (u.length <= 2 ? u[0] + "*" : u.slice(0, 2) + "***") + "@" + d; };

// Bilet üretimi: düz bilet yalnızca yanıtta bir kez görünür; veritabanında özeti durur.
export async function issueTicket(req: Request, store: string, user: string, device: string, remember: boolean) {
  const t = newTicket(); const h = await sha256(t);
  const r = await srv("srv_bilet_kaydet", { p_store: store, p_user: user, p_hash: h, p_device: device, p_remember: remember,
    p_origin: (req.headers.get("origin") || "").slice(0, 200), p_ua: (req.headers.get("user-agent") || "").slice(0, 300) });
  return { bilet: t, expires_at: r.expires_at, remember: r.remember };
}
export const deviceHash = async (d: unknown) => (typeof d === "string" && /^[0-9a-f]{32,64}$/.test(d)) ? await pep("cihaz|" + d) : "";

export async function sendCode(req: Request, store: any, user: { id: string; email: string }, purpose: "giris" | "sifre", device: string, session: string | null) {
  const code = newCode();
  const id = await srv("srv_kod_olustur", { p_store: store.id, p_user: user.id, p_purpose: purpose, p_code_hash: await pep("kod|" + code), p_device: device, p_session: session });
  const m = purpose === "giris"
    ? mailBox(store.title, "Giriş doğrulama kodunuz", ["Bu mağazaya bu cihazdan ilk kez giriş yapıyorsunuz. Girişi tamamlamak için aşağıdaki kodu girin. Kod 10 dakika geçerlidir."], undefined, code)
    : mailBox(store.title, "Şifre değişikliği doğrulama kodu", ["Hesabınızın şifresini değiştirmek için aşağıdaki kodu girin. Kod 10 dakika geçerlidir."], undefined, code);
  await mail(user.email, purpose === "giris" ? `${store.title} giriş kodu: ${code}` : `${store.title} şifre değişikliği kodu`, m.html, m.text);
  return { kod: true, kod_id: id, eposta: maskEmail(user.email) };
}
export async function checkCode(id: unknown, code: unknown, purpose: string) {
  if (typeof id !== "string" || !UUID.test(id) || typeof code !== "string" || !/^\d{6}$/.test(code)) throw new UErr("Doğrulama kodu hatalı.", 400, "kod");
  const r = await srv("srv_kod_kullan", { p_id: id, p_code_hash: await pep("kod|" + code), p_purpose: purpose });
  if (!r.ok) throw new UErr(r.neden === "kilit" ? "Çok fazla hatalı deneme yapıldı. Lütfen yeniden giriş yapıp yeni kod isteyin." : r.neden === "yanlis" ? `Doğrulama kodu hatalı. Kalan deneme: ${r.kalan}.` : "Kodun süresi dolmuş. Lütfen yeniden giriş yapın.", 400, "kod");
  return r;
}
export function handle(fn: (req: Request, reply: ReturnType<typeof start>) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
    const reply = start(req);
    if (req.method !== "POST") return reply({ error: "Yöntem desteklenmiyor." }, 405);
    try { return await fn(req, reply); }
    catch (e) { if (e instanceof UErr) return reply({ error: e.message, code: e.code || undefined }, e.status, e.code === "giris" ? 700 : 0);
      console.error("hata", (e as Error).message); return reply({ error: "İşlem şu anda yapılamıyor; lütfen biraz sonra tekrar deneyin." }, 503); }
  };
}
