// e-dukkanim.com · Pazaryeri ürün aktarımı (Supabase Edge Function: "pazaryeri")
// Mağaza sahibinin Trendyol / Hepsiburada mağazasındaki ürünleri okur, e-Dükkanım ürün biçimine çevirir
// ve seçilen ürünlerin görsellerini mağazanın "media" deposuna kopyalar.
// API anahtarları stores.priv.integ içinde durur (yalnızca mağaza sahibi okuyabilir); pazaryerine giden
// istekler yalnızca bu fonksiyondan yapılır, anahtarlar tarayıcıdan pazaryerine gönderilmez.
//
// Kurulum:  supabase functions deploy pazaryeri
//   (JWT doğrulaması açık kalabilir; fonksiyon ayrıca isteği yapanın mağaza sahibi olduğunu kontrol eder)
//
// İstek gövdesi (POST, Authorization: Bearer <mağaza sahibinin oturumu>):
//   { action: "list",   store_id, source: "trendyol" | "hepsiburada", page?: number }
//   { action: "images", store_id, urls: string[] }   → { map: { [kaynakUrl]: depoUrl } }

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });

async function db(path: string) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: { apikey: SRK, Authorization: `Bearer ${SRK}` } });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(j?.message || `DB ${r.status}`);
  return j;
}
async function userFrom(req: Request) {
  const a = req.headers.get("authorization") || "";
  if (!a.startsWith("Bearer ")) return null;
  const r = await fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: SRK, Authorization: a } });
  return r.ok ? await r.json() : null;
}
const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const num = (v: unknown) => { const n = typeof v === "number" ? v : parseFloat(String(v ?? "").replace(",", ".")); return isFinite(n) ? n : 0; };
const str = (v: unknown) => (v == null ? "" : String(v)).trim();
const stripHtml = (s: string) => s.replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\n{3,}/g, "\n\n").trim();
const COLOR = /^(renk|color|colour|web color)$/i, SIZE = /^(beden|numara|ölçü|olcu|size|beden\/numara|yaş|yas)$/i;

type Var = { key: string; renk: string; beden: string; sku: string; barcode: string; price: number; old: number; stock: number };
type Prod = { ref: string; name: string; brand: string; cat: string; desc: string; vat: number; images: string[]; attrs: { k: string; v: string }[]; variants: Var[]; url: string };

async function http(url: string, headers: Record<string, string>) {
  const r = await fetch(url, { headers: { Accept: "application/json", ...headers } });
  const t = await r.text(); let j: any = null; try { j = t ? JSON.parse(t) : null; } catch { /* metin */ }
  return { ok: r.ok, status: r.status, j, t };
}
function authErr(src: string, st: number) {
  if (st === 401 || st === 403) return `${src} bilgileri reddedildi (${st}). Entegrasyonlar sayfasındaki bilgileri kontrol edin.`;
  if (st === 429) return `${src} çok fazla istek nedeniyle geçici olarak yanıt vermiyor. Birkaç dakika sonra tekrar deneyin.`;
  return `${src} yanıt vermedi (HTTP ${st}).`;
}

// ---------- Trendyol ----------
async function trendyol(f: Record<string, string>, page: number) {
  const sid = str(f.supplierId), key = str(f.apiKey), sec = str(f.apiSecret);
  if (!sid || !key || !sec) throw new Error("Trendyol Satıcı ID, API Key ve API Secret girilmemiş.");
  const H = { Authorization: "Basic " + b64(`${key}:${sec}`), "User-Agent": `${sid} - SelfIntegration` };
  const size = 100;
  let r = await http(`https://apigw.trendyol.com/integration/product/sellers/${sid}/products/approved?page=${page}&size=${size}`, H);
  let v2 = true;
  if (r.status === 404) { v2 = false; r = await http(`https://apigw.trendyol.com/integration/product/sellers/${sid}/products?approved=true&page=${page}&size=${size}`, H); }
  if (!r.ok) throw new Error(authErr("Trendyol", r.status));
  const j = r.j || {}; const out: Prod[] = [];
  if (v2) {
    for (const c of j.content || []) {
      const vs: Var[] = (c.variants || []).map((v: any) => {
        const at = v.attributes || []; const g = (re: RegExp) => str((at.find((a: any) => re.test(str(a.attributeName))) || {}).attributeValue);
        const renk = g(COLOR), beden = g(SIZE);
        return { key: "", renk, beden, sku: str(v.stockCode), barcode: str(v.barcode), price: num(v.price?.salePrice), old: num(v.price?.listPrice), stock: Math.max(0, Math.floor(num(v.stock?.quantity))) , vat: num(v.vatRate) } as any;
      });
      out.push({ ref: str(c.productMainId || c.contentId), name: str(c.title), brand: str(c.brand?.name), cat: str(c.category?.name), desc: stripHtml(str(c.description)),
        vat: num((c.variants || [])[0]?.vatRate) || 20, images: (c.images || []).map((i: any) => str(i.url)).filter(Boolean),
        attrs: (c.attributes || []).map((a: any) => ({ k: str(a.attributeName), v: str(a.attributeValue) })).filter((a: any) => a.k && a.v && !COLOR.test(a.k) && !SIZE.test(a.k)),
        variants: vs, url: str((c.variants || [])[0]?.productUrl) });
    }
    return { items: out, total: num(j.totalElements), pages: num(j.totalPages) || 1 };
  }
  // eski /products yanıtı: her kayıt bir varyant; productMainId ile gruplanır
  const G = new Map<string, any[]>();
  for (const v of j.content || []) { const k = str(v.productMainId || v.productCode || v.barcode); (G.get(k) || G.set(k, []).get(k)!).push(v); }
  for (const [ref, L] of G) {
    const a = L[0]; const at = (x: any, re: RegExp) => str(((x.attributes || []).find((q: any) => re.test(str(q.attributeName))) || {}).attributeValue);
    out.push({ ref, name: str(a.title), brand: str(a.brand), cat: str(a.categoryName), desc: stripHtml(str(a.description)), vat: num(a.vatRate) || 20,
      images: (a.images || []).map((i: any) => str(i.url)).filter(Boolean),
      attrs: (a.attributes || []).map((q: any) => ({ k: str(q.attributeName), v: str(q.attributeValue) })).filter((q: any) => q.k && q.v && !COLOR.test(q.k) && !SIZE.test(q.k)),
      variants: L.map((v: any) => ({ key: "", renk: str(v.color) || at(v, COLOR), beden: str(v.size) || at(v, SIZE), sku: str(v.stockCode), barcode: str(v.barcode), price: num(v.salePrice), old: num(v.listPrice), stock: Math.max(0, Math.floor(num(v.quantity))) })),
      url: str(a.productUrl) });
  }
  return { items: out, total: num(j.totalElements), pages: num(j.totalPages) || 1 };
}

// ---------- Hepsiburada ----------
// Katalog (ürün bilgisi): mpop.hepsiburada.com · Fiyat/stok: listing-external.hepsiburada.com
// Kimlik: Basic (Merchant ID : servis anahtarı), User-Agent: entegratör kullanıcı adı
async function hepsiburada(f: Record<string, string>, page: number) {
  const mid = str(f.merchantId), ua = str(f.user), key = str(f.pass);
  if (!mid || !key) throw new Error("Hepsiburada Merchant ID ve servis anahtarı girilmemiş.");
  const tries = [{ Authorization: "Basic " + b64(`${mid}:${key}`), "User-Agent": ua || `${mid} - SelfIntegration` }];
  if (ua) tries.push({ Authorization: "Basic " + b64(`${ua}:${key}`), "User-Agent": ua });
  const size = 100; let cat: any = null, H: Record<string, string> = tries[0];
  for (const h of tries) { const r = await http(`https://mpop.hepsiburada.com/product/api/products/all-products-of-merchant/${mid}?page=${page}&size=${size}`, h); if (r.ok) { cat = r.j; H = h; break; } if (r.status !== 401 && r.status !== 403) throw new Error(authErr("Hepsiburada", r.status)); }
  if (!cat) throw new Error(authErr("Hepsiburada", 401));
  const rows: any[] = Array.isArray(cat) ? cat : (cat.data || cat.content || cat.products || cat.items || []);
  // fiyat ve stok: listing servisinden toplu okunur, merchantSku ile eşleştirilir
  const L = new Map<string, any>();
  for (let off = 0, n = 0; n < 20; n++, off += 1000) {
    const r = await http(`https://listing-external.hepsiburada.com/listings/merchantid/${mid}?offset=${off}&limit=1000`, H);
    if (!r.ok) break; const ls = r.j?.listings || r.j?.data || [];
    for (const x of ls) L.set(str(x.merchantSku || x.MerchantSku), x);
    if (ls.length < 1000) break;
  }
  const pick = (o: any, ...k: string[]) => { for (const x of k) { const v = o?.[x] ?? o?.attributes?.[x]; if (v != null && str(v)) return v; } return ""; };
  const G = new Map<string, any[]>();
  for (const p of rows) { const k = str(pick(p, "variantGroupId", "VaryantGroupID", "productGroupId", "hbSku", "merchantSku")) || str(pick(p, "merchantSku")); (G.get(k) || G.set(k, []).get(k)!).push(p); }
  const out: Prod[] = [];
  for (const [ref, ps] of G) {
    const a = ps[0];
    const imgs: string[] = [];
    for (const p of [a]) { const arr = p.images || p.imageUrls || p.productImages; if (Array.isArray(arr)) for (const i of arr) imgs.push(str(i?.url || i?.imageUrl || i)); for (let i = 1; i <= 5; i++) { const u = str(pick(p, `Image${i}`, `image${i}`)); if (u) imgs.push(u); } }
    const attrs: { k: string; v: string }[] = [];
    const ba = a.baseAttributes || a.productAttributes || a.variantTypeAttributes;
    if (Array.isArray(ba)) for (const q of ba) { const k = str(q.displayName || q.name), v = str(q.value); if (k && v && !COLOR.test(k) && !SIZE.test(k) && !/^(UrunAdi|Barcode|merchantSku|Image\d)$/i.test(k)) attrs.push({ k, v }); }
    out.push({ ref, name: str(pick(a, "productName", "UrunAdi", "name")), brand: str(pick(a, "brand", "Marka")), cat: str(pick(a, "categoryName", "category")),
      desc: stripHtml(str(pick(a, "description", "UrunAciklamasi"))), vat: num(pick(a, "tax", "vatRate", "kdv")) || 20, images: [...new Set(imgs.filter(Boolean))], attrs,
      variants: ps.map((p: any) => { const sku = str(pick(p, "merchantSku")); const l = L.get(sku) || {};
        const g = (re: RegExp) => { const arr = p.variantTypeAttributes || p.variantAttributes || []; const f2 = Array.isArray(arr) ? arr.find((q: any) => re.test(str(q.displayName || q.name))) : null; return str(f2?.value) || str(pick(p, re.source.includes("renk") ? "renk" : "beden", re.source.includes("renk") ? "Renk" : "Beden")); };
        return { key: "", renk: g(COLOR), beden: g(SIZE), sku, barcode: str(pick(p, "barcode", "Barcode")), price: num(l.price ?? pick(p, "price")), old: 0, stock: Math.max(0, Math.floor(num(l.availableStock ?? l.stock ?? pick(p, "stock")))) }; }),
      url: "" });
  }
  const total = num(cat.totalElements ?? cat.totalCount ?? rows.length), pages = num(cat.totalPages) || (rows.length < size ? page + 1 : page + 2);
  return { items: out, total, pages };
}

// ---------- görsel kopyalama ----------
const IMG_HOSTS = /(^|\.)(dsmcdn\.com|trendyol\.com|mncdn\.com|hepsiburada\.net|hepsiburada\.com)$/i;
async function copyImages(storeId: string, urls: string[]) {
  const map: Record<string, string> = {};
  for (const u of urls.slice(0, 60)) {
    try {
      const h = new URL(u); if (h.protocol !== "https:" || !IMG_HOSTS.test(h.hostname)) continue;
      const r = await fetch(u); if (!r.ok) continue;
      const ct = (r.headers.get("content-type") || "").split(";")[0];
      if (!/^image\/(jpeg|png|webp)$/.test(ct)) continue;
      const buf = new Uint8Array(await r.arrayBuffer()); if (buf.length > 2_500_000) continue;
      const d = new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(u)));
      const name = `${storeId}/mp_${[...d].slice(0, 10).map(b => b.toString(16).padStart(2, "0")).join("")}.${ct.split("/")[1].replace("jpeg", "jpg")}`;
      const up = await fetch(`${SB_URL}/storage/v1/object/media/${name}`, { method: "POST", headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": ct, "x-upsert": "true" }, body: buf });
      if (up.ok) map[u] = `${SB_URL}/storage/v1/object/public/media/${name}`;
    } catch { /* bu görsel atlanır */ }
  }
  return map;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const u = await userFrom(req); if (!u?.id) return json({ error: "Oturum gerekli." }, 401);
    const b = await req.json().catch(() => ({}));
    const sid = str(b.store_id); if (!/^[0-9a-f-]{36}$/.test(sid)) return json({ error: "Mağaza bulunamadı." }, 400);
    const s = (await db(`stores?select=id,owner_id,priv,plan&id=eq.${sid}`))[0];
    if (!s || s.owner_id !== u.id) return json({ error: "Bu mağazaya erişim yetkiniz yok." }, 403);
    if (b.action === "images") return json({ map: await copyImages(sid, Array.isArray(b.urls) ? b.urls.map(str) : []) });
    if (b.action !== "list") return json({ error: "Geçersiz işlem." }, 400);
    const src = str(b.source), integ = (s.priv?.integ || {})[src];
    if (!integ?.on) return json({ error: "Önce Entegrasyonlar sayfasından bu pazaryerini bağlayın." }, 400);
    const page = Math.max(0, Math.min(99, Math.floor(num(b.page))));
    const r = src === "trendyol" ? await trendyol(integ.f || {}, page) : src === "hepsiburada" ? await hepsiburada(integ.f || {}, page) : null;
    if (!r) return json({ error: "Desteklenmeyen pazaryeri." }, 400);
    return json(r);
  } catch (e) { return json({ error: (e as Error).message || "Beklenmeyen hata." }, 400); }
});
