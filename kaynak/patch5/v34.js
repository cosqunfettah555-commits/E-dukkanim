/* ================= v34 · AŞAMA 3: CANLI TEMA EDİTÖRÜ ================= */
const TE_FONTS=['theme','Inter','Poppins','Montserrat','Nunito','Lora','Playfair Display','DM Sans','Outfit','Manrope','Rubik','Work Sans','Roboto','Space Grotesk','Sora','Oswald','Barlow','Archivo','Plus Jakarta Sans','Hanken Grotesk'];
const TE_PAGES={home:'Ana sayfa',list:'Ürün listesi / kategori',product:'Ürün sayfası'};
const TE_DEV={d:[1280,'Masaüstü'],t:[820,'Tablet'],m:[390,'Mobil']};
const TE_HEX=/^#[0-9a-f]{6}$/i;
const isTE34=()=>isPrev28()&&/[?&]te=1/.test(location.search);
function teDefPages(){return{list:{cols:'theme'},product:{related:true,sticky:true}}}
function teSt(t){t.settings.te34=t.settings.te34||{};const S=t.settings.te34;
 if(!S.draft||typeof S.draft!=='object')S.draft={glob:{primary:prim(t.theme),font:(t.theme.typo||{}).font||'theme',radius:'theme'},pages:teDefPages()};
 S.draft.glob=S.draft.glob||{primary:prim(t.theme),font:'theme',radius:'theme'};S.draft.pages=S.draft.pages||teDefPages();
 if(!Array.isArray(t.teVers34))t.teVers34=[];if(Array.isArray(S.vers)){t.teVers34=S.vers.concat(t.teVers34).slice(0,15);delete S.vers}return S}
const teVers=t=>{teSt(t);return t.teVers34};
function teDoc(t){const S=teSt(t);return{schema:'edk-theme/1',theme:t.theme.template||'',home:hedD28(t),glob:S.draft.glob,pages:S.draft.pages}}
function teLiveDoc(t){const S=teSt(t),H=t.settings.home||{};return{schema:'edk-theme/1',theme:t.theme.template||'',home:Array.isArray(H.live)?H.live:null,glob:(S.live||{}).glob||null,pages:(S.live||{}).pages||null}}
/* JSON şema doğrulaması: yayınlama, içe aktarma ve önizleme öncesi */
function teValidate(o){const E=[];if(!o||typeof o!=='object'||Array.isArray(o))return['Kök değer bir nesne olmalı.'];
 const str=(v,n,max)=>{if(v!=null&&(typeof v!=='string'||v.length>max))E.push(`${n}: en fazla ${max} karakterlik metin olmalı`)};
 if(o.schema!=null&&o.schema!=='edk-theme/1')E.push('schema: "edk-theme/1" olmalı');
 if(!Array.isArray(o.home))E.push('home: bölüm listesi (dizi) olmalı');else{if(o.home.length>30)E.push('home: en fazla 30 bölüm eklenebilir');const ids=new Set();
  o.home.forEach((s,i)=>{const n=`home[${i}]`;if(!s||typeof s!=='object'||Array.isArray(s)){E.push(n+': nesne olmalı');return}
   if(!SECT28[s.k])E.push(`${n}.k: bilinmeyen bölüm türü "${String(s.k).slice(0,20)}"`);
   if(typeof s.id!=='string'||!s.id||s.id.length>40)E.push(n+'.id: zorunlu kısa metin');else if(ids.has(s.id))E.push(n+'.id: tekrar eden kimlik');else ids.add(s.id);
   if(s.on!=null&&typeof s.on!=='boolean')E.push(n+'.on: true/false olmalı');if(s.rev!=null&&typeof s.rev!=='boolean')E.push(n+'.rev: true/false olmalı');
   str(s.title,n+'.title',80);str(s.body,n+'.body',1500);str(s.btn,n+'.btn',30);str(s.cat,n+'.cat',64);
   if(s.n!=null&&!(Number.isInteger(+s.n)&&+s.n>=2&&+s.n<=24))E.push(n+'.n: 2–24 arası tam sayı olmalı');
   if(s.src!=null&&!ROWSRC28[s.src])E.push(n+'.src: geçersiz ürün kaynağı');
   if(s.img&&!imgOk39(s.img))E.push(`${n}.img: bilgisayardan yüklenen görsel ya da https:// ile başlayan bir adres olmalı`);if(s.url&&!/^https:\/\/[^\s<>"']+$/.test(s.url))E.push(`${n}.url: https:// ile başlayan geçerli bir adres olmalı`);
   if(s.align!=null&&!['l','c'].includes(s.align))E.push(n+'.align: "l" veya "c" olmalı');
   if(s.style!=null&&!['chips','tiles','bubbles'].includes(s.style))E.push(n+'.style: chips, tiles veya bubbles olmalı');
   const extra=Object.keys(s).filter(k=>!['id','k','on','title','body','n','src','cat','img','url','btn','align','style','rev'].includes(k));if(extra.length)E.push(`${n}: tanımsız alan(lar) ${extra.slice(0,3).join(', ')}`)})}
 const g=o.glob;if(!g||typeof g!=='object')E.push('glob: nesne olmalı');else{if(g.primary&&!TE_HEX.test(g.primary))E.push('glob.primary: #RRGGBB biçiminde renk olmalı');if(g.font&&!TE_FONTS.includes(g.font))E.push('glob.font: desteklenmeyen yazı tipi');if(g.radius&&!['theme','0','2'].includes(String(g.radius)))E.push('glob.radius: "theme", "0" veya "2" olmalı')}
 const P=o.pages;if(!P||typeof P!=='object')E.push('pages: nesne olmalı');else{if(P.list&&!['theme','2','3','4','5'].includes(String(P.list.cols)))E.push('pages.list.cols: "theme" ya da 2–5 olmalı');if(P.product)for(const k of ['related','sticky'])if(P.product[k]!=null&&typeof P.product[k]!=='boolean')E.push(`pages.product.${k}: true/false olmalı`)}
 return E}
/* önizlemeye gönderilmeden önce geçersiz adresler ayıklanır (taslak yarım yazılmış olabilir) */
function teSan(d){const o=JSON.parse(JSON.stringify(d||{}));o.home=(Array.isArray(o.home)?o.home:[]).filter(s=>s&&SECT28[s.k]).slice(0,30).map(s=>{if(s.img&&!imgOk39(s.img))delete s.img;if(s.url&&!/^https:\/\/[^\s<>"']+$/.test(s.url))delete s.url;return s});o.glob=o.glob||{};if(o.glob.primary&&!TE_HEX.test(o.glob.primary))delete o.glob.primary;if(o.glob.font&&!TE_FONTS.includes(o.glob.font))o.glob.font='theme';o.pages=o.pages||teDefPages();return o}

/* ---- vitrine etkisi: yayındaki (ya da editör önizlemesindeki) sayfa ve genel ayarlar ---- */
function teEff(t){if(isTE34()&&ui.te34pv)return ui.te34pv;const S=(t.settings||{}).te34;return S&&S.live?S.live:null}
{const sc=sfCls;sfCls=function(th){let c=sc.apply(this,arguments);try{const t=T();const e=t&&teEff(t);if(e){const P=e.pages||{},g=e.glob||{},v=(ui.sf||{}).view;
 const cols=String((P.list||{}).cols||'theme');if(cols!=='theme'&&v==='list')c+=' pl-c'+cols;
 if(v==='product'){if((P.product||{}).related===false)c+=' pp-norel';if((P.product||{}).sticky===false)c+=' pp-nosticky'}
 if(String(g.radius)==='0')c+=' g34-r0';if(String(g.radius)==='2')c+=' g34-r2'}}catch(e){}return c}}
{const sh=secHTML28;secHTML28=function(t,s,prev){const h=sh.apply(this,arguments);if(!isTE34())return h;return `<div class="sec34 ${ui.te34sel===s.id?'sel':''}" data-sid="${esc(s.id)}">${h||`<div class="ds-empty">${esc(SECT28[s.k]||s.k)} · gösterilecek içerik yok</div>`}</div>`}}

/* ---- editör önizleme çerçevesi (iframe içinde çalışır) ---- */
if(isPrev28()){
 /* önizleme hiçbir şeyi kaydetmez ve sunucuya göndermez */
 save=function(){};try{flushOwner=async function(){}}catch(e){}
}
if(isTE34()){document.documentElement.classList.add('prv34');
 window.addEventListener('message',e=>{if(e.source!==window.parent)return;const m=e.data||{};if(m.edk!=='te34')return;const t=T();if(!t)return;const d=teSan(m.doc);
  t.settings.home=t.settings.home||{};t.settings.home.draft=d.home;t.settings.home.on=true;ui.te34pv={glob:d.glob,pages:d.pages};
  if(d.glob.primary)t.theme.primary=d.glob.primary;t.theme.typo=t.theme.typo||{};t.theme.typo.font=d.glob.font||'theme';try{loadFont(t.theme.typo.font)}catch(er){}
  ui.te34sel=m.sel||null;ui.sf=ui.sf||{};
  if(m.page!==ui.te34page){ui.te34page=m.page;if(m.page==='list')Object.assign(ui.sf,{view:'list',cat:'',pid:null});else if(m.page==='product'){const p=(t.products||[]).find(x=>x.on!==false)||t.products[0];if(p)Object.assign(ui.sf,{view:'product',pid:p.id})}else Object.assign(ui.sf,{view:'home',pid:null});window.scrollTo(0,0)}
  render();if(m.sel&&m.scroll){const el=document.querySelector(`.sec34[data-sid="${CSS.escape(m.sel)}"]`);if(el)el.scrollIntoView({block:'center',behavior:'smooth'})}});
 document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.sec34');if(s){e.preventDefault();e.stopPropagation();window.parent.postMessage({edk:'te34sel',id:s.dataset.sid},'*');return}
  const a=e.target.closest&&e.target.closest('a[href]');if(a&&!a.getAttribute('href').startsWith('#')){e.preventDefault()}},true);
 setTimeout(()=>window.parent.postMessage({edk:'te34ready'},'*'),50);
}

/* ---- editör durumu, geri al / yinele ---- */
const TE=()=>ui.te34||(ui.te34={page:'home',sel:null,dev:'d',tab:'sec',undo:[],redo:[],errs:null,lastK:'',lastT:0});
function teSnap(t){return JSON.stringify({home:hedD28(t),d:teSt(t).draft})}
function teRestore(snap){const t=T(),o=JSON.parse(snap);t.settings.home=t.settings.home||{};t.settings.home.draft=o.home;teSt(t).draft=o.d}
function teMut(fn,key){const t=T(),U=TE();const before=teSnap(t);fn(t);const after=teSnap(t);if(before===after){if(!key)teRender();return}
 const now=Date.now();if(!(key&&key===U.lastK&&now-U.lastT<900)){U.undo.push(before);if(U.undo.length>80)U.undo.shift()}U.lastK=key||'';U.lastT=now;U.redo=[];U.errs=null;teCommit(key?false:true)}
function teCommit(full=true){save();tePush();if(full)teRender();else teRenderTop()}
A.teundo=()=>{const U=TE(),t=T();if(!U.undo.length)return;U.redo.push(teSnap(t));teRestore(U.undo.pop());U.lastK='';teCommit()};
A.teredo=()=>{const U=TE(),t=T();if(!U.redo.length)return;U.undo.push(teSnap(t));teRestore(U.redo.pop());U.lastK='';teCommit()};
let tePT=0;function tePush(scroll){clearTimeout(tePT);tePT=setTimeout(()=>{const f=$('#te34f');const t=T();if(!f||!f.contentWindow||!t)return;try{f.contentWindow.postMessage({edk:'te34',doc:JSON.parse(JSON.stringify(teDoc(t))),page:TE().page,sel:TE().sel,scroll:!!scroll},'*')}catch(e){}},60)}
window.addEventListener('message',e=>{const f=$('#te34f');if(!f||e.source!==f.contentWindow)return;const m=e.data||{};
 if(m.edk==='te34ready')tePush();if(m.edk==='te34sel'){const U=TE();U.sel=m.id;U.tab='sec';teRender();tePush()}});
const teDirty=t=>{const a=teDoc(t),b=teLiveDoc(t);return JSON.stringify([a.home,a.glob,a.pages])!==JSON.stringify([b.home,b.glob,b.pages])};

/* ---- editör arayüzü ---- */
A.teopen=()=>{const t=T();if(!t)return;teSt(t);hedD28(t);ui.te34=null;const U=TE();U.sel=(hedD28(t)[0]||{}).id||null;
 let el=$('#te34');if(!el){el=document.createElement('div');el.id='te34';document.body.appendChild(el)}
 const src=location.pathname+'?onizleme=1&te=1'+(sbOn()?'':'')+'#magaza';
 el.innerHTML=`<div class="te34" role="dialog" aria-label="Tema editörü"><header class="te34-top" id="te34top"></header><div class="te34-body"><aside class="te34-l" id="te34l"></aside><div class="te34-c" id="te34c"><div class="te34-fw" id="te34w"><iframe id="te34f" src="${esc(src)}" title="Mağaza önizleme"></iframe></div></div><aside class="te34-r" id="te34r"></aside></div></div>`;
 document.body.style.overflow='hidden';$('#te34f').addEventListener('load',()=>setTimeout(()=>tePush(),250));teRender();requestAnimationFrame(teFit)};
A.teclose=()=>{const el=$('#te34');if(el)el.remove();document.body.style.overflow='';ui.te34=null;render()};
function teFit(){const c=$('#te34c'),w=$('#te34w'),f=$('#te34f');if(!c||!f)return;const dw=TE_DEV[TE().dev][0];const aw=c.clientWidth-36,ah=c.clientHeight-36;const sc=Math.min(1,aw/dw);
 f.style.width=dw+'px';f.style.height=Math.round(ah/sc)+'px';f.style.transform=`scale(${sc})`;f.style.transformOrigin='0 0';w.style.width=Math.round(dw*sc)+'px';w.style.height=ah+'px'}
window.addEventListener('resize',()=>{if($('#te34'))teFit()});
function teRender(){if(!$('#te34'))return;teRenderTop();const t=T(),U=TE();
 /* sol: bölümler ve bileşen paleti */
 const D=hedD28(t);
 $('#te34l').innerHTML=U.page==='home'?`<h4>Sayfa bölümleri</h4><ol class="te34-secs" id="te34secs">${D.map((s,i)=>`<li draggable="true" data-ix="${i}" class="${s.id===U.sel?'on':''} ${s.on===false?'off':''}" data-act="tesel" data-v="${esc(s.id)}"><span class="hdrag" aria-hidden="true">⋮⋮</span><b>${esc(SECT28[s.k]||s.k)}${s.title?` · ${esc(s.title)}`:''}</b><button class="ib" data-act="teeye" data-v="${esc(s.id)}" aria-label="${s.on===false?'Göster':'Gizle'}" title="${s.on===false?'Göster':'Gizle'}">${s.on===false?'◌':'●'}</button></li>`).join('')||'<li class="ds-empty" style="justify-content:center">Henüz bölüm yok</li>'}</ol>
  <h4 style="margin-top:18px">Bileşen ekle</h4><div class="te34-pal">${Object.entries(SECT28).map(([k,n])=>`<button draggable="true" data-pal="${k}" data-act="teadd" data-v="${k}">+ ${esc(n)}</button>`).join('')}</div><p class="sm mute">Bileşeni sürükleyip listedeki yerine bırakın ya da tıklayarak sona ekleyin.</p>`
  :`<h4>${esc(TE_PAGES[U.page])}</h4><p class="sm mute">Bu sayfanın düzeni bölüm bazlı değil; sağdaki <b>Sayfa</b> sekmesinden ızgara, ilgili ürünler ve sabit satın alma çubuğu gibi ayarları değiştirin.</p><button class="btn sm" data-act="tetab" data-v="page">Sayfa ayarlarını aç</button>`;
 /* sağ: sekmeler */
 const tabs=[['sec','Bölüm'],['glob','Tema'],['page','Sayfa'],['ver','Sürümler']];
 $('#te34r').innerHTML=`<div class="te34-tabs" role="tablist">${tabs.map(([k,n])=>`<button role="tab" aria-selected="${U.tab===k}" class="${U.tab===k?'on':''}" data-act="tetab" data-v="${k}">${n}</button>`).join('')}</div>${teRight(t)}`}
function teRenderTop(){const el=$('#te34top');if(!el)return;const t=T(),U=TE();const dirty=teDirty(t);
 el.innerHTML=`<button class="btn ghost" data-act="teclose">← Panele dön</button><b>Tema editörü</b><select id="te34pg" data-ch="tepage" aria-label="Düzenlenen sayfa">${Object.entries(TE_PAGES).map(([k,n])=>`<option value="${k}" ${U.page===k?'selected':''}>${n}</option>`).join('')}</select>
 <div class="te34-dev" role="group" aria-label="Cihaz">${Object.entries(TE_DEV).map(([k,[w,n]])=>`<button class="${U.dev===k?'on':''}" data-act="tedev" data-v="${k}" aria-pressed="${U.dev===k}" title="${w}px">${n}</button>`).join('')}</div>
 <button class="btn ghost" data-act="teundo" ${U.undo.length?'':'disabled'} title="Geri al (Ctrl+Z)">↶ Geri al</button><button class="btn ghost" data-act="teredo" ${U.redo.length?'':'disabled'} title="Yinele (Ctrl+Y)">↷ Yinele</button>
 <span class="te34-st" role="status">${dirty?'● Yayınlanmamış değişiklikler (taslak kaydedildi)':'Taslak, yayındaki sürümle aynı'}</span>
 <button class="btn ghost" data-act="teprevtab">Yeni sekmede önizle</button><button class="btn pri" data-act="tepub" ${dirty?'':'disabled'}>Yayınla</button>`}
function teRight(t){const U=TE(),S=teSt(t),D=hedD28(t);
 if(U.tab==='sec'){if(U.page!=='home')return '<p class="sm mute">Bölüm düzenleme ana sayfa için geçerlidir. Üstten “Ana sayfa”yı seçin.</p>';const s=D.find(x=>x.id===U.sel);if(!s)return '<p class="sm mute">Düzenlemek için soldan ya da önizlemeden bir bölüm seçin.</p>';
  const f=(k,l,v,x='')=>`<label class="f"><span>${l}</span><input data-in="tef" data-k="${k}" value="${esc(v??'')}" ${x}></label>`,ta=(k,l,v,r=4,m=1500)=>`<label class="f"><span>${l}</span><textarea data-in="tef" data-k="${k}" rows="${r}" maxlength="${m}">${esc(v||'')}</textarea></label>`,sel=(k,l,o,v)=>`<label class="f"><span>${l}</span><select data-ch="tef" data-k="${k}">${o.map(([a,b])=>`<option value="${esc(a)}" ${String(v??'')===String(a)?'selected':''}>${esc(b)}</option>`).join('')}</select></label>`;
  const cats=[['','Tüm ürünler'],...(t.cats||[]).map(c=>[c.id,c.n])];
  const body={row:f('title','Başlık',s.title,'maxlength="80"')+sel('src','Ürün kaynağı',Object.entries(ROWSRC28),s.src||'yeni')+f('n','Ürün sayısı (2–24)',s.n||8,'type="number" min="2" max="24"'),
   cat:f('title','Başlık (boşsa kategori adı)',s.title,'maxlength="80"')+sel('cat','Kategori',cats,s.cat)+f('n','Ürün sayısı (2–24)',s.n||8,'type="number" min="2" max="24"'),
   cats:sel('style','Görünüm',[['chips','Yuvarlak etiketler'],['tiles','Büyük kutular'],['bubbles','Baloncuklar']],s.style||'chips'),
   text:f('title','Başlık',s.title,'maxlength="80"')+ta('body','Metin',s.body,5)+sel('align','Hizalama',[['l','Sola'],['c','Ortaya']],s.align||'l'),
   imgtext:f('title','Başlık',s.title,'maxlength="80"')+ta('body','Metin',s.body,4,1000)+imgPick39('te',s.img)+f('btn','Buton yazısı',s.btn,'maxlength="30"')+sel('cat','Buton hedefi',cats,s.cat)+`<label class="sw-row"><span>Görseli sağa al</span><input type="checkbox" data-ch="tef" data-k="rev" ${s.rev?'checked':''}></label>`,
   video:f('title','Başlık',s.title,'maxlength="80"')+f('url','Video adresi (YouTube, Vimeo, .mp4 · https)',s.url,'type="url"')}[s.k]||'<p class="sm mute">Bu bölümün içeriği temanın kendi ayarlarından (slider, banner, kategoriler) gelir; burada konumunu ve görünürlüğünü yönetirsiniz.</p>';
  const bad=[s.img&&!imgOk39(s.img)?'img':'',s.url&&!/^https:\/\/[^\s<>"']+$/.test(s.url)?'url':''].filter(Boolean);
  return `<form onsubmit="return false"><h3 style="margin:0">${esc(SECT28[s.k]||s.k)}</h3>${body}${bad.length?'<div class="te34-err">Görsel ya da video adresi geçersiz; düzeltilene kadar önizlemede gösterilmez ve yayınlanamaz.</div>':''}
   <label class="sw-row"><span>Bölümü göster</span><input type="checkbox" data-ch="tef" data-k="on" ${s.on!==false?'checked':''}></label>
   <div class="row wrap"><button type="button" class="btn sm" data-act="temv" data-v="-1">↑ Yukarı</button><button type="button" class="btn sm" data-act="temv" data-v="1">↓ Aşağı</button><button type="button" class="btn sm" data-act="tedup">Çoğalt</button><button type="button" class="btn sm ghost bad" data-act="tedel">Sil</button></div></form>`}
 if(U.tab==='glob'){const g=S.draft.glob;return `<form onsubmit="return false"><h3 style="margin:0">Genel tema ayarları</h3><p class="sm mute" style="margin:0">Taslakta tutulur; <b>Yayınla</b> deyince vitrine ve Tema sekmesindeki renk/yazı tipi ayarlarına uygulanır.</p>
  <label class="f"><span>Ana renk</span><div class="row"><input type="color" data-in="teg" data-k="primary" value="${esc(TE_HEX.test(g.primary||'')?g.primary:prim(t.theme))}" style="width:56px;min-height:44px;padding:2px"><input data-in="teg" data-k="primary" value="${esc(g.primary||'')}" maxlength="7" placeholder="#0A2540" aria-label="Ana renk (hex)"></div></label>
  <label class="f"><span>Yazı tipi</span><select data-ch="teg" data-k="font">${TE_FONTS.map(f=>`<option value="${f}" ${(g.font||'theme')===f?'selected':''}>${f==='theme'?'Temanın yazı tipi':f}</option>`).join('')}</select></label>
  <label class="f"><span>Köşe stili</span><select data-ch="teg" data-k="radius">${[['theme','Temanın varsayılanı'],['0','Keskin köşeler'],['2','Yuvarlak köşeler']].map(([a,b])=>`<option value="${a}" ${String(g.radius||'theme')===a?'selected':''}>${b}</option>`).join('')}</select></label>
  ${g.primary&&!TE_HEX.test(g.primary)?'<div class="te34-err">Renk #RRGGBB biçiminde olmalı.</div>':''}</form>`}
 if(U.tab==='page'){const P=S.draft.pages,H=t.settings.home||{};
  if(U.page==='home')return `<h3 style="margin:0 0 8px">Ana sayfa</h3><label class="sw-row"><span>Özel ana sayfa düzenini kullan<small class="mute" style="display:block">Kapalıysa temanın varsayılan ana sayfası gösterilir. Yayınla deyince açılır.</small></span><input type="checkbox" data-ch="hed28on" ${H.on?'checked':''}></label><p class="sm mute">Bölümleri soldan ekleyin, sürükleyip sıralayın.</p>`;
  if(U.page==='list')return `<form onsubmit="return false"><h3 style="margin:0">Ürün listesi</h3><label class="f"><span>Masaüstü ızgara sütun sayısı</span><select data-ch="tepg" data-k="list.cols">${[['theme','Temanın varsayılanı'],['2','2 sütun'],['3','3 sütun'],['4','4 sütun'],['5','5 sütun']].map(([a,b])=>`<option value="${a}" ${String((P.list||{}).cols||'theme')===a?'selected':''}>${b}</option>`).join('')}</select></label><p class="sm mute">Mobilde en fazla 2 sütun gösterilir.</p></form>`;
  return `<form onsubmit="return false"><h3 style="margin:0">Ürün sayfası</h3><label class="sw-row"><span>Benzer ürünleri göster</span><input type="checkbox" data-ch="tepg" data-k="product.related" ${(P.product||{}).related!==false?'checked':''}></label><label class="sw-row"><span>Mobilde sabit “Sepete ekle” çubuğu</span><input type="checkbox" data-ch="tepg" data-k="product.sticky" ${(P.product||{}).sticky!==false?'checked':''}></label></form>`}
 /* sürümler, doğrulama, JSON */
 const E=U.errs;return `<h3 style="margin:0 0 8px">Sürümler ve JSON</h3>
 ${E?(E.length?`<div class="te34-err"><b>Şema doğrulaması başarısız (${E.length})</b><ul style="margin:6px 0 0;padding-left:18px">${E.slice(0,12).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'<p class="ds-badge ok">✓ Taslak şemaya uygun</p>'):''}
 <div class="row wrap" style="margin:8px 0 14px"><button class="btn sm" data-act="teval">Taslağı doğrula</button><button class="btn sm" data-act="teexp">JSON dışa aktar</button><label class="btn sm" style="cursor:pointer">JSON içe aktar<input type="file" accept="application/json,.json" data-ch="teimp" hidden></label><button class="btn sm ghost" data-act="terst">Taslağı yayındakine döndür</button></div>
 <h4>Yayın geçmişi</h4><div class="te34-ver">${teVers(t).length?teVers(t).map((v,i)=>`<div><span style="flex:1">${i===0?'<b>Yayında</b> · ':''}${fdate(v.at)} ${new Date(v.at).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}<small class="mute d">${(v.doc.home||[]).length} bölüm</small></span>${i===0?'':`<button class="btn sm" data-act="tever" data-v="${esc(v.id)}">Taslağa yükle</button>`}</div>`).join(''):'<p class="sm mute">Henüz yayın yok. İlk yayından sonra her yayın burada saklanır (son 15).</p>'}</div>`}
/* eylemler */
A.tesel=v=>{const U=TE();U.sel=v;U.tab='sec';teRender();tePush(true)};
A.tetab=v=>{TE().tab=v;teRender()};
A.tedev=v=>{TE().dev=v;teRenderTop();teFit()};
C.tepage=el=>{const U=TE();U.page=el.value;if(U.page!=='home'&&U.tab!=='ver')U.tab='page';teRender();tePush()};
A.teprevtab=()=>{save();window.open(location.pathname+'?onizleme=1#magaza','_blank','noopener')};
A.teeye=v=>teMut(t=>{const s=hedD28(t).find(x=>x.id===v);if(s)s.on=s.on===false});
A.teadd=k=>teMut(t=>{const s=teNew(t,k);hedD28(t).push(s);TE().sel=s.id;TE().tab='sec'});
function teNew(t,k){const s={id:uid(),k,on:true};if(k==='row'){s.src='yeni';s.n=8;s.title=ROWSRC28.yeni}if(k==='cat'){s.cat=(topCats(t)[0]||{}).id||'';s.n=8}if(k==='cats')s.style='chips';if(k==='text'){s.title='Başlık';s.body='Metninizi buraya yazın.'}if(k==='imgtext'){s.title='Başlık';s.body='Kısa açıklama'}return s}
A.temv=d=>teMut(t=>{const D=hedD28(t),i=D.findIndex(x=>x.id===TE().sel),j=i+(+d);if(i<0||j<0||j>=D.length)return;[D[i],D[j]]=[D[j],D[i]]});
A.tedup=()=>teMut(t=>{const D=hedD28(t),i=D.findIndex(x=>x.id===TE().sel);if(i<0)return;const c={...JSON.parse(JSON.stringify(D[i])),id:uid()};D.splice(i+1,0,c);TE().sel=c.id});
A.tedel=()=>teMut(t=>{const D=hedD28(t),i=D.findIndex(x=>x.id===TE().sel);if(i<0)return;D.splice(i,1);TE().sel=(D[i]||D[i-1]||{}).id||null});
I.tef=el=>{const k=el.dataset.k;teMut(t=>{const s=hedD28(t).find(x=>x.id===TE().sel);if(!s)return;let v=el.value;if(k==='n')v=Math.max(2,Math.min(24,parseInt(v,10)||8));else v=String(v).slice(0,k==='body'?1500:k==='img'||k==='url'?500:80);s[k]=v},'tef:'+k);teRightKeep()};
C.tef=el=>{const k=el.dataset.k;teMut(t=>{const s=hedD28(t).find(x=>x.id===TE().sel);if(!s)return;if(el.type==='checkbox')s[k]=el.checked;else s[k]=el.value})};
I.teg=el=>{const k=el.dataset.k;let v=el.value.trim();teMut(t=>{teSt(t).draft.glob[k]=v},'teg:'+k);if(el.type==='color'){const h=el.parentNode.querySelector('input:not([type=color])');if(h)h.value=v}else{const c=el.parentNode.querySelector('input[type=color]');if(c&&TE_HEX.test(v))c.value=v}};
C.teg=el=>teMut(t=>{teSt(t).draft.glob[el.dataset.k]=el.value});
C.tepg=el=>{const [a,b]=el.dataset.k.split('.');teMut(t=>{const P=teSt(t).draft.pages;P[a]=P[a]||{};P[a][b]=el.type==='checkbox'?el.checked:el.value})};
function teRightKeep(){/* yazarken odak kaybolmasın diye sağ panel yeniden çizilmez; sadece sol liste başlığı güncellenir */const t=T(),s=hedD28(t).find(x=>x.id===TE().sel);const li=s&&document.querySelector(`#te34secs li[data-v="${CSS.escape(s.id)}"] b`);if(li)li.textContent=(SECT28[s.k]||s.k)+(s.title?' · '+s.title:'')}
A.teval=()=>{const t=T();TE().errs=teValidate(teDoc(t));teRender()};
A.teexp=()=>{const t=T();const b=new Blob([JSON.stringify(teDoc(t),null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`${t.slug}-tema-taslak.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
C.teimp=el=>{const f=el.files&&el.files[0];if(!f)return;if(f.size>200000){toast('JSON dosyası en fazla 200 KB olabilir.','err');return}const r=new FileReader();r.onload=()=>{let o;try{o=JSON.parse(r.result)}catch(e){TE().errs=['Dosya geçerli JSON değil.'];TE().tab='ver';teRender();return}const E=teValidate(o);TE().errs=E;TE().tab='ver';if(E.length){teRender();toast('İçe aktarılamadı: şema hataları var.','err');return}
 teMut(t=>{t.settings.home=t.settings.home||{};t.settings.home.draft=JSON.parse(JSON.stringify(o.home));teSt(t).draft={glob:{...o.glob},pages:JSON.parse(JSON.stringify(o.pages))}});toast('JSON taslağa yüklendi. Kontrol edip yayınlayabilirsiniz.')};r.readAsText(f)};
A.terst=()=>teMut(t=>{const L=teLiveDoc(t);t.settings.home=t.settings.home||{};t.settings.home.draft=JSON.parse(JSON.stringify(L.home||defHome28()));teSt(t).draft={glob:L.glob?{...L.glob}:{primary:prim(t.theme),font:(t.theme.typo||{}).font||'theme',radius:'theme'},pages:L.pages?JSON.parse(JSON.stringify(L.pages)):teDefPages()}});
A.tever=id=>{const t=T(),v=teVers(t).find(x=>x.id===id);if(!v)return;teMut(t=>{t.settings.home.draft=JSON.parse(JSON.stringify(v.doc.home));teSt(t).draft={glob:{...v.doc.glob},pages:JSON.parse(JSON.stringify(v.doc.pages))}});toast('Sürüm taslağa yüklendi; yayınlayana kadar vitrin değişmez.')};
A.tepub=()=>{const t=T(),doc=JSON.parse(JSON.stringify(teDoc(t))),E=teValidate(doc),U=TE();if(E.length){U.errs=E;U.tab='ver';teRender();toast('Yayınlanamadı: taslakta şema hataları var.','err');return}
 const S=teSt(t),H=t.settings.home=t.settings.home||{};
 H.live=doc.home;H.on=true;H.pubAt=Date.now();S.live={glob:{...doc.glob},pages:doc.pages};
 if(doc.glob.primary&&TE_HEX.test(doc.glob.primary))t.theme.primary=doc.glob.primary;t.theme.typo=t.theme.typo||{};t.theme.typo.font=doc.glob.font||'theme';
 t.teVers34=[{id:uid(),at:Date.now(),doc},...teVers(t)].slice(0,15);U.errs=null;save();teRender();toast('Yayınlandı; vitrin güncellendi.')};
/* klavye: Ctrl+Z / Ctrl+Y */
document.addEventListener('keydown',e=>{if(!$('#te34'))return;const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&k==='z'&&!e.target.closest('input,textarea')){e.preventDefault();e.shiftKey?A.teredo():A.teundo()}else if((e.ctrlKey||e.metaKey)&&k==='y'&&!e.target.closest('input,textarea')){e.preventDefault();A.teredo()}});
/* sürükle-bırak: liste içi sıralama ve paletten ekleme */
document.addEventListener('dragstart',e=>{const li=e.target.closest&&e.target.closest('#te34secs li[data-ix]');const pb=e.target.closest&&e.target.closest('.te34-pal [data-pal]');if(!li&&!pb)return;TE().drag=li?{from:+li.dataset.ix}:{pal:pb.dataset.pal};if(li)li.classList.add('drag');e.dataTransfer.effectAllowed=li?'move':'copy';try{e.dataTransfer.setData('text/plain','te34')}catch(er){}});
document.addEventListener('dragover',e=>{if(!ui.te34||!ui.te34.drag)return;const L=e.target.closest&&e.target.closest('#te34secs');if(!L)return;e.preventDefault();document.querySelectorAll('#te34secs li.over').forEach(x=>x.classList.remove('over'));const li=e.target.closest('li[data-ix]');if(li)li.classList.add('over')});
document.addEventListener('drop',e=>{if(!ui.te34||!ui.te34.drag)return;const L=e.target.closest&&e.target.closest('#te34secs');const dg=ui.te34.drag;ui.te34.drag=null;if(!L)return;e.preventDefault();const li=e.target.closest('li[data-ix]');
 teMut(t=>{const D=hedD28(t);const to=li?+li.dataset.ix:D.length;if(dg.pal){const s=teNew(t,dg.pal);D.splice(to,0,s);TE().sel=s.id;TE().tab='sec'}else{const [s]=D.splice(dg.from,1);D.splice(Math.min(to,D.length),0,s)}})});
document.addEventListener('dragend',()=>{if(ui.te34)ui.te34.drag=null;document.querySelectorAll('#te34secs li').forEach(x=>x.classList.remove('drag','over'))});
/* Tema sekmesine giriş kartı + sektör filtreli katalog */
{const tt=tTema;tTema=function(t){const h=tt.apply(this,arguments);const card=`<section class="card" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;border-color:var(--brand-sky);background:linear-gradient(135deg,var(--brand-sky-soft),var(--card))"><div style="flex:1;min-width:240px"><h3 style="margin:0">Canlı tema editörü</h3><p class="sm mute" style="margin:4px 0 0">Ana sayfa, ürün listesi ve ürün sayfasını önizleme üzerinde düzenleyin: sürükle-bırak bölümler, masaüstü/tablet/mobil görünüm, geri al/yinele, taslak ve yayın geçmişi.</p></div><button class="btn pri" data-act="teopen">Editörü aç</button></section>`;
 const k=h.indexOf('<section');return k<0?h+card:h.slice(0,k)+card+h.slice(k)}}
const SG34=[['spor','Spor & Outdoor',/spor|outdoor/i],['moda','Moda & Giyim',/giyim|moda|butik|jean|ayakkabı|sneaker|çanta|plaj/i],['elek','Elektronik & Teknoloji',/elektronik|teknoloji|bilgisayar|telefon|kablo|aydınlatma|elektrik/i],['koz','Kozmetik & Bakım',/kozmetik|bakım/i],['yapi','Yapı & Hırdavat',/hırdavat|nalbur|yapı|el aletleri|oto /i],['gida','Gıda & Market',/gıda|market|manav|kahve|zeytin|organik|restoran/i],['ev','Ev & Yaşam',/mobilya|dekorasyon|ev tekstili|bahçe|evcil/i],['kitap','Kitap & Ofis',/kitap|kırtasiye|ofis|dergi/i],['cocuk','Anne, Bebek & Çocuk',/bebek|çocuk|anne/i],['taki','Takı & Aksesuar',/takı|mücevher|gözlük|aksesuar/i],['b2b','Kurumsal / B2B',/b2b|kurumsal/i]];
const sg34=sec=>{for(const [k,,re] of SG34)if(re.test(sec))return k;return 'diger'};
{const tg=thGallery;thGallery=function(t){let h=tg.apply(this,arguments);const f=ui.thsg||'';const cnt={};let n=0;
 h=h.replace(/<article class="tcard([^"]*)">([\s\S]*?)<\/article>/g,(m,c,b)=>{const sm=((b.match(/<div class="tnm"><b>[^<]*<\/b><small>([^<]*)<\/small>/)||[])[1]||'').replace(/&amp;/g,'&');const g=sg34(sm);cnt[g]=(cnt[g]||0)+1;n++;return `<article class="tcard${c}" data-sg="${g}"${f&&f!==g?' hidden':''}>${b}</article>`});
 const chips=`<div class="tc34-f" role="group" aria-label="Sektöre göre filtrele"><button class="${f?'':'on'}" data-act="thsg" data-v="">Tüm sektörler (${n})</button>${SG34.concat([['diger','Diğer']]).filter(([k])=>cnt[k]).map(([k,l])=>`<button class="${f===k?'on':''}" data-act="thsg" data-v="${k}" aria-pressed="${f===k}">${esc(l)} (${cnt[k]})</button>`).join('')}</div>`;
 return h.replace('<div class="tgrid">',chips+'<div class="tgrid">')}}
A.thsg=v=>{ui.thsg=v;render()};
