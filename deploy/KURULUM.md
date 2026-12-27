# e-dukkanim.com · Onaylı yayın sistemi — kurulum ve kullanım

## Nasıl çalışır

1. Geliştirme ayrı bir dalda yapılır ve Pull Request olarak açılır. Bu aşamada canlıya hiçbir şey gitmez.
2. Siz PR'ı inceleyip **main**'e birleştirirsiniz (1. onay: kod).
3. GitHub Actions **ön kontrolü** çalıştırır. Bu aşamada sunucuya bağlanılmaz. Kontrol edilenler:
   - site dosyalarının listesi;
   - canlı Supabase projesinin doğru olması (`mfubobxdbyhbuhgxfvav`);
   - test adresi ve gizli anahtar izi olmaması;
   - her sayfanın JavaScript söz dizimi.
4. **"canli" ortamı onayı** (2. onay: yayın): GitHub, Actions sayfasında "Review deployments" düğmesiyle sizin onayınızı bekler. Onaylamadıkça sunucuya bağlanılmaz.
5. Sunucuda sırasıyla:
   - dosyaların aktarım sırasında bozulmadığı kontrol edilir;
   - **site kökünün tam yedeği** alınır;
   - yalnızca site dosyaları yazılır; hiçbir dosya silinmez, sunucuya ait diğer dosyalar korunur;
   - yazılan her dosya özetiyle doğrulanır.
6. **Yayın sonrası kontrol** internet üzerinden yapılır (gerçek ziyaretçinin gördüğü site). Kontrol edilenler:
   - `yayin.json` yeni commit'i gösteriyor mu;
   - 8 sayfa açılıyor ve uygulamayı içeriyor mu;
   - `sitemap.xml`, `robots.txt`, `logo.png`;
   - isterseniz bir mağaza alt alan adı ve bir özel alan adı.
7. Kontrol başarısızsa **otomatik olarak önceki sürüme dönülür** ve iş "başarısız" görünür.

**Supabase, SQL ve Edge Function'lar** (`supabase/`) bu sistemle **hiçbir zaman** yayınlanmaz. Bu dosyaları değiştiren PR'larda bir uyarı görünür; uygulamaları ayrıca sizin onayınızla, elle yapılır.
`kaynak/`, `canli_gecis/` ve `.md` dosyalarındaki değişiklikler yayın başlatmaz.

## Bir kez yapılacak kurulum

### 1. Sunucuda yayın kullanıcısı (VPS, sudo ile — bir kez)

```bash
sudo adduser --disabled-password --gecos "" edk-yayin
# Site kökü: Nginx yapılandırmanızdaki "root" (ör. /var/www/e-dukkanim). Önce bir yedek alın:
sudo tar -C /var/www -czf /root/e-dukkanim-yayin-oncesi-$(date +%F).tgz e-dukkanim
# Yayın kullanıcısı site köküne yazabilsin, Nginx/PHP okumaya devam etsin:
sudo chown -R edk-yayin:www-data /var/www/e-dukkanim
sudo find /var/www/e-dukkanim -type d -exec chmod 2755 {} \;
sudo find /var/www/e-dukkanim -type f -exec chmod 0644 {} \;
echo 'EDK_SITE_KOK=/var/www/e-dukkanim' | sudo tee /etc/edk-yayin.conf
```

ACL ile yetki vermek de olur (`chown` yerine):
`sudo setfacl -R -m u:edk-yayin:rwX /var/www/e-dukkanim && sudo setfacl -R -d -m u:edk-yayin:rwX /var/www/e-dukkanim`.
Hangi yol seçilirse seçilsin `/etc/edk-yayin.conf` dosyası **zorunludur**: yayın betiği site kökünü buradan okur.

Yayın kullanıcısına sudo yetkisi **verilmez**. Bu kullanıcı yalnızca site köküne ve kendi `~/edk-yayin` klasörüne (yedekler) yazabilir.
`EDK_YEDEK_SAYI=15` satırı eklenirse son 15 yedek saklanır (varsayılan değer de 15).

### 2. Yalnızca bu iş için SSH anahtarı (kendi bilgisayarınızda)

```bash
ssh-keygen -t ed25519 -N "" -C "github-edk-yayin" -f edk-yayin-anahtar
# edk-yayin-anahtar.pub içeriğini sunucuda /home/edk-yayin/.ssh/authorized_keys dosyasına ekleyin (chmod 600, sahibi edk-yayin)
ssh-keyscan -p 22 SUNUCU_ADRESI > bilinen_sunucu.txt   # sunucunun parmak izini kendi sunucunuzla karşılaştırın
```

### 3. GitHub Secrets (Settings › Secrets and variables › Actions › **Secrets**)

| Ad | Değer |
|---|---|
| `VPS_HOST` | sunucu adresi (IP veya alan adı) |
| `VPS_PORT` | SSH portu (22 ise eklemeyin) |
| `VPS_USER` | `edk-yayin` |
| `VPS_SSH_KEY` | `edk-yayin-anahtar` dosyasının **tamamı** (özel anahtar) |
| `VPS_KNOWN_HOSTS` | `bilinen_sunucu.txt` içeriği (sahte sunucuya bağlanmayı önler) |

Özel anahtar dosyasını Secrets'a girdikten sonra bilgisayarınızdan silin. Depo herkese açık olduğu için anahtarı, şifreyi veya sunucu adresini **asla** bir dosyaya yazmayın.

İsteğe bağlı değişkenler (aynı sayfada **Variables**):

| Ad | Örnek | Anlamı |
|---|---|---|
| `EK_ADRESLER` | `https://ornek.e-dukkanim.com/ https://ornekmagaza.com/` | Yayın sonrası bunlar da açılmalı (wildcard + özel alan adı) |
| `EDK_OZET_KONTROL` | `1` | Sayfaların depodakiyle bayt bayt aynı sunulduğunu da denetle. Cloudflare gibi sayfayı değiştiren bir ara katman varsa açmayın. |

### 4. Onay kapısı (Settings › Environments › **New environment** › `canli`)

- **Required reviewers:** kendiniz. Onay vermediğiniz hiçbir yayın sunucuya bağlanamaz.
- **Deployment branches:** "Selected branches" › yalnızca `main`.
- Secrets'ı isterseniz depo yerine yalnızca bu ortama da tanımlayabilirsiniz (daha sıkı).

### 5. Ana şalteri açın (en son)

1–4 bitince Settings › Variables'a `YAYIN_ACIK` = `evet` ekleyin. Bu değişken yokken iş akışı yalnızca ön kontrolü çalıştırır, **sunucuya hiç bağlanmaz**. Bu PR birleştiğinde de böyle olur.
Yayını durdurmak için değeri silmeniz ya da değiştirmeniz yeterli.

### 6. main dalını koruyun (Settings › Branches › Add rule › `main`)

"Require a pull request before merging" seçeneğini açın. Böylece main'e doğrudan kod gönderilemez.

## Kullanım

| İş | Nasıl |
|---|---|
| Yayınlamak | PR'ı main'e birleştirin → Actions › "Canlı yayın" › **Review deployments › Approve** |
| Elle yeniden yayın | Actions › "Canlı yayın" › Run workflow › `yayinla` |
| Sunucu bağlantı testi | Actions › "Canlı yayın" › Run workflow › `baglanti` (onay ister; salt okunur, ana şalterden bağımsız) |
| Elle geri dönmek | Actions › "Canlı yayın" › Run workflow › `geri` (onay ister) — son yayından önceki yedeğe döner |
| Sunucuda durum | `sudo -u edk-yayin EDK_SITE_KOK=/var/www/e-dukkanim bash ~edk-yayin/edk-yayin/sunucu.sh durum` |
| Daha eski bir yedeğe dönmek | sunucuda: `… sunucu.sh geri 20261227-101500-<commit>` (yedek adları `durum` çıktısında) |

## Bilmeniz gerekenler

- **İlk kurulumda alt sayfalar değişebilir.** İlk yayın, main'deki site dosyalarını sunucuya yazar. Canlıdaki dosyalar main'den farklıysa (ör. sunucuda elle değiştirilmişse) bu farklar ilk yayında main'deki haliyle değişir. Önceki hal yedekte kalır.
- **Geri dönüş yalnızca site dosyalarını kapsar**; veritabanını geri almaz. Veritabanı değişiklikleri bu sistemin dışındadır.
- **Bu sistem gerçek sunucuda henüz denenmedi.** Betikler yerel bir benzetimde denendi:
  - yayın ve yayın sonrası kontrol;
  - kontrol başarısız olunca geri dönüş;
  - kurcalanmış dosyanın, kök dışına yazmaya çalışan yolun ve aynı anda iki yayının reddedilmesi.

  İlk gerçek yayından önce sunucuda `durum` komutunu ve elle bir `yayinla` denemesini birlikte yapmanızı öneririm.

## Site doğrulama kodları (ETBİS, Google) — sunucuda isteğe bağlı tek ayar

Satıcı panelinde (**Alan Adı ve Site › ETBİS kaydı ve site doğrulama kodları**) veya süper yönetici panelinde (**Şirket bilgileri ve sözleşmeler**) yapıştırılan kod, sayfa açılınca tarayıcıda otomatik eklenir. JavaScript çalıştırmayan doğrulama botlarının da kodu görmesi için ana sayfa `dogrulama.php` üzerinden sunulabilir. Bu dosya `index.html`'i okur, kodu `<head>` ve alt bilgiye ekleyip döndürür. Supabase'e ulaşamazsa sayfayı kodsuz olarak yine gösterir.

Etkinleştirmek için Nginx site yapılandırmasındaki `server { … }` bloğuna (PHP zaten `blog.php` için çalışıyor) şu satırı ekleyin:

```nginx
location = / { try_files /dogrulama.php =404; }
```

Ardından `sudo nginx -t && sudo systemctl reload nginx` komutunu çalıştırın. Bu satırın eklendiği yerde PHP'yi işleyen `location ~ \.php$` kuralı da etkin olmalıdır (blog.php ile aynı kural).

Kontrol: `curl -s https://e-dukkanim.com/ | grep -i '<meta name'` komutu panelde girilen meta etiketini göstermelidir.

Geri almak için eklenen satırı silip Nginx'i yeniden yükleyin. Bu ayar yapılmazsa site eskisi gibi çalışır.
