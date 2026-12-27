/* ===== v50 · açılış ekranı, vitrin geçişi ve panel açık/koyu modu ===== */

/* 1) Panel teması: 'koyu' (varsayılan) veya 'acik'. Tarayıcıda yalnızca bu tercih saklanır. */
const tema50=()=>{try{return localStorage.getItem('edk_panel_tema')==='acik'?'acik':'koyu'}catch(e){return 'koyu'}};
isDash40=function(){return !!document.querySelector('.adm')&&tema50()!=='acik'};
A.tema50=()=>{const y=tema50()==='acik'?'koyu':'acik';try{localStorage.setItem('edk_panel_tema',y)}catch(e){}render()};
const temaBtn50=()=>{const k=tema50()==='koyu';return `<button class="btn sm ghost tm50" data-act="tema50" title="${k?'Açık moda geç':'Koyu moda geç'}" aria-label="${k?'Açık moda geç':'Koyu moda geç'}">${k
 ?'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg> Açık mod'
 :'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg> Koyu mod'}</button>`};

/* 2) Açılışta logo + "Yükleniyor" ekranı yok:
   - tanıtım sayfaları, giriş ve kayıt hemen çizilir; veriler arkada yüklenir,
   - mağaza vitrini ve paneller için markasız, gecikmeli küçük bir gösterge kullanılır. */
const hizli50=()=>{try{if(ui.visit||visitTarget())return false}catch(e){return false}const v=view();return v==='home'||v==='giris'||v==='kayit'};
const sade50=()=>{let kyu=false;try{const v=view();kyu=(v==='panel'||v==='yonetici'||/^#(admin|yonetim)/.test(location.hash))&&tema50()==='koyu'}catch(e){}
 return `<div class="sbload sbl50${kyu?' kyu':''}" aria-busy="true" aria-label="Yükleniyor"><div class="sbspin"></div></div>`};
{const r0=render;render=function(){
 if(!sbOn()||ui.sbReady)return r0.apply(this,arguments);
 if(hizli50()){
  if(!ui.sbBooting)r0.apply(this,arguments);           /* veri yüklemesini başlatır */
  ui.sbReady=true;try{return r0.apply(this,arguments)}finally{if(ui.sbBooting&&!ui.sbDone50)ui.sbReady=false}
 }
 const o=r0.apply(this,arguments);
 try{const a=$('#app'),l=a&&a.querySelector('.sbload');if(l&&!l.classList.contains('sbl50')&&!ui.sbFatal)a.innerHTML=sade50()}catch(e){}
 return o}}
/* yükleme bittiğinde işaretle (yukarıdaki geçici sbReady'nin artık geri alınmaması için) */
{const sb=sbBoot;sbBoot=function(){return Promise.resolve(sb.apply(this,arguments)).finally(()=>{ui.sbDone50=true})}}
/* veriler yüklenirken yazılanlar kaybolmasın; o sırada gönderilen form yükleme bitince kendiliğinden gönderilsin */
let bek50=null;
document.addEventListener('submit',e=>{const f=e.target;if(!f||!f.dataset||!f.dataset.form||!sbOn()||ui.sbDone50)return;e.preventDefault();e.stopImmediatePropagation();
 bek50=f.dataset.form;const b=f.querySelector('button[type=submit],button:not([type])');if(b)b.disabled=true},true);
{const r0=render;render=function(){
 if(!sbOn()||!ui.sbDone50||ui.sbRest50)return r0.apply(this,arguments);
 ui.sbRest50=true;const kayit=[];
 try{document.querySelectorAll('#app form[data-form] :is(input,textarea,select)[name]').forEach(el=>{if(el.type==='file'||el.type==='hidden'||el.type==='password'&&!el.value)return;kayit.push([el.form.dataset.form,el.name,el.type,el.type==='checkbox'||el.type==='radio'?el.checked:el.value])})}catch(e){}
 const o=r0.apply(this,arguments);
 try{for(const[fm,n,t,v]of kayit){const el=document.querySelector(`#app form[data-form="${fm}"] [name="${n}"]`);if(!el)continue;if(t==='checkbox'||t==='radio')el.checked=v;else if(!el.value)el.value=v}
  if(bek50){const f=document.querySelector(`#app form[data-form="${bek50}"]`);bek50=null;if(f)setTimeout(()=>{f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))},0)}}catch(e){}
 return o}}

/* 3) Panel üst çubuğuna mod düğmesi + mağaza ziyaretinde tanıtım içeriği gizleme sınıfını kaldırma */
{const r0=render;render=function(){const o=r0.apply(this,arguments);
 try{const a=document.querySelector('.adm');document.documentElement.classList.toggle('pnl50-acik',!!a&&tema50()==='acik');
  if(a){const row=a.querySelector('.top .row');if(row&&!row.querySelector('.tm50'))row.insertAdjacentHTML('afterbegin',temaBtn50())}}catch(e){}
 return o}}
