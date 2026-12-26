#!/usr/bin/env bash
# e-dukkanim.com · VPS tarafı yayın betiği. GitHub Actions bunu SSH ile, yayın kullanıcısı olarak çalıştırır.
# sudo GEREKMEZ: yayın kullanıcısı yalnızca site kök dizinine ve yayın klasörüne yazabilir.
#
#   sunucu.sh yayinla <hazırlık_klasörü> <commit>   # yedek al → dosyaları yaz → doğrula
#   sunucu.sh geri [<yedek_adı>]                    # son (veya verilen) yedeği geri yaz → doğrula
#   sunucu.sh durum                                 # canlıdaki sürüm + yedekler
#
# Yapılandırma (sunucuda /etc/edk-yayin.conf veya ortam değişkeni):
#   EDK_SITE_KOK   canlı site kökü (ör. /var/www/e-dukkanim) — Nginx'teki "root" ile aynı olmalı
#   EDK_YAYIN_KOK  yayın klasörü (varsayılan: ~/edk-yayin) — yedekler ve hazırlık dosyaları burada
#   EDK_YEDEK_SAYI kaç yedek saklansın (varsayılan 15)
set -euo pipefail
umask 022
[ -r /etc/edk-yayin.conf ] && . /etc/edk-yayin.conf
KOK="${EDK_SITE_KOK:?EDK_SITE_KOK tanımlı değil (/etc/edk-yayin.conf)}"
YK="${EDK_YAYIN_KOK:-$HOME/edk-yayin}"; SAKLA="${EDK_YEDEK_SAYI:-15}"
mkdir -p "$YK/yedek" "$YK/hazirlik"; chmod 700 "$YK"
say(){ echo "[$(date '+%F %T')] $*" | tee -a "$YK/yayin.log"; }
dur(){ say "HATA: $*"; exit 1; }
exec 9>"$YK/.kilit"; flock -n 9 || dur "başka bir yayın sürüyor"
[ -d "$KOK" ] && [ -f "$KOK/index.html" ] || dur "site kökü geçersiz: $KOK"
[ -w "$KOK" ] || dur "$KOK yazılabilir değil (yayın kullanıcısının yetkisi yok)"

yedekle(){  # tüm site kökünün yedeği + dosya özetleri
  local ad="$(date +%Y%m%d-%H%M%S)-${1:-elle}"; local d="$YK/yedek/$ad"; mkdir -p "$d"
  tar -C "$KOK" -czf "$d/site.tgz" . 2>>"$YK/yayin.log" || dur "yedek alınamadı"
  tar -tzf "$d/site.tgz" > "$d/liste" || dur "yedek okunamadı"
  grep -qx './index.html' "$d/liste" || dur "yedekte index.html yok"
  (cd "$KOK" && find . -type f -print0 | xargs -0 sha256sum | sort -k2) > "$d/ozet.sha256"
  [ -f "$KOK/yayin.json" ] && cp "$KOK/yayin.json" "$d/onceki_yayin.json"
  echo "$ad"
}
temizle(){ ls -1d "$YK"/yedek/*/ 2>/dev/null | sort | head -n -"$SAKLA" | xargs -r rm -rf; }

yayinla(){
  local H="${1:?hazırlık klasörü}" C="${2:?commit}"
  [ -f "$H/liste.txt" ] && [ -f "$H/manifest.sha256" ] && [ -d "$H/site" ] || dur "hazırlık eksik: $H"
  (cd "$H/site" && sha256sum -c --quiet "$H/manifest.sha256") || dur "aktarılan dosyalar bozuk (özet tutmadı) — canlıya dokunulmadı"
  grep -qvE '^[A-Za-z0-9._/-]+$' "$H/liste.txt" && dur "listede beklenmeyen dosya adı"
  grep -qE '(^|/)\.\.(/|$)|^/' "$H/liste.txt" && dur "listede kök dışına çıkan yol"
  local Y; Y=$(yedekle "$C") || exit 1; say "yedek alındı: $Y"
  cp "$H/liste.txt" "$YK/yedek/$Y/yayin_listesi"
  echo "$Y" > "$YK/son_yedek"
  # Yalnızca listedeki dosyalar yazılır; kökteki diğer dosyalar (ör. edk-alanadi.json, sunucuda oluşan dosyalar) korunur, hiçbir şey silinmez.
  while IFS= read -r f; do
    install -D -m 0644 "$H/site/$f" "$KOK/$f.edk-yeni" && mv -f "$KOK/$f.edk-yeni" "$KOK/$f" || { say "yazılamadı: $f"; geri "$Y"; dur "yayın yarıda kaldı → yedek geri yazıldı"; }
  done < "$H/liste.txt"
  (cd "$KOK" && sha256sum -c --quiet "$H/manifest.sha256") || { geri "$Y"; dur "yazılan dosyalar doğrulanamadı → yedek geri yazıldı"; }
  printf '{"commit":"%s","zaman":"%s","yedek":"%s"}\n' "$C" "$(date -u +%FT%TZ)" "$Y" > "$KOK/yayin.json.edk-yeni" && mv -f "$KOK/yayin.json.edk-yeni" "$KOK/yayin.json"
  rm -rf "$H"; temizle
  say "YAYIN TAMAM · commit $C · $(wc -l < "$YK/yedek/$Y/liste") dosyalık yedek: $Y"
}

geri(){
  local Y="${1:-$(cat "$YK/son_yedek" 2>/dev/null || true)}"; local d="$YK/yedek/$Y"
  [ -n "$Y" ] && [ -f "$d/site.tgz" ] || dur "geri dönülecek yedek yok"
  tar -C "$KOK" -xzf "$d/site.tgz" || dur "yedek geri yazılamadı: $Y"
  # Yalnızca O yayının yazdığı ve yedekte olmayan (yani yayınla yeni gelen) dosyalar kaldırılır; başka hiçbir dosyaya dokunulmaz.
  if [ -f "$d/yayin_listesi" ]; then
    while IFS= read -r f; do grep -qxF "./$f" "$d/liste" || rm -f "$KOK/$f"; done < "$d/yayin_listesi"
  fi
  if [ -f "$d/onceki_yayin.json" ]; then cp "$d/onceki_yayin.json" "$KOK/yayin.json"; else rm -f "$KOK/yayin.json"; fi
  (cd "$KOK" && sha256sum -c --quiet "$d/ozet.sha256") || dur "geri dönüş doğrulanamadı: $Y — elle müdahale gerekli"
  say "GERİ DÖNÜŞ TAMAM · $Y"
}

durum(){ echo "site kökü: $KOK"; cat "$KOK/yayin.json" 2>/dev/null || echo "(yayin.json yok — henüz bu sistemle yayın yapılmadı)"; echo "yedekler:"; ls -1 "$YK/yedek" 2>/dev/null | tail -n "$SAKLA"; }

case "${1:-}" in
  yayinla) shift; yayinla "$@";; geri) shift; geri "$@";; durum) durum;;
  *) sed -n 2,12p "$0"; exit 2;;
esac
