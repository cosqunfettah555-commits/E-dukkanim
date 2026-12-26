# e-Dükkanım · kaynak/cikti/ (yeni derleme) ile depo kökündeki site dosyalarını karşılaştırır. Hiçbir dosyayı değiştirmez.
# Her derlemede kendiliğinden değişen kısımlar ayrıca gösterilir:
#   sitemap.xml  → <lastmod> derleme günü          logo.png, og-image.jpg → tarayıcı ekran görüntüsü
import hashlib, os, re, sys
K = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.dirname(K); OUT = os.path.join(K, 'cikti')
if not os.path.isdir(OUT): sys.exit('Önce: bash kaynak/derle.sh')
h = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
derlenen = sorted(os.path.relpath(os.path.join(d, f), OUT) for d, _, fs in os.walk(OUT) for f in fs if not f.startswith('.tezgah'))
sorun = 0
for f in derlenen:
    a, b = os.path.join(OUT, f), os.path.join(KOK, f)
    if not os.path.exists(b): print(f'YENİ      {f} (depoda yok)'); sorun += 1; continue
    if h(a) == h(b): print(f'AYNI      {f}'); continue
    if f == 'sitemap.xml':
        n = lambda p: re.sub(r'<lastmod>[^<]*</lastmod>', '<lastmod>*</lastmod>', open(p, encoding='utf-8').read())
        print(('AYNI*     ' if n(a) == n(b) else 'FARKLI    ') + f + ('  (yalnızca tarih)' if n(a) == n(b) else '')); sorun += n(a) != n(b); continue
    if f in ('logo.png', 'og-image.jpg'):
        print(f'GÖRSEL    {f}  (ekran görüntüsü; boyut {os.path.getsize(a)} / {os.path.getsize(b)} bayt — gözle kontrol)'); continue
    sa, sb = open(a, encoding='utf-8', errors='replace').read(), open(b, encoding='utf-8', errors='replace').read()
    i = next((k for k in range(min(len(sa), len(sb))) if sa[k] != sb[k]), min(len(sa), len(sb)))
    print(f'FARKLI    {f}  (ilk fark {i}. karakterde)\n   derleme: {sa[max(0, i-60):i+80]!r}\n   depo   : {sb[max(0, i-60):i+80]!r}'); sorun += 1
kok_site = [f for f in ['index.html', 'blog-sablon.html', 'blog.php', 'sitemap.xml', 'logo.png', 'og-image.jpg'] + [d + '/index.html' for d in os.listdir(KOK) if os.path.isfile(os.path.join(KOK, d, 'index.html'))] if os.path.exists(os.path.join(KOK, f))]
for f in sorted(set(kok_site) - set(derlenen)): print(f'DERLENMEDİ {f} (depoda var, derleme üretmedi)'); sorun += 1
print('\nSONUÇ:', 'derleme depodaki site ile aynı' if sorun == 0 else f'{sorun} fark var')
sys.exit(1 if sorun else 0)
