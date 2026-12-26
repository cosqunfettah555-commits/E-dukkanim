// e-dukkanim.com · Özel alan adı doğrulama (Supabase Edge Function: "alanadi")
//
// Ne yapar?
//   1) DNS: alan adının kayıtlarını herkese açık DNS çözümleyicileriyle (Cloudflare, yedek: Google) gerçekten sorgular.
//      - TXT  _edukkanim.<alan adı>  = edukkanim-dogrulama=<kod>   (alan adının sahibi olduğunuzu kanıtlar)
//      - Ana alan adı (firma.com): A kaydı sunucu IP'sine; www CNAME'i ana alan adına
//      - Alt alan adı (magaza.firma.com): CNAME → <mağaza>.e-dukkanim.com
//   2) Sunucu: http://<alan adı>/edk-alanadi.json dosyasının bizim sunucumuzdan geldiğini kontrol eder.
//      Gelmiyorsa ve cPanel bilgileri tanımlıysa alan adını cPanel'e "alias" olarak ekler (Park), AutoSSL'i başlatır.
//   3) SSL: https://<alan adı>/edk-alanadi.json geçerli sertifikayla açılıyorsa alan adı etkinleşir.
//   Alt alan adı ile özel alan adı aynı anda yayında kalır; biri diğerine yönlendirilmez.
//
// Kurulum:  supabase functions deploy alanadi --no-verify-jwt
// Gizli değişkenler (isteğe bağlı, otomatik cPanel tanımı için):
//   CPANEL_HOST  (ör. https://sunucu.turkticaret.net:2083) · CPANEL_USER · CPANEL_TOKEN  (cPanel › Manage API Tokens)
//   SERVER_IP    (süper yönetici panelinde girilmediyse kullanılır)

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CP_HOST = (Deno.env.get("CPANEL_HOST") || "").replace(/\/+$/, "");
const CP_USER = Deno.env.get("CPANEL_USER") || "";
const CP_TOKEN = Deno.env.get("CPANEL_TOKEN") || "";
const ENV_IP = Deno.env.get("SERVER_IP") || "";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
class UserErr extends Error { status: number; constructor(m: string, s = 400) { super(m); this.status = s; } }

async function rpc(fn: string, args: unknown, token = SRK) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: SRK, Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const t = await r.text(); const j = t ? JSON.parse(t) : null;
  if (!r.ok) throw new UserErr(j?.message || `Veritabanı hatası (${r.status})`, 400);
  return j;
}

const SLD = ["com.tr", "net.tr", "org.tr", "gen.tr", "web.tr", "biz.tr", "info.tr", "av.tr", "bel.tr", "tv.tr", "k12.tr", "edu.tr", "co.uk", "com.au"];
const apexOf = (d: string) => { const p = d.split("."); return p.slice(SLD.includes(p.slice(-2).join(".")) ? -3 : -2).join("."); };

type Ans = { name: string; type: number; data: string };
export async function resolve(name: string, type: "A" | "AAAA" | "CNAME" | "TXT"): Promise<{ status: number; ans: Ans[] }> {
  const urls = [`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`];
  for (const u of urls) {
    try {
      const r = await fetch(u, { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(6000) });
      if (!r.ok) continue;
      const j = await r.json();
      return { status: +j.Status || 0, ans: (j.Answer || []) as Ans[] };
    } catch { /* sıradaki çözümleyici */ }
  }
  throw new UserErr("DNS sorgusu şu an yapılamadı; lütfen birkaç dakika sonra tekrar deneyin.", 503);
}
const ipsOf = (r: { ans: Ans[] }) => r.ans.filter(a => a.type === 1).map(a => a.data);
const unq = (s: string) => s.replace(/^"|"$/g, "").replace(/"\s*"/g, "");

/* DNS kayıtlarını kontrol et: checks {txt,a,www} doğru/yanlış, found: bulunan değerler */
export async function dnsCheck(name: string, token: string, slug: string, base: string, serverIp: string) {
  const apex = apexOf(name) === name;
  const expected = new Set<string>(serverIp ? [serverIp] : []);
  try { for (const ip of ipsOf(await resolve(`${slug}.${base}`, "A"))) expected.add(ip); } catch { /* yok */ }
  const checks: Record<string, boolean> = {}, found: Record<string, string> = {}, probs: string[] = [];
  const tx = await resolve(`_edukkanim.${name}`, "TXT");
  const txts = tx.ans.filter(a => a.type === 16).map(a => unq(a.data));
  checks.txt = txts.includes(`edukkanim-dogrulama=${token}`);
  found.txt = txts.join(" · ");
  if (!checks.txt) probs.push(txts.length ? `TXT kaydı farklı bir değer gösteriyor (${txts[0].slice(0, 60)}).` : "TXT doğrulama kaydı bulunamadı.");
  const hosts: [string, string][] = apex ? [["a", name], ["www", `www.${name}`]] : [["a", name]];
  for (const [k, h] of hosts) {
    const r = await resolve(h, "A"); const ips = ipsOf(r);
    const cn = r.ans.filter(a => a.type === 5).map(a => a.data.replace(/\.$/, ""));
    found[k] = [...cn.map(c => `→ ${c}`), ...ips].join(" ");
    checks[k] = ips.length > 0 && expected.size > 0 && ips.every(ip => expected.has(ip));
    if (!checks[k]) {
      const lbl = k === "www" ? `www.${name}` : name;
      if (!ips.length) probs.push(`${lbl} için ${apex && k === "a" ? "A" : "CNAME"} kaydı bulunamadı.`);
      else if (!expected.size) probs.push("Sunucu IP adresi belirlenemedi (süper yönetici panelinden tanımlanmalı).");
      else probs.push(`${lbl} şu an ${ips.join(", ")} adresini gösteriyor; ${[...expected][0]} olmalı. Eski A/CNAME kayıtlarını silin.`);
    }
    try { const v6 = (await resolve(h, "AAAA")).ans.filter(a => a.type === 28); if (v6.length) { checks[k] = false; probs.push(`${h} için AAAA (IPv6) kaydı var; bu kaydı silin.`); } } catch { /* yok */ }
  }
  return { ok: Object.values(checks).every(Boolean), checks, found, probs, ip: [...expected][0] || "" };
}

async function probe(url: string) {
  try {
    const r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(8000), headers: { "user-agent": "edukkanim-alanadi/1.0" } });
    if (r.status !== 200) return { ok: false, err: `HTTP ${r.status}` };
    const j = await r.json().catch(() => null);
    return { ok: !!(j && j.edukkanim === true), err: j ? "" : "beklenmeyen içerik" };
  } catch (e) { return { ok: false, err: String((e as Error).message || e).slice(0, 120) }; }
}

async function cpanel(fn: string, q: Record<string, string>) {
  if (!CP_HOST || !CP_USER || !CP_TOKEN) return null;
  try {
    const r = await fetch(`${CP_HOST}/execute/${fn}?${new URLSearchParams(q)}`, { headers: { Authorization: `cpanel ${CP_USER}:${CP_TOKEN}` }, signal: AbortSignal.timeout(20000) });
    const j = await r.json().catch(() => null);
    return { ok: !!(j && j.status === 1), msg: (j?.errors || []).join(" ") || (j?.messages || []).join(" ") };
  } catch (e) { return { ok: false, msg: String((e as Error).message) }; }
}

async function userFrom(req: Request) {
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!tok || tok === SRK) return null;
  const r = await fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: SRK, Authorization: `Bearer ${tok}` } });
  if (!r.ok) return null;
  const u = await r.json();
  return u?.id ? { id: u.id, token: tok } : null;
}

async function check(storeId: string) {
  const info = await rpc("domain_info_srv", { p_store: storeId });
  if (!info) throw new UserErr("Bu mağazaya bağlı alan adı yok.", 404);
  if (!info.allowed) throw new UserErr("Özel alan adı Pro ve Kurumsal paketlerde kullanılabilir.", 403);
  if (info.checked_at && Date.now() - Date.parse(info.checked_at) < 8000) return await rpc("domain_get_srv", { p_store: storeId });
  const name: string = info.name;
  const d = await dnsCheck(name, info.token, info.slug, info.base || "e-dukkanim.com", info.server_ip || ENV_IP);
  const checks: Record<string, unknown> = { ...d.checks, found: d.found, ip: d.ip };
  if (!d.ok) return await rpc("domain_set_check", { p_store: storeId, p_name: name, p_status: "dns", p_checks: checks, p_msg: d.probs.join(" ") });
  checks.dns = true;
  const s = await probe(`https://${name}/edk-alanadi.json`);
  if (s.ok) { checks.server = true; checks.ssl = true; return await rpc("domain_set_check", { p_store: storeId, p_name: name, p_status: "active", p_checks: checks, p_msg: null }); }
  const h = await probe(`http://${name}/edk-alanadi.json`);
  if (h.ok) {
    checks.server = true;
    if (info.status !== "ssl" || (info.tries || 0) % 10 === 0) await cpanel("SSL/start_autossl_check", {});
    return await rpc("domain_set_check", { p_store: storeId, p_name: name, p_status: "ssl", p_checks: checks,
      p_msg: "DNS ve sunucu tamam. SSL sertifikası hazırlanıyor; bu genellikle 5–30 dakika sürer, ardından alan adınız kendiliğinden etkinleşir." });
  }
  let msg = "DNS kayıtları doğru. Alan adınız sunucumuza tanımlanıyor; platform ekibimiz bilgilendirildi.";
  const p = await cpanel("Park/park", { domain: name });
  if (p) {
    if (p.ok || /already|zaten|exists/i.test(p.msg)) { await cpanel("SSL/start_autossl_check", {}); msg = "DNS kayıtları doğru. Alan adınız sunucuya eklendi; birkaç dakika içinde açılacak ve SSL sertifikası hazırlanacak."; }
    else { console.error("cpanel park", p.msg); msg = "DNS kayıtları doğru. Alan adınızın sunucuya eklenmesi platform ekibimiz tarafından tamamlanacak."; }
  }
  return await rpc("domain_set_check", { p_store: storeId, p_name: name, p_status: "server", p_checks: checks, p_msg: msg });
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Geçersiz istek." }, 405);
  try {
    const b = await req.json().catch(() => ({}));
    const sid = String(b.store_id || "");
    if (!/^[0-9a-f-]{36}$/i.test(sid)) throw new UserErr("Geçersiz mağaza.");
    const u = await userFrom(req); if (!u) throw new UserErr("Oturum gerekli.", 401);
    const own = await rpc("owns_store", { sid }, u.token).catch(() => false);
    const adm = own ? false : await rpc("is_admin", {}, u.token).catch(() => false);
    if (!own && !adm) throw new UserErr("Yetkiniz yok.", 403);
    if (b.action === "check") return json(await check(sid));
    if (b.action === "remove") {
      const info = await rpc("domain_info_srv", { p_store: sid });
      await rpc("domain_remove", { p_store: sid }, u.token);
      if (info?.name) await cpanel("Park/unpark", { domain: info.name });
      return json({ ok: true });
    }
    throw new UserErr("Geçersiz işlem.");
  } catch (e) {
    const st = e instanceof UserErr ? e.status : 500;
    if (!(e instanceof UserErr)) console.error("alanadi", (e as Error).message);
    return json({ error: e instanceof UserErr ? e.message : "Beklenmeyen bir hata oluştu." }, st);
  }
}
if (typeof Deno !== "undefined" && typeof (Deno as any).serve === "function") (Deno as any).serve(handler);
