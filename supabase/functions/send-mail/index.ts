// e-Dükkanım · send-mail — genel amaçlı e-posta gönderimi (yalnızca yetkili çağrılar)
//
// GÜVENLİK: Bu fonksiyon önceden kimlik sormadan herkesin e-dukkanim.com adına istediği adrese
// e-posta göndermesine izin veriyordu (açık röle → oltalama / spam / alan adının kara listeye girmesi).
// Artık yalnızca şu iki durumda e-posta gönderir:
//   1) Çağıran, oturum açmış SÜPER YÖNETİCİ ise (Authorization: Bearer <kullanıcı oturum anahtarı>;
//      yetki sunucuda public.is_admin() ile doğrulanır), veya
//   2) Sunucu içi çağrılarda "x-edk-internal" başlığı, Edge Function gizli ayarındaki
//      SEND_MAIL_INTERNAL_SECRET değeriyle birebir aynıysa (bu ayar tanımlı değilse bu yol kapalıdır).
// Sitedeki hiçbir sayfa bu fonksiyonu çağırmıyor; mevcut e-postalar (kayıt, sipariş, otomasyon)
// kendi fonksiyonlarından gider ve bu değişiklikten etkilenmez.
//
// Gerekli gizli ayarlar: RESEND_API_KEY (zaten var). İsteğe bağlı: SEND_MAIL_INTERNAL_SECRET.
// SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY Supabase tarafından otomatik sağlanır.

const RESEND = Deno.env.get("RESEND_API_KEY") || "";
const SB_URL = Deno.env.get("SUPABASE_URL") || "";
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const INTERNAL = Deno.env.get("SEND_MAIL_INTERNAL_SECRET") || "";
const FROM = "Destek | E-Dükkanım <support@e-dukkanim.com>";
const EMAIL = /^[^@\s<>"',;]+@[^@\s<>"',;]+\.[A-Za-z]{2,}$/;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-edk-internal",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

/* zamanlamaya dayalı tahmini önlemek için sabit süreli karşılaştırma */
function sameSecret(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
}

async function isAdmin(token: string): Promise<boolean> {
  if (!token || token === SRK || !SB_URL || !SRK) return false;
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/is_admin`, {
      method: "POST",
      headers: { apikey: SRK, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: "{}",
    });
    return r.ok && (await r.json()) === true;
  } catch {
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Yalnızca POST." }, 405);

  // 1) yetki
  const internal = req.headers.get("x-edk-internal") || "";
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  const ok = (INTERNAL.length >= 24 && internal !== "" && sameSecret(internal, INTERNAL)) || (await isAdmin(token));
  if (!ok) return json({ error: "Bu işlem için yetkiniz yok." }, 403);

  // 2) içerik denetimi
  let b: any;
  try { b = await req.json(); } catch { return json({ error: "Geçersiz istek." }, 400); }
  const to = String(b?.to ?? "").trim();
  const subject = String(b?.subject ?? "").replace(/[\r\n]+/g, " ").trim();
  const html = String(b?.html ?? "");
  if (!EMAIL.test(to) || to.length > 160) return json({ error: "Geçerli tek bir alıcı e-posta adresi gerekli." }, 400);
  if (!subject || subject.length > 200) return json({ error: "Konu 1–200 karakter olmalı." }, 400);
  if (!html || html.length > 200_000) return json({ error: "E-posta içeriği boş veya çok uzun." }, 400);
  if (!RESEND) return json({ error: "E-posta servisi yapılandırılmamış." }, 503);

  // 3) gönderim
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [to], subject, html }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return json({ error: "E-posta gönderilemedi." }, 502);
    return json({ success: true, id: j?.id ?? null });
  } catch {
    return json({ error: "E-posta gönderilemedi." }, 502);
  }
});
