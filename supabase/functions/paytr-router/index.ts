
// e-Dükkanım / Baskimatik ortak PayTR bildirim yönlendiricisi
// Edge Function: paytr-router
//
// Bu fonksiyon PayTR bildirimlerini merchant_oid üzerinden
// doğru Supabase projesine yönlendirir.
//
// Gerekli secrets:
// BASKIMATIK_CALLBACK_URL
// EDUKKANIM_CALLBACK_URL
//
// Deploy: JWT doğrulaması KAPALI olmalı.

const BASKIMATIK_URL = Deno.env.get("BASKIMATIK_CALLBACK_URL") || "";
const EDUKKANIM_URL = Deno.env.get("EDUKKANIM_CALLBACK_URL") || "";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function plain(text: string, status = 200) {
  return new Response(text, {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function validEndpoint(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".supabase.co")
    );
  } catch {
    return false;
  }
}

function getDestination(merchantOid: string): string | null {
  // Baskimatik siparişleri BM ile başlar.
  if (/^BM[0-9]+[a-f0-9]+$/i.test(merchantOid)) {
    return BASKIMATIK_URL;
  }

  // e-Dükkanım UUID'leri tireleri kaldırılmış 32 karakterdir.
  if (/^[a-f0-9]{32}$/i.test(merchantOid)) {
    return EDUKKANIM_URL;
  }

  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return plain("Method Not Allowed", 405);
  }

  if (!BASKIMATIK_URL || !EDUKKANIM_URL) {
    console.error("Callback URL secrets eksik.");
    return plain("Router configuration error", 500);
  }

  if (
    !validEndpoint(BASKIMATIK_URL) ||
    !validEndpoint(EDUKKANIM_URL)
  ) {
    console.error("Callback URL geçersiz.");
    return plain("Invalid callback configuration", 500);
  }

  try {
    // PayTR'nin orijinal form verisini değiştirmeden al.
    const rawBody = await req.text();

    if (!rawBody) {
      return plain("Empty callback", 400);
    }

    const form = new URLSearchParams(rawBody);
    const merchantOid = (form.get("merchant_oid") || "").trim();
    const status = form.get("status") || "";
    const totalAmount = form.get("total_amount") || "";
    const hash = form.get("hash") || "";

    // Gerekli PayTR alanlarını kontrol et.
    if (!merchantOid || !status || !totalAmount || !hash) {
      return plain("Invalid callback parameters", 400);
    }

    // Sipariş numarasına göre hedef projeyi belirle.
    const destination = getDestination(merchantOid);

    if (!destination) {
      console.error("Bilinmeyen merchant_oid:", merchantOid);
      return plain("Unknown merchant_oid", 400);
    }

    console.log("PayTR bildirimi yönlendiriliyor:", {
      merchantOid,
      status,
      destination: destination.includes("paytr-payment")
        ? "Baskimatik"
        : "e-Dükkanım",
    });

    // Orijinal form verisini ilgili Edge Function'a gönder.
    const upstream = await fetch(destination, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Accept": "text/plain",
      },
      body: rawBody,
      signal: AbortSignal.timeout(25000),
    });

    const responseBody = await upstream.text();

    console.log("Hedef callback yanıtı:", {
      merchantOid,
      status: upstream.status,
      response: responseBody.slice(0, 200),
    });

    // Hedef fonksiyonun cevabını PayTR'ye aktar.
    return plain(responseBody, upstream.status);

  } catch (error) {
    console.error("PayTR router hatası:", error);

    return plain("Callback forwarding failed", 500);
  }
});
