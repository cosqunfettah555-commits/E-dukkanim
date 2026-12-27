/* ===== v51 · "Slider ve Görseller" sekmesi + koyu modda açık içerik önizlemeleri ===== */

/* 1) Mağaza paneli: manşet slider ve kampanya bannerlarının görselleri tek, kolay bulunan bir sekmede */
function tGorsel51(t){
 if(ui.slSel===undefined&&(t.theme.slides||[]).length)ui.slSel=0;
 return `<div class="row between hd2w51"><div class="hd2"><h2>Slider ve görseller</h2><p class="mute">Mağaza ana sayfanızdaki manşet slaytlarına ve kampanya bannerlarına kendi görsellerinizi yükleyin. Değişiklikler kaydedildiği anda vitrine yansır.</p></div><a class="btn sm ghost" href="#magaza">${IC.eye||''} Vitrinde gör</a></div>
<div class="note sm gn51"><b>Önerilen boyutlar:</b> slayt görseli 1920×800 px, banner görseli 1200×600 px · JPG, PNG veya WebP. Görselin üzerine yazı yazılacağı için sol tarafı sade olan görseller daha iyi görünür.</div>
${slideEditor(t)}${bannerEditor(t)}`}

/* 2) Koyu panelde açık zeminli önizlemeler (e-posta, tema/banner önizlemesi) koyu yazı rengini korusun */
function dkText40(root){if(!root)return;const lum=(r,g,b)=>{const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
 const bgDark=e=>{let x=e;while(x&&x!==document.body){const m=getComputedStyle(x).backgroundColor.match(/[\d.]+/g);if(m&&(m[3]===undefined||+m[3]>.35))return lum(+m[0],+m[1],+m[2])<.3;x=x.parentElement}return true};
 const W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const seen=new Set();let n;while((n=W.nextNode())){const e=n.parentElement;if(!e||seen.has(e)||!n.textContent.trim())continue;seen.add(e);if(e.dataset.dk40||e.closest('.sf,svg,iframe,.ilogo,.lpm,.tc37,.tp37,.mailprev,.bnprev,.bp'))continue;
  const m=getComputedStyle(e).color.match(/[\d.]+/g);if(!m)continue;const r=+m[0],g=+m[1],b=+m[2];if(lum(r,g,b)>=.2)continue;if(!bgDark(e))continue;
  const k=.62;e.style.setProperty('color',`rgb(${Math.round(r+(255-r)*k)},${Math.round(g+(255-g)*k)},${Math.round(b+(255-b)*k)})`,'important');e.dataset.dk40='1'}}

/* 3) Ürün formu: formun altında dağınık kalan etiketler ve renk/beden seçenekleri ilgili bölümlere taşınır */
function urunFormDuzen51(){try{const f=document.querySelector('#modal form');if(!f)return;const pf=f.querySelector(':scope>.pf29');if(!pf)return;
 const secs=[...pf.querySelectorAll(':scope>.pfs29')];const fiyat=secs.find(s=>s.querySelector('input[name=price]')),stok=secs.find(s=>s.querySelector('.vmx'));
 const bay=f.querySelector(':scope>.row:has(input[name=f_kampanya])');
 if(bay&&fiyat){const b=fiyat.querySelector('.pfb29');let et=b.querySelector('.etk51');if(!et){et=document.createElement('div');et.className='etk51';const y=b.querySelector('label.row.sm:has(input[name=f_yeni])');if(y)et.appendChild(y);b.appendChild(et)}
  [...bay.children].forEach(c=>et.appendChild(c));bay.remove()}
 const g2=f.querySelector(':scope>.g2:has(.vgrid)');
 if(g2&&stok){const b=stok.querySelector('.pfb29'),vg=g2.querySelector('.vgrid');if(vg){vg.classList.add('vg51');b.insertBefore(vg,b.firstChild)}
  const at=g2.querySelector('label.f:has(textarea)');if(at){at.style.display='none';b.appendChild(at)}g2.remove()}
}catch(e){}}
{const om=openModal;openModal=function(){const o=om.apply(this,arguments);urunFormDuzen51();return o}}
{const r0=render;render=function(){const o=r0.apply(this,arguments);urunFormDuzen51();return o}}

/* 4) Koyu panelde slayt/banner önizlemeleri ve renk düğmeleri gerçek renklerini/görsellerini göstersin */
function onizRenk51(){try{if(!document.documentElement.classList.contains('dash40-on'))return;
 document.querySelectorAll('.adm .main :is(.bnprev,.bgb,.slthumb,.bnsw),#modal :is(.bnprev,.bgb,.slthumb)').forEach(e=>{const b=e.style.getPropertyValue('background')||e.style.getPropertyValue('background-image');if(b&&e.style.getPropertyPriority('background')!=='important')e.style.setProperty('background',b,'important')})}catch(e){}}
{const r0=render;render=function(){const o=r0.apply(this,arguments);onizRenk51();return o}}
