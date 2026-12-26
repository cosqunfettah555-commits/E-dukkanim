#!/usr/bin/env bash
# Yayın sonrası kontrol (GitHub Actions'ta, internet üzerinden — gerçek ziyaretçinin gördüğü site).
# Kullanım: bash deploy/sonra_kontrol.sh <alan_adı> <commit> <liste.txt> [<manifest.sha256>]
# Ortam: EK_ADRESLER="https://ornek.e-dukkanim.com/ https://ozelalan.com/"  (wildcard ve özel alan adı örnekleri)
#        EDK_OZET_KONTROL=1  → sayfaların bayt bayt aynı sunulduğunu da denetle (araya sayfa değiştiren bir CDN girmiyorsa)
set -uo pipefail
D="${1:?alan adı}"; C="${2:?commit}"; L="${3:?liste}"; M="${4:-}"; REF="${EDK_SUPABASE_REF:-mfubobxdbyhbuhgxfvav}"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; sorun=0
bak(){ echo "$1"; }; kotu(){ echo "::error::$1"; echo "SORUN: $1"; sorun=$((sorun+1)); }
PR="${EDK_KONTROL_PROTO:-https}"; al(){ curl -sS -L --max-time 30 -H 'Cache-Control: no-cache' -o "$T/g" -w '%{http_code}' "$1" 2>"$T/e" || echo 000; }
# 1) Sunucu yeni sürümü mü veriyor? (önbellek için birkaç deneme)
ok=0; for i in 1 2 3 4 5 6; do c=$(al "$PR://$D/yayin.json?v=$C"); grep -q "\"commit\":\"$C\"" "$T/g" 2>/dev/null && { ok=1; break; }; sleep 5; done
[ $ok = 1 ] && bak "TAMAM sürüm: yayin.json → $C" || kotu "yayin.json yeni commit'i göstermiyor (HTTP $c)"
# 2) Sayfalar
grep -E '^(index\.html|[^/]+/index\.html)$' "$L" | while IFS= read -r f; do
  u="$PR://$D/${f%index.html}"; c=$(al "$u?v=$C")
  if [ "$c" != 200 ]; then echo "SAYFA_KOTU $u HTTP $c"; continue; fi
  grep -q "https://$REF.supabase.co" "$T/g" && grep -q 'musteri-giris' "$T/g" || { echo "SAYFA_KOTU $u içerik beklenen gibi değil"; continue; }
  if [ "${EDK_OZET_KONTROL:-0}" = 1 ] && [ -n "$M" ]; then
    b=$(grep "  $f\$" "$M" | cut -d' ' -f1); [ "$(sha256sum < "$T/g" | cut -d' ' -f1)" = "$b" ] || { echo "SAYFA_KOTU $u sunulan dosya depodakinden farklı"; continue; }
  fi
  echo "SAYFA_TAMAM $u"
done > "$T/sayfa"
cat "$T/sayfa"; k=$(grep -c '^SAYFA_KOTU' "$T/sayfa" || true); [ "$k" = 0 ] || kotu "$k sayfa kontrolü başarısız"
# 3) Diğer dosyalar
for p in sitemap.xml robots.txt logo.png; do c=$(al "$PR://$D/$p?v=$C"); [ "$c" = 200 ] && bak "TAMAM /$p" || kotu "/$p HTTP $c"; done
# 4) Mağaza alt alan adı ve özel alan adı örnekleri (aynı uygulama sunulmalı)
for u in ${EK_ADRESLER:-}; do c=$(al "$u"); if [ "$c" = 200 ] && grep -q "https://$REF.supabase.co" "$T/g"; then bak "TAMAM $u"; else kotu "$u HTTP $c veya içerik beklenen gibi değil"; fi; done
[ $sorun = 0 ] && { echo "YAYIN SONRASI KONTROL TAMAM"; exit 0; } || { echo "YAYIN SONRASI KONTROL: $sorun sorun"; exit 1; }
