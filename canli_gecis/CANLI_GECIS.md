# e-Dükkanım v48 · Canlıya güvenli geçiş — uygulama sırası

Bu araçlar canlı sisteme **sizin bilgisayarınızdan / VPS'inizden** uygulanır. Her adım bir öncekinin başarı işaretini
arar; işaret yoksa veya bir kontrol başarısızsa **durur ve hiçbir şey değiştirmez**. Gizli değerler ekrana yazılmaz.

Gerekenler (SQL: `supabase/sql/`, fonksiyonlar: `supabase/functions/`): Supabase CLI (`supabase login` yapılmış), `psql` + `pg_dump` (sunucu sürümü kadar yeni; Supabase için 15 veya 17),
`openssl`, `curl`. Depoyu indirin (`git clone`) ve **depo kökünde** çalışın; betikler v48 paket klasöründe de çalışır. VPS'e giden dosyalar depo kökündeki site dosyalarıdır; `supabase/`, `canli_gecis/`, `.git` ve `.md` dosyaları gönderilmez. Tüm adımlar **aynı gün** yapılmalı (yedek klasörü tarihlidir).

| # | Komut | Ne yapar | Başarı ölçütü |
|---|---|---|---|
| 1 | `bash canli_gecis/supabase_gecis.sh kontrol` | Hedef proje `mfubobxdbyhbuhgxfvav` mı; paketteki site aynı projeyi mi kullanıyor; test izi var mı; canlı şema ön kontrolü (salt okunur) | `KONTROL TAMAM` — **DUR/İNCELE çıkarsa `on_kontrol.csv`'yi bana gönderin** |
| 2 | `sudo bash canli_gecis/vps_gecis.sh kontrol` | Nginx'ten gerçek site kökünü bulur, canlı `index.html`'in aynı projeyi kullandığını doğrular | `KONTROL TAMAM · kök: …` |
| 3 | `bash canli_gecis/supabase_gecis.sh yedek` | Tam veritabanı yedeği (`pg_dump`), tüm fonksiyon kaynakları, secret **adları** | `YEDEK TAMAM` |
| 4 | `sudo bash canli_gecis/vps_gecis.sh yedek` | Site kökünün tam kopyası + `/etc/nginx` | `YEDEK TAMAM` |
| 5 | `bash canli_gecis/supabase_gecis.sh secrets` | `LOGIN_PEPPER` yoksa 32 bayt üretir; varsa dokunmaz. `RESEND_API_KEY`, `MAIL_FROM` korunur | `SECRETS TAMAM` |
| 6 | `bash canli_gecis/supabase_gecis.sh fonksiyon` | Yalnızca 5 fonksiyon (`--no-verify-jwt`); `kayit`, `odeme`, `alanadi` sürümlerinin değişmediğini doğrular | `FONKSİYON TAMAM` |
| 7 | `bash canli_gecis/supabase_gecis.sh sql01` | `01_temel.sql` tek işlemde; hata olursa tamamı geri alınır | `01_temel.sql TAMAM` |
| 8 | `bash canli_gecis/supabase_gecis.sh sql02` | `02_bilet.sql` + canlı fonksiyon denemesi (olmayan hesap → genel hata) | `02_bilet.sql TAMAM` ve iki "doğru" satırı |
| 9 | `sudo bash canli_gecis/vps_gecis.sh yukle` | Site dosyalarını (yüklenen liste `yuklenen.liste`'de) köke yazar; **hiçbir dosya silinmez**, sahiplik/izin korunur, kopya doğrulanır | `YÜKLEME TAMAM` |
| 10 | Aşağıdaki **canlı testler 1–12** | Elle, tarayıcıda | Hepsi geçti |
| 11 | `touch ~/edk-v48-yedek/<tarih>/CANLI_TEST_ONAY` ve `bash canli_gecis/supabase_gecis.sh sql03` | Müşterinin doğrudan tablo erişimini kapatır | `03_rls.sql TAMAM` |
| 12 | Canlı testler 7, 8, 9, 11, 12, 13 tekrar + `bash canli_gecis/supabase_gecis.sh sonra` | Son kontrol | `HATA yok` |

7–8 arası eski site çalışmaya devam eder; yalnızca **VKN/TCKN ile giriş** 9. adıma kadar çalışmaz (e-posta ile giriş çalışır).
Bu yüzden 7 → 9 arası bekletmeden yapılmalı.

## Canlı veriye etkisi (önceden bilin)

- Hiçbir satır silinmez, hiçbir mevcut değer değiştirilmez. Yalnızca yeni tablolar, yeni sütunlar ve fonksiyonlar eklenir.
- `customers` tablosuna eklenen `consent_state` sütunu mevcut satırlarda **`yeniden_onay`** değeriyle başlar. Mevcut bir müşteri
  bir sonraki girişinde KVKK onay penceresini görür ve onaylayınca devam eder; geçmiş siparişleri ve bilgileri yerinde kalır.
- `marketing_consents`: mevcut satırlara dokunulmaz (`granted` değerleri aynı kalır). Yeni eklenen izinler yeni kurallarla yazılır.
- Mevcut fonksiyonlardan yalnızca `customers_sync` (TCKN eşitleme tetikleyicisi) genişletilir: aynı işi yapar, ek olarak
  **değişen** TCKN'yi doğrular. Ön kontrol, canlıdaki sürüm depodakinden farklıysa durdurur.
- Ön kontrol, güvenlik tanımlı fonksiyonların sahibinin satır güvenliğini aşabildiğini de doğrular; aşamıyorsa 03 sipariş
  yazımını bozabileceği için durdurur.

## Canlı testler

Gerçek bir test mağazası ve iki gerçek e-posta adresi kullanın (A ve B mağazası; mümkünse biri özel alan adlı).

| # | Test | Nasıl | Beklenen |
|---|---|---|---|
| 1 | Sahip e-posta ile giriş | `e-dukkanim.com/#giris` | Panel açılır, siparişler görünür |
| 2 | Sahip VKN/TCKN ile giriş | Aynı ekranda numara + şifre | Panel açılır; yanlış şifrede "Giriş bilgileri hatalı" (e-posta görünmez) |
| 3 | Yeni müşteri kaydı | `a-magaza.e-dukkanim.com` › Üye ol | "E-posta adresinizi doğrulayın" ekranı; F12 › Local Storage'da `edk_sb_c_…` **yok** |
| 4 | Doğrulama bağlantısı doğru mağazaya | Gelen e-postadaki bağlantı | `a-magaza…/#musteri-dogrula=…` adresine gider, "doğrulandı" ekranı; adres çubuğu temizlenir |
| 5 | Müşteri girişi | Çıkış → giriş | Oturum açılır; Local Storage'da yalnızca `edk_bt_a-magaza` |
| 6 | Yeni cihaz kodu | Başka tarayıcıdan giriş | 6 haneli kod e-postası; kodla giriş |
| 7 | Yalnızca kendi siparişleri | Hesabım › Siparişler | Yalnızca kendi siparişi |
| 8 | Başka mağaza yalıtımı | Aynı tarayıcıda `b-magaza…` › Hesabım; ayrıca komut: `curl -s "https://mfubobxdbyhbuhgxfvav.supabase.co/rest/v1/customers?select=*" -H "apikey: <publishable key>"` | B'de oturum yok; curl `[]` veya "permission denied" |
| 9 | Fatura indirme | Sahip faturayı yükler → müşteri Hesabım › Fatura | PDF iner |
| 10 | PayTR | Sepet › kartla öde | PayTR sayfası açılır; test kipinde ödeme tamamlanır, sipariş "ödendi" olur |
| 11 | Sahip kendi siparişleri | Panel › Siparişler | Test siparişi görünür, müşteri listede |
| 12 | Süper yönetici | `#admin-login` | Panel açılır, mağazalar listelenir |
| 13 | Özel alan adı + wildcard | Özel alan adlı mağaza ve `xxx.e-dukkanim.com` | İkisi de açılır, ürünler görünür |
| 14 | Mevcut kayıtlar | `supabase_gecis.sh sonra` "Sayı" satırları ↔ `on_kontrol.csv` | Hiçbir sayı azalmamış |

## Bir şey ters giderse

1. Hatanın kapsamını belirleyin (tek mağaza mı, tüm siteler mi; ödeme mi, giriş mi).
2. **Site kaynaklı ise:** `sudo bash canli_gecis/vps_gecis.sh geri` (yedekteki site dosyalarını geri yazar ve özetle doğrular; veritabanına dokunmaz; v48 ile yeni eklenen dosya olursa yerinde kalır, zararsızdır).
   Bu durumda müşteri hesapları ve VKN ile giriş çalışmaz; sepet, misafir siparişi, PayTR, sahip ve yönetici çalışır.
3. 03 uygulandıktan sonra eski siteye dönüldüyse ve müşteri hesapları da şartsa: `geri_donus/tam_geri.sql` yalnızca
   acil durumda ve bana danışarak (açıkları yeniden açar; veri silmez).
4. Veritabanı yedeği: `~/edk-v48-yedek/<tarih>/veritabani.dump` (`pg_restore` ile; geri yüklemeyi birlikte planlayalım,
   otomatik geri yükleme yapılmaz — yedekten sonraki siparişler kaybolur).

## Bana geri gönderin

- `on_kontrol.csv` (DUR/İNCELE varsa adım 1'de)
- Her `… TAMAM` / `DUR:` satırı (`islem.log` ve `vps.log` — bu dosyalarda gizli değer yoktur)
- Canlı test tablosunun sonuçları

Bunlarla son raporu (proje referansı, yedek, migration'lar, fonksiyonlar, dosyalar, RLS, testler, çözülmemiş sorunlar) hazırlarım.
