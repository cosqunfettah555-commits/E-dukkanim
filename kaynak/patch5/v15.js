/* ================= v15: Supabase ücretsiz plan tasarrufu (küçük resimler, kullanılmayan dosya temizliği, vitrin önbelleği, kullanım göstergesi) ================= */
/* liste/kart görünümünde küçük resim (≈480px) kullan; ürün sayfası büyük görseli kullanır */
{const a0=art;art=function(p,cls,tint){if(p&&p.thumb&&safeImg(p.thumb)&&safeImg(p.img))return a0({...p,img:p.thumb},cls,tint);return a0(p,cls,tint)}}
function shrinkData(d,max,q){return new Promise(res=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);let o=c.toDataURL('image/webp',q);if(!/^data:image\/webp/.test(o))o=c.toDataURL('image/jpeg',q);res(o)};im.onerror=()=>res(null);im.src=d})}
{const ua=uploadAll;uploadAll=async function(t){const sid=t._sb.id;
 for(const p of t.products){if(typeof p.img==='string'&&p.img.startsWith('data:image/')){const th=await shrinkData(p.img,480,.74);if(th){p.thumb=await upImg(sid,th)}}else if(!p.img){delete p.thumb}}
 await ua(t);for(const p of t.products)if(p.thumb&&!p.img)delete p.thumb}}
/* artık kullanılmayan görselleri depodan sil (1 GB dosya kotası için) */
const MEDIA=()=>SBC.url+'/storage/v1/object/public/media/';
function usedImgs(t){const S=new Set(),add=v=>{if(typeof v==='string'&&v.startsWith(MEDIA()))S.add(v.slice(MEDIA().length))};const th=t.theme||{};add(th.logo);add(th.banner);(th.slides||[]).forEach(s=>add(s.img));(th.banners||[]).forEach(b=>add(b.img));
 t.products.forEach(p=>{add(p.img);add(p.thumb);(p.imgs||[]).forEach(add)});(t.promos||[]).forEach(p=>add(p.img));return S}
{const so=snapOwner;snapOwner=function(t){so(t);if(SNAP.o)SNAP.o.imgs=usedImgs(t)}}
{const fo=flushOwner;flushOwner=async function(){await fo();const S=SNAP.o;if(!S||SA.on)return;const t=DB.tenants[S.slug];if(!t||!t._sb||t._ph)return;const now=usedImgs(t),old=S.imgs||new Set();
 const gone=[...old].filter(x=>!now.has(x)&&x.startsWith(t._sb.id+'/'));S.imgs=now;if(gone.length){try{await sbReq('/storage/v1/object/media',{method:'DELETE',body:{prefixes:gone}});for(const[k,v]of UPC)if(gone.some(g=>v.endsWith(g)))UPC.delete(k)}catch(e){console.warn('görsel temizliği',e)}}}}
/* vitrin verisini kısa süre önbellekte tut (aynı ziyaretçi sayfalar arası gezinirken tekrar indirmesin) */
{const ls0=sbLoadStore;sbLoadStore=async function(tg){const k='edk_sf_'+(tg.slug||tg.domain);try{const c=JSON.parse(sessionStorage.getItem(k)||'null');if(c&&Date.now()-c.at<180000){const R=SB.rpc;SB.rpc=async(fn,a,o)=>{if(fn==='get_storefront'){SB.rpc=R;return c.j}return R(fn,a,o)};try{return await ls0(tg)}finally{SB.rpc=R}}}catch(e){}
 const R=SB.rpc;SB.rpc=async(fn,a,o)=>{const j=await R(fn,a,o);if(fn==='get_storefront'){SB.rpc=R;try{sessionStorage.setItem(k,JSON.stringify({at:Date.now(),j}))}catch(e){}}return j};try{return await ls0(tg)}finally{SB.rpc=R}}}
/* sipariş sonrası önbelleği boşalt (stok güncel görünsün) */
{const fc=F.co;F.co=async f=>{await fc(f);if(sbOn()&&ui.visit)try{for(const k of Object.keys(sessionStorage))if(k.startsWith('edk_sf_'))sessionStorage.removeItem(k)}catch(e){}}}
/* süper yönetici: ücretsiz plan kullanım göstergesi */
let USAGE=null;
function usageCard(){if(!sbOn())return '';if(!USAGE){SB.rpc('admin_usage',{},{ctx:'a'}).then(j=>{USAGE=j;render()}).catch(()=>{USAGE={err:1};render()});return ''}
 if(USAGE.err)return `<section class="card"><p class="mute sm" style="margin:0">Kullanım bilgisi alınamadı: supabase_schema.sql dosyasını güncel sürümle tekrar çalıştırın.</p></section>`;
 const mb=b=>(b/1048576).toFixed(b<10485760?1:0)+' MB';const bar=(v,max,label,sub)=>{const pc=Math.min(100,v/max*100);return `<div class="ubar"><div class="row between"><b>${label}</b><span>${mb(v)} / ${mb(max)}</span></div><div class="ub"><i style="width:${pc.toFixed(1)}%;background:${pc>85?'#d93b4f':pc>60?'#e8a317':'#12a150'}"></i></div><small class="mute">${sub}</small></div>`};
 return `<section class="card ucard"><div class="row between"><h3 style="margin:0">Supabase ücretsiz plan kullanımı</h3><button class="btn sm ghost" data-act="usagere">Yenile</button></div><div class="g2">${bar(+USAGE.db_bytes,524288000,'Veritabanı',`${USAGE.stores} mağaza · ${USAGE.products} ürün · ${USAGE.orders} sipariş`)}${bar(+USAGE.storage_bytes,1073741824,'Görsel depolama',`${USAGE.objects} dosya · ortalama ${USAGE.objects?mb(USAGE.storage_bytes/USAGE.objects):'0 MB'}`)}</div><p class="mute sm" style="margin:0">Aylık 5 GB veri trafiği (egress) sınırını Supabase › Usage sayfasından izleyin. %85'i geçen bir gösterge kırmızıya döner.</p></section>`}
A.usagere=()=>{USAGE=null;render()};
{const sg=saGenel;saGenel=function(){const h=sg();const u=usageCard();if(!u)return h;const i=h.indexOf('</div>',h.indexOf('<div class="hd2">'));return i<0?u+h:h.slice(0,i+6)+u+h.slice(i+6)}}
