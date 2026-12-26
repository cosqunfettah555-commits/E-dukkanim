/* ================= v16: vitrin tasarım sistemi, tema kimlikleri, görsel yükleme notları ================= */
const HERO={atolye:'hero-bleed ar-tall',vybe:'hero-bleed ar-tall',kozetica:'hero-bleed ar-tall',sade:'hero-bleed ar-tall',zirve:'hero-bleed',
 lavanta:'hero-round',pamuk:'hero-round',pinkin:'hero-round',kampus:'hero-round',savory:'hero-round',pazar:'hero-round',grossin:'',
 pirlanta:'hero-lux ar-port',recitta:'hero-lux ar-port',aroma:'hero-lux',sayfa:'hero-lux',lina:'hero-lux ar-port',
 mese:'hero-split ar-port',vinny:'hero-split ar-tall',orquid:'hero-split',kurum:'hero-split',
 devre:'hero-tech',nova:'hero-tech',pist:'hero-tech',atlas:'hero-tech'};
{const sc=sfCls;sfCls=th=>{const T0=themeOf(th);return `${sc(th)} v2 ${HERO[T0.id]||''}`}}
/* yükleme alanlarına boyut/format notu */
const UPN={logo:'<b>Logo:</b> PNG veya SVG, şeffaf zemin, yatay, en az 600×200 px. Üst bilgide en fazla 48 px yüksekliğinde orantılı gösterilir.',
 slimg:'<b>Manşet görseli:</b> 1920×720 px (8:3), JPG / PNG / WebP, en fazla 5 MB. Önemli kısmı ortada tutun; mobilde kenarlar kırpılır, üstüne yazı gelir.',
 bnimg:'<b>Banner görseli:</b> 1000×600 px (5:3), JPG / PNG / WebP. Alanı doldurur; yazının okunması için koyu bir katman eklenir.',
 banner:'<b>Banner görseli:</b> 1600×500 px, JPG / PNG / WebP.',
 primg:'<b>Kart görseli:</b> kare, 1200×1200 px, açık/beyaz zemin, JPG / PNG / WebP. Kare olmayan görseller kırpılmadan kutuya sığdırılır.',
 gimg:'<b>Ürün görselleri:</b> kare, 1200×1200 px, açık/beyaz zemin, JPG / PNG / WebP, en fazla 4 adet. Kare olmayan görseller kırpılmadan sığdırılır.',
 doc:'<b>Belge:</b> PDF, JPG veya PNG, en fazla 10 MB.',invfile:'<b>Fatura:</b> PDF, en fazla 10 MB.'};
function addUpNotes(root){for(const inp of (root||document).querySelectorAll('input[type=file][data-ch]')){const k=inp.dataset.ch,n=UPN[k];if(!n)continue;const host=inp.closest('label')||inp;if(host.nextElementSibling&&host.nextElementSibling.classList.contains('upnote'))continue;host.insertAdjacentHTML('afterend',`<small class="upnote">${n}</small>`)}}
{const r0=render;render=function(){const x=r0.apply(this,arguments);try{addUpNotes()}catch(e){}return x}}
{const om=openModal;openModal=function(){const x=om.apply(this,arguments);try{addUpNotes($('#modal'))}catch(e){}return x}}
/* manşet görselleri daha keskin (1920px) */
C.slimg=async el=>{const f=el.files[0];if(!f)return;try{curSlide().img=await readImg(f,1920);thSave();render();toast('Manşet görseli eklendi.')}catch(e){toast(String(e),'err')}};
