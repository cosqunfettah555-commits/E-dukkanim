// e-dukkanim.com · Mağaza sahibi kaydı ve e-posta doğrulama (Supabase Edge Function: "kayit")
//
// Neden ayrı bir fonksiyon?
//   Supabase'in hazır e-posta servisi yalnızca proje ekibindeki adreslere ve saatte birkaç e-posta gönderir;
//   gerçek müşterilere e-posta ulaşmaz. Bu fonksiyon doğrulama e-postasını platformun kendi gönderim
//   hesabıyla (Resend) gönderir. Bağlantı sitemize açılır ve doğrulama yalnızca kişi düğmeye bastığında yapılır;
//   böylece e-posta tarayıcılarının bağlantıyı önceden açması bağlantıyı "kullanılmış" hâle getirmez.
//
// Kurulum:  supabase functions deploy kayit --no-verify-jwt
// Gizli değişkenler (Supabase › Edge Functions › Secrets):
//   RESEND_API_KEY  (zorunlu)  · MAIL_FROM = "e-dukkanim.com <bildirim@e-dukkanim.com>"  · SITE_URL = https://e-dukkanim.com
// Otomatik gelenler: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
//
// İşlemler:
//   signup  : hesabı (doğrulanmamış) oluşturur, kayıt taslağını sunucuda saklar.
//             deneme → doğrulama e-postası hemen gider · paket → ödeme numarası döner (e-posta ödemeden sonra)
//   resend  : doğrulama e-postasını yeniden gönderir ({email} veya {pay_id}); deneme ya da ödemesi alınmış kayıtlar için
// Vergi/kimlik bilgileri tarayıcıda tutulmaz; bu fonksiyon onları yalnızca veritabanındaki kapalı tabloya yazar ve kayıt tutmaz (log yok).

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SITE = (Deno.env.get("SITE_URL") || "https://e-dukkanim.com").replace(/\/+$/, "");
const RESEND = Deno.env.get("RESEND_API_KEY") || "";
const FROM = Deno.env.get("MAIL_FROM") || "e-dukkanim.com <bildirim@e-dukkanim.com>";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
class UserErr extends Error { status: number; constructor(m: string, s = 400) { super(m); this.status = s; } }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// form taslağından kurulumda gerekmeyen / gizli alanlar atılır
const DROP = /^(_|step$|inst$|confirm$|sbPending$|passHash$|pass|password$|created$|mailOK$|paid$|trialStart$|payM$|tax39|doc)/i;

async function rpc(fn: string, args: unknown) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const t = await r.text(); const j = t ? JSON.parse(t) : null;
  if (!r.ok) throw new UserErr(j?.message || `Veritabanı hatası (${r.status})`, 400);
  return j;
}
async function authAdmin(method: string, path: string, body?: unknown) {
  const r = await fetch(`${SB_URL}/auth/v1${path}`, { method, headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j: any = null; try { j = t ? JSON.parse(t) : null; } catch { j = { msg: t }; }
  return { ok: r.ok, status: r.status, j };
}
// GoTrue yanıtı sürüme göre düz veya "properties" altında gelir
const linkOf = (j: any) => ({ hash: j?.properties?.hashed_token ?? j?.hashed_token, type: j?.properties?.verification_type ?? j?.verification_type, user: j?.user ?? (j?.id ? j : null) });
const exists = (r: { status: number; j: any }) => r.status === 422 || /already|exists|registered/i.test(String(r.j?.msg || r.j?.message || r.j?.error_code || r.j?.code || ""));

async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
const esc = (s: string) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function mailHtml(name: string, link: string, paid: boolean) {
  const hi = name ? `Merhaba ${esc(name.split(" ")[0])},` : "Merhaba,";
  const lead = paid ? "Ödemeniz başarıyla alındı. Mağazanızın kurulması için son bir adım kaldı: e-posta adresinizi doğrulayın."
    : "e-dukkanim.com'a hoş geldiniz! Mağazanızın kurulması için e-posta adresinizi doğrulayın.";
  return `<!doctype html><html lang="tr"><body style="margin:0;background:#f4f4f8;font-family:Segoe UI,Arial,sans-serif;color:#1e1b4b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f8;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 6px 24px rgba(30,27,75,.08)">
<tr><td style="background:linear-gradient(135deg,#6d28d9,#4f46e5);padding:22px 28px;color:#fff;font-size:20px;font-weight:700">e-dukkanim<span style="opacity:.75">.com</span></td></tr>
<tr><td style="padding:28px">
<p style="margin:0 0 10px;font-size:16px;font-weight:600">${hi}</p>
<p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#3f3d56">${lead}</p>
<p style="margin:0 0 24px;text-align:center"><a href="${esc(link)}" style="display:inline-block;background:#6d28d9;color:#fff;text-decoration:none;font-weight:700;font-size:15px;padding:14px 28px;border-radius:10px">E-posta adresimi doğrula</a></p>
<p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#6b6a80">Düğme çalışmazsa bu adresi tarayıcınıza yapıştırın:<br><a href="${esc(link)}" style="color:#6d28d9;word-break:break-all">${esc(link)}</a></p>
<p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#8b8a9c">Bağlantı güvenliğiniz için kısa bir süre geçerlidir. Süresi dolarsa doğrulama sayfasındaki “Bağlantıyı tekrar gönder” düğmesini kullanın. Bu kaydı siz yapmadıysanız e-postayı yok sayabilirsiniz.</p>
</td></tr><tr><td style="padding:16px 28px;background:#faf9ff;font-size:12px;color:#8b8a9c;text-align:center">e-dukkanim.com · Kendi e-ticaret sitenizi dakikalar içinde açın</td></tr>
</table></td></tr></table></body></html>`;
}

async function sendMail(to: string, name: string, hash: string, type: string, paid: boolean) {
  if (!RESEND) throw new UserErr("E-posta gönderim servisi henüz ayarlanmamış. Lütfen kısa bir süre sonra tekrar deneyin veya bizimle iletişime geçin.", 503);
  const link = `${SITE}/#onay=${encodeURIComponent(hash)}&t=${type === "magiclink" ? "magiclink" : "signup"}`;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject: paid ? "Ödemeniz alındı · e-posta adresinizi doğrulayın" : "E-posta adresinizi doğrulayın · e-dukkanim.com",
      html: mailHtml(name, link, paid), text: `${paid ? "Ödemeniz alındı. " : ""}E-posta adresinizi doğrulamak için bu bağlantıyı açın: ${link}` }) });
  if (!r.ok) { const t = await r.text().catch(() => ""); console.error("resend hata", r.status, t.slice(0, 200)); throw new UserErr("Doğrulama e-postası gönderilemedi; lütfen bir dakika sonra “Bağlantıyı tekrar gönder” ile deneyin.", 502); }
}

/* Bu e-posta için yeni bir doğrulama bağlantısı üretir (kullanıcı doğrulanmamışsa) */
async function freshLink(email: string) {
  const m = await authAdmin("POST", "/admin/generate_link", { type: "magiclink", email });
  if (!m.ok) throw new UserErr("Doğrulama bağlantısı oluşturulamadı; lütfen tekrar deneyin.", 502);
  const L = linkOf(m.j);
  return { hash: L.hash as string, type: "magiclink", confirmed: !!(L.user?.email_confirmed_at || L.user?.confirmed_at), user: L.user };
}

async function signup(b: any, ip: string) {
  const email = String(b.email || "").trim().toLowerCase(), pw = String(b.password || "");
  const mode = b.mode === "buy" ? "buy" : "trial", plan = String(b.plan || "baslangic"), cycle = b.cycle === "yillik" ? "yillik" : "aylik";
  if (!EMAIL.test(email) || email.length > 160) throw new UserErr("Geçerli bir e-posta adresi yazın.");
  if (pw.length < 8 || pw.length > 72 || !/[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(pw) || !/\d/.test(pw)) throw new UserErr("Şifre en az 8 karakter olmalı, harf ve rakam içermeli.");
  const src = b.draft && typeof b.draft === "object" ? b.draft : {};
  const draft: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(src)) {
    if (DROP.test(k) || v == null || v === "" || typeof v === "function") continue;
    draft[k] = typeof v === "string" ? v.slice(0, 600) : v;
  }
  if (JSON.stringify(draft).length > 50000) throw new UserErr("Form bilgileri çok uzun.");
  draft.email = email; draft.mode = mode; draft.plan = plan; draft.cycle = cycle;
  if (!draft.slug || !(await rpc("slug_available", { p_slug: String(draft.slug) }))) throw new UserErr(`“${draft.slug || ""}” mağaza adresi alınmış; farklı bir adres yazın.`);
  const name = String(b.name || draft.owner || [draft.ad, draft.soyad].filter(Boolean).join(" ") || "").slice(0, 120);
  const meta = { name, phone: String(b.phone || draft.phone || "").slice(0, 30), role: "owner" };

  let uid = "", hash = "", type = "signup";
  const g = await authAdmin("POST", "/admin/generate_link", { type: "signup", email, password: pw, data: meta });
  if (g.ok) { const L = linkOf(g.j); uid = L.user?.id; hash = L.hash; type = L.type === "magiclink" ? "magiclink" : "signup"; }
  else if (exists(g)) {
    const f = await freshLink(email);
    if (f.confirmed) throw new UserErr("Bu e-posta adresiyle kayıtlı bir hesap var. “Mağaza girişi” sayfasından giriş yapın; şifrenizi hatırlamıyorsanız “Şifremi unuttum” bağlantısını kullanın.", 409);
    uid = f.user?.id; hash = f.hash; type = "magiclink";
    // doğrulanmamış eski kayıt: yeni şifre ve bilgiler geçerli olur (hesap ancak e-posta sahibi doğrulayınca açılır)
    const u = await authAdmin("PUT", `/admin/users/${uid}`, { password: pw, user_metadata: meta });
    if (!u.ok) throw new UserErr("Hesap güncellenemedi; lütfen tekrar deneyin.", 502);
  } else throw new UserErr(String(g.j?.msg || g.j?.message || "Hesap oluşturulamadı; lütfen tekrar deneyin."), 400);
  if (!uid || !hash) throw new UserErr("Hesap oluşturulamadı; lütfen tekrar deneyin.", 502);

  const ipHash = (await sha(`${ip}|${SRK.slice(-12)}`)).slice(0, 32);
  const d = await rpc("signup_draft_save", { p_user: uid, p_email: email, p_draft: draft, p_mode: mode, p_plan: plan, p_cycle: cycle, p_ip: ipHash });
  if (mode === "trial" || d.pay_status === "odendi") {
    const slot = await rpc("signup_mail_slot", { p_email: email, p_pay: null });
    if (slot.ok) { await sendMail(email, name, hash, type, d.pay_status === "odendi"); await rpc("signup_mail_sent", { p_user: uid, p_type: type }); }
    return { ok: true, mode, verify: true, email, paid: d.pay_status === "odendi", pay_id: d.pay_id };
  }
  return { ok: true, mode, verify: false, email, pay_id: d.pay_id };
}

async function resend(b: any) {
  const pay = /^[0-9a-f-]{36}$/i.test(String(b.pay_id || "")) ? String(b.pay_id) : null;
  const email = pay ? null : String(b.email || "").trim().toLowerCase();
  if (!pay && !EMAIL.test(email || "")) throw new UserErr("Geçerli bir e-posta adresi yazın.");
  const slot = await rpc("signup_mail_slot", { p_email: email, p_pay: pay });
  if (!slot.ok) {
    if (slot.reason === "bekle") {
      if (b.first && slot.mail_count > 0) return { ok: true, sent: false }; // ödeme sonrası e-posta zaten gönderildi
      throw new UserErr("Az önce e-posta gönderdik; yeni bir bağlantı için bir dakika bekleyin.", 429);
    }
    if (slot.reason === "sinir") throw new UserErr("Bu kayıt için çok fazla e-posta gönderildi. Lütfen bizimle iletişime geçin.", 429);
    if (slot.reason === "odeme") throw new UserErr("Ödemeniz henüz onaylanmadı; doğrulama e-postası ödeme onaylanınca gönderilir.", 409);
    return { ok: true, sent: false }; // kayıt yok: e-posta adreslerinin kayıtlı olup olmadığı dışarıya söylenmez
  }
  if (b.first && slot.mail_count > 0) return { ok: true, sent: false };
  const f = await freshLink(slot.email);
  if (f.confirmed) return { ok: true, sent: false, confirmed: true };
  await sendMail(slot.email, String(f.user?.user_metadata?.name || ""), f.hash, f.type, slot.mode === "buy");
  await rpc("signup_mail_sent", { p_user: slot.user_id, p_type: f.type });
  return { ok: true, sent: true };
}

/* Süper yönetici: müşteri (mağaza sahibi) ekler. Çağıranın platform yöneticisi olduğu sunucuda doğrulanır. */
async function adminCreate(req: Request, b: any) {
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!tok || tok === SRK) throw new UserErr("Oturum gerekli.", 401);
  const ar = await fetch(`${SB_URL}/rest/v1/rpc/is_admin`, { method: "POST", headers: { apikey: SRK, Authorization: `Bearer ${tok}`, "Content-Type": "application/json" }, body: "{}" });
  if (!ar.ok || (await ar.json()) !== true) throw new UserErr("Bu işlem için süper yönetici girişi gerekli.", 403);
  const email = String(b.email || "").trim().toLowerCase(), pw = String(b.password || "");
  if (!EMAIL.test(email)) throw new UserErr("Geçerli bir e-posta adresi yazın.");
  if (pw.length < 8 || !/[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(pw) || !/\d/.test(pw)) throw new UserErr("Şifre en az 8 karakter olmalı, harf ve rakam içermeli.");
  const slug = String(b.slug || "").toLowerCase();
  if (!(await rpc("slug_available", { p_slug: slug }))) throw new UserErr(`“${slug}” mağaza adresi alınmış; farklı bir adres yazın.`);
  const meta = { name: String(b.name || "").slice(0, 120), phone: String(b.phone || "").slice(0, 30), role: "owner", by_admin: true };
  const u = await authAdmin("POST", "/admin/users", { email, password: pw, email_confirm: true, user_metadata: meta });
  if (!u.ok) { if (exists(u)) throw new UserErr("Bu e-posta adresiyle kayıtlı bir hesap zaten var.", 409); throw new UserErr(String(u.j?.msg || u.j?.message || "Hesap oluşturulamadı."), 400); }
  const uid = u.j?.id || u.j?.user?.id;
  let st;
  try {
    st = await rpc("admin_create_store", { p_owner: uid, p_slug: slug, p_tax_id: String(b.tax_id || ""), p_pub: b.pub || {}, p_priv: b.priv || {},
      p_plan: String(b.plan || "baslangic"), p_cycle: b.cycle === "yillik" ? "yillik" : "aylik", p_mode: b.mode === "active" ? "active" : "trial", p_until: b.until || null });
  } catch (e) { await authAdmin("DELETE", `/admin/users/${uid}`); throw e; } // mağaza açılamazsa yarım hesap bırakma
  let mailed = false;
  if (b.notify && RESEND) {
    const name = meta.name ? esc(meta.name.split(" ")[0]) : "";
    const html = `<!doctype html><html lang="tr"><body style="margin:0;background:#f4f4f8;font-family:Segoe UI,Arial,sans-serif;color:#1e1b4b"><table role="presentation" width="100%" style="padding:28px 12px"><tr><td align="center"><table role="presentation" width="100%" style="max-width:520px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:linear-gradient(135deg,#6d28d9,#4f46e5);padding:22px 28px;color:#fff;font-size:20px;font-weight:700">e-dukkanim<span style="opacity:.75">.com</span></td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6"><p style="margin:0 0 12px;font-weight:600">Merhaba${name ? " " + name : ""},</p><p style="margin:0 0 16px">Mağazanız e-dukkanim.com ekibi tarafından açıldı.</p>
<p style="margin:0 0 6px"><b>Mağaza adresi:</b> <a href="https://${esc(slug)}.e-dukkanim.com" style="color:#6d28d9">${esc(slug)}.e-dukkanim.com</a></p><p style="margin:0 0 6px"><b>Giriş e-postası:</b> ${esc(email)}</p>
<p style="margin:0 0 20px">Şifrenizi size ileten yetkiliden alın; ilk girişten sonra <b>Hesap</b> bölümünden değiştirmenizi öneririz.</p>
<p style="margin:0;text-align:center"><a href="${esc(SITE)}/#giris" style="display:inline-block;background:#6d28d9;color:#fff;text-decoration:none;font-weight:700;padding:13px 26px;border-radius:10px">Yönetim paneline giriş yap</a></p></td></tr></table></td></tr></table></body></html>`;
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [email], subject: "Mağazanız açıldı · e-dukkanim.com", html, text: `Mağazanız açıldı: https://${slug}.e-dukkanim.com — Giriş: ${SITE}/#giris — E-posta: ${email}` }) });
    mailed = r.ok;
  }
  return { ok: true, store: st, user_id: uid, mailed };
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Geçersiz istek." }, 405);
  try {
    const b = await req.json().catch(() => ({}));
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "0.0.0.0";
    if (b.action === "signup") return json(await signup(b, ip));
    if (b.action === "resend") return json(await resend(b));
    if (b.action === "admin_create") return json(await adminCreate(req, b));
    return json({ error: "Geçersiz işlem." }, 400);
  } catch (e) {
    const st = e instanceof UserErr ? e.status : 500;
    if (!(e instanceof UserErr)) console.error("kayit hata", (e as Error).message);
    return json({ error: e instanceof UserErr ? e.message : "Beklenmeyen bir hata oluştu; lütfen tekrar deneyin." }, st);
  }
}
if (typeof Deno !== "undefined" && typeof (Deno as any).serve === "function") (Deno as any).serve(handler);
