#!/usr/bin/env bash
# e-Dükkanım v48 · Supabase tarafı canlı geçiş — adım adım, her adım bir öncekinin başarısını kontrol eder.
# Çalıştığı yer: Supabase CLI + psql + pg_dump kurulu bir bilgisayar (VPS olabilir).
# Kullanım (depo kökünde (v48 paket klasöründe de çalışır)):
#   bash canli_gecis/supabase_gecis.sh kontrol      # hedef proje + şema ön kontrolü (salt okunur)
#   bash canli_gecis/supabase_gecis.sh yedek        # veritabanı + fonksiyon kaynakları + secret adları
#   bash canli_gecis/supabase_gecis.sh secrets      # LOGIN_PEPPER yoksa üretir; varsa dokunmaz
#   bash canli_gecis/supabase_gecis.sh fonksiyon    # yalnızca 5 yeni fonksiyon
#   bash canli_gecis/supabase_gecis.sh sql01 | sql02
#   (site dosyaları: vps_gecis.sh · elle canlı testler: CANLI_GECIS.md §5 → sonra: touch <yedek>/CANLI_TEST_ONAY)
#   bash canli_gecis/supabase_gecis.sh sql03
#   bash canli_gecis/supabase_gecis.sh sonra        # salt okunur son kontrol
# Gizli değerler (veritabanı parolası, LOGIN_PEPPER) ekrana ve dosyalara yazılmaz.
set -euo pipefail
REF="mfubobxdbyhbuhgxfvav"                       # canlı proje (canli/index.html ile aynı olmalı)
PK="$(cd "$(dirname "$0")/.." && pwd)"           # paket kökü (v48/)
SITE="$PK"; [ -d "$PK/canli" ] && SITE="$PK/canli"          # site dosyaları: depoda kök, v48 paketinde canli/
SQLD="$PK/supabase/sql"; [ -d "$PK/sql" ] && SQLD="$PK/sql"
FND="$PK/supabase/functions"; [ -d "$PK/functions" ] && FND="$PK/functions"
HARIC=(--exclude-dir=.git --exclude-dir=supabase --exclude-dir=canli_gecis --exclude-dir=nginx --exclude-dir=geri_donus)
GUN="$(date +%F)"; Y="${EDK_YEDEK_KOK:-$HOME/edk-v48-yedek}/$GUN"; mkdir -p "$Y"; chmod 700 "$Y"
LOG="$Y/islem.log"; say(){ echo "[$(date +%T)] $*" | tee -a "$LOG"; }; dur(){ say "DUR: $*"; exit 1; }
need(){ command -v "$1" >/dev/null || dur "$1 kurulu değil"; }

db_url(){   # parolayı sorar; yalnızca bu işlem süresince bellekte durur
  if [ -z "${DB_URL:-}" ]; then
    echo "Supabase › Project Settings › Database › Connection string (URI, 'Session pooler' veya doğrudan, 5432)."
    read -r -s -p "Bağlantı adresi (parola dahil, ekranda görünmez): " DB_URL; echo
  fi
  case "$DB_URL" in *"$REF"*) ;; *) dur "Bağlantı adresi $REF projesine ait değil — yanlış hedef";; esac
  export DB_URL PGCONNECT_TIMEOUT=15
}
psql_ro(){ psql "$DB_URL" -X -q -v ON_ERROR_STOP=1 --csv -f "$1"; }

kontrol(){
  need supabase; need psql
  say "1) Hedef proje"
  supabase projects list -o json > "$Y/projeler.json" 2>>"$LOG" || dur "supabase CLI oturumu yok (supabase login)"
  grep -q "\"$REF\"" "$Y/projeler.json" || dur "Bu hesapta $REF projesi görünmüyor"
  say "   $REF hesapta var"
  say "2) Paketteki site dosyası aynı projeyi mi kullanıyor?"
  n=$(grep -o "https://$REF\.supabase\.co" "$SITE/index.html" | wc -l); [ "$n" -gt 0 ] || dur "canli/index.html $REF kullanmıyor"
  if grep -rqE "127\.0\.0\.1|localhost:54|localtest|sb\.local|MOCK_CONFIRM" "${HARIC[@]}" "$SITE"; then dur "canli/ içinde test adresi/anahtarı var"; fi
  if grep -rqE "sb_secret_[A-Za-z0-9]{6}|service_role\"\s*:" "${HARIC[@]}" "$SITE"; then dur "canli/ içinde gizli anahtar izi var"; fi
  say "   site dosyası $REF + herkese açık anahtar kullanıyor; test izi yok"
  say "3) Şema ön kontrolü (salt okunur)"; db_url
  psql_ro "$PK/canli_gecis/00_on_kontrol.sql" > "$Y/on_kontrol.csv" || dur "ön kontrol çalışmadı (bkz. $LOG)"
  d=$(grep -c ',DUR,' "$Y/on_kontrol.csv" || true); i=$(grep -c ',İNCELE,' "$Y/on_kontrol.csv" || true)
  say "   sonuç: DUR=$d İNCELE=$i → $Y/on_kontrol.csv"
  [ "$d" -eq 0 ] || dur "Canlı şema v48 ile uyumsuz. on_kontrol.csv dosyasını gönderin; düzeltilmiş migration hazırlanacak."
  [ "$i" -eq 0 ] || dur "Canlı şema depodaki şemadan farklı (İNCELE). on_kontrol.csv dosyasını gönderin."
  touch "$Y/KONTROL_TAMAM"; say "KONTROL TAMAM"
}

yedek(){
  [ -f "$Y/KONTROL_TAMAM" ] || dur "önce: kontrol"
  need pg_dump; need pg_restore; db_url
  sv=$(psql "$DB_URL" -X -qAt -c "show server_version_num"); cv=$(pg_dump --version | grep -oE '[0-9]+' | head -1)
  [ "$cv" -ge "${sv:0:2}" ] || dur "pg_dump sürümü ($cv) sunucudan ($sv) eski — yeni pg_dump kurun"
  say "1) Veritabanı yedeği (tüm şemalar, veri dahil)"
  pg_dump "$DB_URL" -Fc --no-owner --no-privileges -f "$Y/veritabani.dump" 2>>"$LOG" || dur "pg_dump başarısız"
  pg_dump "$DB_URL" --schema-only --schema=public --schema=storage -f "$Y/sema_public_storage.sql" 2>>"$LOG" || dur "şema yedeği başarısız"
  psql "$DB_URL" -X -qAt -c "select 'grant '||privilege_type||' on '||table_schema||'.'||table_name||' to '||grantee from information_schema.role_table_grants where table_schema in ('public','storage')" > "$Y/yetkiler.txt"
  psql "$DB_URL" -X -q --csv -c "select * from pg_policies" > "$Y/politikalar.csv"
  t=$(pg_restore -l "$Y/veritabani.dump" | grep -c "TABLE DATA" || true); [ "$t" -gt 20 ] || dur "yedek dosyası eksik görünüyor ($t tablo verisi)"
  say "   veritabani.dump: $(du -h "$Y/veritabani.dump" | cut -f1), $t tablo verisi"
  say "2) Edge Function kaynakları ve sürümleri"
  supabase functions list --project-ref "$REF" -o json > "$Y/fonksiyonlar_once.json" 2>>"$LOG" || dur "fonksiyon listesi alınamadı"
  mkdir -p "$Y/fonksiyon_kaynak"
  for f in $(grep -oE '"slug": *"[^"]+"' "$Y/fonksiyonlar_once.json" | cut -d'"' -f4); do
    (cd "$Y/fonksiyon_kaynak" && supabase functions download "$f" --project-ref "$REF" >>"$LOG" 2>&1) || dur "$f indirilemedi"
  done
  say "   $(ls "$Y/fonksiyon_kaynak/supabase/functions" 2>/dev/null | wc -l) fonksiyonun kaynağı indirildi"
  say "3) Secret ADLARI (değerler yazılmaz)"
  supabase secrets list --project-ref "$REF" -o json 2>>"$LOG" | grep -oE '"name": *"[^"]+"' | cut -d'"' -f4 > "$Y/secret_adlari.txt" || dur "secret listesi alınamadı"
  (cd "$Y" && sha256sum veritabani.dump sema_public_storage.sql > SHA256SUMS.txt)
  touch "$Y/YEDEK_TAMAM"; say "YEDEK TAMAM → $Y"
}

secrets(){
  [ -f "$Y/YEDEK_TAMAM" ] || dur "önce: yedek"
  need openssl
  supabase secrets list --project-ref "$REF" -o json 2>>"$LOG" | grep -oE '"name": *"[^"]+"' | cut -d'"' -f4 > "$Y/secret_adlari_simdi.txt" || dur "secret listesi alınamadı"
  [ -s "$Y/secret_adlari_simdi.txt" ] || dur "secret listesi boş geldi — güvenlik için durdu (LOGIN_PEPPER yeniden üretilmesin)"
  if grep -qx LOGIN_PEPPER "$Y/secret_adlari_simdi.txt"; then say "LOGIN_PEPPER zaten var — değiştirilmedi"
  else
    tmp=$(mktemp); chmod 600 "$tmp"; printf 'LOGIN_PEPPER=%s\n' "$(openssl rand -hex 32)" > "$tmp"
    supabase secrets set --env-file "$tmp" --project-ref "$REF" >>"$LOG" 2>&1 || { shred -u "$tmp" 2>/dev/null || rm -f "$tmp"; dur "LOGIN_PEPPER yazılamadı"; }
    shred -u "$tmp" 2>/dev/null || rm -f "$tmp"; say "LOGIN_PEPPER üretildi (32 bayt) ve tanımlandı — değer hiçbir yere yazılmadı"
  fi
  grep -qx RESEND_API_KEY "$Y/secret_adlari_simdi.txt" && say "RESEND_API_KEY var — korundu" || dur "RESEND_API_KEY yok: doğrulama e-postaları gönderilemez. Resend anahtarını tanımlayıp tekrar çalıştırın."
  grep -qx MAIL_FROM "$Y/secret_adlari_simdi.txt" && say "MAIL_FROM var — korundu" || say "MAIL_FROM yok → varsayılan: e-dukkanim.com <bildirim@e-dukkanim.com> (Resend'de bu alan adı doğrulanmış olmalı)"
  say "TRUST_PROXY ayarlanmadı (yalnızca Supabase önünde Cloudflare varsa elle: TRUST_PROXY=cf)"
  say "EDK_PUBLIC_KEY ayarlanmadı (eski anon anahtarı kapatılmadıysa gerekmez; kapatıldıysa sb_publishable_… değerini elle tanımlayın)"
  supabase secrets list --project-ref "$REF" -o json 2>>"$LOG" | grep '"LOGIN_PEPPER"' >/dev/null || dur "LOGIN_PEPPER listede görünmüyor"
  touch "$Y/SECRETS_TAMAM"; say "SECRETS TAMAM"
}

fonksiyon(){
  [ -f "$Y/SECRETS_TAMAM" ] || dur "önce: secrets"
  w=$(mktemp -d); mkdir -p "$w/supabase/functions"
  cp -r "$FND/." "$w/supabase/functions/"
  for f in musteri-giris musteri-kayit musteri-sifre musteri-fatura sahip-giris; do
    [ -f "$w/supabase/functions/$f/index.ts" ] || dur "$f paket içinde yok"
    say "dağıtılıyor: $f"
    (cd "$w" && supabase functions deploy "$f" --no-verify-jwt --project-ref "$REF" >>"$LOG" 2>&1) || dur "$f dağıtılamadı (bkz. $LOG)"
  done
  rm -rf "$w"
  supabase functions list --project-ref "$REF" -o json > "$Y/fonksiyonlar_sonra.json"
  for f in kayit odeme alanadi; do
    a=$(tr -d '\n ' < "$Y/fonksiyonlar_once.json" | grep -oE "\"slug\":\"$f\"[^}]*\"version\":[0-9]+" | grep -oE '[0-9]+$' || echo yok)
    b=$(tr -d '\n ' < "$Y/fonksiyonlar_sonra.json" | grep -oE "\"slug\":\"$f\"[^}]*\"version\":[0-9]+" | grep -oE '[0-9]+$' || echo yok)
    [ "$a" = "$b" ] && say "   $f değişmedi (sürüm $a)" || dur "$f sürümü değişti ($a → $b)!"
  done
  U="https://$REF.supabase.co/functions/v1"
  for f in musteri-giris musteri-kayit musteri-sifre musteri-fatura sahip-giris; do
    c=$(curl -s -o /dev/null -w '%{http_code}' -X OPTIONS "$U/$f"); [ "$c" = 200 ] || dur "$f OPTIONS → $c"
  done
  touch "$Y/FONKSIYON_TAMAM"; say "FONKSİYON TAMAM"
}

sqlx(){ # $1 = dosya adı, $2 = önkoşul işareti, $3 = bitiş işareti
  [ -f "$Y/$2" ] || dur "önkoşul eksik: $2"
  db_url; [ -f "$Y/$3" ] && dur "$1 zaten uygulanmış görünüyor ($3 var)"
  say "uygulanıyor (tek işlem, hata olursa hiçbir şey değişmez): $1"
  psql "$DB_URL" -X -q -1 -v ON_ERROR_STOP=1 -f "$SQLD/$1" >>"$LOG" 2>&1 || dur "$1 başarısız — geri alındı, veritabanı değişmedi (bkz. $LOG)"
  touch "$Y/$3"; say "$1 uygulandı"
  psql_ro "$PK/canli_gecis/10_sonra_kontrol.sql" > "$Y/sonra_${1%.sql}.csv" || dur "$1 uygulandı ama sonra-kontrol çalışmadı (bkz. $LOG)"
  say "$1 TAMAM → kontrol: $Y/sonra_${1%.sql}.csv"
}

duman(){  # fonksiyon + SQL birlikte çalışıyor mu? (veri yazmaz; yalnızca deneme sayacına bir satır düşer)
  U="https://$REF.supabase.co/functions/v1"
  r=$(curl -s -X POST "$U/musteri-giris" -H 'Content-Type: application/json' -d '{"action":"giris","store":"00000000-0000-0000-0000-000000000000","id":"yok@ornek.com","pass":"Yanlis12345"}')
  echo "$r" | grep -q 'Giriş bilgileri hatalı' && say "musteri-giris: olmayan hesap → genel hata (doğru)" || dur "musteri-giris beklenmeyen yanıt: $r"
  r=$(curl -s -X POST "$U/sahip-giris" -H 'Content-Type: application/json' -d '{"id":"1111111111","pass":"Yanlis12345"}')
  echo "$r" | grep -q 'Giriş bilgileri hatalı' && say "sahip-giris: kayıtsız VKN → genel hata (doğru)" || dur "sahip-giris beklenmeyen yanıt: $r"
}

case "${1:-}" in
  kontrol) kontrol;; yedek) yedek;; secrets) secrets;; fonksiyon) fonksiyon;; duman) duman;;
  sql01) sqlx 01_temel.sql FONKSIYON_TAMAM SQL01_TAMAM;;
  sql02) sqlx 02_bilet.sql SQL01_TAMAM SQL02_TAMAM; duman;;
  sql03) [ -f "$Y/CANLI_TEST_ONAY" ] || dur "03_rls için önce canlı testler (CANLI_GECIS.md §5) yapılmalı, sonra: touch $Y/CANLI_TEST_ONAY"
         sqlx 03_rls.sql SQL02_TAMAM SQL03_TAMAM;;
  sonra) db_url; psql_ro "$PK/canli_gecis/10_sonra_kontrol.sql" > "$Y/sonra_son.csv" || dur "son kontrol çalışmadı"
         if grep -E ',HATA' "$Y/sonra_son.csv"; then dur "HATA satırları var ($Y/sonra_son.csv)"; else say "SON KONTROL: HATA yok → $Y/sonra_son.csv"; fi;;
  *) sed -n 2,15p "$0"; exit 2;;
esac
