// e-dukkanim.com · Sanal POS sunucu fonksiyonu (Supabase Edge Function: "odeme")
// Abonelik / tema ödemelerini PayTR, iyzico veya Sipay ile kartla tahsil eder.
// Gizli API anahtarları yalnızca bu fonksiyonda ve payment_gateways tablosunda durur; tarayıcıya hiç gitmez.
//
// Kurulum:  supabase functions deploy odeme --no-verify-jwt
//   (JWT kontrolünü fonksiyonun kendisi yapar; ödeme kuruluşlarının geri bildirimleri JWT taşımadığı için kapalı olmalı)
// Ortam değişkenleri (Supabase otomatik verir): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
// İsteğe bağlı: SITE_URL = https://e-dukkanim.com  (ödeme sonrası dönülecek adres)
//
// Taksit: Müşteri taksit seçtiğinde vade farkı nedeniyle tahsil edilen toplam paket tutarından yüksek olabilir.
// Eşleştirme tutar üzerinden değil, ödeme numarası (merchant_oid / basketId / invoice_id) üzerinden yapılır;
// tahsil edilen tutar paket tutarından düşük değilse ödeme onaylanır, gerçek tahsilat ve taksit sayısı kaydedilir.

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SITE = (Deno.env.get("SITE_URL") || "").replace(/\/+$/, "");
const FN_URL = `${SB_URL}/functions/v1/odeme`;

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, GET, OPTIONS" };
const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
const enc = new TextEncoder();

async function db(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { ...init, headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json", ...(init.headers || {}) } });
  const t = await r.text(); const j = t ? JSON.parse(t) : null;
  if (!r.ok) throw new Error(j?.message || `DB ${r.status}`);
  return j;
}
const rpc = (fn: string, args: unknown) => db(`rpc/${fn}`, { method: "POST", body: JSON.stringify(args) });

async function userFrom(req: Request) {
  const a = req.headers.get("authorization") || "";
  if (!a.startsWith("Bearer ")) return null;
  const r = await fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: SRK, Authorization: a } });
  return r.ok ? await r.json() : null;
}
async function isAdmin(uid: string) { return (await db(`platform_admins?select=user_id&user_id=eq.${uid}`)).length > 0; }

async function hmacB64(key: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)))));
}
async function hmacHex(key: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)))].map(b => b.toString(16).padStart(2, "0")).join("");
}
const money = (n: number) => (Math.round(n * 100) / 100).toFixed(2);
const oid = (id: string) => id.replace(/-/g, ""); // PayTR merchant_oid yalnızca harf/rakam kabul eder
const idFromOid = (o: string) => o.length === 32 ? `${o.slice(0, 8)}-${o.slice(8, 12)}-${o.slice(12, 16)}-${o.slice(16, 20)}-${o.slice(20)}` : o;

async function gateway(provider?: string, storeId?: string) {
  if (storeId) { // mağazanın kendi sanal POS'u (müşteri siparişleri)
    const g = (await db(`store_gateways?select=*&store_id=eq.${storeId}`))[0];
    if (!g || !g.active) throw new Error("Mağazanın kartla ödeme altyapısı etkin değil.");
    const mi = Math.max(1, Math.min(12, +(g.creds?.max_inst) || 12));
    return { ...g, maxInst: mi, instOn: mi > 1, store: storeId };
  }
  const plat = (await db("platform?select=data&id=eq.1"))[0]?.data || {};
  const pay = plat.pay || {};
  const p = provider || pay.provider;
  if (!p) throw new Error("Aktif sanal POS seçilmemiş.");
  const g = (await db(`payment_gateways?select=*&provider=eq.${p}`))[0];
  if (!g) throw new Error("Sanal POS bilgileri girilmemiş.");
  return { ...g, maxInst: Math.max(1, Math.min(12, +pay.maxInst || 1)), instOn: pay.installments !== false, plat };
}

/* ------------------------------ PayTR ------------------------------ */
async function paytrStart(g: any, pay: any, buyer: any, ip: string) {
  const c = g.creds, test = g.mode === "test" ? "1" : "0";
  const amount = Math.round(+pay.charge * 100); // kuruş, KDV dahil
  const basket = btoa(unescape(encodeURIComponent(JSON.stringify([[pay.desc, money(+pay.charge), 1]]))));
  const noInst = g.instOn && g.maxInst > 1 ? "0" : "1", maxInst = g.instOn ? String(g.maxInst) : "0";
  const merchant_oid = oid(pay.id), currency = "TL";
  const hashStr = `${c.merchant_id}${ip}${merchant_oid}${buyer.email}${amount}${basket}${noInst}${maxInst}${currency}${test}`;
  const token = await hmacB64(c.merchant_key, hashStr + c.merchant_salt);
  const body = new URLSearchParams({ merchant_id: c.merchant_id, user_ip: ip, merchant_oid, email: buyer.email, payment_amount: String(amount), paytr_token: token,
    user_basket: basket, debug_on: test, no_installment: noInst, max_installment: maxInst, user_name: buyer.name, user_address: buyer.address || "Türkiye",
    user_phone: buyer.phone || "05000000000", merchant_ok_url: pay.okUrl || `${SITE || pay.origin}#panel?odeme=ok`, merchant_fail_url: pay.failUrl || `${SITE || pay.origin}#panel?odeme=hata`,
    timeout_limit: "30", currency, test_mode: test, lang: "tr" });
  const r = await (await fetch("https://www.paytr.com/odeme/api/get-token", { method: "POST", body })).json();
  if (r.status !== "success") throw new Error("PayTR: " + (r.reason || "token alınamadı"));
  return { type: "iframe", url: `https://www.paytr.com/odeme/guvenli/${r.token}` };
}
async function paytrCallback(form: URLSearchParams, store: string) {
  const g = await gateway("paytr", store || undefined); const c = g.creds;
  const o = form.get("merchant_oid") || "", st = form.get("status") || "", total = form.get("total_amount") || "";
  const hash = await hmacB64(c.merchant_key, o + c.merchant_salt + st + total);
  if (hash !== form.get("hash")) return new Response("PAYTR notification failed: bad hash", { status: 400 });
  await result(store, idFromOid(o), "paytr", st === "success", o, (+total || 0) / 100, +(form.get("installment_count") || 1), form.get("failed_reason_msg"));
  return new Response("OK"); // PayTR "OK" yanıtı bekler
}

/* ------------------------------ iyzico ------------------------------ */
async function iyziReq(g: any, path: string, body: unknown) {
  const base = g.mode === "test" ? "https://sandbox-api.iyzipay.com" : "https://api.iyzipay.com";
  const raw = JSON.stringify(body), rnd = String(Date.now()) + Math.random().toString().slice(2, 8);
  const sig = await hmacHex(g.creds.secret_key, rnd + path + raw);
  const auth = btoa(`apiKey:${g.creds.api_key}&randomKey:${rnd}&signature:${sig}`);
  const r = await fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `IYZWSv2 ${auth}`, "x-iyzi-rnd": rnd }, body: raw });
  return await r.json();
}
async function iyziStart(g: any, pay: any, buyer: any, ip: string) {
  const price = money(+pay.charge);
  const clean = (v: unknown, d: string, n = 100) => (String(v ?? "").replace(/\s+/g, " ").trim() || d).slice(0, n);
  const full = clean(buyer.name || buyer.title, "Müşteri");
  const [name, ...rest] = full.split(" ");
  let gsm = String(buyer.phone || "").replace(/\D/g, "");
  if (gsm.startsWith("90")) gsm = gsm.slice(2); if (gsm.startsWith("0")) gsm = gsm.slice(1);
  gsm = gsm.length === 10 ? "+90" + gsm : "+905000000000";
  const idn = String(buyer.taxId || "").replace(/\D/g, "");
  const city = clean(buyer.city, "Istanbul", 50), addr = clean(buyer.address, "Türkiye", 250);
  const physical = !!pay.store;
  const inst = g.instOn ? [1, 2, 3, 6, 9, 12].filter(n => n <= (+g.maxInst || 1)) : [1];
  const addrObj = { contactName: clean(buyer.title || full, full, 100), city, country: "Turkey", address: addr };
  const body: Record<string, unknown> = {
    locale: "tr", conversationId: String(pay.id), price, paidPrice: price, currency: "TRY", basketId: String(pay.id),
    paymentGroup: "PRODUCT",
    callbackUrl: `${FN_URL}?cb=iyzico${pay.store ? "&store=" + pay.store : ""}&back=${encodeURIComponent(pay.back || SITE || pay.origin || "")}`,
    enabledInstallments: inst,
    buyer: { id: String(pay.store_id || pay.store || pay.id), name: clean(name, "Müşteri", 50), surname: clean(rest.join(" "), name, 50), gsmNumber: gsm,
      email: clean(buyer.email, "musteri@e-dukkanim.com"), identityNumber: idn.length >= 10 ? idn : "11111111111",
      registrationAddress: addr, ip: /^[\d.:a-f]+$/i.test(ip) ? ip : "85.34.78.112", city, country: "Turkey" },
    billingAddress: addrObj,
    basketItems: [{ id: clean(pay.kind, "siparis", 50), name: clean(pay.desc, "Ödeme", 100), category1: physical ? "Siparis" : "Yazilim", itemType: physical ? "PHYSICAL" : "VIRTUAL", price }],
  };
  if (physical) body.shippingAddress = addrObj;
  const r = await iyziReq(g, "/payment/iyzipos/checkoutform/initialize/auth/ecom", body);
  if (r.status !== "success") {
    console.error("iyzico initialize hata", JSON.stringify({ code: r.errorCode, msg: r.errorMessage, group: r.errorGroup, mode: g.mode }));
    throw new Error(`iyzico (hata kodu ${r.errorCode || "?"}): ${r.errorMessage || "ödeme formu açılamadı"}`);
  }
  return { type: "redirect", url: r.paymentPageUrl };
}
async function iyziCallback(form: URLSearchParams, back: string, store: string) {
  const g = await gateway("iyzico", store || undefined);
  const r = await iyziReq(g, "/payment/iyzipos/checkoutform/auth/ecom/detail", { locale: "tr", token: form.get("token") });
  const pid = r.basketId || r.conversationId;
  let ok = false;
  if (pid) {
    const res = await result(store, pid, "iyzico", r.status === "success" && r.paymentStatus === "SUCCESS", String(r.paymentId || ""), +r.paidPrice || 0, +r.installment || 1, r.errorMessage);
    ok = !!res?.ok;
    if (res?.signup) return Response.redirect(signupBack(back, ok, res.pay_id || pid), 303);
  }
  return Response.redirect(backUrl(back, store, ok), 303);
}

/* ------------------------------ Sipay ------------------------------ */
const sipayBase = (g: any) => g.mode === "test" ? "https://provisioning.sipay.com.tr/ccpayment" : "https://app.sipay.com.tr/ccpayment";
async function sipayToken(g: any) {
  const r = await (await fetch(`${sipayBase(g)}/api/token`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ app_id: g.creds.app_key, app_secret: g.creds.app_secret }) })).json();
  if (r.status_code !== 100 || !r.data?.token) throw new Error("Sipay: " + (r.status_description || "token alınamadı"));
  return r.data.token as string;
}
async function sipayStart(g: any, pay: any, buyer: any) {
  const token = await sipayToken(g), total = money(+pay.charge);
  const [name, ...rest] = String(buyer.name || "Müşteri").split(" ");
  const back = `${FN_URL}?cb=sipay${pay.store ? "&store=" + pay.store : ""}&back=${encodeURIComponent(pay.back || SITE || pay.origin)}`;
  const invoice = { invoice_id: pay.id, invoice_description: pay.desc, total: +total, return_url: back, cancel_url: back,
    items: [{ name: pay.desc, price: +total, quantity: 1, description: pay.desc }],
    bill_email: buyer.email, bill_phone: buyer.phone, bill_address1: buyer.address || "Türkiye", bill_city: buyer.city || "Istanbul", bill_country: "Turkey" };
  const r = await (await fetch(`${sipayBase(g)}/purchase/link`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ merchant_key: g.creds.merchant_key, currency_code: "TRY", name, surname: rest.join(" ") || name, invoice: JSON.stringify(invoice) }) })).json();
  if (!r.link) throw new Error("Sipay: " + (r.status_description || r.message || "ödeme bağlantısı oluşturulamadı"));
  return { type: "redirect", url: r.link };
}
async function sipayStatus(g: any, invoiceId: string) {
  const token = await sipayToken(g);
  const hash_key = await hmacHex(g.creds.app_secret, `${invoiceId}|${g.creds.merchant_key}`);
  return await (await fetch(`${sipayBase(g)}/api/checkstatus`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ merchant_key: g.creds.merchant_key, invoice_id: invoiceId, include_pending_status: true, hash_key }) })).json();
}
async function sipayCallback(params: URLSearchParams, back: string, store: string) {
  const g = await gateway("sipay", store || undefined); const inv = params.get("invoice_id") || "";
  let ok = false;
  if (inv) { // Tarayıcıdan gelen sonuca güvenilmez; durum Sipay'den sunucu tarafında sorgulanır.
    const s = await sipayStatus(g, inv);
    const paid = s.status_code === 100 && (s.transaction_status === "Completed" || s.payment_status === 1 || s.payment_status === "1");
    const res = await result(store, inv, "sipay", paid, String(s.order_no || s.order_id || ""), +(s.total ?? s.amount ?? 0), +(s.installment || 1), s.status_description);
    ok = !!res?.ok;
    if (res?.signup) return Response.redirect(signupBack(back, ok, res.pay_id || inv), 303);
  }
  return Response.redirect(backUrl(back, store, ok), 303);
}

/* Sonuç kaydı: mağaza siparişi mi, platform ödemesi mi */
async function result(store: string, id: string, provider: string, ok: boolean, ref: string, paid: number, inst: number, msg?: string | null) {
  if (store) return await rpc("order_gateway_result", { p_order: id, p_ok: ok, p_ref: ref, p_paid: paid, p_installment: inst, p_msg: msg ?? null });
  const res = await rpc("gateway_result", { p_id: id, p_provider: provider, p_ok: ok, p_ref: ref, p_paid: paid, p_installment: inst, p_msg: msg ?? null });
  // yeni üye ödemesi onaylandı: doğrulama e-postası şimdi gönderilir (hata ödemenin kaydını etkilemez; kullanıcı sayfadan yeniden isteyebilir)
  if (res?.signup && res.ok && !res.applied) {
    try { await fetch(`${SB_URL}/functions/v1/kayit`, { method: "POST", headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" }, body: JSON.stringify({ action: "resend", pay_id: res.pay_id || id, first: true }) }); }
    catch (e) { console.error("kayit e-postası tetiklenemedi", (e as Error).message); }
  }
  return res;
}
const signupBack = (back: string, ok: boolean, pid: string) => `${back.split("#")[0]}#kayit?odeme=${ok ? "ok" : "hata"}&p=${pid}`;
const backUrl = (back: string, store: string, ok: boolean) => store ? `${back}${back.includes("#") ? "&" : "#"}odeme=${ok ? "ok" : "hata"}` : `${back}#panel?odeme=${ok ? "ok" : "hata"}`;

/* ------------------------------ Bağlantı testi ------------------------------ */
async function testGateway(provider: string, storeId?: string) {
  const g = storeId ? { ...(await db(`store_gateways?select=*&store_id=eq.${storeId}`))[0], instOn: false, maxInst: 1 } : await gateway(provider); let ok = false, msg = "";
  if (!g || !g.creds) return { ok: false, msg: "Bilgiler kaydedilmemiş." };
  try {
    if (provider === "paytr") {
      const c = g.creds;
      if (!c.merchant_id || !c.merchant_key || !c.merchant_salt) throw new Error("Mağaza no, anahtar ve gizli anahtar zorunlu.");
      const r = await paytrStart({ ...g, instOn: false }, { id: crypto.randomUUID(), charge: 1, desc: "Baglanti testi", origin: SITE || SB_URL },
        { email: "test@e-dukkanim.com", name: "Test Kullanici" }, "1.1.1.1");
      ok = !!r.url; msg = "PayTR token alındı; bilgiler doğru.";
    } else if (provider === "iyzico") {
      const r = await iyziReq(g, "/payment/bin/check", { locale: "tr", binNumber: "552879" });
      ok = r.status === "success"; msg = ok ? "iyzico kimlik doğrulaması başarılı." : "iyzico: " + (r.errorMessage || "doğrulanamadı");
    } else {
      await sipayToken(g); ok = true; msg = "Sipay token alındı; bilgiler doğru.";
    }
  } catch (e) { msg = (e as Error).message; }
  await db(storeId ? `store_gateways?store_id=eq.${storeId}` : `payment_gateways?provider=eq.${provider}`, { method: "PATCH", body: JSON.stringify({ tested_at: new Date().toISOString(), test_ok: ok, test_msg: msg }) });
  return { ok, msg, mode: g.mode };
}

/* ------------------------------ Yönlendirici ------------------------------ */
export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const url = new URL(req.url), cb = url.searchParams.get("cb");
  try {
    if (cb) {
      const form = req.method === "POST" ? new URLSearchParams(await req.text()) : url.searchParams;
      const back = url.searchParams.get("back") || SITE || "/";
      const store = (url.searchParams.get("store") || "").replace(/[^0-9a-f-]/gi, "");
      if (cb === "paytr") return await paytrCallback(form, store);
      if (cb === "iyzico") return await iyziCallback(form, back, store);
      if (cb === "sipay") return await sipayCallback(new URLSearchParams([...url.searchParams, ...form]), back, store);
      return new Response("bilinmeyen geri bildirim", { status: 400 });
    }
    const b = await req.json();
    if (b.action === "order_start") { // mağaza müşterisi (üye olmayan da olabilir) siparişini öder
      const o = (await db(`orders?select=id,store_id,status,total,data&id=eq.${String(b.order_id).replace(/[^0-9a-f-]/gi, "")}`))[0];
      if (!o || o.status !== "odeme") return json({ error: "Ödenecek sipariş bulunamadı." }, 404);
      const g = await gateway(undefined, o.store_id); const d = o.data || {}; const bl = d.billing || {}; const ad = d.address || {};
      const buyer = { email: d.customer?.email, name: d.customer?.name, phone: d.customer?.phone, address: [ad.adres, ad.ilce, ad.il].filter(Boolean).join(" "), city: ad.il, title: bl.title, taxId: bl.tckn || bl.vkn };
      const back = String(b.back || SITE);
      const P = { id: o.id, charge: +o.total, desc: `Sipariş ${d.no || ""}`.trim(), origin: back, back, store: o.store_id, kind: "siparis",
        okUrl: `${back}#odeme=ok`, failUrl: `${back}#odeme=hata` };
      const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "1.1.1.1";
      const out = g.provider === "paytr" ? await paytrStart(g, P, buyer, ip) : g.provider === "iyzico" ? await iyziStart(g, P, buyer, ip) : await sipayStart(g, P, buyer);
      return json({ ...out, provider: g.provider, mode: g.mode });
    }
    if (b.action === "signup_start") { // yeni üye: mağaza kurulmadan önce paket ödemesi (hesap henüz doğrulanmamış olabilir)
      const pid = String(b.pay_id || "");
      if (!/^[0-9a-f-]{36}$/i.test(pid)) return json({ error: "Geçersiz ödeme numarası." }, 400);
      let s: any;
      try { s = await rpc("signup_pay_begin", { p_pay: pid }); } catch (e) { return json({ error: (e as Error).message }, 404); }
      if (s.paid) return json({ paid: true, pay_id: s.pay_id });
      const back = String(SITE || b.back || "").split("#")[0];
      const g = await gateway();
      const buyer = { email: s.email, name: s.name || s.title || "Müşteri", title: s.title, phone: s.phone, address: s.address, city: s.city, taxId: s.tax_id };
      const P = { id: s.pay_id, charge: +s.amount * 1.2, desc: `e-dukkanim ${s.plan} paketi (${s.cycle === "yillik" ? "yıllık" : "aylık"})`, origin: back, back, kind: "abonelik",
        okUrl: `${back}#kayit?odeme=ok&p=${s.pay_id}`, failUrl: `${back}#kayit?odeme=hata&p=${s.pay_id}` };
      const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "1.1.1.1";
      const out = g.provider === "paytr" ? await paytrStart(g, P, buyer, ip) : g.provider === "iyzico" ? await iyziStart(g, P, buyer, ip) : await sipayStart(g, P, buyer);
      return json({ ...out, provider: g.provider, mode: g.mode, pay_id: s.pay_id });
    }
    const user = await userFrom(req); if (!user?.id) return json({ error: "Oturum gerekli." }, 401);
    if (b.action === "store_test") {
      const st = (await db(`stores?select=id,owner_id&id=eq.${String(b.store_id).replace(/[^0-9a-f-]/gi, "")}`))[0];
      if (!st || st.owner_id !== user.id) return json({ error: "Yetkisiz." }, 403);
      const g = (await db(`store_gateways?select=provider&store_id=eq.${st.id}`))[0];
      return json(await testGateway(g?.provider || "paytr", st.id));
    }
    if (b.action === "test") {
      if (!(await isAdmin(user.id))) return json({ error: "Yetkisiz." }, 403);
      return json(await testGateway(b.provider));
    }
    if (b.action === "start") {
      const pay = (await db(`payments?select=*&id=eq.${b.payment_id}`))[0];
      if (!pay || pay.status !== "bekliyor" || pay.method !== "kart") return json({ error: "Ödeme kaydı bulunamadı." }, 404);
      const st = (await db(`stores?select=id,owner_id,slug,tax_id,pub&id=eq.${pay.store_id}`))[0];
      if (!st || st.owner_id !== user.id) return json({ error: "Yetkisiz." }, 403);
      const co = st.pub?.company || {};
      const buyer = { email: user.email, name: co.owner || co.title || "Müşteri", title: co.title, phone: co.phone, address: co.address, city: co.city, taxId: st.tax_id };
      const desc = pay.kind === "tema" ? `Tema: ${pay.theme}` : `e-dukkanim ${pay.plan} paketi (${pay.cycle === "yillik" ? "yıllık" : "aylık"})`;
      const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "1.1.1.1";
      const g = await gateway(); const P = { ...pay, desc, charge: +pay.amount * 1.2, origin: String(b.origin || SITE) };
      const out = g.provider === "paytr" ? await paytrStart(g, P, buyer, ip) : g.provider === "iyzico" ? await iyziStart(g, P, buyer, ip) : await sipayStart(g, P, buyer);
      return json({ ...out, provider: g.provider, mode: g.mode });
    }
    return json({ error: "Geçersiz işlem." }, 400);
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
}
if (typeof Deno !== "undefined" && typeof (Deno as any).serve === "function") (Deno as any).serve(handler);
