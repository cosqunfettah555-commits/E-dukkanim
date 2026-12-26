/* ================= v6: tüm ürün ve slayt görselleri WebP ================= */
const WEBP_OK=(()=>{try{const c=document.createElement('canvas');c.width=c.height=1;return c.toDataURL('image/webp').startsWith('data:image/webp')}catch(e){return false}})();
const isWebp=s=>/^data:image\/webp;/.test(s||'');
readImg=function(file,max,type){type=type||'image/webp';return new Promise((res,rej)=>{if(!/^image\//.test(file.type))return rej('Lütfen bir görsel dosyası seçin.');const fr=new FileReader();fr.onerror=()=>rej('Dosya okunamadı.');
 fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d');
  if(type==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(im,0,0,c.width,c.height);let d=c.toDataURL(type,.82);
  if(type==='image/webp'&&!isWebp(d)){x.globalCompositeOperation='destination-over';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);d=c.toDataURL('image/jpeg',.82)}res(d)};im.onerror=()=>rej('Görsel açılamadı.');im.src=fr.result};fr.readAsDataURL(file)})};
function toWebp(src,max){return new Promise(res=>{if(!WEBP_OK||!safeImg(src)||isWebp(src))return res(src);const im=new Image();im.onload=()=>{try{const k=Math.min(1,(max||1400)/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
 c.getContext('2d').drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/webp',.82);res(isWebp(d)?d:src)}catch(e){res(src)}};im.onerror=()=>res(src);im.src=src})}
/* eski JPEG/PNG kayıtlarını WebP'ye dönüştür (ürün, galeri, slayt, banner) */
async function webpMigrate(){if(!WEBP_OK)return 0;let n=0;const conv=async(o,k,max)=>{const v=o&&o[k];if(typeof v==='string'&&safeImg(v)&&!isWebp(v)){const w=await toWebp(v,max);if(w!==v){o[k]=w;n++}}};
 for(const t of Object.values(DB.tenants||{})){for(const p of t.products||[]){await conv(p,'img',1000);if(Array.isArray(p.imgs))for(let i=0;i<p.imgs.length;i++)await conv(p.imgs,i,1000)}
  const th=t.theme||{};for(const s of th.slides||[])await conv(s,'img',1400);for(const b of th.banners||[])await conv(b,'img',1000);await conv(th,'banner',1400)}
 if(n){save();render()}return n}
/* görseli olmayan ürünlerin çizimleri de WebP olarak gösterilir */
const ARTW=new Map(),ARTQ=new Set();let artT=0;
{const oa=art;art=function(p,cls='',tint){const s=oa(p,cls,tint);if(!WEBP_OK||/^<img/.test(s))return s;const key=`${p.hue??210}|${p.icon||'box'}|${tint||''}`;const w=ARTW.get(key);
 if(w)return `<img class="pimg ${cls}" src="${w}" alt="${esc(p.alt||p.name||'')}" data-wk="${esc(key)}">`;ARTQ.add(key+'\u0001'+s);clearTimeout(artT);artT=setTimeout(artFlush,0);return s.replace('<svg ',`<svg data-wk="${esc(key)}" `)}}
async function artFlush(){const L=[...ARTQ];ARTQ.clear();for(const it of L){const[key,svg]=it.split('\u0001');if(ARTW.has(key))continue;
 const src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace(/class="[^"]*"/,'').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" '));
 const d=await new Promise(res=>{const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=480;c.getContext('2d').drawImage(im,0,0,480,480);res(c.toDataURL('image/webp',.86))}catch(e){res(null)}};im.onerror=()=>res(null);im.src=src});
 if(!d||!isWebp(d))continue;ARTW.set(key,d);
 document.querySelectorAll(`svg[data-wk="${CSS.escape(key)}"]`).forEach(el=>{const img=document.createElement('img');img.className=el.getAttribute('class')||'pimg';img.src=d;img.alt='';img.dataset.wk=key;el.replaceWith(img)})}}
setTimeout(webpMigrate,50);
