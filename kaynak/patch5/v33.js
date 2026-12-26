/* ================= v33 · Aşama 1: tarayıcıda hassas veri bırakmama ================= */
/* TCKN / VKN / IBAN / adres / belge: tarayıcı hafızasına (localStorage) asla yazılmaz.
   Kayıt sırasında e-posta doğrulaması beklenirken bu bilgiler yalnızca sunucuda (Supabase Auth kullanıcı verisi) tutulur. */
const SENS33=['tc','tckn','vkn','taxId','iban','ibanRes','doc','docs','idDoc','adres','address','mersis','phone','tel'];
function scrubDraft33(W){if(!W||typeof W!=='object')return W;const c={...W};for(const k of SENS33)delete c[k];return c}
function scrubDB33(raw){try{const o=JSON.parse(raw);if(o&&o.draft)o.draft=scrubDraft33(o.draft);if(sbOn()&&o&&o.tenants){for(const t of Object.values(o.tenants)){if(t&&t.company){const c=t.company;for(const k of ['iban','tc','tckn','address','idDoc'])if(c[k])c[k]=''}}}return JSON.stringify(o)}catch(e){return raw}}
{const set0=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===window.localStorage||this===window.sessionStorage){if(k===LS)v=scrubDB33(v);else if(k==='edk_draft'){try{v=JSON.stringify(scrubDraft33(JSON.parse(v)))}catch(e){}}}return set0.call(this,k,v)}}
/* daha önce yazılmış eski taslakları temizle */
try{for(const st of [localStorage,sessionStorage]){const d=st.getItem('edk_draft');if(d)st.setItem('edk_draft',d);const m=st.getItem(LS);if(m)st.setItem(LS,m)}}catch(e){}
/* kayıt: hassas taslak bilgileri e-posta doğrulaması boyunca sunucuda (kullanıcının kendi Auth verisinde) bekler */
{const su=SB.signUp;SB.signUp=function(c,email,password,data){const W=ui.w;if(c==='o'&&W&&(W.taxId||W.tc||W.vkn)){const S={};for(const k of SENS33)if(W[k]!=null&&W[k]!=='')S[k]=W[k];data={...(data||{}),edk_draft:S}}return su.call(this,c,email,password,data)}}
{const fs=sbFinishSetup;sbFinishSetup=async function(){let W=ui.w&&ui.w.taxId?ui.w:(DB.draft||JSON.parse(localStorage.getItem('edk_draft')||'null'));
 if(W&&!W.taxId&&sbSess('o')){try{const u=await sbReq('/auth/v1/user',{ctx:'o'});const S=((u||{}).user_metadata||{}).edk_draft;if(S){W={...W,...S};ui.w=W;DB.draft=W}}catch(e){}}
 if(W&&!W.taxId){ui.w=W;W.step=1;W.confirm=false;render();toast('Güvenlik nedeniyle vergi/kimlik bilgileri tarayıcıda saklanmaz; lütfen şirket bilgilerini yeniden onaylayın.','err');return null}
 const r=await fs.apply(this,arguments);if(r!==null&&!(ui.w&&ui.w.sbPending)){try{await sbReq('/auth/v1/user',{ctx:'o',method:'PUT',body:{data:{edk_draft:null}}})}catch(e){}}return r}}
/* hata kayıtlarında olası TCKN/VKN/IBAN/e-posta maskelenir */
const mask33=s=>String(s||'').replace(/TR\d{2}[\d ]{20,30}/gi,'TR**…').replace(/\b\d{10,11}\b/g,'**********').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'***@***');
{const le=logErr28;logErr28=function(m,s){return le.call(this,mask33(m),mask33(s))}}
/* oturum kaydında kullanıcı meta verisi tutulmaz (taslak/TCKN/telefon tarayıcıya düşmesin) */
{const set1=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(typeof k==='string'&&k.startsWith('edk_sb_')&&k!=='edk_sb_cfg'){try{const o=JSON.parse(v);if(o&&o.user&&o.user.user_metadata){const m=o.user.user_metadata;o.user.user_metadata={name:m.name||'',role:m.role||''};v=JSON.stringify(o)}}catch(e){}}return set1.call(this,k,v)}}
try{for(const st of [localStorage,sessionStorage])for(const k of Object.keys(st))if(k.startsWith('edk_sb_')&&k!=='edk_sb_cfg'){const v=st.getItem(k);if(v)st.setItem(k,v)}}catch(e){}
/* platform kaydı herkese açık okunur: havale kalktığı için banka/IBAN alanı tutulmaz */
{const sc=saCompany;saCompany=function(){return sc.apply(this,arguments).replace(/<label class="f"><span>[^<]*<\/span><input name="bank(Name|Holder|Iban)"[^>]*><\/label>/g,'')}}
{const fp=F.plat;if(fp)F.plat=function(){const r=fp.apply(this,arguments);if(DB.platform)delete DB.platform.bank;save();return r}}
{const sr=render;render=function(){if(DB.platform&&DB.platform.bank&&(typeof SA==='undefined'||SA.on||!sbOn())){delete DB.platform.bank}return sr.apply(this,arguments)}}
/* v35 güvenlik düzeltmesi: mağazanın herkese açık verisinde (pub.company) IBAN ve şahıs TCKN'si tutulmaz.
   Tam değerler yalnızca sahibin/adminin okuyabildiği priv.companyPriv içinde kalır; vitrin maskeli TCKN görür. */
{const sp=splitTenant;splitTenant=function(t){const r=sp.apply(this,arguments);const c=r.pub.company=r.pub.company||{};const cp=r.priv.companyPriv=r.priv.companyPriv||{};
 for(const k of ['iban','tc','tckn','ibanRes'])if(c[k]!=null){cp[k]=c[k];delete c[k]}
 if(c.type==='sahis'&&/^\d{11}$/.test(String(c.taxId||''))){cp.taxId=c.taxId;c.taxId=maskId(String(c.taxId))}
 /* canlı modda IBAN/TCKN düz metin olarak hiç saklanmaz; yalnızca şifreli doğrulama servisine gider */
 if(sbOn()){for(const k of ['iban','tc','tckn','taxId','ibanRes'])delete cp[k]}
 return r}}
