// e-dukkanim.com · v48 · Mağaza müşterisi girişi → mağazaya bağlı bilet (Edge Function: "musteri-giris")
// Kurulum: supabase functions deploy musteri-giris --no-verify-jwt
// İstek: POST {action:"giris", store, id (e-posta | TCKN/VKN), pass, device, remember}
//        POST {action:"kod",   kod_id, kod, remember}
// Yanıt: {bilet, expires_at, remember} | {kod:true, kod_id, eposta} | {error, code}
// Supabase oturumu yalnızca şifreyi doğrulamak için sunucuda açılır ve hemen kapatılır; tarayıcıya hiçbir zaman gitmez.
import { handle, body, UErr, GENERIC, UUID, EMAIL, srv, auth, closeSession, limit, pep, clientIp, needSecrets, issueTicket, deviceHash, sendCode, checkCode } from "../_shared/musteri.ts";

const MIN_MS = 700;   // her giriş yanıtı en az bu kadar sürer (zamanlamadan bilgi sızmasın)

export const handler = handle(async (req, reply) => {
  needSecrets();
  const b = await body(req);
  const action = String(b.action || "giris");

  if (action === "kod") {
    const r = await checkCode(b.kod_id, b.kod, "giris");
    if (await srv("srv_personel", { p_user: r.user_id })) throw new UErr(GENERIC, 401, "giris");
    const t = await issueTicket(req, r.store_id, r.user_id, r.device_hash || "", !!b.remember);
    return reply(t);
  }
  if (action !== "giris") throw new UErr("Geçersiz işlem.", 400);

  const store = String(b.store || ""), raw = String(b.id || "").trim(), pass = String(b.pass || "");
  if (!UUID.test(store) || !raw || pass.length < 6 || pass.length > 128 || raw.length > 254) throw new UErr(GENERIC, 401, "giris");
  const digits = raw.replace(/\s/g, ""); const isNo = /^\d{10,11}$/.test(digits);
  if (!isNo && !EMAIL.test(raw)) throw new UErr(GENERIC, 401, "giris");
  const ip = clientIp(req);
  // Deneme sınırı: aynı kimlik için 15 dakikada 5, aynı IP için 20, aynı mağaza için 300 (tek SQL işleminde, kilitli)
  const keys = [`id:${await pep(store + "|" + (isNo ? digits : raw.toLowerCase()))}`, `st:${store}`]; const lims = [5, 300];
  if (ip) { keys.push(`ip:${await pep(ip)}`); lims.push(20); }
  await limit(keys, lims, 900);

  const st = await srv("srv_magaza", { p_store: store });
  if (!st) throw new UErr(GENERIC, 401, "giris");
  let email = isNo ? "" : raw.toLowerCase();
  if (isNo) { email = (await srv("customer_email_by_idno", { p_store: store, p_idno: digits }).catch(() => "")) || ""; if (!email) throw new UErr(GENERIC, 401, "giris"); }

  const a = await auth("token?grant_type=password", { body: { email, password: pass }, ip });
  if (!a.ok) {
    if (/not.confirmed/i.test(String(a.j.error_code || a.j.msg || a.j.error_description || "")))
      throw new UErr("E-posta adresiniz henüz doğrulanmamış. Gelen kutunuzdaki doğrulama bağlantısına tıklayın.", 401, "dogrulanmadi");
    throw new UErr(GENERIC, 401, "giris");
  }
  const user = a.j.user || {}; await closeSession(a.j.access_token);
  await srv("srv_deneme_sil", { p_key: keys[0] });   // doğru şifre: bu kimliğin hata sayacı sıfırlanır
  // Yetki ayrımı: mağaza sahibi ve yönetici hesapları mağazada müşteri olarak oturum açamaz
  if (await srv("srv_personel", { p_user: user.id }))
    throw new UErr("Bu e-posta mağaza yönetimi için kullanılıyor. Alışveriş için farklı bir e-posta adresiyle üye olun.", 403, "personel");

  const dev = await deviceHash(b.device);
  const known = dev ? await srv("srv_cihaz_tanidik", { p_store: store, p_user: user.id, p_device: dev }) : false;
  if (!known) return reply(await sendCode(req, st, { id: user.id, email: String(user.email || email) }, "giris", dev, null), 200, MIN_MS);
  return reply(await issueTicket(req, store, user.id, dev, !!b.remember), 200, MIN_MS);
});
if (import.meta.main) Deno.serve(handler);
