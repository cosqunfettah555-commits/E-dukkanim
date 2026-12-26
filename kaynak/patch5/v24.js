/* ================= v24: alan tabanlı varyant/özellik girişi · isteğe bağlı puan sistemi ================= */
/* ---------- 1) Ürün formu: virgül yerine alanlar ---------- */
const VPRE={beden:[['Harf beden',['XS','S','M','L','XL','XXL']],['Ayakkabı numarası',['36','37','38','39','40','41','42','43','44','45']],['Çocuk yaş',['2-3 Yaş','4-5 Yaş','6-7 Yaş','8-9 Yaş','10-11 Yaş']]],
 renk:[['Temel renkler',['Siyah','Beyaz','Gri','Lacivert','Kırmızı','Mavi','Yeşil','Bej']]]};
function chipEd(inp,label,ph){const wrap=document.createElement('div');wrap.className='ched';const id='ce_'+inp.name;
 wrap.innerHTML=`<div class="ched-h"><span class="ched-l" id="${id}">${label}</span><span class="ched-c"></span></div><ul class="ched-list" aria-labelledby="${id}"></ul><div class="ched-add"><input type="text" placeholder="${ph}" aria-label="${label}: yeni seçenek" maxlength="40"><button type="button" class="btn sm ghost">${IC.plus} Ekle</button></div>${VPRE[inp.name]?`<div class="ched-pre"><span>Hızlı ekle:</span>${VPRE[inp.name].map(([n],i)=>`<button type="button" class="lk" data-pre="${i}">${n}</button>`).join('')}</div>`:''}<small class="ched-hint">Her seçeneği ayrı ekleyin. Enter tuşuyla da eklenir; sıralamak için okları kullanın.</small>`;
 const list=wrap.querySelector('.ched-list'),add=wrap.querySelector('.ched-add input'),cnt=wrap.querySelector('.ched-c');
 const get=()=>parseList(inp.value);
 const set=L=>{inp.value=L.join(', ');draw();if(I.vopt)I.vopt(inp)};
 const draw=()=>{const L=get();cnt.textContent=L.length?`${L.length} seçenek`:'';list.innerHTML=L.map((v,i)=>`<li class="vchip"><span>${esc(v)}</span><button type="button" class="chm" data-mv="${i}|-1" aria-label="${esc(v)} sola taşı" ${i?'':'disabled'}>‹</button><button type="button" class="chm" data-mv="${i}|1" aria-label="${esc(v)} sağa taşı" ${i<L.length-1?'':'disabled'}>›</button><button type="button" class="chx" data-rm="${i}" aria-label="${esc(v)} kaldır">${IC.x}</button></li>`).join('')||`<li class="ched-empty">Henüz seçenek yok — bu ürün tek seçenekli satılır.</li>`};
 const push=vals=>{const L=get();let dup=0;for(let v of vals){v=String(v).trim().replace(/\s+/g,' ').replace(/,/g,' ');if(!v)continue;if(L.some(x=>trLow(x)===trLow(v))){dup++;continue}L.push(v)}set(L);if(dup&&vals.length===1)toast('Bu seçenek zaten ekli.','err')};
 const commit=()=>{const v=add.value;if(!v.trim())return;push(v.split(/[,;\n]/));add.value='';add.focus()};
 add.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commit()}else if(e.key==='Backspace'&&!add.value){const L=get();if(L.length){L.pop();set(L)}}});
 add.addEventListener('paste',e=>{const s=(e.clipboardData||{}).getData?.('text')||'';if(/[,;\n]/.test(s)){e.preventDefault();push(s.split(/[,;\n]/))}});
 wrap.querySelector('.ched-add button').addEventListener('click',commit);
 wrap.addEventListener('click',e=>{const r=e.target.closest('[data-rm]'),m=e.target.closest('[data-mv]'),p=e.target.closest('[data-pre]');
  if(r){const L=get();L.splice(+r.dataset.rm,1);set(L)}
  else if(m){const[i,d]=m.dataset.mv.split('|').map(Number);const L=get();const j=i+d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];set(L)}
  else if(p)push(VPRE[inp.name][+p.dataset.pre][1])});
 inp.type='hidden';inp.removeAttribute('placeholder');const host=inp.closest('label');(host||inp).replaceWith(wrap);wrap.appendChild(inp);draw();return wrap}
function attrEd(ta){const wrap=document.createElement('div');wrap.className='atred';
 const rows=()=>ta.value.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const i=l.indexOf(':');return i<0?[l,'']:[l.slice(0,i).trim(),l.slice(i+1).trim()]});
 const sync=()=>{ta.value=[...wrap.querySelectorAll('.atr')].map(r=>{const k=r.querySelector('[data-k]').value.trim().replace(/:/g,''),v=r.querySelector('[data-v]').value.trim();return k&&v?`${k}: ${v}`:''}).filter(Boolean).join('\n')};
 const row=(k='',v='')=>`<div class="atr"><input data-k placeholder="Özellik (ör. Materyal)" value="${esc(k)}" aria-label="Özellik adı" maxlength="40"><input data-v placeholder="Değer (ör. %100 Pamuk)" value="${esc(v)}" aria-label="Özellik değeri" maxlength="80"><button type="button" class="ib" data-rmr aria-label="Satırı kaldır">${IC.trash}</button></div>`;
 const R=rows();wrap.innerHTML=`<div class="atr-h"><span>Özellik</span><span>Değer</span><span></span></div><div class="atr-b">${(R.length?R:[['','']]).map(([k,v])=>row(k,v)).join('')}</div><button type="button" class="btn sm ghost atr-add">${IC.plus} Özellik ekle</button><small class="ched-hint">Özellikler ürün sayfasında tablo olarak gösterilir ve vitrinde filtre olarak kullanılır.</small>`;
 wrap.addEventListener('input',sync);
 wrap.addEventListener('click',e=>{if(e.target.closest('.atr-add')){wrap.querySelector('.atr-b').insertAdjacentHTML('beforeend',row());wrap.querySelector('.atr-b .atr:last-child [data-k]').focus()}else if(e.target.closest('[data-rmr]')){const r=e.target.closest('.atr');if(wrap.querySelectorAll('.atr').length>1)r.remove();else r.querySelectorAll('input').forEach(i=>i.value='');sync()}});
 wrap.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('.atr input')){e.preventDefault();const r=e.target.closest('.atr');if(e.target.matches('[data-k]'))r.querySelector('[data-v]').focus();else wrap.querySelector('.atr-add').click()}});
 ta.hidden=true;const lab=ta.closest('label');if(lab){lab.after(wrap);lab.hidden=true;wrap.prepend(ta)}else ta.after(wrap);return wrap}
function enhanceProdForm(){const f=document.querySelector('form[data-form=prod]');if(!f||f.dataset.v24)return;f.dataset.v24='1';
 const r=f.querySelector('input[name=renk]'),b=f.querySelector('input[name=beden]');
 if(r&&b){const g=r.closest('.g2');const r1=chipEd(r,'Renk seçenekleri','ör. Siyah'),b1=chipEd(b,'Beden / ölçü seçenekleri','ör. M');if(g){g.classList.add('vgrid');g.classList.remove('g2')}}
 const ta=f.querySelector('textarea[name=attrs]');if(ta)attrEd(ta);
 const kw=f.querySelector('input[name=keywords]');if(kw){const w=chipEd(kw,'Anahtar kelimeler','ör. pamuklu tişört');w.classList.add('kwed');const h=w.querySelector('.ched-hint');if(h)h.textContent='İlk kelime ana anahtar kelime sayılır. Kelime öbeklerini ayrı ayrı ekleyin.';kw.addEventListener('change',()=>{})}}
{const om=openModal;openModal=function(){const r=om.apply(this,arguments);try{enhanceProdForm()}catch(e){console.warn(e)}return r}}
/* anahtar kelime değişince SEO puanı da güncellensin */
{const vo=I.vopt;I.vopt=el=>{if(el&&el.name==='keywords'){try{seoLive()}catch(e){}return}return vo(el)}}

/* ---------- 2) Puan sistemi ---------- */
IC2.star=ic('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>');
const loyCfg=t=>{const L=((t.settings||{}).loyalty)||{};const okp=!t||typeof planOf!=='function'||planOf(t).loyalty!==false;return{on:!!L.on&&okp,okp,name:L.name||'Puan',val:+L.val>0?+L.val:1,rate:+L.rate>=0&&L.rate!==''&&L.rate!=null?+L.rate:5}};
const fpt=n=>(Math.round((+n||0)*100)/100).toLocaleString('tr-TR',{maximumFractionDigits:2});
const ptsEarn=(t,total)=>{const c=loyCfg(t);return c.val>0&&c.rate>0?Math.floor(total*c.rate/100/c.val*100)/100:0};
const ptsNeed=(t,total)=>Math.ceil(total/loyCfg(t).val*100)/100;
/* yerel (demo) defter: sipariş durumlarından tutarlı şekilde üretilir */
function custOf(t,o){if(o.customerId)return o.customerId;const c=(t.customers||[]).find(c=>o.customer&&trLow(c.email)===trLow(o.customer.email||''));return c?c.id:null}
function loySync(t){if(sbOn()||!t||ui.loyBusy)return;const c=loyCfg(t);t.loy=t.loy||[];const L=t.loy;const has=(oid,k)=>L.some(e=>e.oid===oid&&e.kind===k);let ch=false;
 for(const o of t.orders||[]){if(o.demo)continue;const cu=custOf(t,o);if(!cu)continue;const m=(o.payment||{}).method||'kart';const add=(kind,pts)=>{L.push({id:uid(),cust:cu,oid:o.id,no:o.no,kind,pts:Math.round(pts*100)/100,at:Date.now()});ch=true};
  if(m==='puan'&&!has(o.id,'spend')&&(o.payment||{}).points)add('spend',-o.payment.points);
  if(['iptal','iade'].includes(o.status)){const e=L.find(x=>x.oid===o.id&&x.kind==='earn');if(e&&!has(o.id,'revert'))add('revert',-e.pts);const s=L.find(x=>x.oid===o.id&&x.kind==='spend');if(s&&!has(o.id,'refund'))add('refund',-s.pts)}
  else if(o.status!=='odeme'&&m!=='puan'&&c.on&&!has(o.id,'earn')&&(o.date||0)>=(c.since||0)){const e=ptsEarn(t,+o.total||0);if(e>0)add('earn',e)}}
 if(ch)save()}
let LOYC={};
async function loyLoad(t,force){if(!sbOn()||!t._sb)return;const cu=CU(t);if(!cu)return;const k=t.slug+'|'+cu.id;if(LOYC[k]&&!force)return LOYC[k];
 try{const R=await SB.rest(`loyalty_ledger?select=kind,points,order_id,order_no,at&store_id=eq.${t._sb.id}&order=at.desc&limit=500`,{ctx:cctx(t)});LOYC[k]=R.map(e=>({kind:e.kind,pts:+e.points,oid:e.order_id,no:e.order_no,at:Date.parse(e.at)}));render()}catch(e){LOYC[k]=[]}return LOYC[k]}
function myLedger(t){const cu=CU(t);if(!cu)return[];if(sbOn()){const L=LOYC[t.slug+'|'+cu.id];if(!L){loyLoad(t);return null}return L}loySync(t);return (t.loy||[]).filter(e=>e.cust===cu.id).sort((a,b)=>b.at-a.at)}
const balOf=L=>Math.round((L||[]).reduce((s,e)=>s+e.pts,0)*100)/100;
const KIND={earn:['Kazanıldı','pos'],spend:['Harcandı','neg'],revert:['Sipariş iptal/iade: kazanılan geri alındı','neg'],refund:['Sipariş iptal/iade: harcanan iade edildi','pos'],adjust:['Mağaza düzeltmesi','']};
/* -- Müşteri paneli: Puanlarım -- */
{const sa=sfAccount;sfAccount=function(t){const c=loyCfg(t),cu=CU(t);if(!c.on||!cu)return sa.apply(this,arguments);const tab=ui.sf.acc;const L=myLedger(t),bal=balOf(L);
 if(tab==='puan')ui.sf.acc='siparis';let h=sa.apply(this,arguments);ui.sf.acc=tab;
 const btn=`<button class="${tab==='puan'?'on':''}" data-act="sacc" data-v="puan">${IC2.star}${esc(c.name)}<em>${L?fpt(bal):'…'}</em></button>`;
 h=h.replace(/(<button class="[^"]*" data-act="sacc" data-v="favori">)/,btn+'$1');
 if(tab==='puan'){h=h.replace(/(<button class=")on(" data-act="sacc" data-v="siparis">)/,'$1$2');const a=h.indexOf('<section class="accb">'),b=h.lastIndexOf('</section>');if(a>-1&&b>a)h=h.slice(0,a)+`<section class="accb"><h2 style="margin:0">${esc(c.name)}</h2>${loyBody(t,L,bal)}</section>`+h.slice(b+10)}
 return h}}
function loyBody(t,L,bal){const c=loyCfg(t);if(!L)return `<div class="sec"><p class="mute">Puan hareketleriniz yükleniyor…</p></div>`;const earned=L.filter(e=>e.kind==='earn').reduce((s,e)=>s+e.pts,0),spent=-L.filter(e=>e.kind==='spend').reduce((s,e)=>s+e.pts,0);
 return `<div class="sec loyhero"><div><small>Kullanılabilir ${esc(c.name)}</small><b>${fpt(bal)} <span>puan</span></b><p>= ${tl(bal*c.val)} değerinde</p></div><ul><li><span>1 puan</span><b>${tl(c.val)}</b></li>${c.rate>0?`<li><span>Her siparişte</span><b>%${fpt(c.rate)} puan</b></li>`:''}<li><span>Toplam kazanılan</span><b>${fpt(earned)}</b></li><li><span>Toplam harcanan</span><b>${fpt(spent)}</b></li></ul></div>
<p class="note sm loyhow">Puanlarınızın TL karşılığı sepet tutarını karşıladığında, ödeme adımında “${esc(c.name)} ile öde” seçeneğini kullanarak kart kullanmadan sipariş verebilirsiniz. Ödenen siparişlerden puan kazanılır; iptal veya iade edilen siparişlerin puanları geri alınır.</p>
<div class="sec"><h3 style="margin:0 0 10px">Puan hareketleri</h3>${L.length?`<div class="loyl">${L.map(e=>{const[k,cls]=KIND[e.kind]||[e.kind,''];return `<div class="loyr"><div><b>${esc(e.no||'')} ${e.no?'·':''} ${k}</b><small>${fdate(e.at)}</small></div><span class="lp ${cls}">${e.pts>0?'+':''}${fpt(e.pts)}</span></div>`}).join('')}</div>`:`<p class="mute sm" style="margin:0">Henüz puan hareketiniz yok. Siparişiniz ödendiğinde puanlarınız burada görünür.</p>`}</div>`}
/* her sipariş kartında: kazanılan / harcanan puan */
{const oc=orderCard;orderCard=function(t,o){const h=oc.apply(this,arguments);const c=loyCfg(t);if(!c.on&&!((o.payment||{}).method==='puan'))return h;const L=myLedger(t)||[];const E=L.filter(e=>e.oid===o.id);
 const tag=x=>`<div class="loyo">${IC2.star}<span>${x}</span></div>`;let line='';
 const sp=E.find(e=>e.kind==='spend'),er=E.find(e=>e.kind==='earn'),rv=E.find(e=>e.kind==='revert'||e.kind==='refund');
 if(sp)line=`Bu siparişte <b>${fpt(-sp.pts)} puan</b> harcadınız (${tl(-sp.pts*c.val)}).`;else if(er)line=`Bu siparişten <b>${fpt(er.pts)} puan</b> kazandınız.`;else if(c.on&&o.status==='odeme')line=`Ödeme onaylanınca <b>${fpt(ptsEarn(t,+o.total||0))} puan</b> kazanacaksınız.`;
 if(rv)line+=` <span class="mute">İptal/iade nedeniyle puanlar düzeltildi.</span>`;if(!line)return h;
 const i=h.lastIndexOf('</div>');return i<0?h+tag(line):h.slice(0,i)+tag(line)+h.slice(i)}}
/* -- Ödeme adımı: puanla öde -- */
{const po0=payOpts;payOpts=function(t){const L0=po0.apply(this,arguments);const c=loyCfg(t),cu=CU(t);if(!c.on||!cu)return L0;const L=myLedger(t);const tot=calcTotals(cartItems(t),t.settings).total;const need=ptsNeed(t,tot),bal=balOf(L);
 ui.loyOK=!!L&&bal>=need&&tot>0;return L0.concat([['puan',`${esc(c.name)} ile öde`,!L?'Puan bakiyeniz yükleniyor…':ui.loyOK?`${fpt(need)} puan kullanılır · bakiyeniz ${fpt(bal)} puan (${tl(bal*c.val)})`:`Bakiyeniz ${fpt(bal)} puan (${tl(bal*c.val)}); bu sipariş için ${fpt(need)} puan gerekir. Kartla ödeyin.`]])}}
{const sc=sfCheckout;sfCheckout=function(t){let h=sc.apply(this,arguments);if(!loyCfg(t).on||!CU(t))return h;
 h=h.replace(/<label class="opt"><input type="radio" name="paym" value="puan"([^>]*)>/,(m,a)=>`<label class="opt loypay ${ui.loyOK?'':'dis'}"><input type="radio" name="paym" value="puan"${a.replace(' checked','')} ${ui.loyOK?'':'disabled'}>`);
 if(!/name="paym" value="kart"[^>]*checked/.test(h))h=h.replace(/(<input type="radio" name="paym" value="kart")/,'$1 checked');return h}}
{const cp=C.paym;C.paym=el=>{cp(el);const b=$('#copay');if(b&&el.value==='puan'){const t=T();b.innerHTML=`${IC.lock} ${fpt(ptsNeed(t,calcTotals(cartItems(t),t.settings).total))} puan ile öde`}}}
/* puanla ödeme: yerel demo */
{const pl=placeOrder;placeOrder=function(){const t=T(),P=ui.pay||{};if(P.method!=='puan')return pl.apply(this,arguments);const c=loyCfg(t),cu=CU(t);const tot=calcTotals(cartItems(t),t.settings).total,need=ptsNeed(t,tot),bal=balOf(myLedger(t));
 if(!c.on||!cu||bal<need){ui.pay=null;toast('Puanınız bu sipariş için yetmiyor; kartla ödeyin.','err');render();return}
 ui.loyBusy=true;try{pl.apply(this,arguments)}finally{ui.loyBusy=false}const o=t.orders[0];if(!o)return;o.payment={txn:(o.payment||{}).txn,provider:c.name,method:'puan',mode:'Puanla ödendi',points:need,card:`${fpt(need)} puan`};t.loy=(t.loy||[]).filter(e=>!(e.oid===o.id&&e.kind==='earn'));delete o.payFee;o.total=tot;loySync(t);save();render()}}
/* Supabase: puan seçiliyse kart yönlendirmesi atlanır, sipariş sunucuda puanla ödenir */
{const fc=F.co;F.co=async f=>{const m=(f.querySelector('input[name=paym]:checked')||{}).value;if(m==='puan'){const t=T();if(!ui.loyOK){$('#coerr').innerHTML='<div>Puanınız bu sipariş için yetmiyor; kartla ödeyin.</div>';return}ui.payPuan=true;try{await fc(f)}finally{ui.payPuan=false}if(sbOn())loyLoad(t,true);return}return fc(f)}}
/* sipariş tamamlandı sayfası */
{const sd=sfDone;sfDone=function(t){let h=sd.apply(this,arguments);const c=loyCfg(t);const o=t.orders.find(x=>x.id===ui.sf.done);if(!o||!CU(t))return h;const p=o.payment||{};
 const msg=p.method==='puan'?`Bu sipariş için <b>${fpt(p.points)} puan</b> kullanıldı.`:c.on?`Bu siparişten <b>${fpt(ptsEarn(t,+o.total||0))} puan</b> ${o.status==='odeme'?'kazanacaksınız':'kazandınız'}. Puanlarınızı Hesabım › ${esc(c.name)} bölümünde görebilirsiniz.`:'';
 if(!msg)return h;return h.replace(/(<h[12][^>]*>Siparişiniz alındı<\/h[12]>)/,`$1<div class="loyo loydone">${IC2.star}<span>${msg}</span></div>`)}}
/* hesabım/ödeme açılırken bakiye tazele */
{const r0=render;render=function(){const x=r0.apply(this,arguments);if(view()==='magaza'){const t=T();if(t&&loyCfg(t).on&&CU(t)&&['account','checkout','done'].includes(ui.sf.view))myLedger(t)}return x}}
/* -- Mağaza sahibi: Kampanya ve Kupon › Puan sistemi -- */
{const tk=tKampanya;tKampanya=function(t){const h=tk.apply(this,arguments);const c=loyCfg(t);let st='';
 if(c.on){let L=null;if(sbOn()){L=ui.loyOwn&&ui.loyOwn.slug===t.slug?ui.loyOwn.L:null;if(!L&&t._sb&&!ui.loyOwnLoading){ui.loyOwnLoading=true;SB.rest(`loyalty_ledger?select=kind,points,customer_user&store_id=eq.${t._sb.id}&limit=5000`,{ctx:'o'}).then(R=>{ui.loyOwn={slug:t.slug,L:R.map(e=>({kind:e.kind,pts:+e.points,cust:e.customer_user}))};ui.loyOwnLoading=false;render()}).catch(()=>{ui.loyOwnLoading=false})}}else{loySync(t);L=t.loy||[]}
  if(L){const sum=k=>L.filter(e=>e.kind===k).reduce((s,e)=>s+e.pts,0);const bal=balOf(L);const cs=new Set(L.map(e=>e.cust)).size;
   st=`<div class="loyst">${[['Müşterilerdeki bakiye',`${fpt(bal)} puan`,`${tl(bal*c.val)} karşılığı`],['Dağıtılan',`${fpt(sum('earn')+sum('revert'))} puan`,'iptal/iadeler düşülmüş'],['Harcanan',`${fpt(-(sum('spend')+sum('refund')))} puan`,`${tl(-(sum('spend')+sum('refund'))*c.val)} tutarında sipariş`],['Puanı olan müşteri',cs,'']].map(([a,b,d])=>`<div><small>${a}</small><b>${b}</b>${d?`<span>${d}</span>`:''}</div>`).join('')}</div>`}}
 const ex=1000;const card=`<section class="card loyset" id="puan"><div class="row between" style="gap:12px;flex-wrap:wrap"><div><h3 style="margin:0">Puan sistemi <small class="pill ${c.on?'st-teslim':''}" style="vertical-align:middle">${c.on?'Açık':'Kapalı'}</small></h3><p class="mute sm" style="margin:4px 0 0">İsteğe bağlı. Müşterileriniz ödenen siparişlerden puan kazanır, puanları sepet tutarını karşıladığında kart kullanmadan sipariş verebilir.</p></div></div>${st}
<form data-form="loyset" class="loyf"><label class="opt sw"><input type="checkbox" name="on" value="1" ${c.on?'checked':''} data-ch="loyon"><span><b>Puan sistemini müşterilerime aç</b></span></label>
<fieldset class="loyfs" ${c.on?'':'disabled'}><div class="g3"><label class="f"><span>Puan sisteminin adı</span><input name="name" value="${esc(((t.settings||{}).loyalty||{}).name||'')}" placeholder="ör. Moda Puan" maxlength="30" required></label>
<label class="f"><span>1 puanın değeri</span><div class="inaf"><input name="val" inputmode="decimal" value="${String(c.val).replace('.',',')}" required data-in="loyx"><em>₺</em></div></label>
<label class="f"><span>Siparişten kazanılan puan oranı</span><div class="inaf"><em>%</em><input name="rate" inputmode="decimal" value="${String(c.rate).replace('.',',')}" required data-in="loyx"></div></label></div>
<p class="loyex" id="loyex">${loyEx(c.val,c.rate)}</p></fieldset><div><button class="btn pri">Kaydet</button></div></form></section>`;
 return h+card}}
function loyEx(val,rate){const e=val>0?Math.floor(1000*rate/100/val*100)/100:0;return `Örnek: ${tl(1000)} tutarındaki ödenmiş bir siparişten <b>${fpt(e)} puan</b> kazanılır; bu puanların değeri <b>${tl(e*val)}</b>. ${tl(500)} tutarındaki bir siparişi puanla ödemek için <b>${fpt(val>0?Math.ceil(500/val*100)/100:0)} puan</b> gerekir.`}
const numTR=v=>parseFloat(String(v||'').replace(/\./g,'').replace(',','.'));
C.loyon=el=>{const fs=el.form.querySelector('.loyfs');if(fs)fs.disabled=!el.checked};
I.loyx=el=>{const f=el.form;const v=numTR(f.val.value),r=numTR(f.rate.value);const x=$('#loyex');if(x&&v>0&&r>=0)x.innerHTML=loyEx(v,r)};
F.loyset=f=>{const t=T(),fd=new FormData(f);const on=!!fd.get('on');const old=(t.settings||{}).loyalty||{};
 if(!on){t.settings.loyalty={...old,on:false};save();render();toast('Puan sistemi kapatıldı. Müşterilerin mevcut puanları silinmez; sistemi tekrar açtığınızda kullanılabilir.');return}
 const name=String(fd.get('name')||'').trim(),val=numTR(fd.get('val')),rate=numTR(fd.get('rate'));const E=[];
 if(name.length<2)E.push('Puan sisteminin adını yazın.');if(!(val>0&&val<=1000))E.push('1 puanın değeri 0’dan büyük olmalı (ör. 0,10 veya 1).');if(!(rate>=0&&rate<=50))E.push('Kazanım oranı %0 ile %50 arasında olmalı.');
 if(E.length){toast(E.join(' '),'err');return}
 t.settings.loyalty={on:true,name,val:Math.round(val*10000)/10000,rate:Math.round(rate*100)/100,since:old.on?(old.since||Date.now()):Date.now()};save();render();toast(`${name} açıldı. Bundan sonra ödenen siparişlerden puan kazanılır.`)};
/* demo mağaza: puan sistemi açık ve demo müşterinin bakiyesi var */
function loyDemo(){if(sbOn())return;const t=DB.tenants&&DB.tenants['ornek-moda'];if(!t||!t.settings)return;if(!t.settings.loyalty){t.settings.loyalty={on:true,name:'Moda Puan',val:1,rate:5,since:0};save()}
 if(!t.loyDemo){const cu=(t.customers||[]).find(c=>c.email==='musteri@e-dukkanim.com');if(cu){t.loy=t.loy||[];t.loy.push({id:uid(),cust:cu.id,oid:null,no:'',kind:'adjust',pts:1000,at:Date.now()-5*DAY});t.loyDemo=1;save()}}}
{const r0=render;render=function(){try{loyDemo()}catch(e){}return r0.apply(this,arguments)}}
