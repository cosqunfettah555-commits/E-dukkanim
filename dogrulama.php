<?php
/* e-dukkanim.com · Ana sayfa + site doğrulama kodları (ETBİS, Google Search Console vb.)
 *
 * Satıcı panelinde (Alan Adı ve Site) veya süper yönetici panelinde (Şirket bilgileri) yapıştırılan
 * doğrulama kodunu, sayfa sunucudan çıkarken HTML'e ekler:
 *   - <meta name|property="…" content="…">  → <head> içine
 *   - ETBİS karekodu / rozeti (div, a, img)  → sayfanın en altına
 * Böylece JavaScript çalıştırmayan doğrulama botları da kodu görür. (Tarayıcıda aynı kod ayrıca
 * JavaScript ile alt bilgiye yerleştirilir.)
 *
 * Güvenlik: yalnızca meta etiketleri ile div/span/p/a/img/b/strong/small/br/center kabul edilir;
 * bağlantılar yalnızca https, görseller https veya data:image; script, iframe, olay öznitelikleri,
 * stil ve javascript: adresleri atılır. Okuma "publishable" (herkese açık) anahtarla yapılır.
 *
 * Etkinleştirme (sunucuda bir kez, isteğe bağlı): Nginx'te ana sayfa isteğini bu dosyaya yönlendirin:
 *     location = / { try_files /dogrulama.php =404; }   (ayrıntı: deploy/KURULUM.md)
 * Yönlendirme yapılmazsa site eskisi gibi index.html ile çalışır; kod yine tarayıcıda eklenir.
 */
define('SB_URL', getenv('EDK_SB_URL') ?: 'https://mfubobxdbyhbuhgxfvav.supabase.co');
const SB_KEY = 'sb_publishable_k2ExpTiTsjxlzqm_VfZ2Kg_fJPD_DtJ';
const PLATS = ['e-dukkanim.com', 'edukkanim.com'];
const TTL = 300;

function sb_get($path, $post = null) {
  $h = ['apikey: '.SB_KEY, 'Authorization: Bearer '.SB_KEY, 'Content-Type: application/json'];
  if (function_exists('curl_init')) {
    $c = curl_init(SB_URL.$path);
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 6, CURLOPT_HTTPHEADER => $h]);
    if ($post !== null) { curl_setopt($c, CURLOPT_POST, true); curl_setopt($c, CURLOPT_POSTFIELDS, json_encode($post)); }
    $r = curl_exec($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE); curl_close($c);
    return ($r !== false && $code < 300) ? json_decode($r, true) : ['__err' => 1];
  }
  $opt = ['http' => ['method' => $post === null ? 'GET' : 'POST', 'timeout' => 6, 'ignore_errors' => true, 'header' => implode("\r\n", $h)."\r\n"]];
  if ($post !== null) $opt['http']['content'] = json_encode($post);
  $r = @file_get_contents(SB_URL.$path, false, stream_context_create($opt));
  return $r === false ? ['__err' => 1] : json_decode($r, true);
}

/* doğrulama kodunu bul: platform alanı → platform ayarı; mağaza alan adı → mağaza ayarı */
function verify_code($host) {
  $host = preg_replace('/^www\./', '', $host);
  $f = sys_get_temp_dir().'/edk_dog_'.md5($host).'.json';
  if (is_file($f) && time() - filemtime($f) < TTL) { $j = json_decode(file_get_contents($f), true); return is_array($j) ? ($j['kod'] ?? '') : ''; }
  $kod = null;
  if (in_array($host, PLATS, true)) {
    $r = sb_get('/rest/v1/platform?select=data&id=eq.1');
    if (is_array($r) && !isset($r['__err'])) $kod = (string)($r[0]['data']['verify']['kod'] ?? '');
  } else {
    $slug = null; $dom = null;
    foreach (PLATS as $p) if (substr($host, -strlen('.'.$p)) === '.'.$p) $slug = substr($host, 0, -strlen('.'.$p));
    if ($slug === null) $dom = $host;
    if ($slug === null || preg_match('/^[a-z0-9-]{2,63}$/', $slug)) {
      $r = sb_get('/rest/v1/rpc/get_storefront', ['p_slug' => $slug, 'p_domain' => $dom]);
      if (is_array($r) && !isset($r['__err'])) $kod = (string)($r['store']['pub']['site']['verify']['kod'] ?? '');
      elseif ($r === null) $kod = '';
    }
  }
  if ($kod === null) { /* Supabase'e ulaşılamadı: son bilinen sürüm */
    if (is_file($f)) { $j = json_decode(file_get_contents($f), true); return is_array($j) ? ($j['kod'] ?? '') : ''; }
    return '';
  }
  @file_put_contents($f, json_encode(['kod' => $kod]));
  return $kod;
}

/* panelle aynı kurallarla temizle */
function clean_code($raw) {
  $out = ['meta' => [], 'html' => ''];
  $raw = substr((string)$raw, 0, 80000);
  if (trim($raw) === '' || !class_exists('DOMDocument')) return $out;
  $src = new DOMDocument();
  libxml_use_internal_errors(true);
  $src->loadHTML('<?xml encoding="utf-8"?><html><head></head><body>'.$raw.'</body></html>', LIBXML_NONET);
  libxml_clear_errors();
  $dst = new DOMDocument(); $box = $dst->createElement('div'); $dst->appendChild($box);
  $allowed = ['div', 'span', 'p', 'a', 'img', 'b', 'strong', 'small', 'br', 'center'];
  $drop = ['script', 'style', 'iframe', 'object', 'embed', 'noscript', 'template', 'link'];
  $okUrl = function($u) { return (bool)preg_match('~^https://[^\s"\'<>\\\\]+$~i', (string)$u); };
  $okImg = function($u) use ($okUrl) { return $okUrl($u) || (bool)preg_match('~^data:image/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=\s]+$~i', (string)$u); };
  $okId = function($v) { return (bool)preg_match('/^[\w-]{1,64}$/', (string)$v); };
  $copy = function($from, $to) use (&$copy, &$out, $dst, $allowed, $drop, $okUrl, $okImg, $okId) {
    foreach (iterator_to_array($from->childNodes) as $n) {
      if ($n->nodeType === XML_TEXT_NODE) { $to->appendChild($dst->createTextNode(mb_substr($n->textContent, 0, 500))); continue; }
      if ($n->nodeType !== XML_ELEMENT_NODE) continue;
      $tg = strtolower($n->nodeName);
      if ($tg === 'meta') {
        if ($n->hasAttribute('http-equiv') || $n->hasAttribute('charset')) continue;
        $nm = $n->getAttribute('name'); $pr = $n->getAttribute('property'); $ct = $n->getAttribute('content');
        if (($okId($nm) || preg_match('/^[\w.:-]{1,64}$/', $pr)) && $n->hasAttribute('content') && strlen($ct) <= 600 && !preg_match('/[<>]/', $ct) && count($out['meta']) < 12)
          $out['meta'][] = $nm !== '' ? ['name' => $nm, 'content' => $ct] : ['property' => $pr, 'content' => $ct];
        continue;
      }
      if (!in_array($tg, $allowed, true)) { if (!in_array($tg, $drop, true)) $copy($n, $to); continue; }
      $e = $dst->createElement($tg);
      if ($okId($n->getAttribute('id'))) $e->setAttribute('id', $n->getAttribute('id'));
      if ($tg === 'a' && $okUrl($n->getAttribute('href'))) { $e->setAttribute('href', $n->getAttribute('href')); $e->setAttribute('target', '_blank'); $e->setAttribute('rel', 'noopener'); }
      if ($tg === 'img') {
        $s = $n->getAttribute('src'); if (!$okImg($s)) continue;
        $e->setAttribute('src', preg_replace('/\s+/', '', $s)); $e->setAttribute('alt', mb_substr($n->getAttribute('alt') ?: 'ETBİS', 0, 80));
        $st = $n->getAttribute('style');
        $w = preg_match('/width\s*:\s*(\d{1,3})px/i', $st, $m) ? $m[1] : $n->getAttribute('width');
        $h = preg_match('/height\s*:\s*(\d{1,3})px/i', $st, $m) ? $m[1] : $n->getAttribute('height');
        if (preg_match('/^\d{1,3}$/', (string)$w)) $e->setAttribute('width', $w);
        if (preg_match('/^\d{1,3}$/', (string)$h)) $e->setAttribute('height', $h);
      }
      $copy($n, $e); $to->appendChild($e);
    }
  };
  foreach (['head', 'body'] as $part) { $el = $src->getElementsByTagName($part)->item(0); if ($el) $copy($el, $box); }
  $html = '';
  foreach (iterator_to_array($box->childNodes) as $c) $html .= $dst->saveHTML($c);
  $out['html'] = substr(trim($html), 0, 70000);
  return $out;
}

function esc($s) { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_HTML5, 'UTF-8'); }

$page = @file_get_contents(__DIR__.'/index.html');
if ($page === false) { http_response_code(500); exit('index.html bulunamadı'); }
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
$host = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
$c = ($host !== '' && preg_match('/^[a-z0-9.-]{3,253}$/', $host)) ? clean_code(verify_code($host)) : ['meta' => [], 'html' => ''];
if ($c['meta']) {
  $m = '';
  foreach ($c['meta'] as $x) $m .= isset($x['name']) ? '<meta name="'.esc($x['name']).'" content="'.esc($x['content']).'">' : '<meta property="'.esc($x['property']).'" content="'.esc($x['content']).'">';
  $i = stripos($page, '</head>'); if ($i !== false) $page = substr($page, 0, $i).$m."\n".substr($page, $i);
}
if ($c['html'] !== '') {
  $b = '<div class="dog52 dog52-ss" style="display:flex;justify-content:center;padding:12px 0">'.$c['html'].'</div>';
  $i = strripos($page, '</body>'); if ($i !== false) $page = substr($page, 0, $i).$b."\n".substr($page, $i);
}
echo $page;
