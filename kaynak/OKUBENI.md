# Kaynak dosyalar ve derleme

Depo kökündeki site dosyaları (`index.html`, alt sayfalar, `blog-sablon.html` …) bu klasördeki kaynaklardan derlenir.
**Derleme canlı siteyi değiştirmez:** sonuç yalnızca `kaynak/cikti/` klasörüne yazılır ve bu klasör git'e girmez.
Kök dosyalar yalnızca bir Pull Request ile, bilerek güncellenir.

## İçerik

| Yol | Ne |
|---|---|
| `tezgah_v91.html` | Derlemenin başladığı temel dosya |
| `patch5/v*.js`, `patch5/v*.css` | Sırayla eklenen parçalar (hangi parçaların hangi sırayla ekleneceği `patch5/stitch13.py`, `stitch14.py`, `stitch15.py` içinde) |
| `patch5/build.sh` | Parçaları birleştirir ve JavaScript söz dizimini denetler |
| `patch5/pack.py` | Canlı paketi üretir: Supabase adresi ve **herkese açık** anahtar gömülür, 8 sayfa önceden çizilir, `sitemap.xml`, `logo.png`, `og-image.jpg`, `blog-sablon.html`, `blog.php` |
| `patch5/server/blog.php` | Blog sayfası (sunucu tarafı) |
| `derle.sh` | Yukarıdakileri geçici bir klasörde çalıştırır, sonucu `kaynak/cikti/`'ye koyar |
| `karsilastir.py` | `kaynak/cikti/` ile depo kökündeki dosyaları karşılaştırır (hiçbir dosyayı değiştirmez) |

`patch5/` içindeki eski sürüm dosyalarından bazıları (ör. `v5.js`–`v12.js`) artık derlemeye girmez. Bunlar temel dosyaya zaten işlenmiş halleriyle tarih için duruyor.
Hangi dosyaların kullanıldığını `stitch1*.py` listeleri belirler.
Kökteki `.htaccess`, `robots.txt`, `robots.php`, `sitemap.php`, `edk-alanadi.json` derlenmez; elle yönetilir.

## Kullanım

Gerekenler: `python3`, `node`, Python Playwright ve Google Chrome (`/usr/bin/google-chrome`; sayfaları önceden çizmek için).

```bash
bash kaynak/derle.sh          # → kaynak/cikti/
python3 kaynak/karsilastir.py # → her dosya için AYNI / FARKLI
```

Her derlemede kendiliğinden değişebilenler: `sitemap.xml` içindeki tarih (`<lastmod>`) ve ekran görüntüsü olan `logo.png` ile `og-image.jpg`.
`karsilastir.py` bunları ayrıca gösterir.

## Değişiklik yaparken

1. Değişikliği kaynakta yapın (ilgili `patch5/v*.js` dosyası ya da `tezgah_v91.html`).
2. `derle.sh` + `karsilastir.py` ile yalnızca beklenen dosyaların değiştiğini görün.
3. `kaynak/cikti/` içindeki dosyaları köke kopyalayın; kaynak ve çıktıyı aynı Pull Request'e koyun.

Sitede doğrudan `index.html` üzerinde yapılan bir düzenleme kaynağa da işlenmezse bir sonraki derlemede kaybolur.

## Güvenlik

Bu klasörde gizli anahtar, şifre, token, veritabanı yedeği ya da kişisel yapılandırma yoktur.
- `pack.py` yalnızca Supabase **herkese açık (publishable)** anahtarını gömer ve gizli anahtar izi bulursa durur.
- Kaynaktaki `DEMO_OWNER` / `DEMO_CUST` bilgileri yalnızca tarayıcıdaki demo modunda (`?demo=1`) çalışan örnek hesaplardır. Supabase'de karşılıkları yoktur.
