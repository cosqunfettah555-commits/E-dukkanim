// e-dukkanim.com · v48 · Mağaza müşterisi kaydı ve e-posta doğrulaması (Edge Function: "musteri-kayit")
// Kurulum: supabase functions deploy musteri-kayit --no-verify-jwt
// İstek:
//   {action:"kayit", store, name, email, phone, pass, iys, kvkk_body, device}  → {dogrulama:true}
//   {action:"dogrula", token_hash, type:"signup"|"magiclink", store, device}   → {bilet, expires_at, remember}
//   {action:"tekrar", store, email}                                            → {ok:true} (her durumda aynı yanıt)
// Doğrulama bağlantısı, MAĞAZA KAYDINDAN üretilen adrese gider (istekteki Origin'e değil): başkası adına kayıtta
// bağlantı saldırganın sitesine yönlendirilemez. Bağlantıdaki kod adres çubuğunun # bölümündedir; sunucu günlüklerine yazılmaz.
import { handle, body, UErr, UUID, EMAIL, HEX64, PW_MSG, pwOk, srv, auth, closeSession, limit, pep, clientIp, needSecrets, issueTicket, deviceHash, mail, mailBox } from "../_shared/musteri.ts";

const linkFor = (st: any, hash: string, type: string) => `https://${st.host}/#musteri-dogrula=${hash}.${type === "magiclink" ? "m" : "s"}`;

export const handler = handle(async (req, reply) => {
  needSecrets();
  const b = await body(req); const action = String(b.action || "");
  const ip = clientIp(req);

  if (action === "kayit") {
    const store = String(b.store || ""), email = String(b.email || "").trim().toLowerCase(), pass = String(b.pass || "");
    const name = String(b.name || "").trim().replace(/\s+/g, " "), phone = String(b.phone || "").trim().slice(0, 30);
    if (!UUID.test(store)) throw new UErr("Mağaza bulunamadı.", 400);
    if (name.length < 5 || name.length > 120 || name.split(" ").length < 2) throw new UErr("Ad ve soyadınızı girin.", 400);
    if (!EMAIL.test(email) || email.length > 254) throw new UErr("Geçerli bir e-posta girin.", 400);
    if (phone.replace(/\D/g, "").length < 10) throw new UErr("Telefon numarası eksik.", 400);
    if (!pwOk(pass)) throw new UErr(PW_MSG, 400);
    if (typeof b.iys !== "boolean") throw new UErr("Ticari ileti tercihinizi belirtin.", 400);
    const keys = [`kayit-ip:${await pep(ip || "-")}`, `kayit-em:${await pep(email)}`]; await limit(keys, [10, 3], 3600);
    const st = await srv("srv_magaza", { p_store: store });
    if (!st || !st.open) throw new UErr("Mağaza şu anda üye kabul etmiyor.", 400);
    const ver = await srv("srv_kvkk_surum", { p_body: String(b.kvkk_body || "") });
    if (!ver) throw new UErr("KVKK aydınlatma metni eksik.", 400);
    const ex = await srv("srv_kullanici", { p_email: email });
    if (ex) throw new UErr("Bu e-posta ile kayıtlı bir hesap var.", 409, "var");   // mevcut ön yüz bu iletiyi tanıyor
    const g = await auth("admin/generate_link", { service: true, body: { type: "signup", email, password: pass,
      data: { name, phone, edk_join: { store, iys: b.iys, v: ver, at: Date.now() } } } });
    if (!g.ok) { if (/exists|registered/i.test(String(g.j.msg || g.j.error_code || ""))) throw new UErr("Bu e-posta ile kayıtlı bir hesap var.", 409, "var"); throw new UErr("Kayıt şu anda yapılamıyor; lütfen biraz sonra tekrar deneyin.", 503); }
    const hash = g.j.hashed_token || (g.j.properties || {}).hashed_token;
    const m = mailBox(st.title, "E-posta adresinizi doğrulayın", [`Merhaba ${name.split(" ")[0]}, ${st.title} mağazasındaki üyeliğinizi tamamlamak için aşağıdaki bağlantıya tıklayın.`], { label: "E-posta adresimi doğrula", url: linkFor(st, hash, "signup") });
    await mail(email, `${st.title} · e-posta doğrulama`, m.html, m.text);
    return reply({ dogrulama: true });
  }

  if (action === "dogrula") {
    const store = String(b.store || ""), th = String(b.token_hash || ""), type = b.type === "magiclink" ? "magiclink" : "signup";
    if (!UUID.test(store) || !/^[A-Za-z0-9_-]{8,128}$/.test(th)) throw new UErr("Doğrulama bağlantısı geçersiz ya da süresi dolmuş.", 400, "baglanti");
    await limit([`dogrula-ip:${await pep(ip || "-")}`], [30], 900);
    const v = await auth("verify", { body: { type, token_hash: th } });
    if (!v.ok || !v.j.access_token) throw new UErr("Doğrulama bağlantısı geçersiz ya da süresi dolmuş. Giriş yapmayı deneyin veya yeni bağlantı isteyin.", 400, "baglanti");
    const user = v.j.user || {}; await closeSession(v.j.access_token);
    if (await srv("srv_personel", { p_user: user.id })) throw new UErr("Bu e-posta mağaza yönetimi için kullanılıyor. Alışveriş için farklı bir e-posta adresiyle üye olun.", 403, "personel");
    const meta = user.user_metadata || {}; const j = meta.edk_join || {};
    if (j.store === store) {   // kayıt formunda BU mağazada, BU metinle verilen onay
      await srv("srv_uyelik_kur", { p_store: store, p_user: user.id, p_ver: j.v, p_iys: !!j.iys, p_name: meta.name || "", p_phone: meta.phone || "",
        p_origin: (req.headers.get("origin") || "dogrulama").slice(0, 200) }).catch(() => null);   // olmazsa vitrinde onay penceresi açılır
    }
    return reply(await issueTicket(req, store, user.id, await deviceHash(b.device), true));
  }

  if (action === "tekrar") {
    const store = String(b.store || ""), email = String(b.email || "").trim().toLowerCase();
    if (UUID.test(store) && EMAIL.test(email)) {
      await limit([`tekrar-em:${await pep(email)}`, `tekrar-ip:${await pep(ip || "-")}`], [3, 10], 3600);
      const [st, u] = await Promise.all([srv("srv_magaza", { p_store: store }), srv("srv_kullanici", { p_email: email })]);
      if (st && u && !u.confirmed && !u.personel) {
        const g = await auth("admin/generate_link", { service: true, body: { type: "magiclink", email } });
        const hash = g.ok && (g.j.hashed_token || (g.j.properties || {}).hashed_token);
        if (hash) { const m = mailBox(st.title, "E-posta adresinizi doğrulayın", ["Üyeliğinizi tamamlamak için aşağıdaki bağlantıya tıklayın."], { label: "E-posta adresimi doğrula", url: linkFor(st, hash, "magiclink") }); await mail(email, `${st.title} · e-posta doğrulama`, m.html, m.text); }
      }
    }
    return reply({ ok: true }, 200, 600);   // hesap var/yok bilgisi verilmez
  }
  throw new UErr("Geçersiz işlem.", 400);
});
if (import.meta.main) Deno.serve(handler);
