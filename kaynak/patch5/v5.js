/* ================= v5: kargo canlı senkron, KDV dahil, TC/VKN giriş, bireysel/kurumsal fatura, vektörel PDF ================= */
/* ---- kargo: tek doğruluk kaynağı t.settings ---- */
function shipCfg(t){const s=t.settings||(t.settings={shipFee:49.9,freeOver:750});const fee=Math.max(0,+s.shipFee||0),free=Math.max(0,+s.freeOver||0);return{fee,free,bar:s.shipBar!==false}}
function shipLine(t){const{fee,free}=shipCfg(t);if(!fee)return 'Tüm siparişlerde kargo ücretsiz';if(free>0)return `${tl0(free)} ve üzeri siparişlerde kargo ücretsiz · Altında kargo ücreti ${tl0(fee)}`;return `Tüm siparişlerde sabit kargo ücreti ${tl0(fee)}`}
function annText(t){const th=t.theme||{},{fee,free,bar}=shipCfg(t);const P=[];if(bar)P.push(shipLine(t));
 const c=String(th.ann||'').replace(/\{limit\}/g,tl0(free)).replace(/\{ucret\}/g,tl0(fee)).trim();if(c)P.push(c);return P.join('  ·  ')}
calcTotals=function(items,st){const sub=items.reduce((s,i)=>s+i.price*i.qty,0);const vat={};for(const i of items){const g=i.price*i.qty;vat[i.vat]=(vat[i.vat]||0)+g-g/(1+i.vat/100)}
 const fee=Math.max(0,+(st&&st.shipFee)||0),free=Math.max(0,+(st&&st.freeOver)||0);const ship=sub===0?0:(free>0&&sub>=free)?0:fee;return{sub:Math.round(sub*100)/100,ship,total:Math.round((sub+ship)*100)/100,vat}}
{const sh=sfHeader;sfHeader=function(t,prev){const th=t.theme,keep=th.ann;th.ann='';let h;try{h=sh(t,prev)}finally{th.ann=keep}const a=annText(t);return (a?`<div class="ann" data-ship="${t.settings.freeOver}|${t.settings.shipFee}">${IC.truck.replace('class="ic"','class="ic" style="width:16px;height:16px;vertical-align:-3px;margin-right:6px"')}${esc(a)}</div>`:'')+h}}
{const om=migrate;migrate=function(t){om(t);const th=t.theme;if(th&&th.ann&&/kargo/i.test(th.ann)&&/(ücretsiz|bedava)/i.test(th.ann)&&!/\{limit\}|\{ucret\}/.test(th.ann))th.ann='';t.settings=t.settings||{shipFee:49.9,freeOver:750};if(t.settings.shipBar===undefined)t.settings.shipBar=true;
 (t.customers||[]).forEach(c=>{if(c.idno===undefined)c.idno=''});return t}}
for(const s of Object.keys(DB.tenants||{}))migrate(DB.tenants[s]);
F.ship=f=>{const t=T(),fd=new FormData(f);const n=s=>parseFloat(String(s).replace(/\./g,'').replace(',','.'));const raw=k=>String(fd.get(k)||'').trim();
 const fee=raw('fee')===''?0:n(raw('fee')),fr=raw('free')===''?0:n(raw('free'));if(!(fee>=0)||!(fr>=0)||fee>100000||fr>10000000){toast('Geçerli tutarlar girin (0 veya pozitif).','err');return}
 t.settings={...t.settings,shipFee:Math.round(fee*100)/100,freeOver:Math.round(fr*100)/100,shipBar:!!fd.get('bar')};save();render();toast('Kargo ayarları kaydedildi; canlı sitenin duyuru çubuğu ve sepet hesapları güncellendi.')};
C.shipprev=()=>{const f=$('form[data-form="ship"]'),b=$('#shipprev');if(!f||!b)return;const n=s=>parseFloat(String(s||'0').replace(/\./g,'').replace(',','.'))||0;const t=T();
 const tmp={...t,settings:{shipFee:n(f.elements.fee.value),freeOver:n(f.elements.free.value),shipBar:f.elements.bar.checked}};b.textContent=annText(tmp)||'Duyuru çubuğu gizli';};
I.shipprev=C.shipprev;
/* ---- KDV dahil fiyat ---- */
priceHTML=function(t,p,big,noK){const n=netOn(t),k=n?1/(1+p.vat/100):1;return `<span class="prw"><span class="pr${big?' big':''}">${tl(p.price*k)}${n?'<small> + KDV</small>':''}</span>${isCamp(p)?`<s class="old">${tl(p.oldPrice*k)}</s>`:''}</span>${noK?'':`<small class="kdv">${n?`KDV hariç · KDV dahil ${tl(p.price)}`:'KDV dahildir'}</small>`}`}
badges=function(p,st){const f=pF(p);const b=(st!==undefined&&st<=0?'<i class="b-o">Tükendi</i>':st!==undefined&&st<=5?`<i class="b-l">Son ${st} adet</i>`:'')+(isCamp(p)?`<i class="b-k">%${disc(p)}</i>`:'')+(f.yeni?'<i class="b-y">Yeni</i>':'')+(f.cok?'<i class="b-c">Çok satan</i>':'');return b?`<span class="bdg">${b}</span>`:''}
pcard=function(t,p,prev,v){const st=totalStock(p);const cu=prev?null:CU(t);const fv=!!cu&&cu.favs.includes(p.id);const quick=themeOf(t.theme).lay==='mega'&&!prev;
 return `<div class="pc sq ${v||''}" ${prev?'':`data-act="pd" data-v="${p.id}" role="button" tabindex="0"`} aria-label="${esc(p.name)}">${prev?'':`<button class="fav ${fv?'on':''}" data-act="fav" data-v="${p.id}" aria-pressed="${fv}" aria-label="${fv?'Favorilerden çıkar':'Favorilere ekle'}">${IC.heart}</button>`}${badges(p,st)}<span class="pim">${art(p)}</span><span class="pcb">${quick?`<button class="qadd" data-act="qadd" data-v="${p.id}" aria-label="${esc(p.name)} sepete ekle" ${st?'':'disabled'}>${IC.plus}</button>`:''}<span class="pn" title="${esc(p.name)}">${esc(p.name)}</span>${priceHTML(t,p)}</span></div>`}
/* ---- TC / VKN yardımcıları ---- */
const idOk=v=>tcknOk(v)||vknOk(v);const idKind=v=>v.length===11?'T.C. Kimlik No':'VKN';const digits=s=>String(s||'').replace(/\D/g,'');
openAuth=function(mode){const t=T();ui.authBack=false;const m=mode||'giris';
 openModal(`<div class="mh"><h3>${esc(t.theme.logoText)} hesabı</h3><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div><div class="seg" role="tablist"><button class="${m==='giris'?'on':''}" data-act="authm" data-v="giris" role="tab" aria-selected="${m==='giris'}">Giriş yap</button><button class="${m==='kayit'?'on':''}" data-act="authm" data-v="kayit" role="tab" aria-selected="${m==='kayit'}">Üye ol</button></div>
${m==='giris'?`<form data-form="login" style="display:grid;gap:12px">${cf('email','E-posta veya T.C. Kimlik No / VKN','text','','autocomplete="username" autofocus placeholder="ornek@firma.com ya da 11/10 haneli numara"')}${cf('pass','Şifre','password','','autocomplete="current-password"')}<div id="aerr" class="errs"></div><button class="pbtn full">Giriş yap</button><small class="mute">Üye olurken T.C. Kimlik No veya VKN girdiyseniz e-posta yerine onunla da giriş yapabilirsiniz.</small></form>`
:`<form data-form="reg" style="display:grid;gap:12px"><div class="g2">${cf('name','Ad soyad','text','span2','autocomplete="name" autofocus')}${cf('email','E-posta','email','','autocomplete="email"')}${cf('phone','Telefon','tel','','autocomplete="tel"')}${cf('idno','T.C. Kimlik No veya VKN','text','span2','inputmode="numeric" maxlength="11" placeholder="Bireysel 11 hane · Kurumsal 10 hane"')}${cf('pass','Şifre (en az 6 karakter)','password','span2','autocomplete="new-password"')}</div>
<small class="mute" style="margin-top:-6px">T.C. Kimlik No / VKN ile giriş yapabilir, faturanızı ödeme adımında otomatik doldurabilirsiniz. Boş bırakırsanız yalnızca e-posta ile giriş yaparsınız.</small>
<label class="opt"><input type="checkbox" name="kvkk" value="1"><span><button type="button" class="lk" data-act="legalr" data-v="kvkk">KVKK Aydınlatma Metni</button>'ni okudum.</span></label><label class="opt"><input type="checkbox" name="iys" value="1"><span>Kampanya ve duyurulardan e-posta/SMS ile haberdar olmak istiyorum (isteğe bağlı).</span></label><div id="aerr" class="errs"></div><button class="pbtn full">Üye ol</button></form>`}
<p class="mute sm" style="margin:12px 0 0">Prototip: şifreler bu tarayıcıda özetlenerek saklanır.</p>`,sfOpt(t))}
F.reg=async f=>{const t=T(),fd=Object.fromEntries(new FormData(f)),E=[];const s=k=>String(fd[k]||'').trim();const idn=digits(fd.idno);
 if(s('name').split(/\s+/).length<2)E.push('Ad ve soyadınızı girin.');if(!EMAIL.test(s('email')))E.push('Geçerli bir e-posta girin.');else if(t.customers.some(c=>trLow(c.email)===trLow(s('email'))))E.push('Bu e-posta ile kayıtlı bir hesap var; giriş yapın.');
 if(s('phone').replace(/\D/g,'').length<10)E.push('Telefon numarası eksik.');
 if(s('idno')){if(!idOk(idn))E.push('T.C. Kimlik No (11 hane) veya VKN (10 hane) geçersiz; kontrol haneleri tutmuyor.');else if(t.customers.some(c=>c.idno===idn))E.push('Bu T.C. Kimlik No / VKN ile kayıtlı bir hesap var; giriş yapın.')}
 if(String(fd.pass||'').length<6)E.push('Şifre en az 6 karakter olmalı.');if(!fd.kvkk)E.push('KVKK aydınlatma metnini okuduğunuzu onaylayın.');
 if(E.length){$('#aerr').innerHTML=E.map(e=>`<div>${esc(e)}</div>`).join('');return}
 const c={id:uid(),name:s('name'),email:s('email'),phone:s('phone'),idno:s('idno')?idn:'',pass:await phash(String(fd.pass)),created:Date.now(),addresses:[],favs:[],iys:!!fd.iys};t.customers.push(c);DB.cust[t.slug]=c.id;save();closeModal();toast(`Hoş geldiniz ${c.name.split(' ')[0]}, hesabınız oluşturuldu.`);afterAuthDo()};
F.login=async f=>{const t=T(),fd=new FormData(f);const raw=String(fd.get('email')||'').trim();const h=await phash(String(fd.get('pass')||''));
 const isId=/^[\d\s]+$/.test(raw);const key=isId?digits(raw):trLow(raw);
 if(!raw){$('#aerr').innerHTML='<div>E-posta veya T.C. Kimlik No / VKN girin.</div>';return}
 if(isId&&!(key.length===10||key.length===11)){$('#aerr').innerHTML='<div>T.C. Kimlik No 11, VKN 10 hanedir.</div>';return}
 const c=t.customers.find(x=>(isId?x.idno===key:trLow(x.email)===key)&&x.pass===h);
 if(!c){$('#aerr').innerHTML=`<div>${isId?'T.C. Kimlik No / VKN':'E-posta'} veya şifre hatalı.</div>`;return}DB.cust[t.slug]=c.id;save();closeModal();toast(`Tekrar hoş geldiniz ${c.name.split(' ')[0]}.`);afterAuthDo()};
F.cinfo=async f=>{const t=T(),cu=CU(t),fd=Object.fromEntries(new FormData(f));const n=String(fd.name||'').trim(),p=String(fd.phone||'').trim(),pw=String(fd.pass||''),idn=digits(fd.idno);const E=[];
 if(n.split(/\s+/).length<2||p.replace(/\D/g,'').length<10)E.push('Ad soyad ve telefonu kontrol edin.');if(pw&&pw.length<6)E.push('Yeni şifre en az 6 karakter olmalı.');
 if(idn){if(!idOk(idn))E.push('T.C. Kimlik No / VKN geçersiz.');else if(t.customers.some(c=>c.id!==cu.id&&c.idno===idn))E.push('Bu numara başka bir hesapta kayıtlı.')}
 if(E.length){$('#cierr').innerHTML=E.map(e=>`<div>${esc(e)}</div>`).join('');return}
 cu.name=n;cu.phone=p;cu.idno=idn;if(pw)cu.pass=await phash(pw);save();render();toast('Üyelik bilgileriniz güncellendi.')};
/* ---- fatura bilgisi ---- */
function billAddr(o){const b=o.billing||{},a=b.address||o.address||{};return [a.adres,[a.ilce,a.il].filter(Boolean).join(' / ')].filter(Boolean).join(', ')}
function billRows(o){const b=o.billing||{};return b.type==='kurumsal'?[['Fatura tipi','Kurumsal · e-Fatura'],['Şirket unvanı',b.title],['Vergi dairesi',b.office||'—'],['VKN',b.vkn||'—'],['Fatura adresi',billAddr(o)]]
 :[['Fatura tipi','Bireysel · e-Arşiv'],['Ad soyad',b.title],['T.C. Kimlik No',b.tckn||'11111111111'],['Fatura adresi',billAddr(o)]]}
function billHTML(o){return `<dl class="kv bk">${billRows(o).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`}
C.btype=el=>{const k=$('#kurum'),b=$('#bir');if(k)k.hidden=el.value!=='kurumsal';if(b)b.hidden=el.value==='kurumsal'};
C.bsame=el=>{const d=$('#badr');if(d)d.hidden=el.checked};
{const oc=sfCheckout;sfCheckout=function(t){let h=oc(t);const cu=CU(t);const idn=cu&&cu.idno||'';const kur=idn.length===10||(!idn&&netOn(t));
 const sec=`<div class="sec bill"><h3>Fatura bilgileri</h3><div class="g2 seg2"><label class="opt"><input type="radio" name="btype" value="bireysel" ${kur?'':'checked'} data-ch="btype"><span><b>Bireysel</b><small class="d mute">e-Arşiv fatura · T.C. Kimlik No</small></span></label><label class="opt"><input type="radio" name="btype" value="kurumsal" ${kur?'checked':''} data-ch="btype"><span><b>Kurumsal</b><small class="d mute">e-Fatura · Vergi dairesi ve VKN</small></span></label></div>
<div class="g2" id="bir" ${kur?'hidden':''}>${cf('bad','Ad soyad','text','','autocomplete="name"',cu?.name)}${cf('btckn','T.C. Kimlik No','text','','inputmode="numeric" maxlength="11"',idn.length===11?idn:'')}<small class="mute span2" style="margin-top:-4px">T.C. vatandaşı olmayan alıcılar için 11111111111 yazılabilir.</small></div>
<div class="g2" id="kurum" ${kur?'':'hidden'}>${cf('funvan','Şirket unvanı','text','span2','autocomplete="organization"')}${cf('fvd','Vergi dairesi')}${cf('fvkn','Vergi kimlik no (VKN)','text','','inputmode="numeric" maxlength="11"',idn.length===10?idn:'')}<small class="mute span2" style="margin-top:-4px">Şahıs şirketleri VKN alanına sahibinin T.C. Kimlik No'sunu yazabilir.</small></div>
<label class="row sm"><input type="checkbox" name="bsame" value="1" checked data-ch="bsame"> Fatura adresi teslimat adresiyle aynı</label>
<div class="g2" id="badr" hidden>${cf('bil','Fatura ili')}${cf('bilce','Fatura ilçesi')}<label class="f span2"><span>Fatura açık adresi</span><textarea name="badres" rows="2"></textarea></label></div></div>`;
 return h.replace(/<div class="sec"><h3>Fatura<\/h3>[\s\S]*?<\/div><\/div>\n/,sec+'\n')}}
{const cfo=A.cofill;A.cofill=()=>{cfo();const f=$('form[data-form="co"]');if(!f)return;const k=f.querySelector('input[name="btype"]:checked');const E=f.elements;
 if(k&&k.value==='kurumsal'){if(!E.funvan.value)E.funvan.value='Örnek Teknoloji Ltd. Şti.';if(!E.fvd.value)E.fvd.value='Kadıköy';if(!E.fvkn.value)E.fvkn.value=genVkn()}else{if(!E.bad.value)E.bad.value=E.ad.value||'Elif Test';if(!E.btckn.value)E.btckn.value=genTckn()}}}
F.co=f=>{const t=T(),fd=Object.fromEntries(new FormData(f)),E=[];const s=k=>String(fd[k]||'').trim();const cu=CU(t);
 if(s('ad').length<3)E.push('Ad soyad girin.');if(!EMAIL.test(s('email')))E.push('Geçerli bir e-posta girin.');if(s('tel').replace(/\D/g,'').length<10)E.push('Telefon numarası eksik.');
 let saveAddr=false;if(fd.addr&&fd.addr!=='new'&&cu){const a=cu.addresses.find(x=>x.id===fd.addr);if(a)Object.assign(fd,{il:a.il,ilce:a.ilce,adres:a.adres})}else{if(!s('il')||!s('ilce'))E.push('Teslimat il ve ilçesini girin.');if(s('adres').length<10)E.push('Teslimat açık adresini eksiksiz yazın.');saveAddr=!!(cu&&fd.saveaddr)}
 if(fd.btype==='kurumsal'){const v=digits(fd.fvkn);if(s('funvan').length<3)E.push('Kurumsal fatura: şirket unvanını girin.');if(!s('fvd'))E.push('Kurumsal fatura: vergi dairesini girin.');if(!idOk(v))E.push('Kurumsal fatura: geçerli bir VKN (10 hane) girin; şahıs şirketleri için 11 haneli T.C. Kimlik No da kabul edilir.')}
 else{const v=digits(fd.btckn);if(s('bad').split(/\s+/).length<2)E.push('Bireysel fatura: ad ve soyadı girin.');if(!(tcknOk(v)||v==='11111111111'))E.push('Bireysel fatura: geçerli bir T.C. Kimlik No (11 hane) girin.')}
 if(!fd.bsame){if(!s('bil')||!s('bilce'))E.push('Fatura il ve ilçesini girin.');if(s('badres').length<10)E.push('Fatura açık adresini eksiksiz yazın.')}
 const pos=activePos(t);if(!pos)E.push('Mağazanın sanal POS bağlantısı yok.');else{if(s('cname').length<3)E.push('Kart üzerindeki ismi girin.');if(!luhn(s('ccn')))E.push('Kart numarası geçersiz.');const m=s('cexp').match(/^(\d{2})\/(\d{2})$/);if(!m||+m[1]<1||+m[1]>12||new Date(2000+ +m[2],+m[1],1)<=new Date())E.push('Son kullanma tarihi geçersiz.');if(!/^\d{3,4}$/.test(s('cvc')))E.push('CVC geçersiz.')}
 if(!fd.soz)E.push('Mesafeli satış sözleşmesini onaylayın.');const items=cartItems(t);if(!items.length)E.push('Sepetiniz boş.');for(const i of items)if(i.qty>i.avail)E.push(`${i.name} (${i.key||'standart'}) için stok yetersiz: ${i.avail} adet kaldı.`);
 const box=$('#coerr');if(E.length){box.innerHTML=E.map(e=>`<div>${esc(e)}</div>`).join('');box.scrollIntoView({behavior:'smooth',block:'center'});return}
 box.innerHTML='';ui.pay={fd,pos,saveAddr,code:String(100000+rnd(900000)),total:calcTotals(items,t.settings).total};open3D()};
function mkBilling(fd){const s=k=>String(fd[k]||'').trim();const addr=fd.bsame?{il:s('il'),ilce:s('ilce'),adres:s('adres')}:{il:s('bil'),ilce:s('bilce'),adres:s('badres')};
 return fd.btype==='kurumsal'?{type:'kurumsal',title:s('funvan'),vkn:digits(fd.fvkn),office:s('fvd'),address:addr}:{type:'bireysel',title:s('bad')||s('ad'),tckn:digits(fd.btckn),address:addr}}
/* ---- Vektörel PDF sipariş formu (Helvetica + Latin-5) ---- */
@@PW@@
const PCODE={};for(let i=0;i<PCH.length;i++)if(PCH[i]!=='\0')PCODE[PCH[i]]=32+i;
const pSafe=s=>String(s??'').normalize('NFC').replace(/₺/g,'TL').replace(/[   ]/g,' ').replace(/[^\n]/g,ch=>PCODE[ch]!==undefined?ch:'?');
const pW=(s,sz,b)=>{let w=0;const A=b?PW.b:PW.r;for(const ch of pSafe(s))w+=A[(PCODE[ch]||63)-32]||556;return w*sz/1000};
const ptl=n=>new Intl.NumberFormat('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2}).format(+n||0)+' TL';
function pWrap(s,sz,b,mw){const L=[];let l='';for(const w of pSafe(s).split(/\s+/).filter(Boolean)){const tt=l?l+' '+w:w;if(pW(tt,sz,b)>mw&&l){L.push(l);l=w}else l=tt}if(l)L.push(l);
 return (L.length?L:['']).flatMap(x=>{if(pW(x,sz,b)<=mw)return[x];const o=[];let c='';for(const ch of x){if(pW(c+ch,sz,b)>mw){o.push(c);c=ch}else c+=ch}if(c)o.push(c);return o})}
const hex2rgb=h=>{h=String(h||'#0b4f9c').replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');const n=parseInt(h,16)||0;return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
async function logoJPEG(t){const src=safeImg(t.theme.logo);if(!src)return null;try{const im=await loadImg(src);const k=Math.min(1,600/Math.max(im.width,im.height));const w=Math.max(1,Math.round(im.width*k)),h=Math.max(1,Math.round(im.height*k));
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,w,h);cx.drawImage(im,0,0,w,h);const d=cv.toDataURL('image/jpeg',.95);const b=atob(d.split(',')[1]);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return{bytes:u,w,h,url:d}}catch(e){return null}}
function orderLayout(t,o,logo){const W=595.28,H=841.89,M=40,FB=H-58;const P=prim(t.theme);const pages=[];let ops;const np=()=>{ops=[];pages.push(ops)};
 const tx=(s,x,y,sz,b,col,al)=>ops.push({k:'t',s:pSafe(s),x,y,sz,b:!!b,col:col||'#16181d',al:al||'l'});const rc=(x,y,w,h,fill,stroke,r)=>ops.push({k:'r',x,y,w,h,fill,stroke,r:r||0});const ln=(x1,y1,x2,y2,col,lw)=>ops.push({k:'l',x1,y1,x2,y2,col:col||'#e5e7eb',lw:lw||.6});
 const fit=(s,sz,b,mw)=>{s=pSafe(s);if(pW(s,sz,b)<=mw)return s;while(s.length>1&&pW(s+'...',sz,b)>mw)s=s.slice(0,-1);return s+'...'};
 const dt=new Date(o.date).toLocaleString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
 const head=first=>{rc(0,0,W,6,P);let lw=44;if(logo){const k=Math.min(130/logo.w,44/logo.h);lw=logo.w*k;ops.push({k:'i',x:M,y:26,w:lw,h:logo.h*k})}else{rc(M,26,44,44,P,null,8);tx((String(t.theme.logoText||'M').trim()[0]||'M').toLocaleUpperCase('tr-TR'),M+22,56,24,1,onColor(P),'c')}
  const X0=M+lw+12;tx(fit(t.theme.logoText,15,1,250),X0,44,15,1,'#0a2540');tx(fit(t.company.title,8.5,0,250),X0,58,8.5,0,'#6b7280');
  tx(first?'SİPARİŞ FORMU':'SİPARİŞ FORMU (devam)',W-M,42,first?17:13,1,'#16181d','r');tx(`Sipariş no ${o.no}`,W-M,58,10,1,P,'r');tx(`Tarih ${dt}`,W-M,71,8.5,0,'#6b7280','r');ln(M,86,W-M,86,'#d1d5db',.8);return 104};
 np();let y=head(true);
 // Fatura bilgileri
 const R=billRows(o),lx=M+14,vx=M+120,vw=W-2*M-134;const rl=R.map(([k,v])=>pWrap(v,9.5,k!=='Fatura tipi'&&k!=='Fatura adresi',vw));const bh=34+rl.reduce((s,l)=>s+l.length*13+5,0)+6;
 rc(M,y,W-2*M,bh,'#f5f7fa','#e5e7eb',8);tx('FATURA BİLGİLERİ',lx,y+20,9,1,P);let yy=y+38;
 R.forEach(([k],i)=>{tx(k,lx,yy,8.5,0,'#6b7280');rl[i].forEach((l,j)=>tx(l,vx,yy+j*13,9.5,k!=='Fatura tipi'&&k!=='Fatura adresi','#16181d'));yy+=rl[i].length*13+5});y+=bh+20;
 // Ürün tablosu
 tx('ÜRÜN BİLGİLERİ',M,y,9,1,P);y+=10;const C=[['#',22,'l'],['Ürün',0,'l'],['Adet',46,'r'],['Birim fiyat',88,'r'],['Tutar',96,'r']];C[1][1]=W-2*M-C.reduce((s,c)=>s+c[1],0);
 const thead=()=>{rc(M,y,W-2*M,22,P,null,4);let X=M+8;C.forEach(([n,w,al])=>{tx(n,al==='r'?X+w-12:X,y+14.5,8.5,1,onColor(P),al);X+=w});y+=22};thead();
 o.items.forEach((it,i)=>{const nl=pWrap(it.name,9.5,1,C[1][1]-14);const sub=it.key?pWrap(it.key,8,0,C[1][1]-14):[];const rh=Math.max(1,nl.length)*12.5+sub.length*10.5+11;
  if(y+rh>FB-40){np();y=head(false);thead()}if(i%2)rc(M,y,W-2*M,rh,'#fafbfc');let X=M+8;const ty=y+15;
  tx(String(i+1),X,ty,9,0,'#6b7280');X+=C[0][1];nl.forEach((l,j)=>tx(l,X,ty+j*12.5,9.5,1,'#16181d'));sub.forEach((l,j)=>tx(l,X,ty+nl.length*12.5+j*10.5-1,8,0,'#6b7280'));X+=C[1][1];
  tx(String(it.qty),X+C[2][1]-12,ty,9.5,0,'#16181d','r');X+=C[2][1];tx(ptl(it.price),X+C[3][1]-12,ty,9.5,0,'#16181d','r');X+=C[3][1];tx(ptl(it.price*it.qty),X+C[4][1]-12,ty,9.5,1,'#16181d','r');y+=rh;ln(M,y,W-2*M+M,y,'#e5e7eb',.6)});
 // Toplamlar
 const vl=Object.entries(o.vat||{}).filter(([,v])=>v>0);const th=3*18+vl.length*14+48;if(y+th+20>FB){np();y=head(false)}y+=14;
 const TW=240,TX=W-M-TW;rc(TX,y,TW,th,'#f5f7fa','#e5e7eb',8);let ty=y+20;const row=(a,b,sz,bd,col)=>{tx(a,TX+12,ty,sz,bd,col);tx(b,W-M-12,ty,sz,bd,col,'r');ty+=18};
 row('Ara toplam',ptl(o.sub),9.5,0,'#16181d');row('Kargo',o.ship?ptl(o.ship):'Ücretsiz',9.5,0,'#16181d');ln(TX+12,ty-9,W-M-12,ty-9,'#d1d5db',.8);ty+=4;row('Genel toplam',ptl(o.total),12.5,1,P);
 vl.forEach(([r,v])=>{tx(`Dahil KDV %${r}`,TX+12,ty,8,0,'#6b7280');tx(ptl(v),W-M-12,ty,8,0,'#6b7280','r');ty+=14});tx('Tüm fiyatlara KDV dahildir.',TX+12,ty+2,8,1,'#6b7280');
 tx(`${o.items.reduce((s,i)=>s+i.qty,0)} adet ürün · ${o.items.length} kalem`,M,y+20,9,0,'#4b5563');
 const n=pages.length;pages.forEach((p,i)=>{ops=p;ln(M,H-44,W-M,H-44,'#e5e7eb',.6);tx(fit(`${t.theme.logoText} · Bu form ${SN()} altyapısıyla oluşturulmuştur.`,7.5,0,W-2*M-80),M,H-30,7.5,0,'#6b7280');tx(`Sayfa ${i+1} / ${n}`,W-M,H-30,7.5,0,'#6b7280','r')});
 return{W,H,pages}}
function layoutPDF(L,logo){const enc=new TextEncoder();const parts=[];let len=0;const offs=[];const push=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length};
 const f=v=>(Math.round(v*100)/100).toString();const col=(c,op)=>{const[r,g,b]=hex2rgb(c);return `${f(r)} ${f(g)} ${f(b)} ${op}`};const hexs=s=>{let h='';for(const ch of s)h+=(PCODE[ch]||63).toString(16).padStart(2,'0');return h};
 const rr=(x,y,w,h,r)=>{if(!r)return `${f(x)} ${f(y)} ${f(w)} ${f(h)} re`;const k=r*.5523,X2=x+w,Y2=y+h;return `${f(x+r)} ${f(y)} m ${f(X2-r)} ${f(y)} l ${f(X2-r+k)} ${f(y)} ${f(X2)} ${f(y+r-k)} ${f(X2)} ${f(y+r)} c ${f(X2)} ${f(Y2-r)} l ${f(X2)} ${f(Y2-r+k)} ${f(X2-r+k)} ${f(Y2)} ${f(X2-r)} ${f(Y2)} c ${f(x+r)} ${f(Y2)} l ${f(x+r-k)} ${f(Y2)} ${f(x)} ${f(Y2-r+k)} ${f(x)} ${f(Y2-r)} c ${f(x)} ${f(y+r)} l ${f(x)} ${f(y+r-k)} ${f(x+r-k)} ${f(y)} ${f(x+r)} ${f(y)} c h`};
 const H=L.H,streams=L.pages.map(ops=>ops.map(o=>{if(o.k==='r'){const y=H-o.y-o.h;let s='';if(o.fill)s+=`${col(o.fill,'rg')} ${rr(o.x,y,o.w,o.h,o.r)} f\n`;if(o.stroke)s+=`${col(o.stroke,'RG')} 0.6 w ${rr(o.x,y,o.w,o.h,o.r)} S\n`;return s}
  if(o.k==='l')return `${col(o.col,'RG')} ${f(o.lw)} w ${f(o.x1)} ${f(H-o.y1)} m ${f(o.x2)} ${f(H-o.y2)} l S\n`;
  if(o.k==='i')return `q ${f(o.w)} 0 0 ${f(o.h)} ${f(o.x)} ${f(H-o.y-o.h)} cm /Im1 Do Q\n`;
  const w=pW(o.s,o.sz,o.b),x=o.al==='r'?o.x-w:o.al==='c'?o.x-w/2:o.x;return `BT /${o.b?'F2':'F1'} ${f(o.sz)} Tf ${col(o.col,'rg')} 1 0 0 1 ${f(x)} ${f(H-o.y)} Tm <${hexs(o.s)}> Tj ET\n`}).join(''));
 push('%PDF-1.4\n');push(new Uint8Array([37,226,227,207,211,10]));const obj=(k,body)=>{offs[k]=len;push(`${k} 0 obj\n`);(Array.isArray(body)?body:[body]).forEach(push);push('\nendobj\n')};
 const n=streams.length,first=7,ids=streams.map((_,i)=>first+2*i);
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Kids [${ids.map(k=>k+' 0 R').join(' ')}] /Count ${n} >>`);
 const fw=A=>`/FirstChar 32 /LastChar 255 /Widths [${A.join(' ')}]`;
 obj(3,`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding 5 0 R ${fw(PW.r)} /FontDescriptor << /Type /FontDescriptor /FontName /Helvetica /Flags 32 /FontBBox [-166 -225 1000 931] /ItalicAngle 0 /Ascent 718 /Descent -207 /CapHeight 718 /StemV 88 >> >>`);
 obj(4,`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding 5 0 R ${fw(PW.b)} /FontDescriptor << /Type /FontDescriptor /FontName /Helvetica-Bold /Flags 32 /FontBBox [-170 -228 1003 962] /ItalicAngle 0 /Ascent 718 /Descent -207 /CapHeight 718 /StemV 140 >> >>`);
 obj(5,'<< /Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences [208 /Gbreve 221 /Idotaccent 222 /Scedilla 240 /gbreve 253 /dotlessi 254 /scedilla] >>');
 if(logo)obj(6,[`<< /Type /XObject /Subtype /Image /Width ${logo.w} /Height ${logo.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.bytes.length} >>\nstream\n`,logo.bytes,'\nendstream']);else obj(6,'<< >>');
 streams.forEach((cs,i)=>{const k=ids[i];const b=enc.encode(cs);obj(k,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${L.W} ${L.H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${logo?' /XObject << /Im1 6 0 R >>':''} >> /Contents ${k+1} 0 R >>`);obj(k+1,[`<< /Length ${b.length} >>\nstream\n`,b,'\nendstream'])});
 const tot=first+2*n,xr=len;push(`xref\n0 ${tot}\n0000000000 65535 f \n`);for(let k=1;k<tot;k++)push(String(offs[k]).padStart(10,'0')+' 00000 n \n');
 push(`trailer\n<< /Size ${tot} /Root 1 0 R /Info << /Producer (${SN().replace(/[()\\]/g,'')}) /Title (Siparis formu ${o_no(L)}) >> >>\nstartxref\n${xr}\n%%EOF\n`);
 return new Blob(parts,{type:'application/pdf'})}
const o_no=L=>String(L.no||'').replace(/[^0-9A-Za-z#-]/g,'');
function layoutSVG(L,logo){const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');return L.pages.map((ops,i)=>`<svg class="pdfpg" viewBox="0 0 ${L.W} ${L.H}" role="img" aria-label="Sipariş formu sayfa ${i+1}" xmlns="http://www.w3.org/2000/svg"><rect width="${L.W}" height="${L.H}" fill="#fff"/>${ops.map(o=>{
 if(o.k==='r')return `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="${o.r}" fill="${o.fill||'none'}" ${o.stroke?`stroke="${o.stroke}" stroke-width=".6"`:''}/>`;
 if(o.k==='l')return `<line x1="${o.x1}" y1="${o.y1}" x2="${o.x2}" y2="${o.y2}" stroke="${o.col}" stroke-width="${o.lw}"/>`;
 if(o.k==='i')return `<image href="${logo.url}" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"/>`;
 return `<text x="${o.x}" y="${o.y}" font-family="Helvetica, Arial, sans-serif" font-size="${o.sz}" font-weight="${o.b?700:400}" fill="${o.col}" text-anchor="${o.al==='r'?'end':o.al==='c'?'middle':'start'}">${e(o.s)}</text>`}).join('')}</svg>`)}
orderPDF=async function(t,o){const logo=await logoJPEG(t);const L=orderLayout(t,o,logo);L.no=o.no;return{pdf:layoutPDF(L,logo),svgs:layoutSVG(L,logo),pages:L.pages.length}}
A.ordpdf=async(v,a)=>{const t=T(),o=t.orders.find(x=>x.id===v);if(!o)return;const cust=!!(a&&a.dataset.c);const lbl=a?a.innerHTML:'';if(a){a.disabled=true;a.innerHTML='<span class="spin"></span> Hazırlanıyor…'}
 try{const r=await orderPDF(t,o);ui.pdfOut={blob:r.pdf,name:`siparis-formu-${o.no.replace('#','')}.pdf`,oid:o.id};
  openModal(`<div class="mh"><div><h3>Sipariş formu · ${esc(o.no)}</h3><small class="mute">${r.pages} sayfa · A4 · vektörel (metin seçilebilir, her yakınlaştırmada net) · ${(r.pdf.size/1024).toFixed(1)} KB</small></div><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div><div class="pdfprev">${r.svgs.join('')}</div><div class="mf">${cust?'<button class="btn ghost" data-act="close">Kapat</button>':`<button class="btn ghost" data-act="order" data-v="${o.id}">← Siparişe dön</button>`}<button class="btn pri" data-act="pdfdl">${IC.doc} PDF olarak indir</button></div>`,cust?{...sfOpt(t),cls:sfCls(t.theme)+' wide'}:'wide')}
 catch(e){console.error(e);toast('PDF oluşturulamadı.','err')}finally{if(a&&a.isConnected){a.disabled=false;a.innerHTML=lbl}}};
