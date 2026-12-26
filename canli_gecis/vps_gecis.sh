#!/usr/bin/env bash
# e-Dükkanım v48 · VPS (Ubuntu 24.04 · Nginx) site dosyası geçişi — sudo ile, depo kökünde (veya v48 paket klasöründe) çalıştırın.
#   sudo bash canli_gecis/vps_gecis.sh kontrol     # gerçek site kökünü Nginx yapılandırmasından bulur (değişiklik yok)
#   sudo bash canli_gecis/vps_gecis.sh yedek       # site kökünün tam kopyası + Nginx yapılandırması, tarihli klasöre
#   sudo bash canli_gecis/vps_gecis.sh yukle       # canli/ → site kökü (silme yok; yalnızca aynı adlı dosyalar yenilenir)
#   sudo bash canli_gecis/vps_gecis.sh basliklar   # (isteğe bağlı) güvenlik başlıkları; nginx -t başarısızsa geri alır
#   sudo bash canli_gecis/vps_gecis.sh geri        # güvenli geri dönüş: yedekteki site dosyalarını geri yazar
set -euo pipefail
REF="mfubobxdbyhbuhgxfvav"; PK="$(cd "$(dirname "$0")/.." && pwd)"
SITE="$PK"; [ -d "$PK/canli" ] && SITE="$PK/canli"          # site dosyaları: depoda kök, v48 paketinde canli/
HARIC=(--exclude-dir=.git --exclude-dir=supabase --exclude-dir=canli_gecis --exclude-dir=nginx --exclude-dir=geri_donus)
B="${EDK_VPS_YEDEK:-/var/backups/edk-v48}"; GUN="$(date +%F)"; Y="$B/$GUN"; mkdir -p "$Y"; chmod 700 "$B"
LOG="$Y/vps.log"; say(){ echo "[$(date +%T)] $*" | tee -a "$LOG"; }; dur(){ say "DUR: $*"; exit 1; }
[ "$(id -u)" = 0 ] || dur "sudo ile çalıştırın"

kokler(){  # e-dukkanim.com'a hizmet eden server bloklarının root'ları (ana alan, *.e-dukkanim.com, varsayılan/özel alan adları)
  nginx -T 2>/dev/null > "$Y/nginx_T.txt" || dur "nginx -T çalışmadı"
  awk '/server[[:space:]]*\{/{inb=1;sn="";rt="";ds=0} inb&&/server_name/{sn=sn" "$0} inb&&/listen.*default_server/{ds=1}
       inb&&/^[[:space:]]*root[[:space:]]/{gsub(/;/,"",$2);rt=$2} inb&&/^[[:space:]]*\}[[:space:]]*$/{ if(rt!="" && (sn~/e-dukkanim\.com/ || ds)) print rt; }' "$Y/nginx_T.txt" | sort | uniq -c
}

kontrol(){
  say "Nginx'te e-dukkanim.com (ve varsayılan sunucu) için tanımlı kök dizinler:"; kokler | tee -a "$LOG"
  n=$(kokler | wc -l); [ "$n" -ge 1 ] || dur "e-dukkanim.com için root bulunamadı (bkz. $Y/nginx_T.txt)"
  [ "$n" -eq 1 ] || dur "Birden fazla kök dizin var — hangisinin canlı olduğunu bana bildirin (liste yukarıda). Otomatik seçim yapılmadı."
  R=$(kokler | awk '{print $2}'); [ -f "$R/index.html" ] || dur "$R/index.html yok"
  grep -q "$REF" "$R/index.html" && say "Canlı site $REF projesini kullanıyor (eşleşti)" || dur "Canlı index.html $REF kullanmıyor — yanlış hedef olabilir"
  grep -q "$REF" "$SITE/index.html" || dur "Paketteki index.html $REF kullanmıyor"
  if grep -rqE "127\.0\.0\.1|localhost:54|localtest|sb\.local|MOCK_CONFIRM|sb_secret_[A-Za-z0-9]{6}" "${HARIC[@]}" "$SITE"; then dur "Pakette test adresi veya gizli anahtar izi var"; fi
  grep -q "musteri-giris" "$SITE/index.html" || dur "Paketteki index.html v48 değil"
  echo "$R" > "$Y/KOK"; df -h "$R" | tail -1 | tee -a "$LOG"
  say "KONTROL TAMAM · kök: $R"
}

yedek(){
  [ -f "$Y/KOK" ] || dur "önce: kontrol"; R=$(cat "$Y/KOK")
  tar -C "$R" -czf "$Y/site_onceki.tgz" . 2>>"$LOG" || dur "site yedeği alınamadı"
  tar -tzf "$Y/site_onceki.tgz" > "$Y/site_onceki.liste" || dur "yedek okunamadı"
  grep -qx "./index.html" "$Y/site_onceki.liste" || dur "yedekte index.html yok"
  cp "$Y/nginx_T.txt" "$Y/nginx_yapilandirma.txt"; NE="${EDK_NGINX_ETC:-/etc/nginx}"; tar -C "$(dirname "$NE")" -czf "$Y/etc_nginx.tgz" "$(basename "$NE")" 2>>"$LOG" || dur "Nginx yapılandırması yedeklenemedi"
  (cd "$R" && find . -type f -exec sha256sum {} + | sort -k2) > "$Y/site_onceki.sha256"
  (cd "$Y" && sha256sum site_onceki.tgz etc_nginx.tgz > SHA256SUMS.txt)
  say "YEDEK TAMAM → $Y ($(du -h "$Y/site_onceki.tgz" | cut -f1), $(wc -l < "$Y/site_onceki.sha256") dosya)"; touch "$Y/YEDEK_TAMAM"
}

yukle(){
  [ -f "$Y/YEDEK_TAMAM" ] || dur "önce: yedek"; R=$(cat "$Y/KOK")
  own=$(stat -c '%U:%G' "$R/index.html"); mode=$(stat -c '%a' "$R/index.html")
  # Yalnızca paketteki dosyalar yazılır; kökteki başka dosyalar (blog yazıları, görseller, .well-known, config.js…) korunur
  (cd "$SITE" && find . -type f -not -path "./.git/*" -not -path "./supabase/*" -not -path "./canli_gecis/*" -not -path "./nginx/*" -not -path "./geri_donus/*" -not -name ".gitignore" -not -name "*.md" | sort) > "$Y/yuklenen.liste"
  [ -s "$Y/yuklenen.liste" ] || dur "yüklenecek dosya yok"
  while read -r f; do install -D -o "${own%%:*}" -g "${own##*:}" -m "$mode" "$SITE/$f" "$R/$f"; done < "$Y/yuklenen.liste"
  (cd "$SITE" && xargs -d '\n' sha256sum < "$Y/yuklenen.liste") | (cd "$R" && sha256sum -c --quiet) || dur "kopyalanan dosyalar doğrulanamadı — 'geri' çalıştırın"
  c=$(curl -sk -o "$Y/yanit.html" -w '%{http_code}' -H 'Host: e-dukkanim.com' https://127.0.0.1/ || true)
  [ "$c" = 200 ] && grep -q musteri-giris "$Y/yanit.html" && say "Nginx yeni dosyayı sunuyor (HTTP 200)" || say "UYARI: yerel HTTPS denemesi $c döndü — tarayıcıdan kontrol edin"
  touch "$Y/YUKLEME_TAMAM"; say "YÜKLEME TAMAM · $(wc -l < "$Y/yuklenen.liste") dosya yenilendi (liste: $Y/yuklenen.liste), hiçbir dosya silinmedi"
}

basliklar(){
  cp "$(ls "$PK/canli_gecis/guvenlik-basliklari.conf" "$PK/nginx/guvenlik-basliklari.conf" 2>/dev/null | head -1)" /etc/nginx/snippets/edk-guvenlik.conf
  say "Dosya /etc/nginx/snippets/edk-guvenlik.conf olarak kondu. Her e-dukkanim server { } bloğuna şu satırı EL İLE ekleyin:"
  say "    include snippets/edk-guvenlik.conf;"
  say "sonra: sudo nginx -t && sudo systemctl reload nginx   (nginx -t hata verirse satırı geri silin)"
  nginx -t >>"$LOG" 2>&1 || { rm -f /etc/nginx/snippets/edk-guvenlik.conf; dur "nginx -t başarısız — dosya kaldırıldı"; }
}

geri(){
  Z=${GERI_KLASOR:-$(ls -d "$B"/*/ 2>/dev/null | sort | while read -r d; do [ -f "$d/YEDEK_TAMAM" ] && echo "${d%/}"; done | tail -1)}; [ -n "$Z" ] && [ -f "$Z/YEDEK_TAMAM" ] && [ -f "$Z/KOK" ] || dur "tamamlanmış yedek bulunamadı"
  R=$(cat "$Z/KOK"); read -r -p "$Z yedeği $R üzerine geri yazılacak. Onay için EVET yazın: " ok; [ "$ok" = EVET ] || dur "iptal"
  tar -C "$R" -xzf "$Z/site_onceki.tgz" || dur "geri yazma başarısız"
  (cd "$R" && sha256sum -c --quiet "$Z/site_onceki.sha256") && say "GERİ DÖNÜŞ TAMAM — site dosyaları önceki halinde (tarayıcıda Ctrl+F5)" || dur "doğrulama farkı var"
}

case "${1:-}" in kontrol|yedek|yukle|basliklar|geri) "$1";; *) sed -n 2,8p "$0"; exit 2;; esac
