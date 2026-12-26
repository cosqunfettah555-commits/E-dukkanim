/* ===================== v48 · mağaza bileti (müşteri oturumu) =====================
   Müşteriye artık Supabase Auth anahtarı / yenileme tokenı VERİLMEZ. Şifre sunucuda (Edge Function) doğrulanır,
   tarayıcıya yalnızca BU MAĞAZAYA bağlı, kısa ömürlü ve iptal edilebilir bir bilet (edkb_…) döner.
   Bilet → mağaza + müşteri eşleşmesi veritabanında çözülür; Origin / başlık / CORS yetki için kullanılmaz.
   Mevcut fonksiyonlar silinmez, yeniden adlandırılmaz; sarmalanır. Giriş/kayıt ekranlarının HTML/CSS'i değişmez.
   Önizleme modunda (sbOn() false) hiçbir davranış değişmez.
     B1  bilet saklama (edk_bt_<mağaza>), cihaz kimliği (edk_dev), eski edk_sb_c_* oturumlarının silinmesi
     B2  sbReq: müşteri bağlamındaki istekler biletli fonksiyonlara yönlenir; doğrudan tablo erişimi yok
     B3  SB.signIn / signUp / resend / signOut / setPassword (müşteri) · SB.signIn('o', VKN) → sahip-giris
     B4  yeni cihaz / şifre değişikliği: e-posta doğrulama kodu penceresi
     B5  sbLoadCustomer → musteri_ben · üyelik onayı (KVKK) penceresi · flushCustomer → musteri_profil_guncelle
     B6  e-posta doğrulama ve şifre yenileme bağlantıları (#musteri-dogrula= / #musteri-sifre=)
     B7  fatura indirme (musteri-fatura) */

/* ---------- MD5 (UTF-8) — Postgres md5() ile aynı sonucu verir; yalnızca KVKK metni sürüm karşılaştırması içindir ---------- */
function md5_47(str){
 const b=new TextEncoder().encode(String(str)),n=b.length,nw=(((n+8)>>>6)+1)*16,w=new Array(nw).fill(0);
 for(let i=0;i<n;i++)w[i>>2]|=b[i]<<((i%4)*8);
 w[n>>2]|=0x80<<((n%4)*8);w[nw-2]=(n*8)>>>0;w[nw-1]=Math.floor(n/0x20000000)>>>0;
 const K=[],S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
 for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)>>>0;
 let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
 for(let o=0;o<nw;o+=16){let A=a0,B=b0,C=c0,D=d0;
  for(let i=0;i<64;i++){let F,g;
   if(i<16){F=(B&C)|(~B&D);g=i}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}else if(i<48){F=B^C^D;g=(3*i+5)%16}else{F=C^(B|~D);g=(7*i)%16}
   F=(F+A+K[i]+w[o+g])>>>0;A=D;D=C;C=B;B=(B+((F<<S[i])|(F>>>(32-S[i]))))>>>0}
  a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0}
 return [a0,b0,c0,d0].map(x=>{let h='';for(let i=0;i<4;i++)h+=((x>>>(i*8))&255).toString(16).padStart(2,'0');return h}).join('')}
const legalNorm47=h=>String(h||'').replace(/<p[^>]*>\s*Son güncelleme:[^<]*<\/p>/g,'').replace(/\r/g,'').trim();
const kvkkBody47=t=>legalNorm47(legalText(t,'kvkk'));
const kvkkVer47=t=>'k'+md5_47(kvkkBody47(t));
async function pubTenant47(slug){const j=await SB.rpc('get_storefront',{p_slug:slug,p_domain:null},{anon:true});if(!j)return null;const st=j.store;
 const t=tenantFrom({...st,pub:st.pub,priv:{}},j.products,[],[],j.usage);t.suspended=st.status==='suspended';return t}
const JOIN47={need:null,inAuth:false,meta:null};
const LEG47={},CS47={};
const CUST_KEYS47=['name','phone','idno','addresses','favs','cart','iys'];

/* ---------- B1: bilet ve cihaz ---------- */
const BT48=s=>'edk_bt_'+s;
const B48={hash:null,link:null};
function bilet48(t){const s=t&&t.slug;if(!s)return null;for(const st of [sessionStorage,localStorage]){try{const v=JSON.parse(st.getItem(BT48(s))||'null');
 if(v&&typeof v.b==='string'&&/^edkb_[A-Za-z0-9_-]{40,60}$/.test(v.b)){if(v.e&&Date.parse(v.e)<Date.now()){st.removeItem(BT48(s));continue}return v.b}}catch(e){}}return null}
function setBilet48(t,j,rem){const s=t&&t.slug;if(!s)return;try{localStorage.removeItem(BT48(s));sessionStorage.removeItem(BT48(s));
 if(j&&j.bilet)(rem===false?sessionStorage:localStorage).setItem(BT48(s),JSON.stringify({b:j.bilet,e:j.expires_at||null}))}catch(e){}}
function dev48(){try{let d=localStorage.getItem('edk_dev');if(!/^[0-9a-f]{32}$/.test(d||'')){d=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem('edk_dev',d)}return d}catch(e){return ''}}
// Eski sürümden kalan müşteri Supabase oturumları (edk_sb_c_*) silinir; sahip (o) ve yönetici (a) oturumları korunur.
function purge48(){for(const st of [localStorage,sessionStorage]){try{for(let i=st.length-1;i>=0;i--){const k=st.key(i);if(k&&k.startsWith('edk_sb_c_'))st.removeItem(k)}}catch(e){}}}
const isC48=c=>String(c||'').startsWith('c_');
const tOf48=c=>DB.tenants[String(c).slice(2)]||T();
function custClear48(t){if(!t)return;t.customers=(t.customers||[]).filter(x=>!x._uid);t.orders=(t.orders||[]).filter(o=>!o.customerId);if(DB.cust)delete DB.cust[t.slug];SNAP.c=null}

if(sbOn()){
purge48();
/* Müşteri bağlamında Supabase oturumu hiçbir yoldan saklanmaz ve okunmaz */
{const ss=sbSetSess;sbSetSess=function(c,s,rem){if(isC48(c)){try{localStorage.removeItem(SBK(c));sessionStorage.removeItem(SBK(c))}catch(e){}return}return ss.apply(this,arguments)}}
{const sg=sbSess;sbSess=function(c){if(isC48(c))return null;return sg.apply(this,arguments)}}

/* ---------- B2: istek yönlendirme ---------- */
const _req48=sbReq;
async function rpc48(fn,args){try{return await _req48('/rest/v1/rpc/'+fn,{anon:true,method:'POST',body:args||{}})}
 catch(e){if(/EDK_OTURUM/.test(e.message)){const x=new Error(e.message.replace(/^.*EDK_OTURUM:\s*/,'')||'Oturumunuz sona erdi; lütfen yeniden giriş yapın.');x.oturum=true;throw x}throw e}}
async function fn48(name,body){let r;try{r=await fetch(SBC.url+'/functions/v1/'+name,{method:'POST',headers:{'Content-Type':'application/json',apikey:SBC.key,...(/^sb_/.test(SBC.key)?{}:{Authorization:'Bearer '+SBC.key})},body:JSON.stringify(body)})}
 catch(e){throw new Error('Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.')}
 const j=await r.json().catch(()=>({}));if(!r.ok){const x=new Error(j.error||'İşlem yapılamadı.');x.code=j.code;x.status=r.status;throw x}return j}
function oturumBitti48(t){setBilet48(t,null);custClear48(t);try{render()}catch(e){}toast('Oturumunuzun süresi doldu; lütfen yeniden giriş yapın.','err')}
sbReq=async function(path,o={}){
 // T.C./VKN ile giriş: e-posta artık tarayıcıya dönmez; giriş fonksiyonu numarayı sunucuda çözer
 if(path==='/rest/v1/rpc/customer_email_by_idno'){const d=String((o.body||{}).p_idno||'').replace(/\D/g,'');return /^\d{10,11}$/.test(d)?'idno:'+d:null}
 if(path==='/rest/v1/rpc/owner_email_by_taxid'){const d=String((o.body||{}).p_tax||'').replace(/\D/g,'');return /^\d{10,11}$/.test(d)?'vkn:'+d:null}
 const c=o.ctx||'o';
 if(path==='/rest/v1/rpc/place_order'){const t=tOf48(c),tk=bilet48(t);
  if(!tk)return _req48(path,{...o,ctx:undefined,anon:true});   // misafir siparişi: değişmedi
  try{return await rpc48('musteri_siparis_ver',{p_ticket:tk,...(o.body||{})})}catch(e){if(e.oturum){oturumBitti48(t);throw new Error('Oturumunuzun süresi doldu; lütfen yeniden giriş yapın, sepetiniz korunuyor.')}throw e}}
 if(!isC48(c))return _req48(path,o);
 const t=tOf48(c),tk=bilet48(t);
 if(path==='/rest/v1/rpc/customer_cancel_order'){if(!tk)throw new Error('Giriş yapmanız gerekiyor.');
  try{return await rpc48('musteri_siparis_iptal',{p_ticket:tk,p_id:(o.body||{}).p_id})}catch(e){if(e.oturum)oturumBitti48(t);throw e}}
 if(/^\/rest\/v1\/loyalty_ledger\?/.test(path)){if(!tk)return [];try{return await rpc48('musteri_puan',{p_ticket:tk})}catch(e){if(e.oturum)oturumBitti48(t);throw e}}
 if(/^\/rest\/v1\/(customers|orders|marketing_consents)\b/.test(path)||/^\/auth\/v1\//.test(path)||/^\/storage\/v1\//.test(path))
  throw new Error('Bu işlem mağaza oturumu üzerinden yapılır.');
 return _req48(path,{...o,ctx:undefined,anon:true})};   // diğerleri (olay kaydı, hediye çeki bakiyesi…): herkese açık anahtarla

/* ---------- B4: doğrulama kodu penceresi ---------- */
function kodModal48(baslik,metin,eposta,gonder,yeniden){return new Promise(res=>{
 openModal(`<div class="mh"><div><h3>${esc(baslik)}</h3>${eposta?`<small class="mute">${esc(eposta)}</small>`:''}</div><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div>
<form data-form="kod48" style="display:grid;gap:12px"><p class="mute sm" style="margin:0">${esc(metin)}</p>
<label class="f"><span>6 haneli kod</span><input name="kod" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="\\d{6}" required autofocus></label>
<div id="aerr" class="errs"></div><button class="pbtn btn pri full" type="submit">Doğrula</button>${yeniden?`<button type="button" class="lk" data-act="kod48re">Kodu tekrar gönder</button>`:''}</form>`);
 B48.kod={gonder,res,yeniden}})}
F.kod48=async f=>{const K=B48.kod;if(!K)return;const kod=String(f.elements.kod.value||'').replace(/\D/g,''),b=f.querySelector('button[type=submit]'),er=m=>{const x=$('#aerr');if(x)x.innerHTML=`<div>${esc(m)}</div>`};
 if(kod.length!==6){er('Kodu 6 hane olarak girin.');return}b.disabled=true;
 try{const r=await K.gonder(kod);B48.kod=null;K.res(r)}catch(e){b.disabled=false;er(e.message);if(/Çok fazla|süresi dolmuş/.test(e.message))b.disabled=true}};
A.kod48re=async()=>{const K=B48.kod;if(!K||!K.yeniden)return;try{await K.yeniden();toast('Yeni kod e-postanıza gönderildi.')}catch(e){toast(e.message,'err')}};

/* ---------- B3: kimlik doğrulama yöntemleri ---------- */
const _sb48={signIn:SB.signIn,signUp:SB.signUp,signOut:SB.signOut,setPassword:SB.setPassword,resend:SB.resend,recover:SB.recover};
async function giris48(t,id,pass,rem){const body={action:'giris',store:t._sb.id,id,pass,device:dev48(),remember:rem!==false};
 let j=await fn48('musteri-giris',body);
 if(j.kod){const kid=j.kod_id;j=await kodModal48('Giriş doğrulama','Bu mağazaya bu cihazdan ilk kez giriş yapıyorsunuz. E-posta adresinize gönderdiğimiz 6 haneli kodu girin.',j.eposta,
   kod=>fn48('musteri-giris',{action:'kod',kod_id:kid,kod,remember:rem!==false}),null)}
 setBilet48(t,j,rem);return j}
SB.signIn=async function(c,email,password,rem=true){
 if(isC48(c)){const t=tOf48(c);if(!t||!t._sb)throw new Error('Mağaza bulunamadı.');const id=String(email||'').startsWith('idno:')?String(email).slice(5):email;
  await giris48(t,id,password,rem);return {id:null}}
 if(c==='o'&&String(email||'').startsWith('vkn:')){const j=await fn48('sahip-giris',{id:String(email).slice(4),pass:password});_sbSet48(c,sessFrom(j),rem);return j.user}
 return _sb48.signIn.apply(this,arguments)};
const _sbSet48=sbSetSess;
SB.signUp=async function(c,email,password,data){
 if(!isC48(c))return _sb48.signUp.apply(this,arguments);const t=tOf48(c);if(!t||!t._sb)throw new Error('Mağaza bulunamadı.');const d=data||{};
 await fn48('musteri-kayit',{action:'kayit',store:t._sb.id,name:String(d.name||'').trim(),email,phone:d.phone||'',pass:password,iys:!!d.iys,kvkk_body:kvkkBody47(t),device:dev48()});
 return {session:false,user:{email}}};   // mevcut akış: "onay bağlantısı gönderdik" → doğrulama ekranı
SB.resend=async function(c,email){if(!isC48(c))return _sb48.resend.apply(this,arguments);const t=tOf48(c);return fn48('musteri-kayit',{action:'tekrar',store:t._sb.id,email})};
SB.signOut=async function(c){if(!isC48(c))return _sb48.signOut.apply(this,arguments);const t=tOf48(c),tk=bilet48(t);setBilet48(t,null);if(tk){try{await rpc48('musteri_cikis',{p_ticket:tk,p_tumu:false})}catch(e){}}};
SB.setPassword=async function(c,password){if(!isC48(c))return _sb48.setPassword.apply(this,arguments);const t=tOf48(c),tk=bilet48(t);if(!tk)throw new Error('Giriş yapmanız gerekiyor.');
 const j=await fn48('musteri-sifre',{action:'degistir',bilet:tk,pass:password});
 return kodModal48('Şifre değişikliğini onaylayın','Güvenliğiniz için e-posta adresinize gönderdiğimiz 6 haneli kodu girin. Onaydan sonra diğer cihazlardaki oturumlarınız kapanır.',j.eposta,
  kod=>fn48('musteri-sifre',{action:'degistir_kod',bilet:tk,pass:password,kod_id:j.kod_id,kod}).then(r=>{closeModal();return r}),null)};
// Müşteri "şifremi unuttum": bağlantı mağaza adresine gelir (sahip akışı F.sbfp değişmedi)
F.sbcfp=async f=>{const e=String(f.elements.email.value||'').trim();if(!EMAIL.test(e)){$('#cferr').innerHTML='<div>Geçerli bir e-posta girin.</div>';return}const t=T();
 try{await fn48('musteri-sifre',{action:'unuttum',store:t._sb.id,email:e});closeModal();toast('Bu e-posta ile kayıtlı bir hesap varsa şifre yenileme bağlantısını gönderdik.')}catch(x){$('#cferr').innerHTML=`<div>${esc(x.message)}</div>`}};

/* ---------- B5: müşteri verisi ---------- */
sbLoadCustomer=async function(t){if(!t||!t._sb){SNAP.c=null;return null}const tk=bilet48(t);if(!tk){custClear48(t);return null}
 let j;try{j=await rpc48('musteri_ben',{p_ticket:tk})}catch(e){if(e.oturum){setBilet48(t,null);custClear48(t);return null}throw e}
 if(!j||j.store_id!==t._sb.id){setBilet48(t,null);custClear48(t);return null}
 JOIN47.meta={name:(j.meta||{}).name||'',phone:(j.meta||{}).phone||'',email:j.email||''};const uid=j.user_id,row=j.customer;
 if(!row||row.consent_state!=='gecerli'||!row.kvkk_at){JOIN47.need={slug:t.slug,row};custClear48(t);
  if(JOIN47.inAuth){const e=new Error(row?'Devam etmek için üyelik bilgilerinizi onaylayın.':'Bu mağazaya ilk kez giriş yapıyorsunuz; üyeliğinizi onaylayın.');e.join47=true;throw e}
  setTimeout(()=>openJoin47(t),0);return null}
 JOIN47.need=null;
 const cu={...row.data,id:row.id,_uid:uid};cu.addresses=cu.addresses||[];cu.favs=cu.favs||[];t.customers=(t.customers||[]).filter(x=>x._uid!==uid).concat(cu);DB.cust=DB.cust||{};DB.cust[t.slug]=cu.id;
 const ords=j.orders||[],mine=new Set(ords.map(o=>o.id));t.orders=(t.orders||[]).filter(o=>!mine.has(o.id)&&o._own).concat(ords.map(o=>({...o.data,id:o.id,customerId:cu.id})));SNAP.c={slug:t.slug,id:cu.id,j:custJ(cu)};return cu};
function openJoin47(t){if(!t||!t._sb||!bilet48(t))return;const m=JOIN47.meta||{};
 const need=JOIN47.need&&JOIN47.need.slug===t.slug?JOIN47.need:{slug:t.slug,row:null};JOIN47.need=need;const d=(need.row&&need.row.data)||{};const re=!!need.row;
 openModal(`<div class="mh"><div><h3>${re?'Üyelik bilgilerinizi onaylayın':esc(t.company.title||t.slug)+' · üyelik onayı'}</h3><small class="mute">${esc(m.email||'')}</small></div><button class="ib" data-act="join47no" aria-label="Kapat">${IC.x}</button></div>
<form data-form="join47" class="j47" style="display:grid;gap:12px">
<p class="mute sm" style="margin:0">${re?'Hesabınız bu mağazada daha önce açılmış, ancak KVKK onayınız kayıtlı değil. Siparişlerinizi ve bilgilerinizi görmek için aşağıdaki metni onaylayın.':'Bu e-posta adresiyle e-dukkanim.com altyapısındaki başka bir mağazada hesabınız var. Bu mağazaya üye olmak için aşağıdaki metni okuyup onaylayın. Diğer mağazalardaki bilgileriniz bu mağazaya aktarılmaz.'}</p>
<div class="j47-legal" tabindex="0" aria-label="KVKK Aydınlatma Metni">${legalText(t,'kvkk')}</div>
${cf('name','Ad Soyad','text','','autocomplete="name" required',d.name||m.name||'')}
${cf('phone','Telefon (isteğe bağlı)','tel','','autocomplete="tel"',d.phone||m.phone||'')}
<label class="opt"><input type="checkbox" name="kvkk" value="1"><span>KVKK Aydınlatma Metni'ni okudum.</span></label>
<label class="opt"><input type="checkbox" name="iys" value="1"><span>Kampanya ve duyurulardan e-posta/SMS ile haberdar olmak istiyorum (isteğe bağlı).</span></label>
<div id="jerr" class="errs"></div>
<div class="row" style="gap:8px;justify-content:flex-end;flex-wrap:wrap"><button type="button" class="pbtn alt" data-act="join47no">Vazgeç</button><button class="pbtn" type="submit">Onayla ve devam et</button></div></form>`,sfOpt(t))}
F.join47=async f=>{const t=T();if(!t||!t._sb)return;const er=m=>{const x=$('#jerr');if(x)x.innerHTML=`<div>${esc(m)}</div>`};
 const name=String(f.elements.name.value||'').trim().replace(/\s+/g,' '),phone=String(f.elements.phone.value||'').trim();
 if(name.length<3||name.split(' ').length<2){er('Adınızı ve soyadınızı girin.');return}
 if(!f.elements.kvkk.checked){er('KVKK aydınlatma metnini okuduğunuzu onaylayın.');return}
 const b=f.querySelector('button[type=submit]');if(b)b.disabled=true;
 try{await rpc48('musteri_uyelik_onay',{p_ticket:bilet48(t),p_kvkk_body:kvkkBody47(t),p_iys:f.elements.iys.checked,p_name:name,p_phone:phone||null});const cu=await sbLoadCustomer(t);closeModal();render();
  toast(`Hoş geldiniz ${String((cu&&cu.name)||name).split(' ')[0]}, üyeliğiniz onaylandı.`);afterAuthDo&&afterAuthDo()}
 catch(e){if(b)b.disabled=false;if(e.oturum){closeModal();oturumBitti48(t);return}er(e.message)}};
A.join47no=async()=>{const t=T();if(t){await SB.signOut(cctx(t));custClear48(t)}JOIN47.need=null;closeModal();render();toast('Üyelik onaylanmadığı için bu mağazada oturum açılmadı.')};
{const fr=F.reg;F.reg=async f=>{JOIN47.inAuth=true;try{await fr(f)}finally{JOIN47.inAuth=false}const t=T();if(t&&JOIN47.need&&JOIN47.need.slug===t.slug&&bilet48(t))openJoin47(t)}}
{const fl=F.login;F.login=async f=>{JOIN47.inAuth=true;try{await fl(f)}finally{JOIN47.inAuth=false}const t=T();if(t&&JOIN47.need&&JOIN47.need.slug===t.slug&&bilet48(t))openJoin47(t)}}
flushCustomer=async function(){const S=SNAP.c;if(!S||SA.on)return;const t=DB.tenants[S.slug];const cu=t&&t.customers.find(c=>c.id===S.id);if(!cu)return;const j=custJ(cu);if(j===S.j)return;
 const now=JSON.parse(j),prev=JSON.parse(S.j||'{}'),d={};
 for(const k of CUST_KEYS47){const a=now[k]===undefined?null:now[k],b=prev[k]===undefined?null:prev[k];if(JSON.stringify(a)!==JSON.stringify(b))d[k]=a}
 if(Object.keys(d).length){try{await rpc48('musteri_profil_guncelle',{p_ticket:bilet48(t),p_patch:d})}catch(e){if(e.oturum){oturumBitti48(t);return}throw e}}S.j=j};

/* ---------- B7: fatura ---------- */
{const ip=A.invpdf;A.invpdf=async v=>{const t=T(),o=t&&t.orders.find(x=>x.id===v);const P=o&&o.invoice&&o.invoice.pdf;
 if(!ui.visit||!P||P.data||!t._sb)return ip(v);
 try{const j=await fn48('musteri-fatura',{bilet:bilet48(t),order:v});let r;try{r=await fetch(j.url)}catch(e){throw new Error('Fatura dosyasına erişilemedi.')}if(!r.ok)throw new Error('Fatura dosyasına erişilemedi.');openPdf(await r.blob(),P.name||'fatura.pdf')}
 catch(e){if(e.status===401){oturumBitti48(t);return}toast(/Fatura bulunamadı/.test(e.message)?'Bu siparişin faturası bulunamadı.':e.message,'err')}}}

/* ---------- B6: e-posta bağlantıları ----------
   Bağlantıdaki kod adresin # bölümündedir (sunucu günlüklerine gitmez); okunur okunmaz adres çubuğundan silinir.
   Mağaza sayfasında eski tip (#access_token=…) bağlantılar yok sayılır: müşteri sayfasında sahip oturumu açılmaz. */
function linkCap48(h){let m;if(!visitTarget())return false;
 if((m=h.match(/musteri-dogrula=([A-Za-z0-9_-]{8,128})\.([sm])/)))B48.link={tip:'dogrula',th:m[1],type:m[2]==='m'?'magiclink':'signup'};
 else if((m=h.match(/musteri-sifre=([A-Za-z0-9_-]{8,128})/)))B48.link={tip:'sifre',th:m[1]};
 if(B48.link||/access_token=|musteri-(dogrula|sifre)=/.test(location.hash)){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(window.EDK_H0)window.EDK_H0=''}
 return !!B48.link}
linkCap48(String(window.EDK_H0||location.hash||''));
// Sayfa zaten açıkken bağlantı aynı sekmede açılırsa (yalnızca # değişir) da çalışsın
window.addEventListener('hashchange',()=>{if(/musteri-(dogrula|sifre)=|access_token=/.test(location.hash)&&linkCap48(location.hash)&&ui.sbReady)linkRun48().catch(()=>{})});
async function linkRun48(){const L=B48.link;B48.link=null;const t=T();if(!L||!t||!t._sb)return;
 if(L.tip==='dogrula'){try{const j=await fn48('musteri-kayit',{action:'dogrula',store:t._sb.id,token_hash:L.th,type:L.type,device:dev48()});setBilet48(t,j,true);
   openModal(`<div class="vfy ok"><div class="vfy-ic">${IC.check}</div><h2>E-posta adresiniz doğrulandı</h2><p>Hesabınız aktif. Alışverişe başlayabilirsiniz.</p><div class="vfy-a"><button class="pbtn btn pri" data-act="close">Alışverişe başla</button></div></div>`,'vfym');
   await sbLoadCustomer(t);render()}
  catch(e){toast(e.message,'err')}return}
 if(L.tip==='sifre'){B48.sifre=L.th;openModal(`<div class="mh"><h3>Yeni şifre belirleyin</h3></div><form data-form="sifre48" style="display:grid;gap:12px"><label class="f"><span>Yeni şifre (en az 8 karakter, harf ve rakam)</span><input name="p1" type="password" autocomplete="new-password" autofocus></label><label class="f"><span>Yeni şifre (tekrar)</span><input name="p2" type="password" autocomplete="new-password"></label><div id="nperr" class="errs"></div><button class="btn pri full">Şifreyi kaydet</button></form>`)}}
F.sifre48=async f=>{const a=f.elements.p1.value,b=f.elements.p2.value,er=m=>{$('#nperr').innerHTML=`<div>${esc(m)}</div>`};if(!pwOk(a)){er('Şifre en az 8 karakter olmalı, harf ve rakam içermeli.');return}if(a!==b){er('Şifreler eşleşmiyor.');return}
 const bt=f.querySelector('button');bt.disabled=true;const t=T();
 try{await fn48('musteri-sifre',{action:'sifirla',store:t&&t._sb&&t._sb.id,token_hash:B48.sifre,pass:a});B48.sifre=null;setBilet48(t,null);custClear48(t);closeModal();render();toast('Şifreniz güncellendi. Güvenliğiniz için tüm cihazlardaki oturumlar kapatıldı; yeni şifrenizle giriş yapın.')}
 catch(e){bt.disabled=false;er(e.message)}};
{let done=false;const r0=render;render=function(){const x=r0.apply(this,arguments);if(!done&&ui.sbReady&&B48.link){done=true;setTimeout(()=>linkRun48().catch(()=>{}),0)}return x}}
window.__edk48={bilet:t=>!!bilet48(t||T()),dev:dev48,JOIN47};   // tanılama: biletin kendisini göstermez
}

/* ---------- v47'den aynen: mağaza sahibi KVKK metni yayımı, onay durumu kartı, yönetici toplu yayım (sahip/yönetici oturumu; müşteri bileti kullanılmaz) ---------- */
/* ---------- Ö8: mağaza sahibi — KVKK metni yayımı ---------- */
let leg47T=0;
function legalLater47(slug,ms=2500){clearTimeout(leg47T);leg47T=setTimeout(()=>legalSync47(slug).catch(()=>{}),ms)}
async function legalSync47(slug,force,ctx='o'){if(!sbOn())return;const L=LEG47[slug]=LEG47[slug]||{};if(L.busy)return;L.busy=true;L.err=null;
 try{const pt=await pubTenant47(slug);if(!pt)throw new Error('Mağaza vitrini okunamadı.');const body=kvkkBody47(pt),v='k'+md5_47(body);
  const sv=await SB.rpc('store_legal_version',{p_store:pt._sb.id,p_doc:'kvkk'},{ctx});L.server=sv;L.v=v;
  if(force||sv!==v){if(body.length<200)throw new Error('KVKK metni çok kısa; şirket bilgilerini tamamlayın.');L.server=await SB.rpc('publish_legal',{p_store:pt._sb.id,p_doc:'kvkk',p_body:body},{ctx});L.at=Date.now()}
  return L}catch(e){L.err=e.message;throw e}finally{L.busy=false;if(!SA.on&&view&&view()!=='magaza')render()}}
{const fo=flushOwner;flushOwner=async function(){const S=SNAP.o,before=S&&S.pub;const r=await fo.apply(this,arguments);const S2=SNAP.o;if(sbOn()&&S2&&!SA.on&&S2.pub!==before)legalLater47(S2.slug);return r}}
{const lo=sbLoadOwner;sbLoadOwner=async function(){const t=await lo.apply(this,arguments);if(t&&sbOn()&&!SA.on)legalLater47(t.slug,1500);return t}}
A.legpub47=async()=>{const t=T();if(!t||!t._sb)return;try{await legalSync47(t.slug,true);toast('KVKK aydınlatma metni yayımlandı.')}catch(e){toast(e.message,'err')}};

/* ---------- Ö10: Müşteriler sekmesi — onay durumu ---------- */
function cs47(t){if(!sbOn()||!t._sb)return [];if(CS47[t.slug])return CS47[t.slug]==='loading'?null:CS47[t.slug];CS47[t.slug]='loading';
 SB.rpc('store_consent_states',{p_store:t._sb.id},{ctx:'o'}).then(r=>{CS47[t.slug]=r||[]}).catch(()=>{CS47[t.slug]=[]}).finally(()=>render());return null}
{const tm=tMusteri;tMusteri=function(t){const h=tm.apply(this,arguments);if(!sbOn()||!t||!t._sb)return h;const R=cs47(t),L=LEG47[t.slug]||{};
 const nm=id=>{const c=(t.customers||[]).find(x=>x.id===id);return c?(c.name||c.email||'—'):'—'};
 const ok=R?R.filter(x=>x.consent_state==='gecerli').length:0,bek=R?R.filter(x=>x.consent_state!=='gecerli'):[],ask=R?R.filter(x=>x.iys_dogrulama==='askida').length:0;
 const card=`<section class="card cs47" style="display:grid;gap:12px;margin-top:18px"><div class="row between" style="flex-wrap:wrap;gap:8px"><div><h3 style="margin:0">Üyelik ve ileti onayları</h3><small class="mute">Müşterilerin bu mağaza için verdiği KVKK onayı ve ticari ileti izni.</small></div>
<button class="btn ghost sm" data-act="legpub47">${L.busy?'Yayımlanıyor…':'KVKK metnini yayımla'}</button></div>
<p class="sm" style="margin:0">${L.server?`Yayımdaki KVKK metni: <code>${esc(String(L.server).slice(0,9))}</code>${L.v&&L.v!==L.server?' · <span class="ds-badge warn">Vitrindeki metin değişti, yayımlanmayı bekliyor</span>':' · <span class="ds-badge ok">Güncel</span>'}`:L.err?`<span class="ds-badge warn">${esc(L.err)}</span>`:'<span class="mute">KVKK metni yayım durumu kontrol ediliyor…</span>'}</p>
${R===null?'<p class="mute sm">Yükleniyor…</p>':`<div class="row" style="gap:10px;flex-wrap:wrap"><span class="ds-badge ok">Onaylı üyelik: ${ok}</span><span class="ds-badge ${bek.length?'warn':''}">Onay bekleyen: ${bek.length}</span><span class="ds-badge ${ask?'warn':''}">İleti izni doğrulanmayı bekleyen: ${ask}</span></div>
${bek.length?`<details><summary class="sm">Onay bekleyen müşteriler (${bek.length})</summary><ul class="sm" style="margin:8px 0 0;padding-left:18px">${bek.slice(0,50).map(x=>`<li>${esc(nm(x.customer_id))}</li>`).join('')}</ul></details>`:''}
<small class="mute">Onay bekleyen müşteriler bir sonraki girişlerinde KVKK metnini onaylar. Onaylanana kadar bu müşterilere ticari ileti (kampanya) gönderilmez; sipariş bildirimleri gönderilmeye devam eder.</small>`}</section>`;
 return h+card}}

/* ---------- Ö9: süper yönetici — tüm mağazaların KVKK metnini yayımla ---------- */
const SAL47={run:false,done:0,total:0,err:[]};
{const ss=saSystem;saSystem=function(){const h=ss.apply(this,arguments);if(!sbOn())return h;
 const card=`<section class="card sal47" style="display:grid;gap:10px;margin-top:18px"><h3 style="margin:0">Mağazaların KVKK metinleri</h3><small class="mute">Her mağazanın vitrinde gösterdiği aydınlatma metnini sunucuya yayımlar. Şablonu değiştirdikten sonra ve "kvkk_strict" ayarını açmadan önce çalıştırın.</small>
${SAL47.total?`<p class="sm" style="margin:0">${SAL47.done} / ${SAL47.total} mağaza işlendi${SAL47.err.length?` · <span class="ds-badge warn">${SAL47.err.length} hata</span>`:''}</p>${SAL47.err.length?`<ul class="sm" style="margin:0;padding-left:18px">${SAL47.err.slice(0,20).map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}`:''}
<div><button class="btn pri sm" data-act="salpub47" ${SAL47.run?'disabled':''}>${SAL47.run?'Yayımlanıyor…':'Tüm mağazalarda yayımla'}</button></div></section>`;return h+card}}
A.salpub47=async()=>{if(SAL47.run)return;const L=Object.values(DB.tenants||{}).filter(t=>t._sb&&!t.isDemo&&!t.showcase);SAL47.run=true;SAL47.done=0;SAL47.total=L.length;SAL47.err=[];render();
 for(const t of L){try{await legalSync47(t.slug,false,'a')}catch(e){SAL47.err.push(`${t.slug}: ${e.message}`)}SAL47.done++;if(SAL47.done%5===0)render()}
 SAL47.run=false;render();toast(SAL47.err.length?`${SAL47.err.length} mağazada yayımlanamadı.`:'Tüm mağazaların KVKK metni yayımlandı.',SAL47.err.length?'err':undefined)};
