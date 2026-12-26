#!/usr/bin/env bash
# Yayın öncesi kontrol (GitHub Actions'ta, sunucuya bağlanmadan önce). Herhangi biri başarısızsa yayın BAŞLAMAZ.
# Kullanım: bash deploy/on_kontrol.sh <çıktı_klasörü>   → <çıktı>/liste.txt, <çıktı>/manifest.sha256
set -euo pipefail
OUT="${1:?çıktı klasörü}"; mkdir -p "$OUT"; REF="${EDK_SUPABASE_REF:-mfubobxdbyhbuhgxfvav}"
hata(){ echo "::error::$*"; echo "ÖN KONTROL BAŞARISIZ: $*" >&2; exit 1; }
bash deploy/site_dosyalari.sh . > "$OUT/liste.txt"
n=$(wc -l < "$OUT/liste.txt"); [ "$n" -ge 10 ] || hata "yalnızca $n site dosyası bulundu"
for f in index.html hakkimizda/index.html fiyatlar/index.html sss/index.html blog-sablon.html; do grep -qx "$f" "$OUT/liste.txt" || hata "$f eksik"; done
# 1) Doğru Supabase projesi, test izi yok
grep -q "https://$REF.supabase.co" index.html || hata "index.html canlı Supabase projesini ($REF) kullanmıyor"
if xargs -d '\n' grep -lE '127\.0\.0\.1|localhost:54|localtest|sb\.local|MOCK_CONFIRM' < "$OUT/liste.txt" 2>/dev/null | grep .; then hata "test adresi/anahtarı izi"; fi
# 2) Gizli bilgi izi yok (service role / secret anahtar, özel anahtar, PayTR anahtarı)
if xargs -d '\n' grep -lE 'sb_secret_[A-Za-z0-9]{6}|"role"\s*:\s*"service_role"|-----BEGIN [A-Z ]*PRIVATE KEY|merchant_(key|salt)["'"'"']?\s*[:=]\s*["'"'"'][A-Za-z0-9]{8,}' < "$OUT/liste.txt" 2>/dev/null | grep .; then hata "gizli bilgi izi"; fi
# 3) Her HTML sayfasındaki ana betiğin JavaScript söz dizimi
python3 - "$OUT/liste.txt" <<'PY'
import re, subprocess, sys, tempfile
bad = []
for f in open(sys.argv[1]).read().split():
    if not f.endswith('.html'): continue
    s = open(f, encoding='utf-8').read(); scr = re.findall(r'<script>(.*?)</script>', s, re.S)
    if not scr: continue
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as t: t.write(max(scr, key=len))
    r = subprocess.run(['node', '--check', t.name], capture_output=True, text=True)
    print(('TAMAM ' if r.returncode == 0 else 'HATA  ') + f)
    if r.returncode: bad.append(f + ': ' + r.stderr[:300])
if bad: print('::error::JavaScript söz dizimi hatası: ' + ' | '.join(bad)); sys.exit(1)
PY
# 4) Manifest (sunucuda ve yayın sonrası doğrulama için)
xargs -d '\n' sha256sum < "$OUT/liste.txt" > "$OUT/manifest.sha256"
echo "ÖN KONTROL TAMAM · $n dosya"
