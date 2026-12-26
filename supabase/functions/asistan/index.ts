// e-dukkanim.com · Yapay zekâ mağaza asistanı (Supabase Edge Function: "asistan")
//
// • Gerçek bir yapay zekâ API'si kullanır (Anthropic Messages API). Anahtar tanımlı değilse
//   cevap UYDURMAZ; 503 "servis yapılandırılmadı" döner.
// • Modele yalnızca mağazanın TOPLU satış rakamları ve ürün kataloğu gönderilir;
//   müşteri adı, e-posta, telefon, adres gibi kişisel veriler GÖNDERİLMEZ.
// • Asistan veritabanına hiçbir şey YAZMAZ. Fiyat, stok, açıklama gibi değişiklikleri yalnızca
//   "öneri" olarak döner; uygulamak için mağaza sahibinin panelde her öneriyi tek tek onaylaması gerekir.
// • Siparişler hakkında yalnızca bilgi verir; sipariş değiştirme önerisi üretmez/kabul etmez.
//
// Ortam değişkenleri: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (otomatik),
//   ANTHROPIC_API_KEY (zorunlu), AI_MODEL (isteğe bağlı, varsayılan claude-haiku-5-5)
// Kurulum: supabase functions deploy asistan

declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Response | Promise<Response>): unknown };
const SB_URL = (Deno.env.get("SUPABASE_URL") || "").replace(/\/+$/, "");
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const AI_KEY = Deno.env.get("ANTHROPIC_API_KEY") || "";
const MODEL = Deno.env.get("AI_MODEL") || "claude-haiku-5-5";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
class HttpErr extends Error { st: number; constructor(st: number, m: string) { super(m); this.st = st; } }
const H = () => ({ apikey: SRK, Authorization: `Bearer ${SRK}` });
async function rpc(fn: string, args: Record<string, unknown> = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { ...H(), "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const t = await r.text(); if (!r.ok) throw new HttpErr(500, `${fn}: ${r.status}`); return t ? JSON.parse(t) : null;
}
async function rest(path: string) { const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: H() }); if (!r.ok) throw new HttpErr(500, "DB " + r.status); return r.json(); }
async function userFrom(req: Request): Promise<{ id: string } | null> {
  const a = req.headers.get("authorization") || ""; if (!a.startsWith("Bearer ")) return null;
  const r = await fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: SRK, Authorization: a } }); if (!r.ok) return null;
  const j = await r.json(); return j && j.id ? j : null;
}
const isUuid = (s: unknown) => typeof s === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

export type Prod = { id: string; name: string; price: number; stock: number; variants: boolean; cat: string; desc: string; metaTitle: string; metaDesc: string; on: boolean };
export type Proposal = { product_id: string; field: "desc" | "metaTitle" | "metaDesc" | "price" | "stock"; value: string | number; old: string | number; reason: string; risk?: string };
const FIELDS = new Set(["desc", "metaTitle", "metaDesc", "price", "stock"]);

export function toProd(row: { id: string; data: Record<string, any> }): Prod {
  const d = row.data || {}; const st = d.stock && typeof d.stock === "object" ? d.stock : {};
  const keys = Object.keys(st); const total = keys.reduce((a, k) => a + (Number(st[k]) || 0), 0);
  return { id: String(row.id), name: String(d.name || "").slice(0, 120), price: Number(d.price) || 0, stock: total, variants: keys.some((k) => k !== ""), cat: String(d.cat || ""),
    desc: String(d.desc || "").slice(0, 600), metaTitle: String(d.metaTitle || "").slice(0, 80), metaDesc: String(d.metaDesc || "").slice(0, 200), on: d.on !== false };
}

/* model çıktısındaki önerileri sunucu tarafında doğrular; geçersiz olanlar atılır */
export function sanitize(raw: unknown, prods: Map<string, Prod>, mode: string): Proposal[] {
  const arr = Array.isArray(raw) ? raw.slice(0, 20) : []; const out: Proposal[] = [];
  for (const x of arr as Record<string, unknown>[]) {
    if (!x || typeof x !== "object") continue;
    const p = prods.get(String(x.product_id || "")); const f = String(x.field || "");
    if (!p || !FIELDS.has(f)) continue;
    if (mode === "copy" && (f === "price" || f === "stock")) continue;
    const reason = String(x.reason || "").slice(0, 300);
    if (f === "price") {
      const v = Math.round(Number(x.value) * 100) / 100; if (!(v > 0) || v > 10_000_000 || v === p.price) continue;
      const ch = p.price ? (v - p.price) / p.price : 1;
      out.push({ product_id: p.id, field: "price", value: v, old: p.price, reason, ...(Math.abs(ch) > 0.3 ? { risk: `Fiyat %${Math.round(ch * 100)} değişiyor` } : {}) });
    } else if (f === "stock") {
      if (p.variants) continue; const v = Math.round(Number(x.value)); if (!Number.isFinite(v) || v < 0 || v > 1_000_000 || v === p.stock) continue;
      out.push({ product_id: p.id, field: "stock", value: v, old: p.stock, reason });
    } else {
      const max = f === "desc" ? 4000 : f === "metaTitle" ? 70 : 160;
      const v = String(x.value || "").replace(/<[^>]*>/g, "").replace(/\s+\n/g, "\n").trim();
      if (!v || v.length > max || v === (p as any)[f]) continue;
      out.push({ product_id: p.id, field: f as Proposal["field"], value: v, old: (p as any)[f] || "", reason });
    }
  }
  return out;
}

export function buildPrompt(mode: string, q: string, metrics: unknown, prods: Prod[], focus?: Prod) {
  const sys = [
    "Sen e-dukkanim.com üzerindeki bir Türk e-ticaret mağazasının asistanısın. Yalnızca Türkçe yaz.",
    "Yalnızca sana verilen mağaza verilerini kullan; veride olmayan rakam, ürün veya bilgi uydurma. Bilmiyorsan söyle.",
    "Hiçbir değişikliği kendin yapamazsın. Değişiklik önerirsen bunları 'proposals' listesine koy; mağaza sahibi tek tek onaylayacak.",
    "Siparişleri değiştirme, iptal etme veya iade önerisi verme; siparişlerle ilgili yalnızca bilgi ver.",
    "İzinli alanlar: desc (ürün açıklaması, düz metin), metaTitle (en fazla 60 karakter), metaDesc (en fazla 155 karakter), price (TL, KDV dahil), stock (yalnızca varyantsız ürünler).",
    "Çıktın YALNIZCA şu JSON olmalı: {\"answer\": \"kısa ve net Türkçe cevap\", \"proposals\": [{\"product_id\": \"...\", \"field\": \"desc|metaTitle|metaDesc|price|stock\", \"value\": ..., \"reason\": \"kısa gerekçe\"}]}",
  ].join("\n");
  const data = { metrikler_son_30_gun: metrics, urunler: prods.slice(0, 60).map((p) => ({ id: p.id, ad: p.name, fiyat: p.price, stok: p.stock, varyantli: p.variants, kategori: p.cat, aktif: p.on,
    aciklama: mode === "copy" && focus && focus.id === p.id ? p.desc : p.desc.slice(0, 160), metaTitle: p.metaTitle, metaDesc: p.metaDesc })) };
  const task = mode === "copy" && focus
    ? `"${focus.name}" (id: ${focus.id}) ürünü için satışa yönelik, abartısız, doğru bir ürün açıklaması (desc), SEO başlığı (metaTitle) ve SEO açıklaması (metaDesc) öner. Ürün verisinde olmayan teknik özellik uydurma. ${q ? "Ek istek: " + q : ""}`
    : q || "Mağazanın son 30 günlük durumunu özetle ve en önemli 3 öneriyi yaz.";
  return { system: sys, user: `MAĞAZA VERİSİ (JSON):\n${JSON.stringify(data)}\n\nGÖREV: ${task}` };
}
export function parseModel(text: string): { answer: string; proposals: unknown[] } {
  const m = text.match(/\{[\s\S]*\}/); if (!m) return { answer: text.trim().slice(0, 4000), proposals: [] };
  try { const j = JSON.parse(m[0]); return { answer: String(j.answer || "").slice(0, 4000), proposals: Array.isArray(j.proposals) ? j.proposals : [] }; }
  catch { return { answer: text.trim().slice(0, 4000), proposals: [] }; }
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Yalnızca POST" }, 405);
  try {
    const user = await userFrom(req); if (!user) return json({ error: "Oturum gerekli." }, 401);
    const b = await req.json().catch(() => null) as Record<string, unknown> | null; if (!b) return json({ error: "Geçersiz istek." }, 400);
    const sid = isUuid(b.store_id) ? String(b.store_id) : null; if (!sid) return json({ error: "Mağaza seçin." }, 400);
    const role = await rpc("edk_user_role", { p_uid: user.id, p_store: sid }); if (role !== "owner" && role !== "admin") return json({ error: "Bu mağaza için yetkiniz yok." }, 403);
    if (!AI_KEY) return json({ error: "Yapay zekâ servisi yapılandırılmadı (ANTHROPIC_API_KEY tanımlı değil). Asistan cevap üretmez." }, 503);
    const mode = b.mode === "copy" ? "copy" : "ask"; const q = String(b.question || "").slice(0, 1000);
    const since = new Date(Date.now() - 3600e3).toISOString();
    const used = await rest(`audit_logs?select=id&store_id=eq.${sid}&action=eq.ai.request&at=gte.${encodeURIComponent(since)}`);
    if (Array.isArray(used) && used.length >= 30) return json({ error: "Saatlik asistan kullanım sınırına (30) ulaşıldı." }, 429);
    const rows = await rest(`products?select=id,data&store_id=eq.${sid}&limit=500`) as { id: string; data: Record<string, unknown> }[];
    const prods = rows.map(toProd); const map = new Map(prods.map((p) => [p.id, p]));
    const focus = mode === "copy" ? map.get(String(b.product_id || "")) : undefined;
    if (mode === "copy" && !focus) return json({ error: "Ürün bulunamadı." }, 404);
    const metrics = await rpc("store_metrics", { p_store: sid, p_days: 30 });
    const pr = buildPrompt(mode, q, metrics, focus ? [focus, ...prods.filter((p) => p.id !== focus.id)] : prods, focus);
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 45000);
    let r: Response; try {
      r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: ctl.signal,
        headers: { "x-api-key": AI_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: MODEL, max_tokens: 1500, system: pr.system, messages: [{ role: "user", content: pr.user }] }) });
    } catch (e) { throw new HttpErr(502, "Yapay zekâ servisine ulaşılamadı: " + (e as Error).message); } finally { clearTimeout(tm); }
    const j = await r.json().catch(() => ({})) as { content?: { type: string; text?: string }[]; error?: { message?: string }; usage?: Record<string, number> };
    if (!r.ok) throw new HttpErr(502, `Yapay zekâ servisi hata döndürdü (${r.status}): ${String(j.error?.message || "").slice(0, 160)}`);
    const text = (j.content || []).filter((c) => c.type === "text").map((c) => c.text || "").join("\n");
    const out = parseModel(text); const proposals = sanitize(out.proposals, map, mode);
    await rpc("audit_write", { p_actor: user.id, p_role: role, p_store: sid, p_action: "ai.request", p_target: mode, p_meta: { mode, model: MODEL, q_len: q.length, proposals: proposals.length, product: focus ? focus.id : null } });
    return json({ answer: out.answer, proposals, model: MODEL, names: Object.fromEntries(proposals.map((p) => [p.product_id, map.get(p.product_id)!.name])) });
  } catch (e) {
    return json({ error: e instanceof HttpErr ? e.message : "Beklenmeyen hata." }, e instanceof HttpErr ? e.st : 500);
  }
}
if (typeof Deno !== "undefined" && typeof Deno.serve === "function") Deno.serve(handler);
