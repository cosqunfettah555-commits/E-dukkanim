<?php
/* Mağaza adreslerinde robots.txt: mağazanın kendi site haritasını bildirir */
header('Content-Type: text/plain; charset=UTF-8');
header('Cache-Control: public, max-age=3600');
$host = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
echo "User-agent: *\nAllow: /\nDisallow: /*?onizleme=\nDisallow: /*#admin\n\nSitemap: https://".$host."/sitemap.xml\n";
