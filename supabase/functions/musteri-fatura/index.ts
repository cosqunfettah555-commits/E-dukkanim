// e-dukkanim.com · v48 · Müşterinin kendi faturasını indirmesi (Edge Function: "musteri-fatura")
// Kurulum: supabase functions deploy musteri-fatura --no-verify-jwt   (kimlik: mağaza bileti)
// İstek: POST {bilet, order}  → 200 {url, expires_in:60} · 404 {error:"Fatura bulunamadı."} · 401 oturum bitti
// Bilet → mağaza + müşteri veritabanında çözülür; sipariş BU mağazanın ve BU müşterinin değilse aynı 404 iletisi döner.
import { handle, body, UErr, UUID, anonRpc, SB_URL, SRK } from "../_shared/musteri.ts";
const NF = "Fatura bulunamadı.";

export const handler = handle(async (req, reply) => {
  const b = await body(req); const order = String(b.order || "");
  if (!UUID.test(order)) return reply({ error: NF }, 404);
  let path: unknown = null;
  try { path = await anonRpc("musteri_fatura_yolu", { p_ticket: String(b.bilet || ""), p_order: order }); }
  catch (e) { if (e instanceof UErr && e.code === "oturum") throw new UErr("Oturumunuzun süresi doldu; yeniden giriş yapın.", 401, "oturum"); throw e; }
  if (!path || typeof path !== "string") return reply({ error: NF }, 404);
  const s = await fetch(`${SB_URL}/storage/v1/object/sign/invoices/${path.split("/").map(encodeURIComponent).join("/")}`, { method: "POST",
    headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 60 }) });
  if (!s.ok) return reply({ error: NF }, 404);
  const sj = await s.json(); const signed = sj.signedURL || sj.signedUrl;
  if (!signed) return reply({ error: NF }, 404);
  return reply({ url: `${SB_URL}/storage/v1${signed.startsWith("/") ? "" : "/"}${signed}&download=fatura-${order.slice(0, 8)}.pdf`, expires_in: 60 });
});
if (import.meta.main) Deno.serve(handler);
