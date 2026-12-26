/* ================= v25: Trendyol / Hepsiburada ürünlerini içe aktarma ================= */
{const g=INTEG.find(x=>x.g==='market');if(g){g.d='Trendyol ve Hepsiburada mağazanızdaki ürünleri; varyant, stok, fiyat, görsel ve özellikleriyle e-Dükkanım mağazanıza aktarın.';
 const hb=g.items.find(i=>i.id==='hepsiburada');if(hb)hb.f=[['merchantId','Merchant ID (Satıcı ID)'],['user','Entegratör kullanıcı adı'],['pass','Servis anahtarı (API key)',1]];
 for(const i of g.items)delete i.xml}}
if(typeof XHOW==='object'){XHOW.trendyol='Trendyol Satıcı Paneli › sağ üstte mağaza adınız › Hesap Bilgilerim › Entegrasyon Bilgileri. Satıcı ID, API Key ve API Secret bu sayfada yazar.';
 XHOW.hepsiburada='Hepsiburada İş Ortağım (merchant.hepsiburada.com) › Hesabım › Entegrasyon Bilgileri. Merchant ID ve servis anahtarını buradan alın; entegratör kullanıcı adı aynı sayfada yer alır.'}
const MPN={trendyol:'Trendyol',hepsiburada:'Hepsiburada'};
/* entegrasyon kartına "Ürünleri içe aktar" */
{const ic=icard;icard=function(t,g,it,locked){let h=ic.apply(this,arguments);if(!MPN[it.id]||!(t.integ[it.id]||{}).on||locked)return h;const i=h.lastIndexOf('</div>');
 return h.slice(0,i)+`<button class="btn pri full mpimp" data-act="mpimp" data-v="${it.id}">${IC.box} ${MPN[it.id]} ürünlerini içe aktar</button>`+h.slice(i)}}
/* Ürünler › Güncelle menüsüne kısayol */
{const pb=pupdBtn;pupdBtn=function(t){let h=pb.apply(this,arguments);if(!ui.pupdOpen)return h;const L=Object.keys(MPN).map(k=>`<button role="menuitem" data-act="mpimp" data-v="${k}"><b>${MPN[k]}’dan ürün aktar</b><small>${(t.integ[k]||{}).on?'Mağazanızdaki ürünleri getirir':'Önce Entegrasyonlar’dan bağlayın'}</small></button>`).join('');
 return h.replace('</div></div>',`<hr class="pupd-sep">${L}</div></div>`)}}
/* demo: örnek pazaryeri ürünleri (ağ bağlantısı olmadan akışı denemek için) */
function mpSample(src){const B=src==='trendyol'?'TY':'HB';const P=[['Oversize Basic Tişört','Giyim > Tişört',['Siyah','Beyaz','Bej'],['S','M','L','XL'],299.9,449.9],['Yüksek Bel Mom Jean','Giyim > Pantolon',['Açık Mavi','Koyu Mavi'],['26','28','30','32'],649.9,899.9],['Kapüşonlu Sweatshirt','Giyim > Sweatshirt',['Antrasit','Haki'],['S','M','L'],549.9,0],['Keten Gömlek','Giyim > Gömlek',['Beyaz','Mavi'],['M','L','XL'],729,989],['Deri Kemer','Aksesuar > Kemer',['Siyah','Kahve'],[],349.9,0],['Pamuk Çorap 5’li Set','Giyim > Çorap',[],['36-40','41-45'],199.9,259.9],['Spor Ayakkabı','Ayakkabı > Sneaker',['Beyaz'],['39','40','41','42','43'],1299,1699],['Bez Çanta','Aksesuar > Çanta',['Natürel','Siyah'],[],189.9,0],['Bambu Kesme Tahtası','Ev > Mutfak',[],[],319,0],['Seramik Kupa 350 ml','Ev > Mutfak',['Beyaz','Yeşil','Lacivert'],[],229,279]];
 return P.map(([n,c,R,Bd,pr,old],i)=>{const V=[];const r=R.length?R:[''],b=Bd.length?Bd:[''];let k=0;for(const x of r)for(const y of b)V.push({renk:x,beden:y,sku:`${B}-${1000+i}-${++k}`,barcode:`869${String(1e9+i*97+k).slice(-10)}`,price:pr,old,stock:(i*7+k*3)%23});
  return{ref:`${B}${5000+i}`,name:n,brand:'Örnek Marka',cat:c,desc:`${n} — ${src==='trendyol'?'Trendyol':'Hepsiburada'} mağazanızdan aktarılan örnek açıklama. Kumaşı yumuşak, günlük kullanım için uygundur.`,vat:20,images:[],attrs:[{k:'Materyal',v:i%2?'%100 Pamuk':'Pamuk karışımı'},{k:'Menşei',v:'Türkiye'}],variants:V,url:''}})}
/* ---- içe aktarma penceresi ---- */
let MP=null;
A.mpimp=async v=>{ui.pupdOpen=false;const t=T();if(!MPN[v])return;
 if(!planOf(t).market){toast('Pazaryeri entegrasyonu Pro paket gerektirir.','err');return}
 if(!(t.integ[v]||{}).on){ui.tab='entegrasyon';render();setTimeout(()=>document.getElementById('int-'+v)?.scrollIntoView({behavior:'smooth',block:'center'}),80);toast(`Önce ${MPN[v]} bilgilerinizi girip bağlantıyı test edin.`,'err');return}
 MP={src:v,items:[],sel:new Set(),q:'',loading:true,page:0,pages:1,err:'',opt:{price:'same',pct:0,exist:'update',img:true,draft:false},catMap:{}};mpRender();
 try{if(!sbOn()||!t._sb){await sleep(700);MP.items=mpSample(v);MP.demo=true;MP.pages=1}
  else{const s=await sbFresh('o');for(let p=0;p<20;p++){MP.page=p;mpRender();const x=await fetch(SBC.url+'/functions/v1/pazaryeri',{method:'POST',headers:{apikey:SBC.key,Authorization:'Bearer '+(s||{}).access_token,'Content-Type':'application/json'},body:JSON.stringify({action:'list',store_id:t._sb.id,source:v,page:p})});
   const j=await x.json().catch(()=>({error:'Sunucu fonksiyonu yanıt vermedi. KURULUM.md › 18. bölümdeki “pazaryeri” fonksiyonunu yükleyin.'}));if(!x.ok||j.error)throw new Error(j.error||'Ürünler alınamadı.');
   MP.items.push(...(j.items||[]));MP.pages=Math.max(1,j.pages||1);MP.total=j.total;if(!j.items||!j.items.length||p+1>=MP.pages)break}}
  MP.items=MP.items.filter(p=>p.name&&p.variants&&p.variants.length);
  for(const p of MP.items){if(!mpMatch(t,p))MP.sel.add(p.ref)}
  for(const c of new Set(MP.items.map(p=>p.cat||'Diğer')))MP.catMap[c]=mpGuessCat(t,c)}
 catch(e){MP.err=e.message}MP.loading=false;mpRender()};
function mpMatch(t,p){const S=new Set(p.variants.map(v=>v.sku).filter(Boolean).concat([p.ref]));return t.products.find(x=>S.has(x.sku)||(x.mp&&x.mp.ref===p.ref&&x.mp.src===MP.src))||t.products.find(x=>trLow(x.name)===trLow(p.name))}
function mpGuessCat(t,c){const leaf=trLow(String(c).split('>').pop().trim());const hit=(t.categories||[]).find(k=>trLow(k.n)===leaf);return hit?hit.id:'@new'}
const mpPrice=v=>{const o=MP.opt,f=o.price==='same'?1:o.price==='up'?1+(+o.pct||0)/100:1-(+o.pct||0)/100;return Math.max(0.01,Math.round(v*f*100)/100)};
function mpRow(t,p){const ex=mpMatch(t,p);const pr=p.variants.map(v=>v.price).filter(x=>x>0);const lo=Math.min(...pr),hi=Math.max(...pr);const st=p.variants.reduce((s,v)=>s+v.stock,0);const on=MP.sel.has(p.ref);
 const R=[...new Set(p.variants.map(v=>v.renk).filter(Boolean))],Bd=[...new Set(p.variants.map(v=>v.beden).filter(Boolean))];
 const img=p.images[0]&&/^https:\/\//.test(p.images[0])?`<img class="mpth" src="${esc(p.images[0])}" alt="" loading="lazy" referrerpolicy="no-referrer">`:art({name:p.name,hue:[...p.ref].reduce((a,c)=>a+c.charCodeAt(0),0)%360},'mpth');
 return `<tr class="${on?'sel':''}"><td class="ck"><input type="checkbox" data-ch="mpsel" data-v="${esc(p.ref)}" ${on?'checked':''} aria-label="${esc(p.name)} seç"></td><td><div class="mpc">${img}<div><b>${esc(p.name)}</b><small>${esc(p.brand||'')}${p.brand?' · ':''}${esc(p.cat||'')}</small></div></div></td>
<td><small>${R.length?`${R.length} renk`:''}${R.length&&Bd.length?' · ':''}${Bd.length?`${Bd.length} beden`:''}${!R.length&&!Bd.length?'Tek seçenek':''}</small></td><td class="num">${pr.length?(lo===hi?tl(lo):`${tl(lo)} – ${tl(hi)}`):'—'}${pr.length&&MP.opt.price!=='same'?`<small class="d mute">→ ${tl(mpPrice(lo))}</small>`:''}</td><td class="num">${st}</td>
<td>${ex?`<span class="pill st-hazir">Mağazada var</span>`:`<span class="pill st-teslim">Yeni</span>`}</td></tr>`}
function mpRender(){if(!MP)return;const t=T();const n=MPN[MP.src];let body='';
 if(MP.loading)body=`<div class="mpload"><span class="spin"></span><p><b>${n} mağazanızdaki ürünler okunuyor…</b><br><small class="mute">${MP.pages>1?`Sayfa ${MP.page+1} / ${MP.pages}`:'Bu işlem ürün sayınıza göre birkaç saniye sürebilir.'}</small></p></div>`;
 else if(MP.err)body=`<div class="note err">${esc(MP.err)}</div><p class="mute sm">Bilgilerinizi <b>Entegrasyonlar › ${n}</b> kartından kontrol edebilirsiniz.</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" data-act="close">Kapat</button></div>`;
 else if(!MP.items.length)body=`<div class="empty">${IC.box}<p>${n} mağazanızda onaylı ürün bulunamadı.</p></div>`;
 else{const q=trLow(MP.q);const L=MP.items.filter(p=>!q||trLow(p.name+' '+p.brand+' '+p.cat+' '+p.variants.map(v=>v.sku+' '+v.barcode).join(' ')).includes(q));const sel=MP.items.filter(p=>MP.sel.has(p.ref));const nNew=sel.filter(p=>!mpMatch(t,p)).length,nEx=sel.length-nNew;
  const room=planOf(t).limit===Infinity?Infinity:planOf(t).limit-t.products.length;const over=MP.opt.exist!=='skip'?Math.max(0,nNew-room):Math.max(0,nNew-room);
  const cats=Object.keys(MP.catMap);
  body=`${MP.demo?`<div class="note sm">Önizleme ortamındasınız; aşağıdakiler <b>örnek ürünlerdir</b>. Canlı sitede ${n} hesabınızdaki gerçek ürünler listelenir.</div>`:''}
<div class="mpsum"><div><b>${MP.items.length}</b><span>ürün bulundu</span></div><div><b>${MP.items.reduce((s,p)=>s+p.variants.length,0)}</b><span>varyant</span></div><div><b>${MP.items.filter(p=>mpMatch(t,p)).length}</b><span>mağazanızda zaten var</span></div><div><b>${sel.length}</b><span>seçili</span></div></div>
<details class="mpopt" ${MP.optOpen??(cats.length<=3)?'open':''} data-tg="mpopt"><summary>Aktarım ayarları</summary><div class="mpog">
<label class="f"><span>Fiyat</span><div class="row" style="gap:8px;flex-wrap:nowrap"><select data-ch="mpo" data-k="price"><option value="same" ${MP.opt.price==='same'?'selected':''}>${n} fiyatıyla aynı</option><option value="down" ${MP.opt.price==='down'?'selected':''}>% daha ucuz</option><option value="up" ${MP.opt.price==='up'?'selected':''}>% daha pahalı</option></select>${MP.opt.price!=='same'?`<div class="inaf" style="width:130px;flex:none"><em>%</em><input data-in="mpo" data-k="pct" inputmode="decimal" value="${MP.opt.pct||''}" placeholder="0"></div>`:''}</div></label>
<label class="f"><span>Mağazanızda zaten olan ürünler <small class="mute">(stok kodu eşleşen)</small></span><select data-ch="mpo" data-k="exist"><option value="update" ${MP.opt.exist==='update'?'selected':''}>Fiyat ve stoğunu güncelle</option><option value="skip" ${MP.opt.exist==='skip'?'selected':''}>Dokunma, atla</option></select></label>
<div class="f"><span>Seçenekler</span><label class="opt"><input type="checkbox" data-ch="mpo" data-k="img" ${MP.opt.img?'checked':''}><span>Görselleri kopyala (ürün başına en fazla 4)</span></label><label class="opt"><input type="checkbox" data-ch="mpo" data-k="draft" ${MP.opt.draft?'checked':''}><span>Taslak olarak ekle (vitrinde gizli)</span></label></div></div>
${cats.length?`<div class="mpcats"><span class="mpcl">Kategori eşleştirme</span>${cats.map(c=>`<label class="mpcr"><span title="${esc(c)}">${esc(c)}</span><span class="arr">→</span><select data-ch="mpcat" data-v="${esc(c)}"><option value="@new" ${MP.catMap[c]==='@new'?'selected':''}>Yeni kategori: ${esc(String(c).split('>').pop().trim())}</option>${(t.categories||[]).map(k=>`<option value="${esc(k.id)}" ${MP.catMap[c]===k.id?'selected':''}>${esc(k.n)}</option>`).join('')}</select></label>`).join('')}</div>`:''}</details>
<div class="row between mptool"><input type="search" data-in="mpq" value="${esc(MP.q)}" placeholder="Ürün adı, marka, stok kodu veya barkod" aria-label="Ürünlerde ara"><div class="row" style="gap:6px"><button class="btn sm ghost" data-act="mpall" data-v="new">Yalnızca yenileri seç</button><button class="btn sm ghost" data-act="mpall" data-v="all">Tümünü seç</button><button class="btn sm ghost" data-act="mpall" data-v="none">Seçimi kaldır</button></div></div>
<div class="mptw"><table class="tbl mptbl"><thead><tr><th class="ck"></th><th>Ürün</th><th>Seçenekler</th><th class="num">Fiyat</th><th class="num">Stok</th><th>Durum</th></tr></thead><tbody>${L.map(p=>mpRow(t,p)).join('')||'<tr><td colspan="6" class="mute">Aramanızla eşleşen ürün yok.</td></tr>'}</tbody></table></div>
${over>0?`<div class="note err sm">${planOf(t).name} paketinizde ${Number.isFinite(room)?Math.max(0,room):'∞'} ürünlük yer kaldı; ${over} yeni ürün eklenemez. Seçimi azaltın veya paketinizi yükseltin.</div>`:''}
<div class="mpfoot"><span class="mute sm">${nNew} yeni ürün eklenecek${nEx?` · ${nEx} ürün ${MP.opt.exist==='skip'?'atlanacak':'güncellenecek'}`:''}</span><div class="row" style="gap:8px"><button class="btn ghost" data-act="close">Vazgeç</button><button class="btn pri" data-act="mpgo" ${!sel.length||over>0?'disabled':''}>${IC.check} ${sel.length} ürünü aktar</button></div></div>`}
 const html=`<div class="mh"><h3>${n}’dan ürün aktar</h3><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div><div class="mpw">${body}</div>`;
 const box=document.querySelector('#modal .mpw');if(box&&document.querySelector('#modal .dlg.mpdlg')){const sy=box.closest('.dlg').scrollTop;box.closest('.dlg').innerHTML=html;document.querySelector('#modal .dlg').scrollTop=sy}else{openModal(html);document.querySelector('#modal .dlg')?.classList.add('mpdlg','wide')}}
C.mpsel=el=>{el.checked?MP.sel.add(el.dataset.v):MP.sel.delete(el.dataset.v);mpRender()};
C.mpo=el=>{const k=el.dataset.k;MP.opt[k]=el.type==='checkbox'?el.checked:el.value;mpRender()};
I.mpo=el=>{MP.opt[el.dataset.k]=parseFloat(String(el.value).replace(',','.'))||0;clearTimeout(MP._t);MP._t=setTimeout(()=>{const a=document.activeElement;mpRender();const i=document.querySelector('[data-in=mpo][data-k=pct]');if(i&&a&&a.dataset.k==='pct'){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},350)};
C.mpcat=el=>{MP.catMap[el.dataset.v]=el.value};
document.addEventListener('toggle',e=>{if(MP&&e.target.matches&&e.target.matches('details.mpopt'))MP.optOpen=e.target.open},true);
I.mpq=el=>{MP.q=el.value;clearTimeout(MP._q);MP._q=setTimeout(()=>{mpRender();const i=document.querySelector('[data-in=mpq]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)};
A.mpall=v=>{const t=T();MP.sel=new Set(v==='none'?[]:MP.items.filter(p=>v==='all'||!mpMatch(t,p)).map(p=>p.ref));mpRender()};
function mpToProduct(t,p,catId){const R=[...new Set(p.variants.map(v=>v.renk).filter(Boolean))],Bd=[...new Set(p.variants.map(v=>v.beden).filter(Boolean))];
 const stock={};for(const k of combos(R,Bd))stock[k]=0;for(const v of p.variants){const k=R.length&&Bd.length?`${v.renk} / ${v.beden}`:R.length?v.renk:Bd.length?v.beden:'';if(k in stock)stock[k]+=v.stock}
 const base=p.variants.find(v=>v.price>0)||p.variants[0];const price=mpPrice(base.price||0);const old=base.old>base.price?mpPrice(base.old):0;
 const variants={};if(R.length)variants.renk=R;if(Bd.length)variants.beden=Bd;
 return{name:p.name.slice(0,140),brand:p.brand,cat:catId,price,...(old?{old}:{}),vat:[0,1,10,20].includes(+p.vat)?+p.vat:20,sku:(base.sku||p.ref).slice(0,60),barcode:base.barcode||'',desc:(p.desc||'').slice(0,5000),attrs:(p.attrs||[]).slice(0,30),variants,stock,mp:{src:MP.src,ref:p.ref,at:Date.now(),skus:p.variants.map(v=>v.sku).filter(Boolean)}}}
A.mpgo=async()=>{const t=T();const sel=MP.items.filter(p=>MP.sel.has(p.ref));if(!sel.length)return;const foot=document.querySelector('.mpfoot');const say=m=>{if(foot)foot.innerHTML=`<span class="mpprog"><span class="spin"></span> ${m}</span>`};
 /* kategoriler */
 const cid={};for(const c of new Set(sel.map(p=>p.cat||'Diğer'))){let m=MP.catMap[c]||'@new';if(m==='@new'){const n=String(c).split('>').pop().trim()||'Diğer';let k=(t.categories||[]).find(x=>trLow(x.n)===trLow(n));if(!k){let id=slugClean(n)||'kat';while(t.categories.some(x=>x.id===id))id+='-'+rnd(9);k={id,n};t.categories.push(k)}m=k.id}cid[c]=m}
 /* görseller */
 let imap={};if(MP.opt.img&&sbOn()&&t._sb&&!MP.demo){const urls=[...new Set(sel.flatMap(p=>p.images.slice(0,4)))];const s=await sbFresh('o');
  for(let i=0;i<urls.length;i+=20){say(`Görseller kopyalanıyor… ${Math.min(i+20,urls.length)} / ${urls.length}`);try{const x=await fetch(SBC.url+'/functions/v1/pazaryeri',{method:'POST',headers:{apikey:SBC.key,Authorization:'Bearer '+(s||{}).access_token,'Content-Type':'application/json'},body:JSON.stringify({action:'images',store_id:t._sb.id,urls:urls.slice(i,i+20)})});const j=await x.json();Object.assign(imap,j.map||{})}catch(e){}}}
 say('Ürünler kaydediliyor…');let add=0,upd=0,skip=0;const room=planOf(t).limit-t.products.length;
 for(const p of sel){const ex=mpMatch(t,p);const d=mpToProduct(t,p,cid[p.cat||'Diğer']);const im=p.images.slice(0,4).map(u=>imap[u]).filter(Boolean);
  if(ex){if(MP.opt.exist==='skip'){skip++;continue}Object.assign(ex,{price:d.price,stock:{...ex.stock,...d.stock},mp:d.mp});if(d.old)ex.old=d.old;if(!ex.img&&im[0]){ex.img=im[0];ex.imgs=im.slice(1)}upd++;continue}
  if(add>=room){skip++;continue}
  t.products.unshift({id:uid(),created:Date.now(),hue:rnd(360),icon:ICONBYCAT[d.cat]||'box',seed:false,on:!MP.opt.draft,...d,...(im[0]?{img:im[0],imgs:im.slice(1),alt:d.name+' ürün görseli'}:{}),keywords:[d.brand,d.name.split(' ').slice(0,3).join(' ')].filter(Boolean).join(', ')});add++}
 save();closeModal();const n=MPN[MP.src];MP=null;ui.tab='urunler';render();
 toast(`${n}: ${add} ürün eklendi${upd?`, ${upd} ürün güncellendi`:''}${skip?`, ${skip} ürün atlandı`:''}.${add&&MP===null?' Ürün açıklamalarını ve SEO alanlarını kontrol etmeyi unutmayın.':''}`)};
