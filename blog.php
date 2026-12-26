<?php
/* e-dukkanim.com · Blog sayfaları ve blog site haritası (SEO)
 *  /blog                 → blog listesi
 *  /blog/<yazi-adresi>   → yazı sayfası
 *  /sitemap-blog.xml     → blog site haritası (Google için)
 * Sayfa başlığı, açıklama, anahtar kelimeler, canonical, Open Graph, yapılandırılmış veri (JSON-LD)
 * ve yazının metni sunucuda hazırlanır; arama motorları içeriği JavaScript beklemeden okur.
 * Yalnızca yayımlanmış yazılar okunur; anahtar olarak "publishable" (herkese açık) anahtar kullanılır. */
define('SB_URL', getenv('EDK_SB_URL') ?: 'https://mfubobxdbyhbuhgxfvav.supabase.co');
const SB_KEY = 'sb_publishable_k2ExpTiTsjxlzqm_VfZ2Kg_fJPD_DtJ';
const SITE = 'https://e-dukkanim.com';
const TTL = 600;

function h($s){ return htmlspecialchars((string)$s, ENT_QUOTES | ENT_HTML5, 'UTF-8'); }
function rpc($fn, $args){
  $body = json_encode($args ?: new stdClass());
  if (function_exists('curl_init')) {
    $c = curl_init(SB_URL.'/rest/v1/rpc/'.$fn);
    curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12,
      CURLOPT_HTTPHEADER => ['apikey: '.SB_KEY, 'Authorization: Bearer '.SB_KEY, 'Content-Type: application/json'], CURLOPT_POSTFIELDS => $body]);
    $r = curl_exec($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE); curl_close($c);
    return ($r !== false && $code < 300) ? json_decode($r, true) : ['__err' => 1];
  }
  $ctx = stream_context_create(['http' => ['method' => 'POST', 'timeout' => 12, 'ignore_errors' => true,
    'header' => "apikey: ".SB_KEY."\r\nAuthorization: Bearer ".SB_KEY."\r\nContent-Type: application/json\r\n", 'content' => $body]]);
  $r = @file_get_contents(SB_URL.'/rest/v1/rpc/'.$fn, false, $ctx);
  return $r === false ? ['__err' => 1] : json_decode($r, true);
}
function cached($key, $fn){
  $f = sys_get_temp_dir().'/edk_blog_'.md5($key).'.json';
  if (is_file($f) && time() - filemtime($f) < TTL) return json_decode(file_get_contents($f), true);
  $v = $fn();
  if (is_array($v) && isset($v['__err'])) return is_file($f) ? json_decode(file_get_contents($f), true) : null; // Supabase'e ulaşılamazsa son sürüm
  @file_put_contents($f, json_encode($v));
  return $v;
}
function posts(){ $L = cached('list', function(){ return rpc('public_blog_list', []); }); return is_array($L) ? $L : []; }
function post($slug){ return cached('p_'.$slug, function() use ($slug){ return rpc('public_blog_get', ['p_slug' => $slug]); }); }
function url($slug = ''){ return SITE.'/blog'.($slug !== '' ? '/'.$slug : ''); }
function iso($d){ return date('c', strtotime($d)); }
function trdate($d){ $m = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']; $t = strtotime($d); return date('j', $t).' '.$m[(int)date('n', $t) - 1].' '.date('Y', $t); }
function slugify($s){ $s = mb_strtolower((string)$s, 'UTF-8'); $s = strtr($s, ['ç'=>'c','ğ'=>'g','ı'=>'i','i̇'=>'i','ö'=>'o','ş'=>'s','ü'=>'u','â'=>'a','î'=>'i','û'=>'u']); return trim(substr(trim(preg_replace('/[^a-z0-9]+/', '-', $s), '-'), 0, 60), '-'); }
/* güvenli içerik biçimleyici (HTML kabul etmez) */
function inl($t){
  $t = h($t);
  $t = preg_replace('/\*\*(.+?)\*\*/u', '<strong>$1</strong>', $t);
  $t = preg_replace_callback('/\[([^\]]+)\]\(((?:https:\/\/|\/)[^\s)]+)\)/u', function($m){ $ext = strpos($m[2], 'https://') === 0; return '<a href="'.$m[2].'"'.($ext ? ' target="_blank" rel="noopener"' : '').'>'.$m[1].'</a>'; }, $t);
  return $t;
}
function md($src){
  $o = ''; $para = []; $list = null;
  $fp = function() use (&$o, &$para){ if ($para) { $o .= '<p>'.inl(implode(' ', $para)).'</p>'; $para = []; } };
  $fl = function() use (&$o, &$list){ if ($list) { $o .= '<'.$list['t'].'>'; foreach ($list['i'] as $x) $o .= '<li>'.inl($x).'</li>'; $o .= '</'.$list['t'].'>'; $list = null; } };
  foreach (preg_split('/\r?\n/', (string)$src) as $l) {
    $l = rtrim($l);
    if (trim($l) === '') { $fp(); $fl(); continue; }
    if (preg_match('/^(#{2,3})\s+(.+)$/u', $l, $m)) { $fp(); $fl(); $lv = strlen($m[1]); $o .= "<h$lv id=\"".h(slugify($m[2]))."\">".inl($m[2])."</h$lv>"; continue; }
    if (preg_match('/^>\s?(.*)$/u', $l, $m)) { $fp(); $fl(); $o .= '<aside class="tip43"><p>'.inl($m[1]).'</p></aside>'; continue; }
    if (preg_match('/^[-*]\s+(.+)$/u', $l, $m)) { $fp(); if (!$list || $list['t'] !== 'ul') { $fl(); $list = ['t' => 'ul', 'i' => []]; } $list['i'][] = $m[1]; continue; }
    if (preg_match('/^\d+[.)]\s+(.+)$/u', $l, $m)) { $fp(); if (!$list || $list['t'] !== 'ol') { $fl(); $list = ['t' => 'ol', 'i' => []]; } $list['i'][] = $m[1]; continue; }
    $fl(); $para[] = trim($l);
  }
  $fp(); $fl(); return $o;
}
function img($p){ return (!empty($p['image']) && preg_match('#^https://[^\s<>"\'()]+$#', $p['image'])) ? $p['image'] : SITE.'/og-image.jpg'; }
function ld($o){ return '<script type="application/ld+json" id="ld43">'.json_encode($o, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG).'</script>'; }

/* ---------- blog site haritası ---------- */
if (isset($_GET['sitemap'])) {
  $L = posts();
  $last = $L ? iso($L[0]['updated_at'] ?? $L[0]['published_at']) : date('c');
  $o = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'."\n";
  $o .= '  <url><loc>'.h(url()).'</loc><lastmod>'.$last.'</lastmod><changefreq>daily</changefreq><priority>0.8</priority></url>'."\n";
  foreach ($L as $p) {
    $o .= '  <url><loc>'.h(url($p['slug'])).'</loc><lastmod>'.iso($p['updated_at'] ?? $p['published_at']).'</lastmod><changefreq>monthly</changefreq><priority>0.7</priority>';
    if (!empty($p['image']) && preg_match('#^https://#', $p['image'])) $o .= '<image:image><image:loc>'.h($p['image']).'</image:loc><image:title>'.h($p['title']).'</image:title></image:image>';
    $o .= "</url>\n";
  }
  $o .= '</urlset>';
  header('Content-Type: application/xml; charset=UTF-8'); header('Cache-Control: public, max-age=600'); header('X-Robots-Tag: noindex');
  echo $o; exit;
}

/* ---------- sayfa ---------- */
$tpl = @file_get_contents(__DIR__.'/blog-sablon.html');
if ($tpl === false) { header('Location: /', true, 302); exit; }
$slug = isset($_GET['slug']) ? strtolower(trim($_GET['slug'], '/')) : '';
if ($slug !== '' && !preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/', $slug)) $slug = '__yok__';
$org = ['@type' => 'Organization', 'name' => 'e-dukkanim.com', 'url' => SITE.'/', 'logo' => ['@type' => 'ImageObject', 'url' => SITE.'/logo.png']];
$status = 200;

if ($slug === '') {
  $L = posts();
  $title = 'E-ticaret Blogu: Rehberler ve İpuçları · e-dukkanim.com';
  $desc = 'E-ticaret sitesi kurma, sanal POS, SEO, kargo, kampanya ve yasal süreçler hakkında uygulanabilir rehberler. Online mağazanızı büyütün.';
  $keys = 'e-ticaret blogu, e-ticaret rehberi, online mağaza açmak, e-ticaret ipuçları, sanal pos, e-ticaret seo';
  $canon = url(); $type = 'website'; $image = SITE.'/og-image.jpg'; $pub = '';
  $body = '<section class="bl43-hero"><div class="lp-w"><nav class="lp-bc"><a href="/">Ana sayfa</a> / <b>Blog</b></nav><h1>E-ticaret rehberleri ve ipuçları</h1><p>'.h($desc).'</p></div></section><section class="lp-sec"><div class="lp-w"><div class="bl43-grid">';
  foreach ($L as $p) $body .= '<article class="bc43"><div class="bc43-b"><span class="bc43-c">'.h($p['category'] ?? '').'</span> <time datetime="'.h(iso($p['published_at'])).'">'.h(trdate($p['published_at'])).'</time><h2><a href="/blog/'.h($p['slug']).'">'.h($p['title']).'</a></h2><p>'.h($p['excerpt'] ?? '').'</p></div></article>';
  $body .= '</div></div></section>';
  $items = [];
  foreach (array_slice($L, 0, 30) as $p) $items[] = ['@type' => 'BlogPosting', 'headline' => $p['title'], 'url' => url($p['slug']), 'datePublished' => iso($p['published_at'])];
  $ldo = ['@context' => 'https://schema.org', '@graph' => [
    ['@type' => 'Blog', 'name' => 'e-dukkanim.com Blog', 'url' => url(), 'description' => $desc, 'publisher' => $org, 'blogPost' => $items],
    ['@type' => 'BreadcrumbList', 'itemListElement' => [['@type' => 'ListItem', 'position' => 1, 'name' => 'Ana sayfa', 'item' => SITE.'/'], ['@type' => 'ListItem', 'position' => 2, 'name' => 'Blog', 'item' => url()]]]]];
} else {
  $p = post($slug);
  if (!is_array($p) || empty($p['slug'])) {
    $status = 404; $title = 'Yazı bulunamadı · e-dukkanim.com'; $desc = 'Aradığınız blog yazısı bulunamadı.'; $keys = ''; $canon = url(); $type = 'website'; $image = SITE.'/og-image.jpg'; $pub = '';
    $body = '<section class="bl43-hero"><div class="lp-w"><h1>Yazı bulunamadı</h1><p><a href="/blog">Tüm yazılar</a></p></div></section>'; $ldo = null;
  } else {
    $title = ($p['seo_title'] ?: $p['title']).' · e-dukkanim.com';
    $desc = $p['seo_desc'] ?: ($p['excerpt'] ?? '');
    $keys = $p['keywords'] ?? ''; $canon = url($p['slug']); $type = 'article'; $image = img($p); $pub = iso($p['published_at']);
    $body = '<article class="bl43-art"><header class="bl43-ah"><div class="lp-w"><nav class="lp-bc"><a href="/">Ana sayfa</a> / <a href="/blog">Blog</a> / <b>'.h($p['category'] ?? '').'</b></nav><h1>'.h($p['title']).'</h1>'
      .($p['excerpt'] ? '<p class="bl43-lead">'.h($p['excerpt']).'</p>' : '').'<p class="bl43-meta">'.h($p['author'] ?? 'e-dukkanim.com').' · <time datetime="'.h($pub).'">'.h(trdate($p['published_at'])).'</time></p></div></header>'
      .(!empty($p['image']) ? '<figure class="bl43-cv"><img src="'.h($p['image']).'" alt="'.h($p['image_alt'] ?: $p['title']).'" width="1200" height="630"></figure>' : '')
      .'<div class="lp-w bl43-body"><div class="bl43-ct">'.md($p['content'] ?? '').'</div></div></article>';
    $ldo = ['@context' => 'https://schema.org', '@graph' => [
      ['@type' => 'BlogPosting', 'headline' => $p['title'], 'description' => $desc, 'image' => [$image], 'datePublished' => $pub, 'dateModified' => iso($p['updated_at'] ?? $p['published_at']),
       'author' => ['@type' => 'Organization', 'name' => $p['author'] ?: 'e-dukkanim.com'], 'publisher' => $org, 'mainEntityOfPage' => ['@type' => 'WebPage', '@id' => $canon],
       'keywords' => $keys, 'articleSection' => $p['category'] ?? '', 'inLanguage' => 'tr-TR'],
      ['@type' => 'BreadcrumbList', 'itemListElement' => [['@type' => 'ListItem', 'position' => 1, 'name' => 'Ana sayfa', 'item' => SITE.'/'], ['@type' => 'ListItem', 'position' => 2, 'name' => 'Blog', 'item' => url()], ['@type' => 'ListItem', 'position' => 3, 'name' => $p['title'], 'item' => $canon]]]]];
  }
}

/* şablondaki genel etiketleri kaldırıp sayfaya özel olanları ekle (yalnızca <head> içinde; koda dokunulmaz) */
$hp = strpos($tpl, '</head>'); $hd = substr($tpl, 0, $hp); $rest = substr($tpl, $hp);
$tpl = $hd;
$tpl = preg_replace('#<meta\s+(?:name|property)="(?:description|keywords|robots|og:[^"]*|twitter:[^"]*|article:[^"]*)"[^>]*>\s*#i', '', $tpl);
$tpl = preg_replace('#<link\s+rel="canonical"[^>]*>\s*#i', '', $tpl);
$tpl = preg_replace('#<script type="application/ld\+json" id="ld28">.*?</script>\s*#s', '', $tpl);
$head = '<title>'.h($title).'</title>'."\n".'<meta name="description" content="'.h($desc).'">'."\n"
  .($keys !== '' ? '<meta name="keywords" content="'.h($keys).'">'."\n" : '')
  .'<meta name="robots" content="'.($status === 200 ? 'index,follow,max-image-preview:large' : 'noindex').'">'."\n"
  .'<link rel="canonical" href="'.h($canon).'">'."\n"
  .'<meta property="og:locale" content="tr_TR"><meta property="og:site_name" content="e-dukkanim.com">'."\n"
  .'<meta property="og:type" content="'.$type.'"><meta property="og:title" content="'.h($title).'"><meta property="og:description" content="'.h($desc).'"><meta property="og:url" content="'.h($canon).'"><meta property="og:image" content="'.h($image).'">'."\n"
  .($pub ? '<meta property="article:published_time" content="'.h($pub).'">'."\n" : '')
  .'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'.h($title).'"><meta name="twitter:description" content="'.h($desc).'"><meta name="twitter:image" content="'.h($image).'">'."\n"
  .($ldo ? ld($ldo) : '');
$tpl = preg_replace('#<title>.*?</title>#s', str_replace(['\\', '$'], ['\\\\', '\\$'], $head), $tpl, 1);
$tpl = $tpl.$rest;
$tpl = str_replace('<div id="app"></div>', '<div id="app">'.$body.'</div>', $tpl);
http_response_code($status);
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-cache, must-revalidate');
echo $tpl;
