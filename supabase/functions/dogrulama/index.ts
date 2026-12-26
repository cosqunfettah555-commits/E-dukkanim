// e-dukkanim.com · Satıcı doğrulama merkezi (Supabase Edge Function: "dogrulama")
//
// Hassas veriler (VKN / TCKN / IBAN) yalnızca burada işlenir:
//   • AES-256-GCM ile şifrelenir (anahtar: EDK_ENC_KEY), veritabanına yalnızca şifreli metin yazılır
//   • Arama için HMAC-SHA256 indeksi tutulur (anahtar: EDK_HMAC_KEY) → tam eşleşmeyle bulunur, geri çözülemez
//   • Arayüze yalnızca maskeli hali döner; tam değeri yalnızca süper admin, gerekçe yazarak görebilir (denetim kaydına işlenir)
// Belgeler "seller-verification-private" (herkese kapalı) depoya yüklenir; görüntüleme 60 sn geçerli imzalı bağlantıyla yapılır.
// GİB / MERSİS gibi resmi bir servise BAĞLANMAZ; doğrulama, belgelerin admin tarafından elle incelenmesiyle yapılır.
//
// Ortam değişkenleri (Supabase › Edge Functions › Secrets):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY   (otomatik)
//   EDK_ENC_KEY    32 baytlık rastgele anahtar, base64   (ör. `openssl rand -base64 32`)
//   EDK_HMAC_KEY   32 baytlık rastgele anahtar, base64   (EDK_ENC_KEY'den FARKLI olmalı)
// Anahtarlar kaybolursa şifreli veriler geri açılamaz; güvenli bir yerde yedekleyin.
//
// Kurulum: supabase functions deploy dogrulama

declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Response | Promise<Response>): unknown };

const SB_URL = (Deno.env.get("SUPABASE_URL") || "").replace(/\/+$/, "");
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const ENC_B64 = Deno.env.get("EDK_ENC_KEY") || "";
const HMAC_B64 = Deno.env.get("EDK_HMAC_KEY") || "";
const BUCKET = "seller-verification-private";
const MAX = 5 * 1024 * 1024;
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
class HttpErr extends Error { st: number; constructor(st: number, m: string) { super(m); this.st = st; } }

/* ---------- doğrulama algoritmaları ---------- */
export function validVKN(v: string) {
  if (!/^\d{10}$/.test(v)) return false; const d = v.split("").map(Number); let s = 0;
  for (let i = 0; i < 9; i++) { const t = (d[i] + 9 - i) % 10; let x = (t * 2 ** (9 - i)) % 9; if (t !== 0 && x === 0) x = 9; s += x; }
  return (10 - (s % 10)) % 10 === d[9];
}
export function validTCKN(v: string) {
  if (!/^[1-9]\d{10}$/.test(v)) return false; const d = v.split("").map(Number);
  const o = d[0] + d[2] + d[4] + d[6] + d[8], e = d[1] + d[3] + d[5] + d[7];
  return ((o * 7 - e) % 10 + 10) % 10 === d[9] && d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}
export function validIBAN(v: string) {
  const s = v.replace(/\s+/g, "").toUpperCase(); if (!/^TR\d{24}$/.test(s)) return false;
  const r = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let m = 0; for (const ch of r) m = (m * 10 + Number(ch)) % 97; return m === 1;
}
export const norm = (k: string, v: string) => k === "iban" ? v.replace(/\s+/g, "").toUpperCase() : v.replace(/\D/g, "");
export function mask(k: string, v: string) {
  if (k === "iban") return v.slice(0, 4) + " **** **** **** **** **" + v.slice(-4, -2) + " " + v.slice(-2);
  if (v.length === 11) return v.slice(0, 3) + "*****" + v.slice(-3);
  if (v.length === 16) return v.slice(0, 4) + "********" + v.slice(-4);
  return v.slice(0, 2) + "*****" + v.slice(-3);
}

/* ---------- şifreleme ---------- */
const b64d = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64e = (u: Uint8Array) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const hex = (u: Uint8Array) => Array.from(u, (b) => b.toString(16).padStart(2, "0")).join("");
let KEYS: { enc: CryptoKey; mac: CryptoKey } | null = null;
async function keys() {
  if (KEYS) return KEYS;
  if (!ENC_B64 || !HMAC_B64) throw new HttpErr(503, "Şifreleme anahtarları tanımlı değil (EDK_ENC_KEY, EDK_HMAC_KEY). Hassas veri kaydedilmedi.");
  const e = b64d(ENC_B64), m = b64d(HMAC_B64);
  if (e.length !== 32 || m.length < 32) throw new HttpErr(503, "Şifreleme anahtarları 32 bayt (base64) olmalı.");
  if (ENC_B64 === HMAC_B64) throw new HttpErr(503, "EDK_ENC_KEY ve EDK_HMAC_KEY farklı olmalı.");
  KEYS = { enc: await crypto.subtle.importKey("raw", e, "AES-GCM", false, ["encrypt", "decrypt"]), mac: await crypto.subtle.importKey("raw", m, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]) };
  return KEYS;
}
export async function encrypt(plain: string, aad: string) {
  const k = await keys(); const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(aad) }, k.enc, new TextEncoder().encode(plain)));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return "v1:" + b64e(out);
}
export async function decrypt(blob: string, aad: string) {
  const k = await keys(); if (!blob.startsWith("v1:")) throw new HttpErr(500, "Bilinmeyen şifreleme sürümü");
  const u = b64d(blob.slice(3));
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12), additionalData: new TextEncoder().encode(aad) }, k.enc, u.subarray(12));
  return new TextDecoder().decode(pt);
}
export async function hmac(kind: string, v: string) { const k = await keys(); return hex(new Uint8Array(await crypto.subtle.sign("HMAC", k.mac, new TextEncoder().encode(kind + ":" + v)))); }

/* ---------- veritabanı / depo ---------- */
const H = () => ({ apikey: SRK, Authorization: `Bearer ${SRK}` });
async function rpc(fn: string, args: Record<string, unknown> = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { ...H(), "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const t = await r.text(); if (!r.ok) { let m = t; try { m = JSON.parse(t).message || t; } catch { /* */ } throw new HttpErr(r.status >= 500 ? 500 : 400, String(m).slice(0, 200)); }
  return t ? JSON.parse(t) : null;
}
async function rest(path: string) { const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: H() }); if (!r.ok) throw new HttpErr(500, "DB " + r.status); return r.json(); }
const audit = (actor: string, role: string, store: string | null, action: string, target: string | null, meta: Record<string, unknown> = {}) =>
  rpc("audit_write", { p_actor: actor, p_role: role, p_store: store, p_action: action, p_target: target, p_meta: meta });
async function userFrom(req: Request): Promise<{ id: string } | null> {
  const a = req.headers.get("authorization") || ""; if (!a.startsWith("Bearer ")) return null;
  const r = await fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: SRK, Authorization: a } }); if (!r.ok) return null;
  const j = await r.json(); return j && j.id ? j : null;
}
export const REQUIRED: Record<string, string[]> = { sahis: ["vergi_levhasi", "kimlik"], ltd: ["vergi_levhasi", "imza_sirkuleri", "ticaret_sicil"], as: ["vergi_levhasi", "imza_sirkuleri", "ticaret_sicil"] };
const OPTIONAL = ["faaliyet_belgesi", "iban_belgesi"];
export function sniff(u: Uint8Array): string | null {
  if (u.length > 4 && u[0] === 0x25 && u[1] === 0x50 && u[2] === 0x44 && u[3] === 0x46 && u[4] === 0x2d) return "application/pdf";
  if (u.length > 3 && u[0] === 0xff && u[1] === 0xd8 && u[2] === 0xff) return "image/jpeg";
  if (u.length > 8 && u[0] === 0x89 && u[1] === 0x50 && u[2] === 0x4e && u[3] === 0x47 && u[4] === 0x0d && u[5] === 0x0a && u[6] === 0x1a && u[7] === 0x0a) return "image/png";
  return null;
}
const isUuid = (s: unknown) => typeof s === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

/* ---------- eylemler ---------- */
async function act(user: { id: string }, b: Record<string, unknown>) {
  const a = String(b.action || ""), sid = isUuid(b.store_id) ? String(b.store_id) : null;
  const role: string = await rpc("edk_user_role", { p_uid: user.id, p_store: sid });
  const owner = role === "owner" || role === "admin", admin = role === "admin";
  if (a.startsWith("admin_") && !admin) throw new HttpErr(403, "Bu işlem yalnızca platform yöneticisine açıktır.");
  if (!a.startsWith("admin_") && (!sid || !owner)) throw new HttpErr(403, "Bu mağaza için yetkiniz yok.");
  const ar = role === "admin" && a.startsWith("admin_") ? "admin" : role;

  if (a === "status") { const v = await rpc("verif_get", { p_store: sid }); return { ...v, required: REQUIRED, optional: OPTIONAL, crypto: !!(ENC_B64 && HMAC_B64) }; }

  if (a === "submit") {
    const type = String(b.company_type || ""); if (!REQUIRED[type]) throw new HttpErr(400, "Şirket türü geçersiz.");
    const tax = norm("tax", String(b.tax_id || "")), iban = norm("iban", String(b.iban || "")), mersis = norm("tax", String(b.mersis || ""));
    const E: string[] = [];
    if (type === "sahis" ? !validTCKN(tax) : !validVKN(tax)) E.push(type === "sahis" ? "T.C. Kimlik No geçersiz (11 hane, kontrol basamakları)." : "Vergi Kimlik No geçersiz (10 hane, kontrol basamağı).");
    if (iban && !validIBAN(iban)) E.push("IBAN geçersiz (TR ile başlayan 26 karakter, mod-97 kontrolü).");
    if (mersis && !/^\d{16}$/.test(mersis)) E.push("MERSİS numarası 16 haneli olmalı.");
    if (E.length) throw new HttpErr(400, E.join(" "));
    const p: Record<string, unknown> = { company_type: type, key_version: 1 };
    const fld = type === "sahis" ? "tckn" : "tax_id";
    p[fld + "_enc"] = await encrypt(tax, `${sid}:${fld}`); p[fld + "_hmac"] = await hmac("taxno", tax); p[fld + "_mask"] = mask(fld, tax);
    if (type === "sahis") { p.tax_id_mask = mask("tckn", tax); }
    if (iban) { p.iban_enc = await encrypt(iban, `${sid}:iban`); p.iban_hmac = await hmac("iban", iban); p.iban_mask = mask("iban", iban); }
    if (mersis) p.mersis_mask = mask("mersis", mersis);
    await rpc("verif_save", { p_store: sid, p });
    await audit(user.id, ar, sid, "verification.submit", sid, { fields: [fld, ...(iban ? ["iban"] : []), ...(mersis ? ["mersis"] : [])], type });
    return await rpc("verif_get", { p_store: sid });
  }

  if (a === "upload") {
    const kind = String(b.kind || ""), v = await rpc("verif_get", { p_store: sid });
    const type = (v.v && v.v.company_type) || (v.store && v.store.type) || "ltd";
    if (![...(REQUIRED[type] || []), ...OPTIONAL].includes(kind)) throw new HttpErr(400, "Bu şirket türü için geçersiz belge türü.");
    let bytes: Uint8Array<ArrayBuffer>; try { bytes = b64d(String(b.data || "")); } catch { throw new HttpErr(400, "Dosya okunamadı."); }
    if (!bytes.length || bytes.length > MAX) throw new HttpErr(400, "Dosya 5 MB'tan küçük olmalı.");
    const mime = sniff(bytes); if (!mime) throw new HttpErr(400, "Yalnızca PDF, JPG veya PNG yükleyebilirsiniz (dosya içeriği kontrol edildi).");
    const sha = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)));
    const path = `${sid}/${kind}-${crypto.randomUUID()}.${mime === "application/pdf" ? "pdf" : mime === "image/png" ? "png" : "jpg"}`;
    const up = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${path}`, { method: "POST", headers: { ...H(), "Content-Type": mime, "x-upsert": "false", "cache-control": "no-store" }, body: bytes });
    if (!up.ok) throw new HttpErr(500, "Belge depoya yüklenemedi (" + up.status + ").");
    const id = await rpc("verif_doc_add", { p_store: sid, p_kind: kind, p_path: path, p_mime: mime, p_size: bytes.length, p_sha: sha });
    await audit(user.id, ar, sid, "document.upload", String(id), { kind, mime, size: bytes.length });
    return await rpc("verif_get", { p_store: sid });
  }

  if (a === "doc_url" || a === "admin_doc_url") {
    if (!isUuid(b.doc_id)) throw new HttpErr(400, "Belge bulunamadı.");
    const d = await rpc("verif_doc_path", { p_doc: b.doc_id }); if (!d) throw new HttpErr(404, "Belge bulunamadı.");
    if (!admin && d.store_id !== sid) throw new HttpErr(403, "Bu belgeye erişim yetkiniz yok.");
    const r = await fetch(`${SB_URL}/storage/v1/object/sign/${BUCKET}/${d.path}`, { method: "POST", headers: { ...H(), "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 60 }) });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.signedURL) throw new HttpErr(500, "İmzalı bağlantı oluşturulamadı.");
    await audit(user.id, admin ? "admin" : "owner", d.store_id, "document.view", String(b.doc_id), { kind: d.kind, expires_in: 60 });
    return { url: `${SB_URL}/storage/v1${j.signedURL}`, expires_in: 60 };
  }

  if (a === "admin_queue") return { items: await rpc("verif_queue", { p_status: b.status ? String(b.status) : null }), crypto: !!(ENC_B64 && HMAC_B64) };

  if (a === "admin_reveal") {
    const field = String(b.field || ""), reason = String(b.reason || "").trim();
    if (!["tax_id", "tckn", "iban"].includes(field) || !sid) throw new HttpErr(400, "Geçersiz alan.");
    if (reason.length < 10) throw new HttpErr(400, "Tam değeri görmek için en az 10 karakterlik gerekçe yazın (denetim kaydına işlenir).");
    const since = new Date(Date.now() - 3600e3).toISOString();
    const recent = await rest(`audit_logs?select=id&actor=eq.${user.id}&action=eq.pii.reveal&at=gte.${encodeURIComponent(since)}`);
    if (Array.isArray(recent) && recent.length >= 20) throw new HttpErr(429, "Saatlik görüntüleme sınırı (20) aşıldı.");
    const blob: string | null = await rpc("verif_enc_get", { p_store: sid, p_field: field }); if (!blob) throw new HttpErr(404, "Bu alan kayıtlı değil.");
    const value = await decrypt(blob, `${sid}:${field}`);
    await audit(user.id, "admin", sid, "pii.reveal", field, { field, reason: reason.slice(0, 200) });
    return { field, value };
  }

  if (a === "admin_find") {
    const kind = b.kind === "iban" ? "iban" : "taxno"; const v = norm(kind === "iban" ? "iban" : "tax", String(b.value || ""));
    if (v.length < 10) throw new HttpErr(400, "Aranacak numarayı tam yazın (kısmi arama yapılamaz).");
    const res = await rpc("verif_find", { p_hmac: await hmac(kind, v) });
    await audit(user.id, "admin", null, "pii.search", kind, { kind, found: Array.isArray(res) ? res.length : 0 });
    return { items: res };
  }

  if (a === "admin_decide") {
    if (!sid) throw new HttpErr(400, "Mağaza seçin.");
    const status = String(b.status || ""), level = Number(b.level || 2), reason = String(b.reason || "");
    const docs = (b.docs && typeof b.docs === "object") ? b.docs : {};
    await rpc("verif_decide", { p_store: sid, p_status: status, p_level: level, p_reason: reason, p_admin: user.id, p_docs: docs });
    await audit(user.id, "admin", sid, "verification.decide", status, { status, level, reason: reason.slice(0, 200) });
    return await rpc("verif_get", { p_store: sid });
  }

  if (a === "admin_migrate") {
    /* eski sürümlerden kalan düz metin IBAN / TCKN / VKN'leri şifreli kayda taşır ve düz metni siler */
    const rows = await rest("stores?select=id,tax_id,pub,priv&limit=1000") as { id: string; tax_id: string | null; pub: Record<string, any>; priv: Record<string, any> }[];
    let moved = 0; const skipped: string[] = [];
    for (const s of rows) {
      const cp = (s.priv && s.priv.companyPriv) || {}, c = (s.pub && s.pub.company) || {};
      const iban = norm("iban", String(cp.iban || c.iban || "")), type = String(c.type || "ltd"), tax = norm("tax", String(cp.taxId || cp.tc || s.tax_id || ""));
      if (!iban && !cp.tc && !cp.taxId && !c.iban) continue;
      const cur = (await rpc("verif_get", { p_store: s.id }))?.v;
      if (cur && cur.iban_mask && (cur.tckn_mask || cur.tax_id_mask)) { skipped.push(s.id); continue; }
      const fld = type === "sahis" ? "tckn" : "tax_id"; const p: Record<string, unknown> = { company_type: REQUIRED[type] ? type : "ltd", key_version: 1 };
      if (tax && (type === "sahis" ? validTCKN(tax) : validVKN(tax))) { p[fld + "_enc"] = await encrypt(tax, `${s.id}:${fld}`); p[fld + "_hmac"] = await hmac("taxno", tax); p[fld + "_mask"] = mask(fld, tax); if (type === "sahis") p.tax_id_mask = mask("tckn", tax); }
      if (iban && validIBAN(iban)) { p.iban_enc = await encrypt(iban, `${s.id}:iban`); p.iban_hmac = await hmac("iban", iban); p.iban_mask = mask("iban", iban); }
      if (!p.iban_enc && !p[fld + "_enc"]) { skipped.push(s.id); continue; }
      await rpc("verif_save", { p_store: s.id, p }); moved++;
    }
    await audit(user.id, "admin", null, "verification.migrate", null, { moved, skipped: skipped.length });
    return { moved, skipped };
  }
  throw new HttpErr(400, "Bilinmeyen işlem.");
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Yalnızca POST" }, 405);
  try {
    const user = await userFrom(req); if (!user) return json({ error: "Oturum gerekli." }, 401);
    const len = Number(req.headers.get("content-length") || 0); if (len > 7.5 * 1024 * 1024) return json({ error: "İstek çok büyük." }, 413);
    const b = await req.json().catch(() => null); if (!b || typeof b !== "object") return json({ error: "Geçersiz istek." }, 400);
    return json(await act(user, b as Record<string, unknown>));
  } catch (e) {
    const st = e instanceof HttpErr ? e.st : 500;
    /* hata mesajlarına hassas veri yazılmaz; yalnızca genel açıklama döner */
    return json({ error: e instanceof HttpErr ? e.message : "Beklenmeyen hata." }, st);
  }
}
if (typeof Deno !== "undefined" && typeof Deno.serve === "function") Deno.serve(handler);
