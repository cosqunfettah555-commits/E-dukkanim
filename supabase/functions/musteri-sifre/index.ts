// e-dukkanim.com · v48 · Müşteri şifre işlemleri (Edge Function: "musteri-sifre")
// Kurulum: supabase functions deploy musteri-sifre --no-verify-jwt
//   {action:"unuttum", store, email}                 → {ok:true}  (hesap var/yok bilgisi verilmez)
//   {action:"sifirla", store, token_hash, pass}      → {ok:true}  tüm mağazalardaki biletler kapanır
//   {action:"degistir", bilet, pass}                 → {kod:true, kod_id, eposta}  (e-postaya kod gider)
//   {action:"degistir_kod", bilet, kod_id, kod}      → {ok:true}  bu cihaz dışındaki tüm biletler kapanır
// Mağaza sahibi / yönetici hesaplarının şifresi buradan sıfırlanamaz (onlar kendi panelinden).
import { handle, body, UErr, UUID, EMAIL, PW_MSG, pwOk, srv, auth, closeSession, limit, pep, clientIp, needSecrets, mail, mailBox, sendCode, checkCode, SB_URL, SRK } from "../_shared/musteri.ts";

async function setPassword(uid: string, pass: string) {
  const r = await fetch(`${SB_URL}/auth/v1/admin/users/${uid}`, { method: "PUT", headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" }, body: JSON.stringify({ password: pass }) });
  if (!r.ok) { const j = await r.json().catch(() => ({})); if (/weak|password/i.test(String(j.msg || j.error_code || ""))) throw new UErr(PW_MSG, 400); throw new UErr("Şifre şu anda değiştirilemiyor; lütfen biraz sonra tekrar deneyin.", 503); }
}
// Pending şifre değişikliği: yeni şifrenin kendisi saklanmaz; kod doğrulanınca istemci aynı şifreyi tekrar gönderir
// ve özeti karşılaştırılır (sunucu tarafında düz şifre tutulmaz).

export const handler = handle(async (req, reply) => {
  needSecrets();
  const b = await body(req); const action = String(b.action || ""); const ip = clientIp(req);

  if (action === "unuttum") {
    const store = String(b.store || ""), email = String(b.email || "").trim().toLowerCase();
    if (UUID.test(store) && EMAIL.test(email)) {
      await limit([`unuttum-em:${await pep(email)}`, `unuttum-ip:${await pep(ip || "-")}`], [3, 10], 3600);
      const [st, u] = await Promise.all([srv("srv_magaza", { p_store: store }), srv("srv_kullanici", { p_email: email })]);
      if (st && u && !u.personel) {
        const g = await auth("admin/generate_link", { service: true, body: { type: "recovery", email } });
        const hash = g.ok && (g.j.hashed_token || (g.j.properties || {}).hashed_token);
        if (hash) { const m = mailBox(st.title, "Şifre yenileme", ["Şifrenizi yenilemek için aşağıdaki bağlantıya tıklayın. Bağlantı yalnızca bir kez ve kısa süre geçerlidir."], { label: "Yeni şifre belirle", url: `https://${st.host}/#musteri-sifre=${hash}` }); await mail(email, `${st.title} · şifre yenileme`, m.html, m.text); }
      }
    }
    return reply({ ok: true }, 200, 600);
  }

  if (action === "sifirla") {
    const th = String(b.token_hash || ""), pass = String(b.pass || "");
    if (!/^[A-Za-z0-9_-]{8,128}$/.test(th)) throw new UErr("Bağlantı geçersiz ya da süresi dolmuş. Lütfen yeniden şifre yenileme isteyin.", 400, "baglanti");
    if (!pwOk(pass)) throw new UErr(PW_MSG, 400);
    await limit([`sifirla-ip:${await pep(ip || "-")}`], [20], 900);
    const v = await auth("verify", { body: { type: "recovery", token_hash: th } });
    if (!v.ok || !v.j.access_token) throw new UErr("Bağlantı geçersiz ya da süresi dolmuş. Lütfen yeniden şifre yenileme isteyin.", 400, "baglanti");
    const uid = v.j.user.id; await closeSession(v.j.access_token);
    if (await srv("srv_personel", { p_user: uid })) throw new UErr("Bu hesabın şifresi mağaza yönetim panelinden yenilenir.", 403, "personel");
    await setPassword(uid, pass);
    await auth(`admin/users/${uid}/logout`, { service: true }).catch(() => null);   // varsa açık Supabase oturumları
    await srv("srv_bilet_iptal", { p_user: uid, p_except: null, p_reason: "sifre" });
    return reply({ ok: true });
  }

  if (action === "degistir") {
    const s = await srv("srv_bilet", { p_ticket: String(b.bilet || "") });   // geçersizse EDK_OTURUM
    const pass = String(b.pass || ""); if (!pwOk(pass)) throw new UErr(PW_MSG, 400);
    await limit([`degistir:${s.user_id}`], [5], 3600);
    const st = await srv("srv_magaza", { p_store: s.store_id });
    return reply(await sendCode(req, st, { id: s.user_id, email: s.email }, "sifre", await pep("yeni|" + s.user_id + "|" + pass), s.session_id));
  }

  if (action === "degistir_kod") {
    const s = await srv("srv_bilet", { p_ticket: String(b.bilet || "") });
    const pass = String(b.pass || ""); if (!pwOk(pass)) throw new UErr(PW_MSG, 400);
    const r = await checkCode(b.kod_id, b.kod, "sifre");
    if (r.user_id !== s.user_id || r.session_id !== s.session_id || r.device_hash !== await pep("yeni|" + s.user_id + "|" + pass)) throw new UErr("Doğrulama kodu hatalı.", 400, "kod");
    await setPassword(s.user_id, pass);
    await auth(`admin/users/${s.user_id}/logout`, { service: true }).catch(() => null);
    await srv("srv_bilet_iptal", { p_user: s.user_id, p_except: s.session_id, p_reason: "sifre" });
    return reply({ ok: true });
  }
  throw new UErr("Geçersiz işlem.", 400);
});
if (import.meta.main) Deno.serve(handler);
