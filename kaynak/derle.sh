#!/usr/bin/env bash
# e-Dükkanım · siteyi kaynaktan derler. Sonuç YALNIZCA kaynak/cikti/ klasörüne yazılır;
# depo kökündeki (canlıya giden) dosyalara, VPS'e ve Supabase'e dokunmaz.
# Gerekenler: python3, node, Playwright (python) + Google Chrome (/usr/bin/google-chrome; sayfaları önceden çizmek için).
# Kullanım: bash kaynak/derle.sh        → ardından: python3 kaynak/karsilastir.py
set -euo pipefail
K="$(cd "$(dirname "$0")" && pwd)"; OUT="$K/cikti"
W="$(mktemp -d /tmp/edk-derleme.XXXXXX)"; trap 'rm -rf "$W"' EXIT
# Derleme betikleri /home/claude düzenini bekliyor: geçici bir çalışma klasörüne kopyalanıp yollar oraya çevrilir.
cp -r "$K/patch5" "$K/tezgah_v91.html" "$W/"
sed -i "s#/home/claude#$W#g" "$W"/patch5/*.py "$W"/patch5/build.sh
mkdir -p "$W/out/canli"
bash "$W/patch5/build.sh"
python3 "$W/patch5/pack.py" > "$W/pack.log"
rm -rf "$OUT"; mkdir -p "$OUT"; cp -r "$W/out/canli/." "$OUT/"
cp "$W/tezgah.html" "$OUT/.tezgah_derlenmis.html"   # yapılandırması gömülmemiş ara çıktı (karşılaştırma/inceleme için)
echo "DERLEME TAMAM → $OUT ($(find "$OUT" -type f | wc -l) dosya)"
