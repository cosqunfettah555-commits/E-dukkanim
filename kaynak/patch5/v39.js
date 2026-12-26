/* ================= v39 · SADELEŞTİRME, FATURA BİLGİSİ + VERGİ LEVHASI (PDF), GÖRSEL YÜKLEME (WebP), FLEX TEMA ANİMASYONLARI ================= */
/* ---------- 0) yardımcılar ---------- */
const imgOk39=v=>{v=String(v||'');return /^https:\/\/[^\s<>"']+$/.test(v)||(/^data:image\/(webp|jpeg|png|gif);base64,[A-Za-z0-9+/=]+$/.test(v)&&v.length<1400000)};
const kb39=n=>n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1)+' MB';
Object.assign(IC,{headset:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4.5" height="6.5" rx="1.6"/><rect x="16.5" y="13" width="4.5" height="6.5" rx="1.6"/><path d="M19 19.5c0 1.4-1.6 2-4 2h-2"/></svg>',
 pdf39:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 16.5v-4h1.3a1.2 1.2 0 0 1 0 2.4H8.5M13 12.5v4h1a2 2 0 0 0 0-4zM17.5 12.5h-1.6v4M15.9 14.5h1.3"/></svg>',
 upl39:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>'});

/* ---------- 1) her yerde WebP: ürün, slayt, banner, logo, bölüm ve iade fotoğrafları ---------- */
{const ri=readImg;readImg=function(file,max){return ri.call(this,file,max,'image/webp')}}
shrink29=function(file,max){return readImg(file,max||1200)};
/* eski kayıtlardaki logo ve bölüm görsellerini de WebP'ye çevir (yalnızca tarayıcıda okunabilen data: görseller) */
async function webp39(t){if(typeof toWebp!=='function'||!t||t._webp39)return;t._webp39=1;let ch=0;
 try{const th=t.theme||{};if(th.logo&&/^data:image\/(png|jpeg)/.test(th.logo)){const w=await toWebp(th.logo,360);if(w!==th.logo){th.logo=w;ch++}}
  const H=((t.settings||{}).home||{}).sections||[];for(const s of H){if(s&&s.img&&/^data:image\/(png|jpeg)/.test(s.img)){const w=await toWebp(s.img,1600);if(w!==s.img){s.img=w;ch++}}}}catch(e){}
 if(ch){save()}}

/* ---------- 2) bayi/gruplar, havale, yapay zekâ, doğrulama kalıntıları ---------- */
{const mg=migrate;migrate=function(t){const r=mg.apply(this,arguments);try{const S=t.settings=t.settings||{};S.groups=[];S.gmem={};delete S.bayiApply;
  S.pay={...(S.pay||{}),havale:false,kapida:false,kapidaFee:0};(t.customers||[]).forEach(c=>{delete c.bayiReq});delete t.bayiDone;
  if(DB.platform&&DB.platform.payCfg)DB.platform.payCfg.havale=false}catch(e){}return r}}
aiThemeCard=function(){return ''};
saPayCard=function(){return ''};
{const sp=saPay;saPay=function(){let h=sp.apply(this,arguments);if(typeof h!=='string')return h;
 return h.replace(/<small class="mute">Havale bildirimi ve yönetici onayı<\/small>/g,'<small class="mute">Kartla ödeme alınamaz</small>')
  .replace(/<label class="row sm"[^>]*><input type="checkbox" name="havale"[^>]*>[^<]*<\/label>/g,'')}}

/* ---------- 3) vergi levhası (PDF): bellekte tutulur, yalnızca sunucuya gider ---------- */
let WTAX39=null;            /* sihirbazda seçilen dosya: {name,size,b64}; asla localStorage/sessionStorage'a yazılmaz */
const TAXMEM39={};          /* yerel (prototip) modda yüklenen PDF'ler: yalnızca bu oturumun belleğinde */
const TAXST39={};           /* canlı modda belge durumu (yalnızca ad/boyut/tarih) */
function pdfRead39(f){return new Promise((res,rej)=>{if(!f)return rej('Dosya seçilmedi.');if(f.size>2097152)return rej('Vergi levhası en fazla 2 MB olabilir.');if(f.size<100)return rej('Dosya boş görünüyor.');
 const r=new FileReader();r.onerror=()=>rej('Dosya okunamadı.');r.onload=()=>{const u=new Uint8Array(r.result);if(!(u[0]===0x25&&u[1]===0x50&&u[2]===0x44&&u[3]===0x46))return rej('Yalnızca PDF dosyası yükleyebilirsiniz.');
  let b='';for(let i=0;i<u.length;i+=0x8000)b+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));res({name:String(f.name||'vergi-levhasi.pdf').slice(0,150),size:f.size,b64:btoa(b)})};r.readAsArrayBuffer(f)})}
function pdfOpen39(b64,name,dl){try{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const url=URL.createObjectURL(new Blob([u],{type:'application/pdf'}));
 if(dl){const a=document.createElement('a');a.href=url;a.download=name||'vergi-levhasi.pdf';document.body.appendChild(a);a.click();a.remove()}else window.open(url,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(url),60000)}catch(e){toast('PDF açılamadı.','err')}}
async function taxUpload39(t,d){if(sbOn()){const sid=auSid(t);if(!sid)throw new Error('Mağaza bulunamadı.');const r=await SB.rpc('set_tax_doc',{p_store:sid,p_name:d.name,p_data:d.b64},{ctx:'o'});TAXST39[t.slug]={meta:r,loaded:true};return r}
 TAXMEM39[t.slug]=d;t.taxDoc39={name:d.name,size:d.size,at:Date.now()};save();return t.taxDoc39}
function taxMeta39(t){if(!sbOn())return t.taxDoc39||null;const S=TAXST39[t.slug];if(!S){TAXST39[t.slug]={loading:true};const sid=auSid(t);
  if(sid)SB.rpc('get_tax_doc',{p_store:sid},{ctx:'o'}).then(m=>{TAXST39[t.slug]={meta:m||null,loaded:true};render()}).catch(()=>{TAXST39[t.slug]={meta:null,loaded:true,err:1};render()});return undefined}
 return S.loading?undefined:S.meta}

/* sihirbaz: şirket bilgilerinin sonuna vergi levhası yükleme */
{const wc=wCompany;wCompany=function(){let h=wc.apply(this,arguments);const W=ui.w||{},off=!W.type;const d=WTAX39;
 const box=`<section class="card wcs tax39 ${off?'wcoff':''}"><h3>Vergi levhası <small class="mute">(PDF, en fazla 2 MB)</small></h3><p class="sm mute" style="margin:0 0 10px">Aboneliğinizin faturası bu bilgilerle kesilir. Vergi levhanızı GİB İnternet Vergi Dairesi'nden PDF olarak indirip buraya ekleyin.</p>
 <label class="tax39-drop ${d?'ok':''}"><input type="file" accept="application/pdf,.pdf" data-ch="wtax39" ${off?'disabled':''}><span class="tax39-ic">${d?IC.pdf39:IC.upl39}</span><span class="tax39-tx">${d?`<b>${esc(d.name)}</b><small>${kb39(d.size)} · değiştirmek için tıklayın</small>`:'<b>PDF seçin</b><small>veya dosyayı buraya sürükleyin</small>'}</span></label></section>`;
 const i=h.indexOf('<div id="wcerr"');return i<0?h+box:h.slice(0,i)+box+h.slice(i)}}
C.wtax39=async el=>{const f=el.files&&el.files[0];el.value='';if(!f)return;try{WTAX39=await pdfRead39(f);render();toast('Vergi levhası eklendi.')}catch(e){toast(String(e.message||e),'err')}};
{const wv=wcValidate;wcValidate=function(){const E=wv.apply(this,arguments);if(!WTAX39)E.push('Vergi levhanızı PDF olarak ekleyin.');return E}}
/* yerel mod: mağaza oluşturulurken belge oturum belleğine alınır */
{const ct=createTenant;createTenant=function(W){const t=ct.apply(this,arguments);try{if(t&&WTAX39){TAXMEM39[t.slug]=WTAX39;t.taxDoc39={name:WTAX39.name,size:WTAX39.size,at:Date.now()}}}catch(e){}return t}}
/* canlı mod: mağaza kurulunca PDF sunucuya yüklenir */
{const fs=sbFinishSetup;sbFinishSetup=async function(){const d=WTAX39;const r=await fs.apply(this,arguments);
 if(r&&r.slug&&d){try{await taxUpload39(r,d);WTAX39=null}catch(e){toast('Mağazanız kuruldu ancak vergi levhası yüklenemedi: '+(e.message||e)+' · “Hesap ve Abonelik” sekmesinden tekrar yükleyebilirsiniz.','err')}}return r}}

/* mağaza paneli › Hesap: işletme kartı sadeleşir, vergi levhası gerçek PDF */
{const th=tHesap;tHesap=function(t){const c0=t.company=t.company||{};const had='iban' in c0;if(typeof c0.iban!=='string')c0.iban='';let h;try{h=th.apply(this,arguments)}finally{if(!had)delete c0.iban}const m=taxMeta39(t);
 const doc=m===undefined?'<span class="mute">Yükleniyor…</span>':m?`<span class="tax39-row">${IC.pdf39}<span><b>${esc(m.name)}</b><small class="mute"> · ${kb39(+m.size||0)}</small></span><button class="btn sm ghost" data-act="taxview39">Görüntüle</button><label class="btn sm ghost">Değiştir<input type="file" accept="application/pdf,.pdf" data-ch="taxup39" hidden></label></span>`
  :`<label class="btn sm pri">${IC.upl39} PDF yükle<input type="file" accept="application/pdf,.pdf" data-ch="taxup39" hidden></label>`;
 h=h.replace(/<span class="pill ok">[^]*?Faal mükellef<\/span>/,'<span class="pill">Fatura bilgileri</span>')
  .replace(/<dt>Ticari IBAN<\/dt><dd>[^]*?<\/dd>/,'').replace(/<dt>Doğrulama<\/dt><dd>[^]*?<\/dd>/,'')
  .replace(/<dt>Vergi levhası<\/dt><dd>[^]*?<\/dd>/,`<dt>Vergi levhası</dt><dd>${doc}</dd><dt>Adres</dt><dd>${esc((t.company||{}).address||'—')}</dd><dt>Telefon</dt><dd>${esc((t.company||{}).phone||'—')}</dd>`);
 if(m===null)h=`<div class="expb tax39-warn"><span>${IC.pdf39}<b>Vergi levhanız eksik.</b> Aboneliğinizin faturasını kesebilmemiz için vergi levhanızı PDF olarak yükleyin.</span><label class="btn sm pri">PDF yükle<input type="file" accept="application/pdf,.pdf" data-ch="taxup39" hidden></label></div>`+h;
 return h}}
C.taxup39=async el=>{const f=el.files&&el.files[0];el.value='';if(!f)return;const t=T();try{const d=await pdfRead39(f);await taxUpload39(t,d);render();toast('Vergi levhası yüklendi.')}catch(e){toast(String(e.message||e),'err')}};
A.taxview39=async()=>{const t=T();if(!sbOn()){const d=TAXMEM39[t.slug];if(!d){toast('Prototip modunda PDF yalnızca yüklendiği oturumda saklanır; canlı kurulumda sunucuda tutulur.','err');return}pdfOpen39(d.b64,d.name);return}
 try{const r=await SB.rpc('get_tax_doc',{p_store:auSid(t),p_with_data:true},{ctx:'o'});if(!r||!r.data){toast('Vergi levhası bulunamadı.','err');return}pdfOpen39(r.data,r.name)}catch(e){toast(e.message,'err')}};

/* süper yönetici › mağaza ayrıntısı: fatura bilgileri ve vergi levhası */
const INV39={};
function invBox39(slug){const t=DB.tenants[slug];if(!t)return '';const c=t.company||{};let I,doc;
 if(sbOn()){const S=INV39[slug];if(!S||S.loading)return `<div class="box inv39" id="inv39"><h4>${IC.doc||''} Fatura bilgileri ve vergi levhası</h4><p class="mute sm">Yükleniyor…</p></div>`;if(S.err)return `<div class="box inv39" id="inv39"><h4>Fatura bilgileri ve vergi levhası</h4><p class="sm bad">${esc(S.err)}</p></div>`;I=S.d;doc=I.doc}
 else{I={title:c.title,type:c.type,tax_id:c.taxId,office:c.office,address:c.address,email:c.email,phone:c.phone,owner:c.owner,mersis:c.mersis};doc=t.taxDoc39||null}
 const ty=(TYPES[I.type]||{}),idl=ty.id||'VKN / TCKN';
 const rows=[['Ticari unvan',I.title],['Tür',ty.n||I.type],[idl,I.tax_id],['Vergi dairesi',I.office],['Adres',I.address],['Yetkili',I.owner],['E-posta',I.email],['Telefon',I.phone],...(I.mersis?[['MERSİS',I.mersis]]:[])];
 const txt=rows.map(([a,b])=>a+': '+(b||'—')).join('\n');
 return `<div class="box inv39" id="inv39"><div class="row between"><h4 style="margin:0">${IC.doc||''} Fatura bilgileri ve vergi levhası</h4><button class="btn sm ghost" data-act="invcopy39" data-v="${esc(slug)}" data-txt="${esc(txt)}">${IC.copy||''} Bilgileri kopyala</button></div>
 <dl class="kv" style="margin-top:10px">${rows.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b||'—')}</dd>`).join('')}</dl>
 <div class="tax39-adm">${doc?`<span class="tax39-row">${IC.pdf39}<span><b>${esc(doc.name)}</b><small class="mute"> · ${kb39(+doc.size||0)}${doc.uploaded_at||doc.at?' · '+fdate(new Date(doc.uploaded_at||doc.at).getTime()):''}</small></span></span><span class="row"><button class="btn sm" data-act="invpdf39" data-v="${esc(slug)}">Görüntüle</button><button class="btn sm ghost" data-act="invpdf39" data-v="${esc(slug)}|dl">İndir</button></span>`
  :`<span class="pill st-iptal">Vergi levhası yüklenmemiş</span>`}</div></div>`}
{const os=openSAStore;openSAStore=function(slug){const r=os.apply(this,arguments);try{
 document.querySelectorAll('#modal dt').forEach(dt=>{if(/^(Ticari IBAN|IBAN)$/.test(dt.textContent.trim())){const dd=dt.nextElementSibling;if(dd&&dd.tagName==='DD')dd.remove();dt.remove()}});
 const t=DB.tenants[slug];if(!t)return r;const g=[...document.querySelectorAll('#modal .box h4')].find(h=>/^(Şirket|İşletme)$/.test(h.textContent.trim()));if(!g||document.getElementById('inv39'))return r;
 const host=g.closest('.g2')||g.closest('.box');host.insertAdjacentHTML('afterend',invBox39(slug));
 if(sbOn()&&!INV39[slug]&&t._sb){INV39[slug]={loading:true};SB.rpc('admin_invoice_info',{p_store:t._sb.id},{ctx:'a'}).then(d=>{INV39[slug]={d}}).catch(e=>{INV39[slug]={err:e.message||'Fatura bilgileri alınamadı.'}}).then(()=>{const b=document.getElementById('inv39');if(b)b.outerHTML=invBox39(slug)})}}catch(e){}return r}}
A.invcopy39=(v,el)=>{const s=(el&&el.dataset.txt)||'';(navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(()=>toast('Fatura bilgileri kopyalandı.')).catch(()=>toast('Kopyalanamadı; bilgileri elle seçebilirsiniz.','err'))};
A.invpdf39=async v=>{const [slug,dl]=String(v).split('|');const t=DB.tenants[slug];if(!t)return;
 if(!sbOn()){const d=TAXMEM39[slug];if(!d){toast('Prototip modunda PDF yalnızca yüklendiği oturumda tutulur; canlı kurulumda sunucudan açılır.','err');return}pdfOpen39(d.b64,d.name,!!dl);return}
 try{const r=await SB.rpc('get_tax_doc',{p_store:t._sb.id,p_with_data:true},{ctx:'a'});if(!r||!r.data){toast('Vergi levhası bulunamadı.','err');return}pdfOpen39(r.data,r.name,!!dl)}catch(e){toast(e.message,'err')}};

/* ---------- 4) tema düzenleyicide bilgisayardan görsel ekleme ---------- */
function imgPick39(ctx,v){const ok=v&&imgOk39(v),isData=/^data:/.test(v||'');
 return `<div class="f imgp39"><span>Görsel</span><div class="imgp39-box ${ok?'has':''}">${ok?`<img src="${esc(v)}" alt="">`:`<span class="imgp39-ph">${IC.image||IC.upl39}</span>`}
  <div class="imgp39-act"><label class="btn sm pri">${IC.upl39} Bilgisayardan seç<input type="file" accept="image/*" data-ch="imgp39" data-c="${ctx}" hidden></label>${ok?`<button type="button" class="btn sm ghost" data-act="imgp39x" data-v="${ctx}">Kaldır</button>`:''}<small class="mute">JPG, PNG veya WebP · otomatik WebP'ye çevrilir</small></div></div>
  ${ctx==='hed'?`<input type="hidden" name="img" value="${esc(v||'')}">`:''}
  <details class="imgp39-url" ${v&&!isData?'open':''}><summary>veya görsel bağlantısı yapıştır</summary><input ${ctx==='te'?'data-in="tef" data-k="img"':'data-in="hedurl39"'} type="url" value="${esc(isData?'':(v||''))}" placeholder="https://…"></details></div>`}
async function imgSet39(ctx,val){if(ctx==='te'){teMut(t=>{const s=hedD28(t).find(x=>x.id===TE().sel);if(s){if(val)s.img=val;else delete s.img}},'tef:img');teRender();return}
 const f=document.querySelector('form[data-form=hedset28]');if(!f)return;const h=f.querySelector('input[type=hidden][name=img]');if(h)h.value=val||'';const box=f.querySelector('.imgp39');if(box)box.outerHTML=imgPick39('hed',val||'')}
C.imgp39=async el=>{const f=el.files&&el.files[0];const ctx=el.dataset.c;el.value='';if(!f)return;if(f.size>15728640){toast('Görsel 15 MB’tan büyük olamaz.','err');return}
 try{let d=await readImg(f,1600);if(d.length>1300000)d=await readImg(f,1100);if(d.length>1300000){toast('Görsel çok büyük; daha küçük bir dosya deneyin.','err');return}await imgSet39(ctx,d);toast(/^data:image\/webp/.test(d)?'Görsel WebP olarak eklendi.':'Görsel eklendi.')}catch(e){toast(String(e.message||e),'err')}};
A.imgp39x=v=>imgSet39(v,'');
I.hedurl39=el=>{const f=el.closest('form');const h=f&&f.querySelector('input[type=hidden][name=img]');if(h)h.value=el.value.trim()};

/* ---------- 5) platform desteği: düzgün destek simgesi ---------- */
{const td=tDestek;tDestek=function(t){const h=td.apply(this,arguments);return h.replace(`<div class="empty">${IC.chat}<p>Henüz destek talebiniz yok.</p></div>`,`<div class="empty sup39"><span class="sup39-ic">${IC.headset}</span><p><b>Henüz destek talebiniz yok</b><br><span class="mute sm">Sağdaki formdan talep açın; ekibimiz genellikle aynı iş günü içinde yanıtlar.</span></p></div>`)}}

/* ---------- 6) flex (premium) temalar: modern, animasyonlu görünüm ---------- */
{const sc=sfCls;sfCls=function(th){let c=sc.apply(this,arguments);try{const T0=THEMES.find(x=>x.id===(th&&th.template));if(T0&&!T0.free)c+=' fx39 fx39-'+T0.id}catch(e){}return c}}
const FX39_SEL='.sl,.row-s,.bns,.bn1,.ban,.it28,.feat28,.cats28,.sec28,.pc,.ftc,.rh,.lb,.mag,.sh';
let fxIO39=null;
function fx39(){document.querySelectorAll('.sf.fx39').forEach(fx39one)}
function fx39one(sf){if(sf.closest('#modal,.tp37,.tc37,.thg,.thc,.gal37,[class*=shot]'))return;const red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(red||!('IntersectionObserver' in window)){sf.querySelectorAll('.fx39-r').forEach(e=>e.classList.add('in'));return}
 if(!fxIO39)fxIO39=new IntersectionObserver(E=>E.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');fxIO39.unobserve(x.target)}}),{rootMargin:'0px 0px -6% 0px',threshold:.08});
 let i=0;sf.querySelectorAll(FX39_SEL).forEach(e=>{if(e.classList.contains('fx39-r'))return;e.classList.add('fx39-r');if(e.classList.contains('pc'))e.style.setProperty('--d',((i++%6)*70)+'ms');fxIO39.observe(e)});
 const hd=sf.querySelector('.hd');if(hd&&!sf._fx39s&&!sf.closest('.dlg,.tc37,.thc,[class*=shot]')){sf._fx39s=1;const on=()=>hd.classList.toggle('fx39-sc',(window.scrollY||0)>30);window.addEventListener('scroll',on,{passive:true});on()}}
{const r0=render;render=function(){const o=r0.apply(this,arguments);try{requestAnimationFrame(fx39);const t=T();if(t)webp39(t)}catch(e){}return o}}
/* test kancası (mevcut __edk ile aynı kapsamda) */
try{window.__edk39={hedD28:t=>hedD28(t),TE:()=>TE(),teRender:()=>teRender(),teDoc:t=>teDoc(t),teValidate:d=>teValidate(d)}}catch(e){}
