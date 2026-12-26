<?php
/* e-dukkanim.com · otomatik site haritası
 * - Mağaza adreslerinde (magaza.e-dukkanim.com/sitemap.xml veya mağazanın kendi alan adı): o mağazanın ana sayfa, kategori ve ürün sayfaları
 * - e-dukkanim.com/sitemap-magazalar.xml: tüm açık mağazaların site haritalarının listesi (sitemap index)
 * Yalnızca herkese açık vitrin verisi okunur; anahtar olarak "publishable" (herkese açık) anahtar kullanılır.
 * Sonuç 1 saat önbellekte tutulur. */
define('SB_URL', getenv('EDK_SB_URL') ?: 'https://mfubobxdbyhbuhgxfvav.supabase.co');
const SB_KEY = 'sb_publishable_k2ExpTiTsjxlzqm_VfZ2Kg_fJPD_DtJ';
const PLATFORM = 'e-dukkanim.com';
const TTL = 3600;

function x($s){ return htmlspecialchars((string)$s, ENT_XML1 | ENT_QUOTES, 'UTF-8'); }
function slugify($s){
  $s = mb_strtolower((string)$s, 'UTF-8');
  $s = strtr($s, ['ç'=>'c','ğ'=>'g','ı'=>'i','i̇'=>'i','ö'=>'o','ş'=>'s','ü'=>'u','â'=>'a','î'=>'i','û'=>'u']);
  $s = preg_replace('/[^a-z0-9]+/', '-', $s);
  return trim(substr(trim($s, '-'), 0, 80), '-');
}
function rpc($fn, $args){
  $ctx = stream_context_create(['http' => ['method' => 'POST', 'timeout' => 15, 'ignore_errors' => true,
    'header' => "apikey: ".SB_KEY."\r\nAuthorization: Bearer ".SB_KEY."\r\nContent-Type: application/json\r\n",
    'content' => json_encode($args ?: new stdClass())]]);
  if (function_exists('curl_init')) {
    $c = curl_init(SB_URL.'/rest/v1/rpc/'.$fn);
    curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15,
      CURLOPT_HTTPHEADER => ['apikey: '.SB_KEY, 'Authorization: Bearer '.SB_KEY, 'Content-Type: application/json'],
      CURLOPT_POSTFIELDS => json_encode($args ?: new stdClass())]);
    $r = curl_exec($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE); curl_close($c);
    return ($r !== false && $code < 300) ? json_decode($r, true) : null;
  }
  $r = @file_get_contents(SB_URL.'/rest/v1/rpc/'.$fn, false, $ctx);
  return $r === false ? null : json_decode($r, true);
}
function out($xml){
  header('Content-Type: application/xml; charset=UTF-8');
  header('Cache-Control: public, max-age=3600');
  header('X-Robots-Tag: noindex');
  echo $xml; exit;
}
function cached($key, $fn){
  $f = sys_get_temp_dir().'/edk_sm_'.md5($key).'.xml';
  if (is_file($f) && time() - filemtime($f) < TTL) return file_get_contents($f);
  $xml = $fn();
  if ($xml !== null) { @file_put_contents($f, $xml); return $xml; }
  return is_file($f) ? file_get_contents($f) : null;   // Supabase'e ulaşılamazsa son sürümü ver
}

$host = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
$host = preg_replace('/^www\./', '', $host);
$isPlatform = ($host === PLATFORM);

/* ---- platform: mağaza site haritaları listesi ---- */
if ($isPlatform) {
  $xml = cached('index', function(){
    $L = rpc('public_sitemap_stores', []);
    if (!is_array($L)) return null;
    $o = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    foreach ($L as $s) {
      $base = !empty($s['custom_domain']) ? 'https://'.$s['custom_domain'].'/' : 'https://'.$s['slug'].'.'.PLATFORM.'/';
      $o .= '<sitemap><loc>'.x($base.'sitemap.xml').'</loc>'.(!empty($s['lastmod']) ? '<lastmod>'.x(date('c', strtotime($s['lastmod']))).'</lastmod>' : '').'</sitemap>';
    }
    return $o.'</sitemapindex>';
  });
  if ($xml === null) { http_response_code(503); exit; }
  out($xml);
}

/* ---- mağaza: kendi site haritası ---- */
$args = (substr($host, -strlen('.'.PLATFORM)) === '.'.PLATFORM)
  ? ['p_slug' => substr($host, 0, -strlen('.'.PLATFORM))]
  : ['p_domain' => $host];
$xml = cached('store:'.$host, function() use ($args){
  $j = rpc('get_storefront', $args);
  if (!is_array($j) || empty($j['store'])) return null;
  $st = $j['store'];
  if (empty($st['is_open'])) return '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>';
  $base = !empty($st['custom_domain']) ? 'https://'.$st['custom_domain'].'/' : 'https://'.$st['slug'].'.'.PLATFORM.'/';
  $pub = $st['pub'] ?? [];
  $today = date('Y-m-d');
  $o = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">';
  $o .= '<url><loc>'.x($base).'</loc><lastmod>'.$today.'</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>';
  foreach (($pub['categories'] ?? []) as $c) {
    if (empty($c['id'])) continue;
    $cs = !empty($c['slug']) ? $c['slug'] : (slugify($c['n'] ?? '') ?: $c['id']);
    $o .= '<url><loc>'.x($base.'?kategori='.rawurlencode($cs)).'</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>';
  }
  foreach (($j['products'] ?? []) as $p) {
    if (!is_array($p) || (isset($p['on']) && $p['on'] === false) || !empty($p['draft'])) continue;
    $ps = !empty($p['slug']) ? $p['slug'] : (slugify($p['name'] ?? '') ?: $p['id']);
    $o .= '<url><loc>'.x($base.'?urun='.rawurlencode($ps)).'</loc><changefreq>weekly</changefreq><priority>0.8</priority>';
    $imgs = array_values(array_filter(array_merge((array)($p['imgs'] ?? []), [$p['img'] ?? null]), function($u){ return is_string($u) && preg_match('#^https://#', $u); }));
    foreach (array_slice($imgs, 0, 5) as $u) $o .= '<image:image><image:loc>'.x($u).'</image:loc></image:image>';
    $o .= '</url>';
  }
  return $o.'</urlset>';
});
if ($xml === null) { http_response_code(404); header('Content-Type: text/plain; charset=UTF-8'); echo 'Mağaza bulunamadı'; exit; }
out($xml);
