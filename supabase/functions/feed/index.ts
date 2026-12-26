// e-dukkanim.com · Google Merchant ürün feed'i ve mağaza site haritası
// Dağıtım: Supabase Dashboard › Edge Functions › "feed" › JWT doğrulaması KAPALI
// Adres: https://PROJE.supabase.co/functions/v1/feed?magaza=SLUG&tur=merchant|sitemap
// Gizli anahtar kullanılmaz; yalnızca herkese açık vitrin verisi (get_storefront) okunur.
const URL0 = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const PLATFORM = Deno.env.get("PLATFORM_DOMAIN") || "e-dukkanim.com";
const x = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]!)).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
Deno.serve(async (req) => {
  const u = new URL(req.url);
  const slug = (u.searchParams.get("magaza") || "").toLowerCase();
  const tur = u.searchParams.get("tur") || "merchant";
  if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(slug)) return new Response("Geçersiz mağaza", { status: 400 });
  const r = await fetch(`${URL0}/rest/v1/rpc/get_storefront`, { method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" }, body: JSON.stringify({ p_slug: slug }) });
  if (!r.ok) return new Response("Mağaza bulunamadı", { status: 404 });
  const j = await r.json();
  const st = j?.store, prods: any[] = (j?.products || []).map((p: any) => p.data || p).filter((p: any) => p && p.on !== false);
  if (!st) return new Response("Mağaza bulunamadı", { status: 404 });
  const pub = st.pub || {};
  const base = st.custom_domain ? `https://${st.custom_domain}/` : `https://${slug}.${PLATFORM}/`;
  const link = (p: any) => `${base}#urun-${encodeURIComponent(p.slug || p.id)}`;
  const H = { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" };
  if (tur === "sitemap") {
    const now = new Date().toISOString().slice(0, 10);
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${x(base)}</loc><lastmod>${now}</lastmod><priority>1.0</priority></url>${prods.map((p) => `<url><loc>${x(link(p))}</loc><priority>0.8</priority></url>`).join("")}</urlset>`, { headers: H });
  }
  const cats: any[] = pub.categories || [];
  const name = pub.theme?.name || pub.company?.title || slug;
  const imgs = (p: any) => [...(p.imgs || []), p.img].filter((s: any) => typeof s === "string" && /^https:\/\//.test(s));
  const stock = (p: any) => Object.values(p.stock || {}).reduce((a: number, b: any) => a + (+b || 0), 0);
  const items = prods.map((p) => {
    const im = imgs(p), cat = cats.find((c) => c.id === p.cat), gt = Object.values(p.barcodes || {})[0] as string | undefined;
    const sale = +p.oldPrice > +p.price;
    return `<item><g:id>${x(p.sku || p.id)}</g:id><g:title>${x(String(p.metaTitle || p.name).slice(0, 150))}</g:title><g:description>${x(String(p.desc || p.name).slice(0, 4900))}</g:description><g:link>${x(link(p))}</g:link>${im[0] ? `<g:image_link>${x(im[0])}</g:image_link>` : ""}${im.slice(1, 10).map((s) => `<g:additional_image_link>${x(s)}</g:additional_image_link>`).join("")}<g:availability>${stock(p) > 0 ? "in_stock" : "out_of_stock"}</g:availability><g:price>${(+(sale ? p.oldPrice : p.price)).toFixed(2)} TRY</g:price>${sale ? `<g:sale_price>${(+p.price).toFixed(2)} TRY</g:sale_price>` : ""}<g:condition>${x(p.cond || "new")}</g:condition>${p.brand ? `<g:brand>${x(p.brand)}</g:brand>` : ""}${gt ? `<g:gtin>${x(gt)}</g:gtin>` : ""}${p.mpn ? `<g:mpn>${x(p.mpn)}</g:mpn>` : ""}${!p.brand && !gt && !p.mpn ? "<g:identifier_exists>no</g:identifier_exists>" : ""}${cat ? `<g:product_type>${x(cat.n)}</g:product_type>` : ""}${p.weight ? `<g:shipping_weight>${x(p.weight)} kg</g:shipping_weight>` : ""}</item>`;
  }).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>${x(name)}</title><link>${x(base)}</link><description>${x(name)} ürünleri</description>${items}</channel></rss>`, { headers: H });
});
