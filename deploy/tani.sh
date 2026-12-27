#!/usr/bin/env bash
# Salt okunur sunucu tanılaması (GitHub Actions "baglanti" işlemi bunu SSH ile çalıştırır). HİÇBİR dosyayı değiştirmez.
set -uo pipefail
REF="${1:-mfubobxdbyhbuhgxfvav}"; ok=0; eksik=0
t(){ echo "TAMAM  $*"; }; e(){ echo "EKSİK  $*"; eksik=$((eksik+1)); }; b(){ echo "BİLGİ  $*"; }
b "kullanıcı=$(id -un) grup=$(id -Gn | tr ' ' ',') sunucu=$(hostname) sistem=$(. /etc/os-release 2>/dev/null; echo "$PRETTY_NAME")"
[ "$(id -u)" != 0 ] && t "root değil" || e "root ile bağlanılıyor — edk-yayin kullanılmalı"
sudo -n true 2>/dev/null && e "kullanıcının parolasız sudo yetkisi var (gerekmez, kaldırılmalı)" || t "sudo yetkisi yok"
for c in tar gzip flock sha256sum install find mv curl; do command -v $c >/dev/null && t "araç: $c" || e "araç yok: $c"; done
if [ -r /etc/edk-yayin.conf ]; then . /etc/edk-yayin.conf; t "/etc/edk-yayin.conf okunuyor"; else e "/etc/edk-yayin.conf yok/okunamıyor (EDK_SITE_KOK=/var/www/e-dukkanim satırı gerekli)"; fi
KOK="${EDK_SITE_KOK:-/var/www/e-dukkanim}"; [ -n "${EDK_SITE_KOK:-}" ] && t "EDK_SITE_KOK=$KOK" || b "EDK_SITE_KOK tanımsız; denetim varsayılan $KOK ile yapılıyor"
[ -d "$KOK" ] && t "site kökü var: $KOK" || e "site kökü yok: $KOK"
[ -f "$KOK/index.html" ] && t "index.html var" || e "index.html yok"
grep -q "https://$REF.supabase.co" "$KOK/index.html" 2>/dev/null && t "index.html canlı Supabase projesini kullanıyor" || e "index.html'de $REF yok — yanlış kök olabilir"
[ -f "$KOK/index.html" ] && echo "OZET   index.html $(sha256sum "$KOK/index.html" | cut -d' ' -f1)"
[ -w "$KOK" ] && t "kök yazılabilir" || e "kök yazılabilir değil"
yd=$(find "$KOK" -type d ! -writable 2>/dev/null | head -5); [ -z "$yd" ] && t "tüm alt klasörler yazılabilir" || e "yazılamayan klasörler: $(echo $yd)"
oy=$(find "$KOK" -type f ! -readable 2>/dev/null | head -3); [ -z "$oy" ] && t "tüm dosyalar okunabilir (yedek alınabilir)" || e "okunamayan dosyalar (yedek alınamaz): $(echo $oy)"
command -v getfacl >/dev/null && b "kök ACL: $(getfacl -cp "$KOK" 2>/dev/null | grep -E "user:$(id -un)|default:user:$(id -un)" | tr '\n' ' ')"
sz=$(du -sk "$KOK" 2>/dev/null | cut -f1); fr=$(df -Pk "$HOME" | awk 'NR==2{print $4}')
[ "${fr:-0}" -gt $(( ${sz:-0} * 20 )) ] && t "disk: site $((sz/1024)) MB, boş $((fr/1024)) MB (15 yedek için yeterli)" || e "disk: site $((sz/1024)) MB, boş $((fr/1024)) MB — yedekler için az"
mkdir -p "$HOME/edk-yayin" 2>/dev/null && [ -w "$HOME/edk-yayin" ] && t "yedek klasörü: $HOME/edk-yayin" || e "$HOME/edk-yayin oluşturulamıyor"
# Nginx'in bu kökü sunduğu (sites-enabled genelde herkese okunur)
ng=$(grep -rhsE '^\s*(server_name|root)\s' /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null | tr -s ' ' | sed 's/^ //' | tr '\n' '|')
[ -n "$ng" ] && b "nginx: $ng" || b "nginx yapılandırması bu kullanıcıyla okunamadı (sorun değil; sunulan dosya özeti ayrıca karşılaştırılıyor)"
echo "$ng" | grep -q "root $KOK;" && t "nginx root = $KOK" || b "nginx'te 'root $KOK;' satırı görülemedi"
[ $eksik = 0 ] && echo "SONUÇ  sunucu hazır" || echo "SONUÇ  $eksik eksik"
exit $eksik
