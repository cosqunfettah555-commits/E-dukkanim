/* ================= v29 ================= */
/* ---------- ödeme başvuru asistanı kaldırıldı (yalnızca entegrasyon) ---------- */
assistant=function(){return ''};

/* ---------- e-Arşiv / e-Fatura: elle işlemede yalnızca PDF ---------- */
A.invman=v=>{const t=T(),o=t.orders.find(x=>x.id===v);if(!o)return;ui.invPdf29=null;const kur=(o.billing||{}).type==='kurumsal';
 openModal(`<form data-form="invman29" data-v="${o.id}"><div class="mh"><h3>Fatura yükle · ${esc(o.no)}</h3><button type="button" class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div>
 <p class="sm mute" style="margin-top:0">${kur?'e-Fatura':'e-Arşiv'} faturanızı kendi programınızda kesip PDF olarak yükleyin. Müşteriniz "Siparişlerim" sayfasından görüntüler.</p>
 <label class="drop29"><input type="file" accept="application/pdf" data-ch="invpdf29" required><span>${IC.doc} <b>PDF dosyası seçin</b><small>en fazla 5 MB</small></span></label><div id="invsel29"></div>
 <div class="mf"><button type="button" class="btn ghost" data-act="close">Vazgeç</button><button class="btn pri">Faturayı kaydet</button></div></form>`)};
C.invpdf29=el=>{const f=el.files&&el.files[0];if(!f)return;if(!/pdf$/i.test(f.type)&&!/\.pdf$/i.test(f.name)){toast('Yalnızca PDF dosyası yükleyebilirsiniz.','err');el.value='';return}if(f.size>5*1024*1024){toast('Dosya 5 MB\'tan büyük olamaz.','err');el.value='';return}
 const r=new FileReader();r.onload=()=>{ui.invPdf29={name:f.name,size:f.size,data:r.result};$('#invsel29').innerHTML=`<div class="okbox sm">${IC.doc} <b>${esc(f.name)}</b> · ${(f.size/1024).toFixed(0)} KB</div>`};r.readAsDataURL(f)};
F.invman29=f=>{const t=T(),o=t.orders.find(x=>x.id===f.dataset.v);if(!o)return;const P=ui.invPdf29;if(!P){toast('PDF dosyasını seçin.','err');return}const kur=(o.billing||{}).type==='kurumsal';
 o.invoice={type:kur?'e-Fatura':'e-Arşiv',no:P.name.replace(/\.pdf$/i,'').slice(0,40),manual:true,at:Date.now(),amount:o.total,pdf:P};ui.invPdf29=null;save();closeModal();render();toast('Fatura siparişe eklendi; müşteriniz görebilir.')};

/* ---------- iade talebi (müşteri oluşturur, satıcı panelinde görünür) ---------- */
const iadeGun29=t=>Math.max(0,Math.round(+((t.settings||{}).iadeGun)||0));
function delivAt29(o){const h=[...(o.history||[])].reverse().find(x=>x.s==='teslim');return h?h.at:(o.deliveredAt||(o.status==='teslim'?o.date:null))}
function iadeLeft29(t,o){const g=iadeGun29(t);if(!g||o.status!=='teslim')return -1;const d=delivAt29(o);if(!d)return -1;const sod=x=>{const z=new Date(x);z.setHours(0,0,0,0);return z.getTime()};const el=Math.floor((sod(Date.now())-sod(d))/864e5);return g-el}
function myRet29(t,o){const cu=CU(t);return cu&&(cu.returns||[]).find(r=>r.oid===o.id)}
const RETST29={bekliyor:['Değerlendiriliyor','st-hazir'],onay:['Onaylandı','st-teslim'],red:['Reddedildi','st-iptal']};
function retStatus29(t,r){const d=(t.retDone||{})[r.id];return d?(typeof d==='string'?d:d.s):'bekliyor'}
{const oc=orderCard;orderCard=function(t,o){const h=oc.apply(this,arguments);if(view()!=='magaza')return h;const r=myRet29(t,o);let add='';
 if(r){const st=RETST29[retStatus29(t,r)]||RETST29.bekliyor;const note=((t.retDone||{})[r.id]||{}).note;add=`<div class="ret29"><span class="pill ${st[1]}">İade talebi: ${st[0]}</span><small>${fdate(r.at)}${note?` · ${esc(note)}`:''}</small></div>`}
 else{const left=iadeLeft29(t,o);if(left>0)add=`<div class="ret29"><button class="pbtn alt sm" data-act="ret29" data-v="${o.id}">İade talebi oluştur</button><small>İade için son ${left} gün</small></div>`;else if(iadeGun29(t)&&o.status==='teslim')add=`<div class="ret29"><small class="mute">İade süresi (${iadeGun29(t)} gün) doldu.</small></div>`}
 return add?h.replace(/(<\/div>\s*)$/,add+'$1'):h}}
A.ret29=oid=>{const t=T(),o=t.orders.find(x=>x.id===oid);if(!o||iadeLeft29(t,o)<=0){toast('Bu sipariş için iade süresi dolmuş.','err');return}ui.retPh29=[];
 openModal(`<form data-form="ret29" data-v="${o.id}"><div class="mh"><h3>İade talebi · ${esc(o.no)}</h3><button type="button" class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div>
 <p class="sm mute" style="margin-top:0">İade etmek istediğiniz ürünleri ve adetleri seçin. Talebiniz mağazaya iletilir; onaylanınca iade adımları size bildirilir.</p>
 ${(o.items||[]).map((i,ix)=>`<label class="ri29"><span><b>${esc(i.name)}</b>${i.key?` <small>${esc(i.key)}</small>`:''}</span><select name="q${ix}">${Array.from({length:i.qty+1},(_,n)=>`<option value="${n}">${n} adet</option>`).join('')}</select></label>`).join('')}
 <label class="f"><span>İade nedeni</span><select name="why" required><option value="">Seçin</option>${['Beden / ölçü uymadı','Ürün hasarlı geldi','Ürün açıklamayla uyuşmuyor','Yanlış ürün gönderildi','Kalitesini beğenmedim','Fikrimi değiştirdim','Diğer'].map(x=>`<option>${x}</option>`).join('')}</select></label>
 <label class="f"><span>Açıklama</span><textarea name="note" rows="3" maxlength="500" placeholder="Ürünün durumunu kısaca anlatın"></textarea></label>
 <div class="f"><span>Fotoğraf ekleyin (en fazla 3)</span><label class="drop29 sm"><input type="file" accept="image/*" multiple data-ch="retph29"><span>${IC.img||''} <b>Fotoğraf seç</b><small>JPG / PNG, otomatik küçültülür</small></span></label><div id="retph29" class="ph29"></div></div>
 <div class="mf"><button type="button" class="btn ghost" data-act="close">Vazgeç</button><button class="pbtn">Talebi gönder</button></div></form>`)};
function shrink29(file,max){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.72))};im.onerror=()=>rej(new Error('Görsel okunamadı'));im.src=r.result};r.onerror=rej;r.readAsDataURL(file)})}
C.retph29=async el=>{const fs=[...(el.files||[])].filter(f=>/^image\//.test(f.type));el.value='';ui.retPh29=ui.retPh29||[];for(const f of fs){if(ui.retPh29.length>=3){toast('En fazla 3 fotoğraf ekleyebilirsiniz.','err');break}if(f.size>15*1024*1024){toast(`${f.name} çok büyük.`,'err');continue}try{ui.retPh29.push(await shrink29(f,1000))}catch(e){toast(e.message,'err')}}
 $('#retph29').innerHTML=ui.retPh29.map((d,i)=>`<span><img src="${d}" alt="İade fotoğrafı ${i+1}"><button type="button" class="ib" data-act="retphrm29" data-v="${i}" aria-label="Fotoğrafı kaldır">${IC.x}</button></span>`).join('')};
A.retphrm29=i=>{ui.retPh29.splice(+i,1);$('#retph29').innerHTML=ui.retPh29.map((d,j)=>`<span><img src="${d}" alt=""><button type="button" class="ib" data-act="retphrm29" data-v="${j}" aria-label="Kaldır">${IC.x}</button></span>`).join('')};
F.ret29=f=>{const t=T(),cu=CU(t),o=t.orders.find(x=>x.id===f.dataset.v);if(!cu||!o)return;if(iadeLeft29(t,o)<=0){toast('İade süresi dolmuş.','err');return}const fd=new FormData(f);
 const items=(o.items||[]).map((i,ix)=>({ix,pid:i.pid,name:i.name,key:i.key,qty:+fd.get('q'+ix)||0,price:i.price})).filter(i=>i.qty>0);
 if(!items.length){toast('İade edilecek en az bir ürün seçin.','err');return}if(!fd.get('why')){toast('İade nedenini seçin.','err');return}
 cu.returns=cu.returns||[];if(cu.returns.some(r=>r.oid===o.id)){toast('Bu sipariş için zaten talep oluşturdunuz.','err');return}
 cu.returns.push({id:uid(),oid:o.id,no:o.no,items,why:String(fd.get('why')),note:String(fd.get('note')||'').slice(0,500),photos:(ui.retPh29||[]).slice(0,3),at:Date.now()});ui.retPh29=[];save();closeModal();render();toast('İade talebiniz mağazaya iletildi.')};
/* satıcı paneli: iade talepleri */
function retList29(t){const L=[];for(const c of (t.customers||[]))for(const r of (c.returns||[]))L.push({...r,cust:c});return L.sort((a,b)=>b.at-a.at)}
function retPanel29(t){const L=retList29(t);const P=L.filter(r=>retStatus29(t,r)==='bekliyor');const g=iadeGun29(t);
 return `<section class="card ret29p"><div class="rowb"><div><h3 style="margin:0">İade talepleri ${P.length?`<span class="pill st-iptal">${P.length} yeni</span>`:''}</h3><p class="sm mute" style="margin:4px 0 0">Müşterileriniz teslimden sonraki ${g?`<b>${g} gün</b>`:'(süre girilmedi)'} içinde Hesabım › Siparişlerim'den fotoğraflı iade talebi oluşturabilir.</p></div>
 <form data-form="iadegun29" class="row"><label class="f" style="min-width:170px"><span>İade kabul süresi (gün)</span><input name="g" type="number" min="14" max="90" value="${g||''}" placeholder="ör. 14"></label><button class="btn sm">Kaydet</button></form></div>
 ${g?'':'<p class="note sm">İade kabul süresi girilmediği için müşterilerinizde "İade talebi oluştur" butonu görünmez.</p>'}
 ${L.length?L.slice(0,50).map(r=>{const st=retStatus29(t,r);const S=RETST29[st];const o=t.orders.find(x=>x.id===r.oid);const tot=r.items.reduce((s,i)=>s+i.price*i.qty,0);
  return `<article class="rv28 rq29"><div class="rowb" style="margin:0"><div><b>${esc(r.no)}</b> · ${esc(r.cust.name||'')} <small class="mute">${fdt(r.at)}</small></div><span class="pill ${S[1]}">${S[0]}</span></div>
  <p class="sm" style="margin:6px 0">${r.items.map(i=>`${esc(i.name)}${i.key?' ('+esc(i.key)+')':''} ×${i.qty}`).join(' · ')} — <b>${tl(tot)}</b><br><b>Neden:</b> ${esc(r.why)}${r.note?` · ${esc(r.note)}`:''}</p>
  ${(r.photos||[]).length?`<div class="ph29">${r.photos.map((d,i)=>`<a href="${d}" target="_blank" rel="noopener"><img src="${d}" alt="İade fotoğrafı ${i+1}"></a>`).join('')}</div>`:''}
  ${st==='bekliyor'?`<div class="row"><button class="btn sm pri" data-act="retok29" data-v="${r.id}">Onayla ve iadeyi işle</button><button class="btn sm ghost" data-act="retno29" data-v="${r.id}">Reddet</button>${o?`<button class="lk" data-act="order" data-v="${o.id}">Siparişi aç</button>`:''}</div>`:''}</article>`}).join(''):empty28(IC.box,'İade talebi yok','Müşterilerinizin oluşturduğu iade talepleri fotoğraflarıyla burada görünür.')}</section>`}
{const ts=tSiparis;tSiparis=function(t){return ts.apply(this,arguments)+retPanel29(t)}}
F.iadegun29=f=>{const t=T(),g=Math.round(+new FormData(f).get('g')||0);if(g&&g<14){toast('Mesafeli satışlarda yasal cayma süresi en az 14 gündür.','err');return}if(g>90){toast('En fazla 90 gün girilebilir.','err');return}t.settings.iadeGun=g||0;save();render();toast(g?`İade kabul süresi ${g} gün; sözleşmelere eklendi.`:'İade talebi kapatıldı.')};
A.retok29=id=>{const t=T(),r=retList29(t).find(x=>x.id===id);if(!r)return;t.retDone=t.retDone||{};t.retDone[id]={s:'onay',at:Date.now()};save();const o=t.orders.find(x=>x.id===r.oid);
 if(o&&!['iade','iptal'].includes(o.status)){A.orefund28(o.id);setTimeout(()=>{const f=$('form[data-form=refund28]');if(!f)return;for(const i of r.items){const el=f.elements['q'+i.ix];if(el){el.value=Math.min(+el.max||i.qty,i.qty);el.dispatchEvent(new Event('input',{bubbles:true}))}}const w=f.elements.why;if(w)w.value=r.why},60)}else{render();toast('İade talebi onaylandı.')}};
A.retno29=id=>{openModal(`<form data-form="retno29" data-v="${id}"><div class="mh"><h3>İade talebini reddet</h3><button type="button" class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div><label class="f"><span>Müşteriye gösterilecek açıklama</span><textarea name="n" rows="3" maxlength="300" required placeholder="ör. Ürün kullanılmış olarak ulaştı."></textarea></label><div class="mf"><button class="btn pri">Reddet</button></div></form>`)};
F.retno29=f=>{const t=T();t.retDone=t.retDone||{};t.retDone[f.dataset.v]={s:'red',at:Date.now(),note:String(new FormData(f).get('n')||'').slice(0,300)};save();closeModal();render();toast('İade talebi reddedildi.')};
/* sözleşmeler: iade süresi otomatik */
{const lt=legalText;legalText=function(t,id){let h=lt.apply(this,arguments);const g=iadeGun29(t);if(!g)return h;
 h=h.replace(/14 gün/g,`${g} gün`);if(id==='iade'||id==='mesafeli')h+=`<h4>İade talebi süresi</h4><p>ALICI, ürünü teslim aldığı tarihten itibaren <b>${g} gün</b> içinde Hesabım › Siparişlerim sayfasındaki "İade talebi oluştur" butonuyla, dilerse fotoğraf ekleyerek iade talebinde bulunabilir. Bu süre dolduktan sonra iade talebi oluşturulamaz.</p>`;return h}}
{const sp=sfPDP;sfPDP=function(t){let h=sp.apply(this,arguments);const g=iadeGun29(t);if(g)h=h.replace('Teslimden itibaren 14 gün cayma hakkı',`Teslimden itibaren ${g} gün içinde iade`);return h.replace('Sağ alttaki WhatsApp','Sol alttaki WhatsApp')}}

/* ---------- raporlar: en çok sipariş / sepete eklenip alınmayan / favori ---------- */
{const rd=repData;repData=function(t,ev){const D=rd.apply(this,arguments);const R=D.rows||[];
 D.topOrd=[...R].filter(r=>r.ordQty>0).sort((a,b)=>b.ordQty-a.ordQty||b.ord-a.ord)[0];
 D.topNo=[...R].map(r=>({...r,miss:Math.max(0,r.addQty-r.ordQty)})).filter(r=>r.miss>0).sort((a,b)=>b.miss-a.miss||b.adds-a.adds)[0];
 const fav={};for(const c of (t.customers||[]))for(const id of (c.favs||[]))fav[id]=(fav[id]||0)+1;const F=t.products.map(p=>{const r=R.find(x=>x.id===p.id)||{id:p.id,p,adds:0,addQty:0,ord:0,ordQty:0,fav:0};return{...r,p,favAll:fav[p.id]||0}}).filter(r=>r.favAll>0||r.fav>0);
 D.topFav=F.sort((a,b)=>(b.favAll-a.favAll)||(b.fav-a.fav))[0];return D}}

/* ---------- toplu SEO ---------- */
function seoFor29(t,p){const store=(t.theme&&t.theme.name)||(t.company||{}).title||t.slug;const cat=catById(t,p.cat);const root=cat&&cat.parent?catById(t,cat.parent):null;const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
 const base=clean(p.name);let title=base;for(const x of [p.brand,cat&&cat.n])if(x&&!trLow(title).includes(trLow(x))&&(title+' - '+x).length<=52)title+=' - '+x;if((title+' | '+store).length<=65)title+=' | '+store;
 const sent=clean(p.desc).split(/(?<=[.!?])\s+/);let d='';for(const s of sent){if((d+' '+s).trim().length>150)break;d=(d+' '+s).trim()}
 if(d.length<70)d=`${base}${p.brand?' '+p.brand:''} ${cat?cat.n.toLocaleLowerCase('tr')+' ':''}uygun fiyatla ${store}'da. ${totalStock(p)>0?'Stokta, hızlı kargo':'Faturalı satış'}, güvenli ödeme ve kolay iade.`.slice(0,158);
 const kw=[...new Set([trLow(base),p.brand&&trLow(p.brand),cat&&trLow(cat.n),root&&trLow(root.n),...(p.tags||[]).map(trLow),...((p.attrs||[]).map(a=>trLow(a.v)).filter(v=>v.length<25).slice(0,3))].filter(Boolean))].slice(0,8).join(', ');
 return{metaTitle:title.slice(0,70),metaDesc:d.slice(0,160),keywords:kw,alt:p.alt||base}}
A.seoall29=()=>{const t=T();const n=t.products.length;if(!n)return;openModal(`<div class="mh"><h3>SEO iyileştirme</h3><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div>
 <p>Tüm ürünler (${n}) için SEO başlığı, meta açıklama, anahtar kelimeler ve görsel alt metni ürün adı, marka, kategori ve açıklamadan otomatik oluşturulacak.</p>
 <label class="row sm"><input type="checkbox" id="seoow29"> Daha önce elle girilmiş SEO alanlarının da üzerine yaz</label>
 <div class="mf"><button class="btn ghost" data-act="close">Vazgeç</button><button class="btn pri" data-act="seogo29">SEO'yu iyileştir</button></div>`)};
A.seogo29=()=>{const t=T(),ow=($('#seoow29')||{}).checked;let c=0;for(const p of t.products){const s=seoFor29(t,p);let ch=false;for(const k of ['metaTitle','metaDesc','keywords','alt'])if(ow||!String(p[k]||'').trim()){if(p[k]!==s[k]){p[k]=s[k];ch=true}}if(ch)c++}save();closeModal();render();toast(c?`${c} ürünün SEO bilgileri güncellendi.`:'Tüm ürünlerin SEO alanları zaten dolu.')};
{const tu=tUrun;tUrun=function(t){return tu.apply(this,arguments).replace(/(<div class="hd2">[\s\S]*?<\/div>\s*<div class="row[^"]*">)/,`$1<button class="btn sm seo29" data-act="seoall29">${IC.spark||''} SEO iyileştirme</button>`)}}

/* ---------- vitrin: yukarı çık butonu, WhatsApp solda ---------- */
(()=>{const b=document.createElement('button');b.className='top29';b.type='button';b.setAttribute('aria-label','Sayfanın başına dön');b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>';b.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));document.body.appendChild(b);
 const up=()=>{b.classList.toggle('on',view()==='magaza'&&window.scrollY>500)};window.addEventListener('scroll',up,{passive:true});window.addEventListener('hashchange',up)})();

/* ---------- tema önizlemeleri: kendi ekran genişliğinde (iframe) çizilir, kayma olmaz ---------- */
let CSS29=null;const cssUrl29=()=>{if(!CSS29){const css=[...document.querySelectorAll('head style')].map(s=>s.textContent).join('\n');CSS29=URL.createObjectURL(new Blob([css],{type:'text/css'}))}return CSS29};
const fonts29=()=>[...document.querySelectorAll('head link[rel=stylesheet]')].map(l=>l.outerHTML).join('');
{const th=thShotHTML;thShotHTML=function(t,T0,mob){const html=th.apply(this,arguments);const w=mob?390:1280;
 const doc=`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=${w}">${fonts29()}<link rel="stylesheet" href="${cssUrl29()}"><style>html,body{margin:0;background:#fff;overflow:hidden}body{width:${w}px;pointer-events:none}.top29,.waf{display:none!important}</style></head><body>${html}</body></html>`;
 return `<iframe class="shf29" tabindex="-1" aria-hidden="true" scrolling="no" style="width:${w}px;height:${mob?1600:2200}px" onload="try{var h=this.contentDocument.body.scrollHeight;if(h>200)this.style.height=h+'px'}catch(e){}" srcdoc="${doc.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"></iframe>`}}

/* ---------- genel bakış (IdeaSoft tarzı) ---------- */
const GP29=[['bugun','Bugün'],['dun','Dün'],['7','Son 7 gün'],['30','Son 30 gün']];
function gRange29(k){const sod=x=>{const z=new Date(x);z.setHours(0,0,0,0);return z.getTime()};const now=Date.now(),t0=sod(now);
 if(k==='bugun')return{a:t0,b:now,pa:t0-864e5,pb:now-864e5,hourly:true};if(k==='dun')return{a:t0-864e5,b:t0-1,pa:t0-2*864e5,pb:t0-864e5-1,hourly:true};const n=+k;return{a:t0-(n-1)*864e5,b:now,pa:t0-(2*n-1)*864e5,pb:t0-(n)*864e5-1}}
function gStats29(t,a,b){const O=t.orders.filter(o=>o.date>=a&&o.date<=b);const V=O.filter(o=>!['iptal','odeme'].includes(o.status));const rev=V.reduce((s,o)=>s+(+o.total||0),0);
 const mem=(t.customers||[]).filter(c=>c.created>=a&&c.created<=b).length;const items=V.reduce((s,o)=>s+(o.items||[]).reduce((x,i)=>x+i.qty,0),0);
 return{O,V,rev:r2(rev),n:V.length,aov:V.length?r2(rev/V.length):0,mem,items,iptal:O.filter(o=>o.status==='iptal').length,iade:O.filter(o=>o.status==='iade'||(o.refunds||[]).length).length}}
function gChart29(t,R){const pts=[],prev=[],lab=[];if(R.hourly){for(let h=0;h<24;h++){const a=R.a+h*36e5,b=a+36e5-1;pts.push(gStats29(t,a,b).rev);prev.push(gStats29(t,R.pa+h*36e5,R.pa+h*36e5+36e5-1).rev);lab.push(String(h).padStart(2,'0')+':00')}}
 else{const n=Math.round((R.b-R.a)/864e5);for(let i=0;i<n;i++){const a=R.a+i*864e5;pts.push(gStats29(t,a,a+864e5-1).rev);prev.push(gStats29(t,R.pa+i*864e5,R.pa+i*864e5+864e5-1).rev);lab.push(new Date(a).toLocaleDateString('tr-TR',{day:'numeric',month:'short'}))}}
 const W=720,H=200,mx=Math.max(1,...pts,...prev),n=pts.length,x=i=>n<2?W/2:i*(W/(n-1)),y=v=>H-v/mx*(H-16)-4;const path=A=>A.map((v,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
 const grid=[0,.25,.5,.75,1].map(k=>`<line x1="0" x2="${W}" y1="${(H-4-(H-16)*k).toFixed(1)}" y2="${(H-4-(H-16)*k).toFixed(1)}"/><text x="${W+6}" y="${(H-(H-16)*k).toFixed(1)}">${tl0(mx*k).replace('₺','')}</text>`).join('');
 const step=Math.ceil(n/8);
 return `<svg class="gch29" viewBox="0 0 ${W+60} ${H+24}" role="img" aria-label="Satış grafiği"><g class="gr">${grid}</g><path class="pv" d="${path(prev)}"/><path class="ar" d="${path(pts)}L${x(n-1)},${H}L0,${H}Z"/><path class="cv" d="${path(pts)}"/>${pts.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="${v?3:0}"><title>${lab[i]}: ${tl(v)}</title></circle>`).join('')}${lab.map((l,i)=>i%step===0||i===n-1?`<text class="xl" x="${x(i)}" y="${H+18}" text-anchor="middle">${l}</text>`:'').join('')}</svg>`}
tGenel=function(t){const k=ui.gp29||'bugun';const R=gRange29(k);const S=gStats29(t,R.a,R.b),P=gStats29(t,R.pa,R.pb);const lbl=(GP29.find(x=>x[0]===k)||[])[1];
 const ev=sbOn()?(REV[t.slug+'|'+(k==='bugun'||k==='dun'?'7':k)]||null):((t.stats&&t.stats.ev)||[]);if(sbOn()&&!ev){const kk=k==='bugun'||k==='dun'?'7':k;const key=t.slug+'|'+kk;REV[key]=[];const[s0]=rangeOf(kk);const o0=ui.rper;ui.rper=kk;let pr;try{pr=loadEvents(t,s0)}finally{ui.rper=o0}Promise.resolve(pr).then(e=>{if(Array.isArray(e))REV[key]=e;render()}).catch(()=>{})}
 const old=ui.rper;ui.rper=k==='bugun'?'bugun':k==='dun'?'7':k;let D={};try{D=repData(t,ev||[])}catch(e){}ui.rper=old;
 const crit=critOf(t);const low=t.products.filter(p=>p.on!==false&&Object.values(p.stock||{}).some(v=>+v<=crit));const rec=[...t.orders].sort((a,b)=>b.date-a.date).slice(0,7);
 const todo=[['yeni','Yeni sipariş','siparisler',t.orders.filter(o=>o.status==='yeni'||o.status==='odendi').length],['hazir','Hazırlanıyor','siparisler',t.orders.filter(o=>o.status==='hazir').length],['iade','İade talebi','siparisler',retList29(t).filter(r=>retStatus29(t,r)==='bekliyor').length],['yorum','Onay bekleyen yorum','pazarlama',typeof revPending28==='function'?revPending28(t).length:0],['stok','Kritik stok','stok',low.length]];
 const K=(ic,l,v,c,sub)=>`<div class="gk29"><div class="gk-i">${ic||''}</div><div><span>${l}</span><b>${v}</b><div class="gk-s">${c}${sub?`<small>${sub}</small>`:''}</div></div></div>`;
 const hl=(title,r,sub,cls)=>`<div class="hl29 ${cls}"><small>${title}</small>${r?`<div class="hl-p">${art(r.p,'rt')}<div><b>${esc(r.p.name)}</b><span>${sub(r)}</span></div></div>`:'<p class="mute sm">Bu dönemde veri yok</p>'}</div>`;
 const nm=(t.company&&t.company.owner)||'';
 return `<div class="g29h"><div class="hd2"><h2>Genel bakış</h2><p class="mute">${nm?`Merhaba ${esc(nm.split(' ')[0])}, `:''}${new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'})}</p></div>
 <div class="seg29" role="tablist" aria-label="Dönem">${GP29.map(([v,n])=>`<button role="tab" aria-selected="${k===v}" class="${k===v?'on':''}" data-act="gp29" data-v="${v}">${n}</button>`).join('')}</div></div>
 <div class="gks29">${K('<span style="font-weight:800;font-size:18px">₺</span>','Sipariş tutarı',tl(S.rev),pct28(S.rev,P.rev),'önceki döneme göre')}${K(IC.box,'Sipariş adedi',S.n,pct28(S.n,P.n),`${S.items} ürün`)}${K(IC.cart||'','Ortalama sepet',tl(S.aov),pct28(S.aov,P.aov))}${K(IC.users||'','Yeni üye',S.mem,pct28(S.mem,P.mem))}${K(IC.ticket||'','İptal / iade',`${S.iptal} / ${S.iade}`,pct28(S.iptal+S.iade,P.iptal+P.iade))}</div>
 <div class="g29g"><section class="card c29"><div class="rowb"><h3>Satış grafiği <small class="mute">${lbl}${R.hourly?' · saatlik':''}</small></h3><div class="lg29"><span class="cv"></span>${lbl} <span class="pv"></span>Önceki dönem</div></div>${gChart29(t,R)}</section>
 <section class="card c29"><h3>Bekleyen işler</h3><ul class="todo29">${todo.map(([c,l,tab,n])=>`<li><button data-act="tab" data-v="${tab}" class="${n?'has':''}"><span class="d29 d-${c}"></span>${l}<b>${n}</b></button></li>`).join('')}</ul></section></div>
 <div class="hls29">${hl('En çok sipariş verilen ürün',D.topOrd,r=>`${r.ordQty} adet · ${r.ord} sipariş`,'g')}${hl('Sepete eklenip sipariş verilmeyen',D.topNo,r=>`${r.addQty} kez sepete eklendi · ${r.ordQty} adet satıldı`,'o')}${hl('En çok favorilere eklenen',D.topFav,r=>`${r.favAll} müşterinin favorisinde`,'p')}</div>
 <div class="g29g r"><section class="card c29"><div class="rowb"><h3>Son siparişler</h3><button class="lk" data-act="tab" data-v="siparisler">Tümü →</button></div>${rec.length?`<table class="tb29"><tbody>${rec.map(o=>`<tr data-act="order" data-v="${o.id}" tabindex="0"><td><b>${esc(o.no)}</b><small>${fdt(o.date)}</small></td><td>${esc((o.customer||{}).name||'')}</td><td>${spill(o.status)}</td><td class="n"><b>${tl(o.total)}</b></td></tr>`).join('')}</tbody></table>`:empty28(IC.box,'Henüz sipariş yok','Mağazanızı paylaşın; ilk siparişler burada görünür.')}</section>
 <section class="card c29"><div class="rowb"><h3>Kritik stok</h3><button class="lk" data-act="tab" data-v="stok">Stok →</button></div>${low.length?`<ul class="crit29">${low.slice(0,6).map(p=>{const m=Math.min(...Object.values(p.stock||{}).map(Number));return `<li>${art(p,'rt')}<span>${esc(p.name)}</span><b class="${m<=0?'bad':''}">${m<=0?'Tükendi':m+' adet'}</b></li>`}).join('')}</ul>`:'<p class="sm mute">Kritik seviyede ürün yok.</p>'}</section></div>`};
A.gp29=v=>{ui.gp29=v;render()};

/* ürün sayfası: adet en fazla mevcut stok kadar artar */
function pdMax29(t,p,P){const key=vkey(p,P.sel||{});let st;if(key!=null)st=(+((p.stock||{})[key])||0)-inCart(t,p.id,key);else st=Math.max(0,...Object.entries(p.stock||{}).map(([k,v])=>(+v||0)-inCart(t,p.id,k)));let m=Math.max(0,st);if(p.maxQty)m=Math.min(m,Math.max(0,p.maxQty-(key!=null?inCart(t,p.id,key):0)));return Math.min(99,m)}
{const pq=A.pdq;A.pdq=v=>{const t=T(),P=ui.pd;if(!P)return pq(v);const p=t.products.find(x=>x.id===P.id);if(!p)return pq(v);const mx=pdMax29(t,p,P);if(+v>0&&P.qty>=mx){toast(mx>0?`Stokta en fazla ${mx} adet var.`:'Bu seçenek stokta yok.','err');return}pq(v);if(P.qty>mx&&mx>0){P.qty=mx;render()}}}
{const r0=render;render=function(){const out=r0.apply(this,arguments);try{if(view()==='magaza'&&ui.pd){const t=T(),P=ui.pd,p=t&&t.products.find(x=>x.id===P.id);if(p){const mx=pdMax29(t,p,P);if(mx>0&&P.qty>mx){P.qty=mx;const sp=document.querySelector('.qty span');if(sp)sp.textContent=mx}const b=document.querySelector('.qty [data-act=pdq][data-v="1"]');if(b){b.disabled=P.qty>=mx;b.title=P.qty>=mx?`Stokta en fazla ${mx} adet`:''}}}}catch(e){}return out}}
