/* =====================================================================
   v44 · Mağaza açma: e-posta doğrulama ve "önce ödeme" akışı
   - Doğrulama e-postası platformun kendi gönderim hesabıyla gider ("kayit" sunucu fonksiyonu)
   - E-postadaki bağlantı sitemize açılır; doğrulama yalnızca kişi düğmeye basınca yapılır
     (e-posta tarayıcılarının bağlantıyı önceden açıp "süresi dolmuş" hatasına düşürmesini önler)
   - Deneme: kayıt → doğrulama ekranı → doğrulama → kurulum
   - Paket: kayıt → PayTR ödeme → sitemize dönüş → doğrulama ekranı → doğrulama → kurulum + paket
   - Vergi/kimlik bilgileri tarayıcıda (localStorage/sessionStorage) tutulmaz; sunucuda kapalı tabloda bekler
   ===================================================================== */
const UUID44=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
ui.k44=null;
/* --- dönüş adreslerini yakala: #kayit?odeme=ok&p=… · #onay=…&t=… · #error=…otp_expired --- */
(function(){const h=location.hash||'';let k=null;
 if(/^#kayit\?/.test(h)){const q=new URLSearchParams(h.slice(h.indexOf('?')+1));const p=q.get('p')||'';if(UUID44.test(p))k={s:'pay',pay:p,st:q.get('odeme')==='ok'?'ok':'hata'}}
 else if(/^#onay=/.test(h)){const q=new URLSearchParams(h.slice(1));const th=q.get('onay')||'';if(th)k={s:'onay',hash:th,type:q.get('t')==='magiclink'?'magiclink':'signup'}}
 else if(/(^#|&)error=/.test(h)&&/error_code=|error_description=/.test(h)&&!(()=>{try{return visitTarget()}catch(e){return false}})()){const q=new URLSearchParams(h.slice(1));k={s:'err',code:q.get('error_code')||q.get('error')||''}}
 if(k){ui.k44=k;try{history.replaceState(null,'',location.pathname+location.search+'#kayit')}catch(e){}}})();

async function fn44(name,body){let x;try{x=await fetch(SBC.url+'/functions/v1/'+name,{method:'POST',headers:{apikey:SBC.key,Authorization:'Bearer '+SBC.key,'Content-Type':'application/json'},body:JSON.stringify(body)})}catch(e){throw new Error('Sunucuya ulaşılamadı; internet bağlantınızı kontrol edip tekrar deneyin.')}
 let j={};try{j=await x.json()}catch(e){}
 if(x.status===404&&!j.error)throw new Error(`Kayıt servisi henüz kurulmamış (“${name}” sunucu fonksiyonu). Lütfen biraz sonra tekrar deneyin.`);
 if(!x.ok||j.error)throw new Error(j.error||`İşlem tamamlanamadı (${x.status}).`);return j}
const k44=o=>{ui.k44=o;const W=ui.w||(ui.w=newDraft());W.step=5;if(location.hash!=='#kayit')location.hash='kayit';render();window.scrollTo(0,0)};

/* --- ekranlar --- */
const ok44=t=>`<div class="paid44">${IC.check}<span>${t}</span></div>`;
function mail44(o){const demo=!sbOn();return `<div class="vfy v44">${o.paid?ok44('Ödemeniz başarıyla alındı.'):''}<div class="vfy-ic">${IC.mail||IC.check}</div><h2>E-posta adresinizi doğrulayın</h2>
<p>${o.email?`<b>${esc(o.email)}</b> adresine`:'Kayıt sırasında yazdığınız adrese'} bir doğrulama e-postası gönderdik. Mağazanız, e-postadaki bağlantıyla doğrulama yaptığınızda kurulur.</p>
<ol class="vfy-s"><li>E-posta kutunuzu açın (birkaç dakika içinde gelmezse <b>gereksiz/spam</b> klasörüne bakın).</li><li>“E-posta adresimi doğrula” düğmesine tıklayın.</li><li>Açılan sayfada <b>Doğrula ve mağazamı kur</b> düğmesine basın; mağazanız birkaç saniyede hazır olur.</li></ol>
<div class="vfy-a">${demo?`<button class="pbtn btn pri" data-act="vfydemo" data-v="o">Doğrulama bağlantısını aç (önizleme)</button>`:''}<button class="pbtn alt btn ghost" data-act="re44">Bağlantıyı tekrar gönder</button></div>
<small class="mute">Yanlış adres mi yazdınız? <button type="button" class="lk" data-act="restart44">Kaydı yeni bir e-posta ile başlatın</button>.</small></div>`}
function scr44(){const o=ui.k44;if(!o)return '';
 if(o.s==='mail')return mail44(o);
 if(o.s==='pay'){if(o.res==='fail')return `<div class="vfy v44 bad"><div class="vfy-ic">${IC.x}</div><h2>Ödeme tamamlanamadı</h2><p>${esc(o.msg||'Kartınızdan çekim yapılmadı. Kart bilgilerinizi kontrol edip tekrar deneyebilirsiniz.')}</p>
  <div class="vfy-a"><button class="pbtn btn pri" data-act="payre44" ${o.busy?'disabled':''}>${o.busy?'<span class="spin"></span> Yönlendiriliyor…':'Ödemeyi tekrar dene'}</button><button class="pbtn alt btn ghost" data-act="restart44">Baştan başla</button></div><small class="mute">Hesabınızdan para çekildiyse ancak bu ekranı görüyorsanız birkaç dakika sonra <button type="button" class="lk" data-act="poll44">durumu yenileyin</button>.</small></div>`;
  if(o.res==='wait')return `<div class="vfy v44"><div class="vfy-ic">${IC.clock||IC.mail}</div><h2>Ödeme onayı bekleniyor</h2><p>Ödeme kuruluşundan onay henüz gelmedi. Onay gelir gelmez doğrulama e-postanız gönderilecek; bu birkaç dakika sürebilir.</p><div class="vfy-a"><button class="pbtn btn pri" data-act="poll44">Durumu yenile</button></div></div>`;
  return `<div class="vfy v44"><div class="vfy-ic"><span class="spin"></span></div><h2>Ödemeniz kontrol ediliyor</h2><p>Ödeme kuruluşundan sonuç bekleniyor; lütfen bu sayfayı kapatmayın.</p></div>`}
 if(o.s==='onay')return `<div class="vfy v44"><div class="vfy-ic">${IC.mail||IC.check}</div><h2>Son adım: e-posta adresinizi doğrulayın</h2><p>Hesabınızı etkinleştirmek ve mağazanızı kurmak için aşağıdaki düğmeye basın.</p>
  <div class="vfy-a"><button class="pbtn btn pri lg" data-act="onay44" ${o.busy?'disabled':''}>${o.busy?'<span class="spin"></span> Doğrulanıyor…':'Doğrula ve mağazamı kur'}</button></div></div>`;
 if(o.s==='err'||o.s==='nodraft'){const nd=o.s==='nodraft';return `<div class="vfy v44 bad"><div class="vfy-ic">${IC.x}</div><h2>${nd?'Kurulacak kayıt bulunamadı':'Bağlantının süresi dolmuş'}</h2>
  <p>${nd?'E-posta adresiniz doğrulandı ancak bu hesaba ait bekleyen bir mağaza kaydı yok. Mağaza açma adımlarını yeniden başlatabilirsiniz.':'Bu doğrulama bağlantısı daha önce kullanılmış ya da süresi dolmuş. E-posta adresinizi yazın, size yeni bir bağlantı gönderelim.'}</p>
  ${nd?'':`<form class="re44f" data-form="re44"><input type="email" name="email" placeholder="ornek@firma.com" autocomplete="email" required aria-label="E-posta adresiniz"><button class="btn pri">Yeni bağlantı gönder</button></form><div id="re44err" class="sm"></div>`}
  <div class="vfy-a">${nd?`<button class="pbtn btn pri" data-act="restart44">Mağaza açmaya başla</button>`:''}<a class="pbtn alt btn ghost" href="#giris">Daha önce doğruladıysanız giriş yapın</a></div></div>`}
 if(o.s==='slug')return `<div class="vfy v44"><div class="vfy-ic">${IC.globe||IC.lock}</div><h2>Mağaza adresinizi değiştirin</h2><p>“${esc(o.old||'')}” adresi siz e-postanızı doğrulayana kadar başka biri tarafından alınmış. Yeni bir adres yazın; kurulum kaldığı yerden devam etsin.</p>
  <div class="slugin"><span>https://</span><input id="slug44" value="${esc(o.val||'')}" maxlength="30" autocomplete="off" aria-label="Mağaza adresi"><span>.${DOMAIN}</span></div><div id="slug44err" class="sm tx-err">${esc(o.err||'')}</div>
  <div class="vfy-a"><button class="pbtn btn pri" data-act="slug44">Kuruluma devam et</button></div></div>`;
 return ''}
/* yerel önizleme: sahte PayTR sayfası */
function sim44(W){return `<div class="wh"><span>Adım 3 / 3</span></div><div class="card pay44"><div class="pay44-h">${IC.lock}<b>Güvenli ödeme sayfası</b><small>PayTR · önizleme</small></div>
 ${W.payErr44?`<div class="errs"><div>Ödeme tamamlanamadı: kart reddedildi (önizleme). Tekrar deneyebilirsiniz.</div></div>`:''}
 <div class="pay44-r"><span>${esc((PLANS.find(x=>x.id===W.plan)||{}).name||'')} paketi · ${W.cycle==='yillik'?'Yıllık':'Aylık'}</span><b>${tl(((p=>p?(W.cycle==='yillik'?yr(p):p.m):0)(PLANS.find(x=>x.id===W.plan)))*1.2)}</b></div>
 <p class="mute sm">Canlı sitede bu adımda PayTR'nin güvenli ödeme sayfası açılır. Ödeme onaylanınca sitemize dönersiniz ve e-posta doğrulama adımı başlar.</p>
 <div class="row"><button class="btn pri lg" data-act="sim44" data-v="ok">Ödemeyi tamamla (önizleme)</button><button class="btn ghost" data-act="sim44" data-v="hata">Başarısız ödeme dene</button></div></div>`}

/* adım 5: önce bizim ekranlar */
{const o5=w5;w5=function(){const W=ui.w;
 if(sbOn()&&ui.k44&&!(W&&W.created))return `<div class="wh"><span>Adım 3 / 3</span></div><div class="card">${scr44()}</div>`;
 if(!sbOn()&&W&&W.confirm&&!W.created){if(W.mode==='buy'&&!W.paid44)return sim44(W);return `<div class="wh"><span>Adım 3 / 3</span></div><div class="card">${mail44({email:W.email,paid:W.mode==='buy'})}</div>`}
 return o5.apply(this,arguments)}}
/* sihirbaz yeni sayfa yüklemesinde 5. adıma gelsin */
{const vw=vWizard;vWizard=function(){if(ui.k44){const W=ui.w||(ui.w=newDraft());if(!W.created)W.step=5}return vw.apply(this,arguments)}}

/* --- yerel önizleme eylemleri --- */
A.sim44=v=>{const W=ui.w;if(!W)return;if(v==='ok'){W.paid44=true;W.payErr44=false;toast('Ödemeniz alındı (önizleme). Şimdi e-posta adresinizi doğrulayın.')}else W.payErr44=true;render();window.scrollTo(0,0)};

/* --- canlı: kayıt --- */
if(sbOn()){A.wpay=async(v,a)=>{const W=ui.w,E=[];const p1=($('#wp1')||{}).value||'',p2=($('#wp2')||{}).value||'';
 if(!slugState(W.slug||'').ok)E.push('Mağaza adresini kontrol edin.');if(!W.cons)E.push('Sözleşmeleri onaylayın.');if(!pwOk(p1))E.push('Şifre en az 8 karakter olmalı, harf ve rakam içermeli.');else if(p1!==p2)E.push('Şifreler eşleşmiyor.');
 if(!EMAIL.test(String(W.email||'').trim()))E.push('1. adımda geçerli bir e-posta adresi yazın.');
 const b=$('#wperr');if(E.length){if(b)b.innerHTML=E.map(e=>`<div>${esc(e)}</div>`).join('');return}if(b)b.innerHTML='';
 const buy=W.mode==='buy';a.disabled=true;a.innerHTML=`<span class="spin"></span> ${buy?'Ödeme hazırlanıyor…':'Hesabınız oluşturuluyor…'}`;W.sender=W.sender||W.title;
 try{const r=await fn44('kayit',{action:'signup',email:String(W.email).trim(),password:p1,mode:buy?'buy':'trial',plan:W.plan,cycle:W.cycle,name:W.owner||[W.ad,W.soyad].filter(Boolean).join(' '),phone:W.phone,draft:W});
  if(typeof WTAX39!=='undefined'&&WTAX39&&r.pay_id){try{await SB.rpc('signup_tax_doc',{p_pay:r.pay_id,p_name:WTAX39.name,p_data:WTAX39.b64},{anon:true});WTAX39=null}catch(e){toast('Vergi levhası şimdi kaydedilemedi; mağazanız kurulduktan sonra “Hesap ve Abonelik” sekmesinden yükleyebilirsiniz.','err')}}
  if(!buy||r.paid){k44({s:'mail',email:r.email,pay:r.pay_id,paid:!!r.paid});return}
  a.innerHTML='<span class="spin"></span> Güvenli ödeme sayfasına yönlendiriliyorsunuz…';await go44(r.pay_id)}
 catch(e){a.disabled=false;a.textContent='Tekrar dene';if(b)b.innerHTML=`<div>${esc(e.message)}</div>`;else toast(e.message,'err')}}}
async function go44(pay){const j=await fn44('odeme',{action:'signup_start',pay_id:pay,back:location.href.split('#')[0]});
 if(j.paid){k44({s:'pay',pay:j.pay_id||pay,st:'ok'});poll44();return}if(!j.url)throw new Error('Ödeme sayfası açılamadı.');location.href=j.url}
A.payre44=async()=>{const o=ui.k44;if(!o||!o.pay)return;o.busy=true;render();try{await go44(o.pay)}catch(e){o.busy=false;o.msg=e.message;render();toast(e.message,'err')}};

/* --- ödeme dönüşü: durum sorgulama --- */
let poll44on=false;
async function poll44(){const o=ui.k44;if(!o||o.s!=='pay'||poll44on)return;poll44on=true;o.res=null;render();
 try{for(let i=0;i<30;i++){let st=null;try{st=await SB.rpc('signup_pay_status',{p_pay:o.pay},{anon:true})}catch(e){}
   if(ui.k44!==o)return;
   if(st&&(st.status==='odendi'||st.status==='kullanildi')){if(!st.mail){try{await fn44('kayit',{action:'resend',pay_id:o.pay,first:true})}catch(e){}}k44({s:'mail',email:st.email,pay:o.pay,paid:true});return}
   if(st&&st.status==='reddedildi'){o.res='fail';o.msg=st.msg&&!/düşük/.test(st.msg)?'Ödeme kuruluşu yanıtı: '+st.msg:null;render();return}
   if(!st){o.res='fail';o.msg='Bu ödeme kaydı bulunamadı. Mağaza açma adımlarını yeniden başlatın.';render();return}
   if(o.st==='hata'&&i>=2){o.res='fail';render();return}
   await sleep(i<10?1500:3000)}
  o.res='wait';render()}finally{poll44on=false}}
A.poll44=()=>poll44();

/* --- doğrulama düğmesi --- */
A.onay44=async()=>{const o=ui.k44;if(!o||o.s!=='onay'||o.busy)return;o.busy=true;render();
 try{const j=await sbReq('/auth/v1/verify',{ctx:'o',anon:true,method:'POST',body:{type:o.type,token_hash:o.hash}});if(!j||!j.access_token)throw new Error('expired');
  sbSetSess('o',sessFrom(j));ui.k44=null;toast('E-posta adresiniz doğrulandı; mağazanız kuruluyor.');await setup44()}
 catch(e){k44({s:'err',code:'otp_expired'})}};

/* --- yeniden gönder --- */
A.re44=async(v,a)=>{const o=ui.k44||{};if(!sbOn()){toast('Doğrulama bağlantısı tekrar gönderildi (önizleme).');return}
 if(a){a.disabled=true}try{const r=await fn44('kayit',o.pay?{action:'resend',pay_id:o.pay}:{action:'resend',email:o.email});
  toast(r.confirmed?'E-posta adresiniz zaten doğrulanmış; giriş yapabilirsiniz.':'Yeni doğrulama bağlantısını gönderdik. E-posta kutunuzu kontrol edin.')}catch(e){toast(e.message,'err')}finally{if(a)setTimeout(()=>{a.disabled=false},3000)}};
F.re44=async f=>{const em=String(new FormData(f).get('email')||'').trim(),box=$('#re44err'),b=f.querySelector('button');if(!EMAIL.test(em)){box.innerHTML='<span class="tx-err">Geçerli bir e-posta adresi yazın.</span>';return}
 b.disabled=true;try{if(!sbOn()){box.innerHTML='<span style="color:var(--ok)">Yeni bağlantı gönderildi (önizleme).</span>';return}const r=await fn44('kayit',{action:'resend',email:em});
  box.innerHTML=r.confirmed?'<span style="color:var(--ok)">Bu adres zaten doğrulanmış; giriş yapabilirsiniz.</span>':'<span style="color:var(--ok)">Bu adresle bekleyen bir kayıt varsa yeni doğrulama bağlantısı gönderildi. E-posta kutunuzu kontrol edin.</span>'}
 catch(e){box.innerHTML=`<span class="tx-err">${esc(e.message)}</span>`}finally{b.disabled=false}};
A.restart44=()=>{ui.k44=null;const W=newDraft();W.step=1;ui.w=W;DB.draft=W;save();if(location.hash!=='#kayit')location.hash='kayit';render();window.scrollTo(0,0)};

/* --- kurulum (doğrulamadan sonra) --- */
async function setup44(d0){let d=d0||null;if(!d){try{d=await SB.rpc('my_signup_draft',{},{ctx:'o'})}catch(e){d=null}}
 if(!d||!d.draft||!Object.keys(d.draft).length){let t=null;try{t=await sbLoadOwner()}catch(e){}if(t){ui.tab='genel';location.hash='panel';render();return t}k44({s:'nodraft'});return null}
 const W={...newDraft(),...d.draft,mode:d.mode==='buy'?'buy':'trial',plan:d.plan||d.draft.plan||'baslangic',cycle:d.cycle||d.draft.cycle||'aylik',step:5,confirm:false,created:null};
 if(d.slug44)W.slug=d.slug44;ui.w=W;ui.k44=null;DB.draft=null;if(location.hash!=='#kayit')location.hash='kayit';
 const paid=d.mode==='buy'&&d.pay_status==='odendi';
 W.inst=['Şirket bilgileri kaydediliyor','Mağaza veri alanı ayrılıyor',`Alt alan adı tanımlanıyor: ${W.slug}.${DOMAIN}`,'Tema ve yasal metinler hazırlanıyor',paid?`Paketiniz etkinleştiriliyor: ${(PLANS.find(x=>x.id===W.plan)||{}).name||W.plan}`:`${trialDays()} günlük deneme başlatılıyor`].map(n=>({n,st:'wait'}));render();
 const step=async i=>{W.inst[i].st='run';render();await sleep(250)};const done=i=>{W.inst[i].st='ok'};
 try{await step(0);const keep={...DB.tenants},ks=DB.session;const t0=createTenant({...W,mode:'trial',iban:W.iban||'TR000000000000000000000000'});delete DB.tenants[t0.slug];Object.assign(DB.tenants,keep);DB.session=ks;done(0);
  t0.products=[];t0.orders=[];t0.customers=[];t0.domainSetup='pending';t0.settings.pay={havale:false,kapida:false,kapidaFee:0};delete t0.owner;if(paid){t0.trial=false}const{pub,priv}=splitTenant(t0);
  await step(1);let res;try{res=await SB.rpc('create_store',{p_slug:W.slug,p_tax_id:W.taxId||W.vkn||W.tc||'',p_pub:pub,p_priv:priv,p_plan:W.plan,p_cycle:W.cycle,p_buy:false,p_method:'kart',p_sender:W.sender||W.title||null},{ctx:'o'})}
  catch(e){if(/adresi kullanılamıyor|slug/i.test(e.message)){k44({s:'slug',old:W.slug,val:'',d});return null}throw e}done(1);
  await step(2);let fin={};try{fin=await SB.rpc('finish_signup',{p_store:res.id},{ctx:'o'})||{}}catch(e){toast('Mağazanız kuruldu ancak kayıt bilgileri tamamlanamadı: '+e.message,'err')}done(2);
  for(const i of [3,4]){await step(i);done(i)}
  ui.sbPick=res.slug;const t=await sbLoadOwner();W.created=t&&t.slug||res.slug;save();render();window.scrollTo(0,0);
  if(paid)toast(fin.applied?'Mağazanız kuruldu ve paketiniz etkinleştirildi.':'Mağazanız kuruldu. Paketiniz ödeme kaydı eşleşince etkinleşecek.');
  else if(res.had_trial)toast('Bu vergi numarasıyla daha önce deneme kullanılmış; mağazanızı açmak için paket satın almanız gerekiyor.','err');
  else toast(`Mağazanız kuruldu; ${trialDays()} günlük deneme başladı.`);return t}
 catch(e){toast(e.message,'err');k44({s:'nodraft'});return null}}
A.slug44=async()=>{const o=ui.k44;if(!o||o.s!=='slug')return;const v=String(($('#slug44')||{}).value||'').trim().toLowerCase();const s=slugState(v);
 if(!s.ok){o.val=v;o.err=s.msg;render();return}let free=false;try{free=await SB.rpc('slug_available',{p_slug:v},{anon:true})}catch(e){}
 if(!free){o.val=v;o.err='Bu adres de alınmış; başka bir adres deneyin.';render();return}await setup44({...o.d,slug44:v})};

/* --- giriş: doğrulanmış ama mağazası kurulmamış hesap kurulumu tamamlar; doğrulanmamış hesaba yeniden gönder --- */
if(sbOn()){const fo=F.ologin;F.ologin=async f=>{const ct=toast;let nostore=false;toast=(m,k)=>{if(/bağlı mağaza yok/.test(m)){nostore=true;return}return ct(m,k)};
  try{await fo(f)}finally{toast=ct}
  if(nostore){let d=null;try{d=await SB.rpc('my_signup_draft',{},{ctx:'o'})}catch(e){}
   if(d&&d.draft&&Object.keys(d.draft).length&&!(d.mode==='buy'&&d.pay_status!=='odendi')){toast('Mağazanızın kurulumu tamamlanıyor…');await setup44(d);return}
   toast('Hesabınıza bağlı mağaza yok; mağaza açma adımlarına yönlendiriliyorsunuz.');return}
  const box=$('#olerr');if(box&&/onaylan|doğrulan|confirm/i.test(box.textContent)){const q=String(new FormData(f).get('id')||'').trim();if(EMAIL.test(q)){ui.k44={s:'mail',email:q};
   box.innerHTML=`<div>E-posta adresiniz henüz doğrulanmamış. Gelen kutunuzdaki doğrulama e-postasındaki bağlantıya tıklayın. <button type="button" class="lk" data-act="re44">Bağlantıyı tekrar gönder</button></div>`}}}}

/* --- yönlendirme: dönüş ekranları açılır açılmaz çalışır --- */
{let started=false;const r0=render;render=function(){const x=r0.apply(this,arguments);if(!started&&ui.k44&&ui.sbReady!==false){started=true;const o=ui.k44;if(o.s==='pay'&&sbOn())setTimeout(poll44,50)}return x}}
