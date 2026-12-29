// e-Dükkanım · ürün yorumu (puan + not + isteğe bağlı fotoğraf)
// Yalnızca müşteri oturumu (ticket) ile çalışır. Yorum kuralı (teslim edilmiş sipariş, ürün siparişte var mı)
// veritabanında public.musteri_yorum_ekle içinde denetlenir; bu fonksiyon yalnızca fotoğrafı yükler.
// DEPLOY EDİLMEDİ. Deploy yalnızca site sahibinin açık onayıyla yapılır.
// Gizli anahtarlar (SUPABASE_SERVICE_ROLE_KEY) Supabase ortam değişkenlerinden okunur; koda yazılmaz.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
};
const MAX_BYTES = 3 * 1024 * 1024;

const url = Deno.env.get('SUPABASE_URL')!;
const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'content-type': 'application/json' } });

// Dosya türünü içeriğinden (sihirli baytlar) belirler; dosya adındaki uzantıya güvenilmez.
function sniff(b: Uint8Array): { ext: string; mime: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: 'png', mime: 'image/png' };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return { ext: 'webp', mime: 'image/webp' };
  return null;
}

const UUID = /^[0-9a-fA-F-]{36}$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  if (req.method !== 'POST') return json(405, { error: 'Yöntem desteklenmiyor.' });

  let form: FormData;
  try { form = await req.formData(); } catch { return json(400, { error: 'Geçersiz istek.' }); }

  const ticket = String(form.get('ticket') ?? '');
  const order = String(form.get('order') ?? '');
  const product = String(form.get('product') ?? '');
  const rating = Number(form.get('rating'));
  const body = String(form.get('body') ?? '').trim();
  const file = form.get('photo');

  if (!ticket || ticket.length > 200) return json(401, { error: 'Oturumunuz geçersiz. Lütfen yeniden giriş yapın.' });
  if (!UUID.test(order)) return json(400, { error: 'Geçersiz sipariş.' });
  if (!product || product.length > 80) return json(400, { error: 'Geçersiz ürün.' });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json(400, { error: 'Puan 1 ile 5 arasında olmalıdır.' });
  if (body.length > 1000) return json(400, { error: 'Yorum en fazla 1000 karakter olabilir.' });

  let photoPath: string | null = null;
  let uploaded = false;

  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_BYTES) return json(413, { error: 'Fotoğraf en fazla 3 MB olabilir.' });
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = sniff(bytes);
    if (!kind) return json(415, { error: 'Yalnızca JPG, PNG veya WEBP fotoğraf yüklenebilir.' });

    // Yol: <sipariş>/<ürün>/<rastgele>.<uzantı> — veritabanı kuralıyla birebir uyumlu.
    const safeProduct = product.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80) || 'urun';
    photoPath = `${order}/${safeProduct}/${crypto.randomUUID()}.${kind.ext}`;

    const up = await fetch(`${url}/storage/v1/object/yorumlar/${photoPath}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${service}`, 'Content-Type': kind.mime, 'x-upsert': 'false' },
      body: bytes,
    });
    if (!up.ok) return json(502, { error: 'Fotoğraf yüklenemedi. Lütfen tekrar deneyin.' });
    uploaded = true;
  }

  // Asıl kontrol ve kayıt veritabanında: oturum, sipariş sahipliği, teslimat, ürün ve tekrar yorum.
  const rpc = await fetch(`${url}/rest/v1/rpc/musteri_yorum_ekle`, {
    method: 'POST',
    headers: { apikey: anon, Authorization: `Bearer ${anon}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_ticket: ticket, p_order: order, p_product: product, p_rating: rating,
                           p_body: body || null, p_photo: photoPath }),
  });

  if (!rpc.ok) {
    // Yüklenen fotoğrafı geri al: yorum kaydedilmedi.
    if (uploaded && photoPath) {
      await fetch(`${url}/storage/v1/object/yorumlar/${photoPath}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${service}` },
      }).catch(() => {});
    }
    // Veritabanındaki kullanıcıya gösterilebilir mesajlar (P0001) geçirilir; diğer hatalar genel tutulur.
    let msg = 'Yorum kaydedilemedi. Lütfen tekrar deneyin.';
    let status = 400;
    try {
      const e = await rpc.json();
      if (e && e.code === 'P0001' && typeof e.message === 'string') msg = e.message;
      if (/oturum|ticket/i.test(String(e?.message ?? ''))) status = 401;
    } catch { /* yanıt JSON değilse genel mesaj */ }
    return json(status, { error: msg });
  }

  return json(200, { ok: true });
});
