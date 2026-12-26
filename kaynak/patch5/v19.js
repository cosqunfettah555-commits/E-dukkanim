/* ================= v19: dönemsel panel özeti · yalnızca kartla ödeme (mağaza sanal POS) · fatura kes/yükle/gör · KDV dahil/hariç fiyat · toplu ürün işlemleri ================= */
STN.odeme='Ödeme bekleniyor';STN.odendi=STN.odendi||'Ödendi';STN.iade=STN.iade||'İade';
/* ---------- 1) Genel bakış: Bugün / 7 gün / 30 gün / 1 yıl ---------- */
const PERIODS=[['bugun','Bugün'],['7','Son 7 gün'],['30','Son 30 gün'],['365','Son 1 yıl']];
function periodRange(k){const n=new Date();const d0=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();if(k==='bugun')return[d0,Date.now(),d0-DAY];const len=+k*DAY;const s=Date.now()-len;return[s,Date.now(),s-len]}
const okOrder=o=>!o.demo||true;const paidSt=o=>!['iptal','iade','odeme'].includes(o.status);
function dashStats(t,k){const[s,e,ps]=periodRange(k);const inR=(x,a,b)=>x>=a&&x<b;const O=t.orders.filter(okOrder);
 const cur=O.filter(o=>inR(o.date,s,e)),prv=O.filter(o=>inR(o.date,ps,s));const val=L=>L.filter(paidSt);
 const sum=L=>val(L).reduce((a,o)=>a+(+o.total||0),0);const cu=(t.customers||[]).map(c=>c.created||c.at||0);
 return{s,e,cur,ciro:sum(cur),pciro:sum(prv),adet:val(cur).length,padet:val(prv).length,bek:cur.filter(o=>['yeni','odendi'].includes(o.status)).length,
  uye:cu.filter(x=>inR(x,s,e)).length,puye:cu.filter(x=>inR(x,ps,s)).length,onay:cur.filter(o=>['hazir','kargo','teslim'].includes(o.status)).length,
  urun:val(cur).reduce((a,o)=>a+(o.items||[]).reduce((b,i)=>b+(+i.qty||0),0),0)}}
const chg=(a,b)=>b>0?Math.round((a-b)/b*1000)/10:(a>0?100:0);
function dashChart(t,k,S){const B=[];const d=new Date();
 if(k==='bugun'){for(let h=0;h<24;h++){const a=S.s+h*3600e3;B.push({a,b:a+3600e3,l:String(h).padStart(2,'0')+':00'})}}
 else if(k==='365'){for(let m=11;m>=0;m--){const a=new Date(d.getFullYear(),d.getMonth()-m,1).getTime(),b=new Date(d.getFullYear(),d.getMonth()-m+1,1).getTime();B.push({a,b,l:new Date(a).toLocaleDateString('tr-TR',{month:'short',year:'2-digit'})})}}
 else{const n=+k;const d0=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();for(let i=n-1;i>=0;i--){const a=d0-i*DAY;B.push({a,b:a+DAY,l:new Date(a).toLocaleDateString('tr-TR',{day:'numeric',month:'short'})})}}
 for(const x of B){const L=S.cur.concat(t.orders.filter(o=>o.date>=x.a&&o.date<x.b&&!S.cur.includes(o))).filter(o=>o.date>=x.a&&o.date<x.b&&paidSt(o));x.v=L.reduce((s,o)=>s+(+o.total||0),0);x.n=L.length}
 const W=1000,H=220,P=36,mx=Math.max(1,...B.map(x=>x.v)),mn=Math.max(1,...B.map(x=>x.n));const bw=(W-P*2)/B.length;const every=Math.ceil(B.length/12);
 const pts=B.map((x,i)=>`${(P+i*bw+bw/2).toFixed(1)},${(H-28-(x.n/mn)*(H-56)).toFixed(1)}`).join(' ');
 return `<svg class="dch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dönem satış grafiği"><line x1="${P}" x2="${W-P}" y1="${H-28}" y2="${H-28}" class="ax"/>${[.25,.5,.75,1].map(f=>`<line x1="${P}" x2="${W-P}" y1="${(H-28-f*(H-56)).toFixed(1)}" y2="${(H-28-f*(H-56)).toFixed(1)}" class="gl"/>`).join('')}
${B.map((x,i)=>`<g><rect x="${(P+i*bw+bw*.18).toFixed(1)}" y="${(H-28-(x.v/mx)*(H-56)).toFixed(1)}" width="${(bw*.64).toFixed(1)}" height="${((x.v/mx)*(H-56)).toFixed(1)}" rx="3" class="br"><title>${x.l}: ${tl(x.v)} · ${x.n} sipariş</title></rect>${i%every===0?`<text x="${(P+i*bw+bw/2).toFixed(1)}" y="${H-8}" class="xl">${x.l}</text>`:''}</g>`).join('')}
<polyline points="${pts}" class="ln"/>${B.map((x,i)=>x.n?`<circle cx="${(P+i*bw+bw/2).toFixed(1)}" cy="${(H-28-(x.n/mn)*(H-56)).toFixed(1)}" r="3.5" class="dt"><title>${x.l}: ${x.n} sipariş</title></circle>`:'').join('')}</svg>`}
function dashHTML(t){const k=ui.dper||'bugun';const S=dashStats(t,k);const lbl=(PERIODS.find(p=>p[0]===k)||[])[1];
 const card=(ic,c,label,v,ch,sub)=>`<div class="dk"><span class="dki ${c}">${ic}</span><div><small>${label}</small><b>${v}</b><span class="dkc">${ch===null?'':`<em class="${ch>=0?'up':'dn'}">${ch>=0?'▲':'▼'} %${Math.abs(ch).toLocaleString('tr-TR')}</em>`}<i>${sub}</i></span></div></div>`;
 return `<section class="card dash"><div class="row between dash-h"><h3 style="margin:0">Satış özeti</h3><div class="prtabs" role="tablist" aria-label="Dönem">${PERIODS.map(([v,n])=>`<button class="${k===v?'on':''}" data-act="dper" data-v="${v}" role="tab" aria-selected="${k===v}">${n}</button>`).join('')}</div></div>
<div class="dks">${card(IC.bank||IC.doc,'g','Toplam satış tutarı',tl(S.ciro),chg(S.ciro,S.pciro),lbl)}${card(IC.bag,'b','Toplam sipariş sayısı',S.adet,chg(S.adet,S.padet),lbl)}${card(IC.clock||IC.bell||IC.box,'o','Onay bekleyen sipariş',S.bek,null,lbl)}${card(IC.users||IC.user,'p','Yeni üye',S.uye,chg(S.uye,S.puye),lbl)}</div>
<div class="dchw">${dashChart(t,k,S)}<div class="dleg"><span><i class="lb"></i>Sipariş tutarı</span><span><i class="ll"></i>Sipariş adedi</span></div></div>
<div class="dsum"><div><small>Toplam sipariş</small><b>${S.cur.filter(paidSt).length}</b></div><div><small>Onaylanan sipariş</small><b>${S.onay}</b></div><div><small>Satılan ürün adedi</small><b>${S.urun}</b></div><div><small>Toplam gelir</small><b>${tl(S.ciro)}</b></div></div></section>`}
A.dper=v=>{ui.dper=v;render()};
{const tg=tGenel;tGenel=function(t){let h=tg(t);h=h.replace(/<div class="kpis">[\s\S]*?<\/div><\/div>\n<div class="dgrid">/,dashHTML(t)+'\n<div class="dgrid">');
 h=h.replace(/<div class="card"><div class="row between"><h3 style="margin:0">Son 7 gün ciro<\/h3>[\s\S]*?(?=\n<div class="card"><div class="row between"><h3 style="margin:0">Son sipari)/,'');return h}}
/* ---------- 2) Mağaza müşterileri yalnızca kartla öder ---------- */
const storeCardOn=t=>sbOn()?!!(((t.settings||{}).pay||{}).card):!!activePos(t);
payOpts=function(t){if(!storeCardOn(t))return [];if(sbOn()){const c=(t.settings||{}).pay||{};return [['kart','Kredi / banka kartı',`${c.providerName||'Güvenli ödeme'} · 3D Secure${c.maxInst>1?` · ${c.maxInst} taksite kadar`:''}`]]}const pos=activePos(t);return [['kart','Kredi / banka kartı',`${esc(pos.n)} · 3D Secure`]]};
{const sc=sfCheckout;sfCheckout=function(t){let h=sc(t);if(!storeCardOn(t))h=h.replace('<p class="note sm">Mağaza henüz bir ödeme yöntemi açmadı.</p>','<p class="note sm">Bu mağaza henüz kartla ödeme altyapısını tamamlamadı; şu an sipariş alınamıyor.</p>');
 if(sbOn())h=h.replace(/<div id="cardf"[^>]*>[\s\S]*?<\/div><\/div>\n/,'<p class="mute sm" style="margin:6px 0 0">“Siparişi tamamla” dediğinizde bankanızın güvenli ödeme sayfasına yönlendirilirsiniz. Kart bilgileriniz bu mağazaya iletilmez.</p></div>\n');return h}}
const GWN={paytr:'PayTR',iyzico:'iyzico',sipay:'Sipay'};
let SGW=null;
async function loadSgw(t){SGW=(await SB.rest(`store_gateways?select=*&store_id=eq.${t._sb.id}`))[0]||{provider:'paytr',mode:'test',creds:{},active:false}}
payMethodsCard=function(t){if(!sbOn()){const pos=activePos(t);return `<section class="card"><h3 style="margin-top:0">Müşteri ödemeleri: yalnızca kredi/banka kartı</h3><p class="sm" style="margin:0 0 10px">${pos?`Aktif sanal POS: <b>${esc(pos.n)}</b>. Müşterileriniz 3D Secure ile kartla öder.`:'Henüz sanal POS bağlı değil; bağlayana kadar vitrininiz sipariş alamaz.'}</p><button class="btn sm ${pos?'ghost':'pri'}" data-act="tab" data-v="entegrasyon">Sanal POS ayarları</button></section>`}
 if(!SGW){loadSgw(t).then(render).catch(e=>toast(e.message,'err'));return `<section class="card"><h3 style="margin-top:0">Kartla ödeme altyapısı</h3><p class="mute sm">Yükleniyor…</p></section>`}
 const g=GWS.find(x=>x.id===SGW.provider)||GWS[0],cr=SGW.creds||{};const cb=`${SBC.url}/functions/v1/odeme?cb=paytr&store=${t._sb.id}`;
 return `<section class="card"><form data-form="sgw" style="display:grid;gap:12px"><div class="row between"><h3 style="margin:0">Kartla ödeme altyapısı (kendi sanal POS'unuz)</h3>${SGW.active?'<span class="pill ok">Aktif</span>':'<span class="pill st-hazir">Kapalı</span>'}</div>
<p class="mute sm" style="margin:0">Müşterileriniz yalnızca kredi/banka kartıyla öder; tahsilat doğrudan sizin üye işyeri hesabınıza geçer. Gizli anahtarlar müşterilerinize gösterilmez.</p>
<div class="g3"><label class="f"><span>Ödeme kuruluşu</span><select name="provider" data-ch="sgwp">${GWS.map(x=>`<option value="${x.id}" ${x.id===g.id?'selected':''}>${x.n}</option>`).join('')}</select></label><label class="f"><span>Mod</span><select name="mode"><option value="test" ${SGW.mode!=='live'?'selected':''}>Test</option><option value="live" ${SGW.mode==='live'?'selected':''}>Canlı</option></select></label><label class="f"><span>En fazla taksit</span><select name="max_inst">${[1,2,3,6,9,12].map(n=>`<option ${(+cr.max_inst||12)===n?'selected':''}>${n}</option>`).join('')}</select></label></div>
<div class="g2">${g.f.map(([k,n,sec])=>`<label class="f"><span>${n}</span><input name="${k}" ${sec?'type="password" autocomplete="new-password"':''} placeholder="${sec&&cr[k]?'Kayıtlı (değiştirmek için yazın)':''}" value="${sec?'':esc(cr[k]||'')}"></label>`).join('')}</div>
${g.id==='paytr'?`<div class="note sm">PayTR Mağaza Paneli › Ayarlar › <b>Bildirim URL</b>: <code>${esc(cb)}</code></div>`:''}
<label class="row sm" style="font-weight:600"><input type="checkbox" name="active" value="1" ${SGW.active?'checked':''}> Kartla ödemeyi vitrinde aç</label>
<div class="row"><button class="btn pri sm">Kaydet</button><button type="button" class="btn ghost sm" data-act="sgwtest">Bağlantıyı test et</button>${SGW.tested_at?`<span class="sm ${SGW.test_ok?'okc':'errc'}">${SGW.test_ok?'✓':'✕'} ${esc(SGW.test_msg||'')}</span>`:''}</div></form></section>`};
C.sgwp=el=>{SGW.provider=el.value;render()};
F.sgw=async f=>{const t=T(),fd=new FormData(f),g=GWS.find(x=>x.id===fd.get('provider'));const cr={...(SGW.provider===g.id?SGW.creds:{})};for(const[k,,sec]of g.f){const v=String(fd.get(k)||'').trim();if(v||!sec)cr[k]=v}cr.max_inst=+fd.get('max_inst')||1;
 const act=!!fd.get('active');const miss=g.f.filter(([k])=>!cr[k]).map(x=>x[1]);if(act&&miss.length){toast('Eksik alan: '+miss.join(', '),'err');return}
 try{await SB.rest('store_gateways',{method:'POST',body:{store_id:t._sb.id,provider:g.id,mode:fd.get('mode'),creds:cr,active:act,updated_at:new Date().toISOString()},headers:{Prefer:'resolution=merge-duplicates,return=minimal'}});
  t.settings.pay={card:act,provider:g.id,providerName:g.n,maxInst:cr.max_inst};save();await loadSgw(t);render();toast(act?'Kartla ödeme açık; vitrininiz sipariş alabilir.':'Bilgiler kaydedildi (kartla ödeme kapalı).')}catch(e){toast(e.message,'err')}};
A.sgwtest=async(v,el)=>{const t=T();el.disabled=true;el.innerHTML='<span class="spin"></span> Test ediliyor…';try{const s=await sbFresh('o');const x=await fetch(SBC.url+'/functions/v1/odeme',{method:'POST',headers:{apikey:SBC.key,Authorization:'Bearer '+(s||{}).access_token,'Content-Type':'application/json'},body:JSON.stringify({action:'store_test',store_id:t._sb.id})});const r=await x.json().catch(()=>({}));if(!x.ok&&!('ok' in r))throw new Error(r.error||'Sunucu fonksiyonu yanıt vermedi.');await loadSgw(t);render();toast(r.msg,r.ok?'':'err')}catch(e){el.disabled=false;el.textContent='Bağlantıyı test et';toast(e.message,'err')}};
/* Supabase modunda sipariş → banka ödeme sayfası */
{const fc=F.co;F.co=async f=>{const t=T();if(!sbOn()||!ui.visit||ui.payPuan)return fc(f);const box=$('#coerr');if(!storeCardOn(t)){box.innerHTML='<div>Bu mağaza şu an kartla ödeme almıyor.</div>';return}
 const inp=f.querySelector('input[name=paym][value=kart]');if(inp)inp.checked=true;const R=SB.rpc;let order=null;SB.rpc=async(fn,a,o)=>{if(fn==='place_order'){a.p_info.method='kart';const j=await R(fn,a,o);order=j;return j}return R(fn,a,o)};
 try{await fc(f)}finally{SB.rpc=R}if(!order)return;const btn=$('#copay');if(btn){btn.disabled=true;btn.innerHTML='<span class="spin"></span> Güvenli ödeme sayfası açılıyor…'}
 try{sessionStorage.setItem('edk_lastord',JSON.stringify(order));const back=location.href.split('#')[0];const x=await fetch(SBC.url+'/functions/v1/odeme',{method:'POST',headers:{apikey:SBC.key,'Content-Type':'application/json',...(sbSess(cctx(t))?{Authorization:'Bearer '+sbSess(cctx(t)).access_token}:{})},body:JSON.stringify({action:'order_start',order_id:order.id,back})});
  const j=await x.json().catch(()=>({}));if(!x.ok)throw new Error(j.error||'Ödeme sayfası açılamadı.');location.href=j.url}catch(e){toast(e.message+' Siparişiniz 30 dakika içinde ödenmezse otomatik iptal olur.','err');ui.sf.view='list';render()}}}
{const h=location.hash;if(/(^#|&)odeme=(ok|hata)/.test(h)&&!/panel/.test(h)){ui.ordBack=/odeme=ok/.test(h)?'ok':'hata';history.replaceState(null,'',location.pathname+location.search)}}
{const r0=render;render=function(){const x=r0.apply(this,arguments);if(ui.ordBack&&ui.visit&&ui.sbReady){const k=ui.ordBack;ui.ordBack=null;const t=T();let o=null;try{o=JSON.parse(sessionStorage.getItem('edk_lastord')||'null')}catch(e){}
 if(k==='ok'&&o&&t){o.status='odendi';o.payment={...(o.payment||{}),mode:'Kartla ödendi'};if(!t.orders.find(z=>z.id===o.id))t.orders.unshift({...o,_own:true});DB.carts[t.slug]=[];save();ui.sf.done=o.id;ui.sf.view='done';sessionStorage.removeItem('edk_lastord');render();toast('Ödemeniz alındı, siparişiniz oluşturuldu.')}
 else if(k==='hata')toast('Ödeme tamamlanamadı; kartınızdan çekim yapılmadı. Tekrar deneyebilirsiniz.','err')}return x}}
/* ---------- 3) Fatura: kes / yükle / müşteri görür ---------- */
{const ib=invBox;invBox=function(t,o){return ib(t,o).replace('>Entegratörle kes<','>Faturayı kes<').replace('>Faturayı elle işle<','>Fatura yükle (PDF)<').replace("Entegratör bağlı değil; faturayı kendi programınızda kesip buraya işleyebilirsiniz.","e-Fatura entegratörü bağlı değil; faturayı kendi programınızda kesip PDF olarak yükleyin. Müşteriniz “Siparişlerim” sayfasından görür.")}}
async function upInvoices(){const S=SNAP.o;if(!S||SA.on)return;const t=DB.tenants[S.slug];if(!t||!t._sb)return;for(const o of t.orders){const P=o.invoice&&o.invoice.pdf;if(!P||typeof P.data!=='string'||!P.data.startsWith('data:'))continue;
 const b=dataURLtoBlob(P.data);const path=`${t._sb.id}/${o.id}.pdf`;await sbReq('/storage/v1/object/invoices/'+path,{method:'POST',body:b,headers:{'Content-Type':'application/pdf','x-upsert':'true'}});o.invoice.pdf={name:P.name,size:P.size,path}}}
{const fo=flushOwner;flushOwner=async function(){try{await upInvoices()}catch(e){toast('Fatura yüklenemedi: '+e.message,'err')}return fo()}}
function openPdf(blob,name){const u=URL.createObjectURL(blob);const w=window.open(u,'_blank');if(!w)downloadFile(name,blob)}
A.invpdf=async v=>{const t=T(),o=t.orders.find(x=>x.id===v);const P=o&&o.invoice&&o.invoice.pdf;if(!P)return;try{if(P.data){openPdf(dataURLtoBlob(P.data),P.name||o.invoice.no+'.pdf');return}
 const s=await sbFresh(ui.visit?cctx(t):'o');const r=await fetch(`${SBC.url}/storage/v1/object/authenticated/invoices/${P.path}`,{headers:{apikey:SBC.key,Authorization:'Bearer '+(s||{}).access_token}});if(!r.ok)throw new Error('Fatura dosyasına erişilemedi.');openPdf(await r.blob(),P.name||'fatura.pdf')}catch(e){toast(e.message,'err')}};
{const ov=A.oinvv;A.oinvv=(v,el)=>{const t=T(),o=t.orders.find(x=>x.id===v);if(view()==='magaza'&&o&&o.invoice&&o.invoice.pdf)return A.invpdf(v);return ov(v,el)}}
{const r0=render;render=function(){const x=r0.apply(this,arguments);if(view()==='magaza')for(const b of document.querySelectorAll('.sf [data-act=oinvv]'))b.textContent='Faturayı gör';return x}}
/* ---------- 4) Ürün fiyatı: KDV dahil / hariç ---------- */
function addVatMode(){const f=document.querySelector('form[data-form=prod]');if(!f||f.querySelector('[name=vmode]'))return;const pin=f.querySelector('input[name=price]');if(!pin)return;const lab=pin.closest('label');const p=ui.pedit?T().products.find(x=>x.id===ui.pedit):null;const mode=(p&&p.vmode)||'dahil';
 if(mode==='haric'&&p){pin.value=String(Math.round(p.price/(1+p.vat/100)*100)/100).replace('.',',')}
 lab.querySelector('span').textContent='Satış fiyatı (₺)';lab.insertAdjacentHTML('beforeend',`<div class="vmode" role="radiogroup" aria-label="Fiyat türü"><label><input type="radio" name="vmode" value="dahil" ${mode==='dahil'?'checked':''}> KDV dahil</label><label><input type="radio" name="vmode" value="haric" ${mode==='haric'?'checked':''}> KDV hariç</label></div><small class="vprev mute"></small>`);
 const upd=()=>{const v=parseFloat(String(pin.value).replace(/\./g,'').replace(',','.'))||0,vat=+(f.querySelector('[name=vat]')||{}).value||20,m=(f.querySelector('[name=vmode]:checked')||{}).value;f.querySelector('.vprev').textContent=v>0?(m==='haric'?`Müşteri ${tl(v*(1+vat/100))} öder (KDV dahil)`:`KDV hariç ${tl(v/(1+vat/100))}`):''};
 f.addEventListener('input',upd);f.addEventListener('change',upd);upd()}
{const om=openModal;openModal=function(){const x=om.apply(this,arguments);try{addVatMode()}catch(e){}return x}}
{const fp=F.prod;F.prod=f=>{const m=(f.querySelector('[name=vmode]:checked')||{}).value;const pin=f.querySelector('input[name=price]');const vat=+(f.querySelector('[name=vat]')||{}).value||20;
 if(m==='haric'&&pin){const v=parseFloat(String(pin.value).replace(/\./g,'').replace(',','.'));if(v>0)pin.value=String(Math.round(v*(1+vat/100)*100)/100)}
 const before=new Set(T().products.map(p=>p.id));const ed=ui.pedit;fp(f);const t=T();const p=ed?t.products.find(x=>x.id===ed):t.products.find(x=>!before.has(x.id));if(p){p.vmode=m||'dahil';save()}}}
/* ---------- 5) Toplu ürün işlemleri ---------- */
ui.psel=ui.psel||new Set();
{const pt=prodTable;prodTable=function(t){let h=pt(t);if(!h.startsWith('<table'))return h;const ids=[...h.matchAll(/data-act="pedit" data-v="([^"]+)"/g)].map(m=>m[1]).filter((v,i,a)=>a.indexOf(v)===i);
 for(const id of [...ui.psel])if(!t.products.find(p=>p.id===id))ui.psel.delete(id);const n=ui.psel.size;const all=ids.length&&ids.every(i=>ui.psel.has(i));
 h=h.replace('<thead><tr><th>Ürün</th>',`<thead><tr><th class="ck"><input type="checkbox" data-ch="pselall" aria-label="Tümünü seç" ${all?'checked':''}></th><th>Ürün</th>`);
 let i=0;h=h.replace(/<tr><td><div class="pcell">/g,()=>{const id=ids[i++];return `<tr class="${ui.psel.has(id)?'sel':''}"><td class="ck"><input type="checkbox" data-ch="psel" data-v="${id}" aria-label="Seç" ${ui.psel.has(id)?'checked':''}></td><td><div class="pcell">`});
 const bar=`<div class="bulk ${n?'on':''}"><b>${n?`${n} ürün seçili`:'Toplu işlem için ürün seçin'}</b><form data-form="pbulk" class="row"><select name="op" aria-label="İşlem"><option value="ind">İndirim yap</option><option value="zam">Zam yap</option></select><input name="val" inputmode="decimal" placeholder="Değer" aria-label="Değer" style="width:110px"><select name="unit" aria-label="Birim"><option value="pct">%</option><option value="tl">₺</option></select><button class="btn sm pri" ${n?'':'disabled'}>Uygula</button></form><button class="btn sm danger" data-act="pbulkdel" ${n?'':'disabled'}>Seçilenleri sil</button>${n?'<button class="btn sm ghost" data-act="pselclr">Seçimi temizle</button>':''}</div>`;
 return bar+h}}
C.psel=el=>{el.checked?ui.psel.add(el.dataset.v):ui.psel.delete(el.dataset.v);render()};
C.pselall=el=>{const ids=[...document.querySelectorAll('[data-ch=psel]')].map(x=>x.dataset.v);ids.forEach(i=>el.checked?ui.psel.add(i):ui.psel.delete(i));render()};
A.pselclr=()=>{ui.psel.clear();render()};
F.pbulk=f=>{const t=T(),fd=new FormData(f);const v=parseFloat(String(fd.get('val')||'').replace(',','.'));if(!(v>0)){toast('Geçerli bir değer girin.','err');return}const op=fd.get('op'),u=fd.get('unit');if(u==='pct'&&op==='ind'&&v>=100){toast('İndirim %100 veya üzeri olamaz.','err');return}
 const L=t.products.filter(p=>ui.psel.has(p.id));let skip=0;for(const p of L){let np=u==='pct'?p.price*(op==='zam'?1+v/100:1-v/100):p.price+(op==='zam'?v:-v);np=Math.round(np*100)/100;if(np<=0){skip++;continue}
  if(op==='ind'&&!(p.old>p.price))p.old=p.price;if(op==='zam'&&p.old&&np>=p.old)delete p.old;p.price=np}
 save();render();toast(`${L.length-skip} ürünün fiyatı güncellendi${skip?`; ${skip} ürün fiyatı sıfırın altına düşeceği için atlandı`:''}.`)};
A.pbulkdel=()=>{const n=ui.psel.size;if(!n)return;confirmBox(`${n} ürün kalıcı olarak silinecek. Geçmiş siparişler etkilenmez.`,'pbulkdel2','',`${n} ürünü sil`)};
A.pbulkdel2=()=>{const t=T();t.products=t.products.filter(p=>!ui.psel.has(p.id));const n=ui.psel.size;ui.psel.clear();closeModal();save();render();toast(`${n} ürün silindi.`)};
/* yerel demo: örnek mağazada test modunda sanal POS açık gelir (kartla ödeme denenebilsin) */
if(!sbOn())for(const t of Object.values(DB.tenants||{})){if((t.showcase||t.slug==='ornek-moda')&&!activePos(t)){const it=INTEG[0].items[0];t.integ[it.id]={...(t.integ[it.id]||{}),on:true,test:true,mode:'test',at:Date.now()}}}
