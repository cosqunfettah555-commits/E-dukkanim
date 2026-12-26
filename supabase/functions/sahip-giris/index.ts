// e-dukkanim.com · v48 · Mağaza sahibinin VKN / T.C. Kimlik No ile girişi (Edge Function: "sahip-giris")
// Kurulum: supabase functions deploy sahip-giris --no-verify-jwt
// Neden: owner_email_by_taxid artık tarayıcıdan çağrılamaz (vergi no → e-posta sızıntısı ve "bu numara kayıtlı mı" sorgusu
// kapandı). Numara → e-posta eşlemesi burada, sunucuda yapılır; yanlış numara ile yanlış şifre AYNI yanıtı alır.
// E-posta ile sahip girişi değişmedi (doğrudan Supabase Auth). Bu fonksiyon yalnızca sayısal girişi karşılar.
// İstek: POST {id:"<10/11 hane>", pass}  → Supabase oturumu (yalnızca mağaza sahibi ise) · {error}
import { handle, body, UErr, GENERIC, srv, auth, closeSession, limit, pep, clientIp, needSecrets } from "../_shared/musteri.ts";

export const handler = handle(async (req, reply) => {
  needSecrets();
  const b = await body(req); const id = String(b.id || "").replace(/\s/g, ""), pass = String(b.pass || "");
  if (!/^\d{10,11}$/.test(id) || pass.length < 6 || pass.length > 128) throw new UErr(GENERIC, 401, "giris");
  const ip = clientIp(req); const keys = [`sahip-id:${await pep(id)}`]; const lims = [5];
  if (ip) { keys.push(`sahip-ip:${await pep(ip)}`); lims.push(20); }
  await limit(keys, lims, 900);
  const email = await srv("owner_email_by_taxid", { p_tax: id }).catch(() => null);
  if (!email || typeof email !== "string") throw new UErr(GENERIC, 401, "giris");
  const a = await auth("token?grant_type=password", { body: { email, password: pass }, ip });
  if (!a.ok) throw new UErr(GENERIC, 401, "giris");
  await srv("srv_deneme_sil", { p_key: keys[0] });
  if (!(await srv("srv_personel", { p_user: a.j.user && a.j.user.id }))) { await closeSession(a.j.access_token); throw new UErr(GENERIC, 401, "giris"); }
  const { access_token, refresh_token, expires_in, expires_at, token_type, user } = a.j;
  return reply({ access_token, refresh_token, expires_in, expires_at, token_type, user: { id: user.id, email: user.email, user_metadata: { name: (user.user_metadata || {}).name, role: (user.user_metadata || {}).role } } }, 200, 700);
});
if (import.meta.main) Deno.serve(handler);
