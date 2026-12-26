/* =====================================================================
   v45 · Özel alan adı (gerçek DNS doğrulaması, yönlendirmesiz yayın),
         süper yönetici: müşteri ekleme, alan adları; platform desteği: dosya eki, talep/öneri
   ===================================================================== */

/* ---------------- 1. ÖZEL ALAN ADI ---------------- */
async function doh45(name,type){for(const u of [`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`]){
  try{const r=await fetch(u,{headers:{accept:'application/dns-json'}});if(!r.ok)continue;const j=await r.json();return j.Answer||[]}catch(e){}}
 throw new Error('DNS sorgusu yapılamadı; internet bağlantınızı kontrol edip tekrar deneyin.')}
const apexOf45=d=>{const p=String(d||'').split('.');return p.slice(SLD.includes(p.slice(-2).join('.'))?-3:-2).join('.')};
const isApex45=d=>apexOf45(d)===d;
let IP45=null,IP45p=null;
function srvIp45(t){const ip=(DB.platform||{}).serverIp;if(ip)return ip;if(IP45!==null)return IP45;
 if(!IP45p&&t)IP45p=doh45(`${t.slug}.${DOMAIN}`,'A').then(a=>{IP45=(a.find(x=>x.type===1)||{}).data||''}).catch(()=>{IP45=''}).finally(()=>render());return ''}
/* eski kayıtları yeni biçime çevir (www'siz ad, checks) */
function dn45(t){const D=t.site&&t.site.domain;if(!D)return null;if(/^www\./.test(D.name)){D.name=D.name.slice(4)}D.checks=D.checks||{};D.found=D.found||{};if(!['dns','server','ssl','active'].includes(D.status))D.status=D.status==='active'?'active':'dns';return D}
dnsRecs=function(t){const D=dn45(t);const ip=D.ip||srvIp45(t);const apex=isApex45(D.name);const sub=apex?'':D.name.slice(0,-(apexOf45(D.name).length+1));const R=[];
 if(apex){R.push({k:'a',t:'A',h:'@',v:ip||'IP adresi alınıyor…'});R.push({k:'www',t:'CNAME',h:'www',v:D.name+'.'})}
 else R.push({k:'a',t:'CNAME',h:sub,v:`${t.slug}.${DOMAIN}.`});
 R.push({k:'txt',t:'TXT',h:'_edukkanim'+(sub?'.'+sub:''),v:'edukkanim-dogrulama='+D.token});return R};
/* tarayıcıdan gerçek DNS kontrolü (önizleme modu ve süper yönetici yerel listesi) */
async function dnsCheck45(t){const D=dn45(t);const apex=isApex45(D.name);const exp=new Set();const ip=(DB.platform||{}).serverIp;if(ip)exp.add(ip);
 try{for(const a of await doh45(`${t.slug}.${DOMAIN}`,'A'))if(a.type===1)exp.add(a.data)}catch(e){}
 const checks={},found={},probs=[];const tx=(await doh45(`_edukkanim.${D.name}`,'TXT')).filter(a=>a.type===16).map(a=>a.data.replace(/^"|"$/g,'').replace(/"\s*"/g,''));
 checks.txt=tx.includes('edukkanim-dogrulama='+D.token);found.txt=tx.join(' · ');if(!checks.txt)probs.push(tx.length?`TXT kaydı farklı bir değer gösteriyor (${tx[0].slice(0,50)}).`:'TXT doğrulama kaydı bulunamadı.');
 for(const[k,h]of apex?[['a',D.name],['www','www.'+D.name]]:[['a',D.name]]){const an=await doh45(h,'A');const ips=an.filter(a=>a.type===1).map(a=>a.data);const cn=an.filter(a=>a.type===5).map(a=>a.data.replace(/\.$/,''));
  found[k]=[...cn.map(c=>'→ '+c),...ips].join(' ');checks[k]=ips.length>0&&exp.size>0&&ips.every(i=>exp.has(i));
  if(!checks[k])probs.push(!ips.length?`${h} için ${apex&&k==='a'?'A':'CNAME'} kaydı bulunamadı.`:!exp.size?'Sunucu IP adresi belirlenemedi.':`${h} şu an ${ips.join(', ')} adresini gösteriyor; ${[...exp][0]} olmalı. Eski A/CNAME kayıtlarını silin.`)}
 return{ok:Object.values(checks).every(Boolean),checks,found,probs,ip:[...exp][0]||''}}
/* sunucudaki kaydı mağaza nesnesine yansıt */
function domSet45(t,d){if(!d){t.site.domain=null;return}const c=d.checks||{};
 t.site.domain={name:d.name,apex:apexOf45(d.name),token:d.token,status:d.status,checks:{a:!!c.a,www:!!c.www,txt:!!c.txt,dns:!!c.dns,server:!!c.server,ssl:!!c.ssl},found:c.found||{},ip:c.ip||d.server_ip||'',msg:d.msg||'',checkedAt:d.checked_at?Date.parse(d.checked_at):0,tries:d.tries||0,primary:d.status==='active',sslAt:d.activated_at?Date.parse(d.activated_at):0,at:Date.parse(d.created_at)||Date.now()}}
const DOM45={};
function domLoad45(t){if(!sbOn()||!t._sb||DOM45[t.slug])return;DOM45[t.slug]='loading';
 SB.rpc('domain_get',{p_store:t._sb.id},{ctx:'o'}).then(d=>{domSet45(t,d);DOM45[t.slug]='ok'}).catch(()=>{DOM45[t.slug]='ok'}).finally(()=>render())}
async function domFn45(action,sid,ctx){return await sbReq('/functions/v1/alanadi',{ctx:ctx||'o',method:'POST',body:{action,store_id:sid}})}
const DST45={dns:['DNS bekleniyor','st-hazir'],server:['Sunucuya tanımlanıyor','warn'],ssl:['SSL hazırlanıyor','warn'],active:['Aktif · SSL','ok']};
function domBlock45(t){const D=dn45(t),pd=planOf(t).domain,sub=`${t.slug}.${DOMAIN}`;
 const subRow=`<div class="lrow"><span class="sm">${IC.lock.replace('class="ic"','class="ic" style="width:16px;vertical-align:-3px;color:var(--ok)"')} https://<b>${esc(sub)}</b></span><span class="pill ok">Aktif · SSL</span></div>`;
 if(sbOn()&&DOM45[t.slug]!=='ok'){domLoad45(t);return subRow+'<p class="mute sm">Alan adı bilgisi yükleniyor…</p>'}
 if(!D)return subRow+`<form data-form="dom" class="row"><input name="d" placeholder="firmaniz.com.tr" style="flex:1 1 220px" aria-label="Özel alan adı" autocomplete="off" ${pd?'':'disabled'}><button class="btn pri" ${pd?'':'disabled'}>Alan adını bağla</button></form>
<p class="mute sm" style="margin:0">Herhangi bir firmadan aldığınız alan adını bağlayabilirsiniz. Bağladıktan sonra mağazanız <b>hem kendi alan adınızda hem de ${esc(sub)}</b> adresinde açılır; adresler birbirine yönlenmez.</p>`
  +(pd?'':`<div class="locked">${IC.lock}<b>Özel alan adı Pro ve Kurumsal paketlerde</b><span class="mute sm">Alt alan adınız tüm paketlerde ücretsiz ve aktif.</span><button class="btn sm pink" data-act="tab" data-v="hesap">Paketi yükselt</button></div>`);
 const [sl,sc]=DST45[D.status]||DST45.dns,ck=D.checks;const dnsOk=D.status!=='dns';
 const step=(ok,cur,n,s)=>`<li class="${ok?'ok':cur?'cur':''}"><i>${ok?IC.check:cur?'<span class="spin"></span>':''}</i><div><b>${n}</b><small>${s}</small></div></li>`;
 const steps=`<ol class="dst45">${step(dnsOk,D.status==='dns',"DNS kayıtları","Alan adınızın panelinde kayıtları ekleyin")}${step(['ssl','active'].includes(D.status),D.status==='server','Sunucu tanımı','Otomatik yapılır')}${step(D.status==='active',D.status==='ssl','SSL sertifikası','Otomatik, ücretsiz')}</ol>`;
 const rows=dnsRecs(t).map(r=>{const ok=!!ck[r.k],f=(D.found||{})[r.k];return `<tr><td><b>${r.t}</b></td><td><code>${esc(r.h)}</code></td><td><code>${esc(r.v)}</code> <button class="ib" data-act="copytxt" data-v="${esc(r.v)}" aria-label="Değeri kopyala">${IC.copy}</button></td><td>${ok?'<span class="pill ok">Doğru</span>':D.checkedAt||D.tries?`<span class="pill st-iptal">Hatalı / yok</span>${f?`<small class="mute d">Bulunan: ${esc(f)}</small>`:''}`:'<span class="pill off">Bekleniyor</span>'}</td></tr>`}).join('');
 return subRow+`<div class="row between"><b style="font-size:17px">${esc(D.name)}${isApex45(D.name)?` <small class="mute">ve www.${esc(D.name)}</small>`:''}</b><span class="pill ${sc}">${sl}</span></div>${steps}
${D.status==='active'?`<div class="okbox sm">${IC.check}<div>Mağazanız <b>https://${esc(D.name)}</b> adresinde yayında. <b>${esc(sub)}</b> adresi de açık kalır; ziyaretçiler hangi adresi yazarsa o adreste kalır, yönlendirme yapılmaz.</div></div>`
:`<p class="sm mute" style="margin:0">Alan adınızı aldığınız firmanın <b>DNS yönetimi</b> bölümünde aşağıdaki kayıtları oluşturun (aynı adda eski A/CNAME/AAAA kayıtları varsa silin). Kayıtlar genellikle birkaç dakikada, en geç 24–48 saatte yayılır.</p>
<table class="tbl stack dns"><thead><tr><th>Tür</th><th>Ad / Host</th><th>Değer</th><th>Durum</th></tr></thead><tbody>${rows}</tbody></table>`}
${D.msg&&D.status!=='active'?`<div class="note sm">${esc(D.msg)}</div>`:''}
<div class="row">${D.status!=='active'?`<button class="btn pri" data-act="domchk">${IC.shield} Şimdi kontrol et</button>`:`<a class="btn ghost sm" href="https://${esc(D.name)}" target="_blank" rel="noopener">Siteyi aç</a>`}<button class="btn ghost sm" data-act="domdel">Alan adını kaldır</button>${D.checkedAt?`<span class="mute sm">Son kontrol: ${new Date(D.checkedAt).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}${sbOn()&&D.status!=='active'?' · sayfa açıkken her dakika otomatik kontrol edilir':''}</span>`:''}</div>`}
{const ts=tSite;tSite=function(t){const h=ts.apply(this,arguments);return h.replace(/(<h3 style="margin:0">Alan adları<\/h3>)[\s\S]*?(<\/section>)/,(m,a,b)=>a+domBlock45(t)+b)}}

F.dom=async f=>{const t=T();if(!planOf(t).domain){toast('Özel alan adı Pro ve Kurumsal paketlerde.','err');return}
 let d=String(new FormData(f).get('d')||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/[/:].*$/,'').replace(/\.$/,'');
 if(/[^\x00-\x7f]/.test(d)){toast('Türkçe karakterli alan adları için punycode (xn--…) biçimini girin.','err');return}
 d=d.replace(/^www\./,'');
 if(!/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(d)){toast('Geçerli bir alan adı girin (örn. firmaniz.com.tr).','err');return}
 if(d===DOMAIN||d.endsWith('.'+DOMAIN)){toast('Platform alt alan adınız zaten aktif; kendi alan adınızı girin.','err');return}
 const b=f.querySelector('button');if(b){b.disabled=true;b.innerHTML='<span class="spin"></span> Ekleniyor…'}
 try{if(sbOn()){domSet45(t,await SB.rpc('domain_add',{p_store:t._sb.id,p_name:d},{ctx:'o'}))}
  else t.site.domain={name:d,apex:apexOf45(d),status:'dns',token:K(20).toLowerCase(),checks:{},found:{},tries:0,primary:false,at:Date.now()};
  save();render();toast('Alan adı eklendi. Şimdi gösterilen DNS kayıtlarını alan adınızın paneline ekleyin.')}
 catch(e){toast(e.message,'err');if(b){b.disabled=false;b.textContent='Alan adını bağla'}}};
let domBusy45=false;
A.domchk=async(v,a)=>{const t=T(),D=dn45(t);if(!D||domBusy45)return;domBusy45=true;if(a){a.disabled=true;a.innerHTML='<span class="spin"></span> DNS sorgulanıyor…'}
 try{if(sbOn()){domSet45(t,await domFn45('check',t._sb.id))}
  else{const r=await dnsCheck45(t);Object.assign(D,{checks:{...r.checks,dns:r.ok},found:r.found,ip:r.ip,checkedAt:Date.now(),tries:(D.tries||0)+1,msg:r.ok?'':r.probs.join(' ')});
   if(r.ok){D.status='active';D.primary=true;D.sslAt=Date.now();D.msg=''}else D.status='dns'}
  const N=t.site.domain;if(v!=='auto'){if(N&&N.status==='active')toast(`${N.name} etkin; mağazanız bu adreste açılıyor.${sbOn()?'':' (Önizleme: canlı kurulumda sunucu ve SSL adımları otomatik yapılır.)'}`);
   else if(N&&N.status==='dns')toast('DNS kayıtları henüz doğru görünmüyor; ayrıntılar tabloda.','err');else if(N)toast(N.msg||'DNS doğru; sonraki adım sürüyor.')}
  save()}catch(e){if(v!=='auto')toast(e.message,'err')}finally{domBusy45=false;render()}};
A.domdel2=async()=>{const t=T();try{if(sbOn()&&t._sb)await domFn45('remove',t._sb.id);t.site.domain=null;if(t.domainSetup==='pending'){}save();closeModal();render();toast('Özel alan adı kaldırıldı; mağazanız '+t.slug+'.'+DOMAIN+' adresinde açık.')}catch(e){toast(e.message,'err')}};
/* panel açıkken etkin olmayan alan adını dakikada bir kontrol et */
setInterval(()=>{try{if(!sbOn()||document.hidden||ui.tab!=='site')return;const t=T();const D=t&&t.site&&t.site.domain;if(!D||D.status==='active'||(D.tries||0)>40)return;if(Date.now()-(D.checkedAt||0)<55000)return;A.domchk('auto',null)}catch(e){}},15000);

/* süper yönetici › Alan adları */
const SAD45={list:null,loading:false};
function saDomList45(){if(!sbOn())return Object.values(DB.tenants||{}).filter(t=>t.site&&t.site.domain&&!t.isDemo).map(t=>{const D=dn45(t);return{slug:t.slug,title:t.company.title,name:D.name,status:D.status,msg:D.msg,checked_at:D.checkedAt,plan:t.plan.id,local:true}});
 if(SAD45.list)return SAD45.list;if(!SAD45.loading){SAD45.loading=true;SB.rpc('admin_domain_list',{},{ctx:'a'}).then(d=>{SAD45.list=Array.isArray(d)?d:[]}).catch(e=>{SAD45.list=[];toast(e.message,'err')}).finally(()=>{SAD45.loading=false;if(ui.saTab==='alanadi')render()})}return null}
function saDomains45(){const L=saDomList45(),P=DB.platform||{};
 const rows=L?L.map(r=>{const[sl,sc]=DST45[r.status]||DST45.dns;return `<tr><td><b>${esc(r.title||r.slug)}</b><small class="mute d">${esc(r.slug)}.${DOMAIN}</small></td><td><code>${esc(r.name)}</code></td><td><span class="pill ${sc}">${sl}</span></td><td class="sm">${esc(r.msg||'—')}${r.checked_at?`<small class="mute d">${fdate(r.checked_at)}</small>`:''}</td><td style="white-space:nowrap"><button class="btn sm" data-act="sadchk45" data-v="${esc(r.store_id||r.slug)}">Kontrol et</button>${r.status==='active'?` <a class="btn sm ghost" href="https://${esc(r.name)}" target="_blank" rel="noopener">Aç</a>`:''}</td></tr>`}).join(''):'';
 return `<div class="hd2"><h2>Alan adları</h2><p class="mute">Mağazaların bağladığı özel alan adları ve doğrulama durumları.</p></div>
<div class="dgrid"><div class="col"><section class="card" style="display:grid;gap:12px"><h3 style="margin:0">Sunucu IP adresi</h3>
<p class="mute sm" style="margin:0">Mağazalar ana alan adları (firma.com) için A kaydına bu adresi yazar. cPanel › sağ menü <b>Paylaşılan IP Adresi</b> bölümünde görünür.</p>
<form data-form="srvip45" class="row"><input name="ip" value="${esc(P.serverIp||'')}" placeholder="ör. 185.123.45.67" inputmode="decimal" style="flex:1 1 200px" aria-label="Sunucu IP adresi"><button class="btn pri">Kaydet</button></form>
<div class="note sm"><b>Durumlar:</b> <i>DNS bekleniyor</i> → satıcının kayıtları eksik/hatalı. <i>Sunucuya tanımlanıyor</i> → DNS doğru; alan adı cPanel'e alias olarak eklenmeli (Supabase'de cPanel API anahtarı tanımlıysa otomatik eklenir; değilse cPanel › <b>Alan Adları › Oluştur</b> ile alan adını ana sitenin aynı klasörüne ekleyin). <i>SSL hazırlanıyor</i> → AutoSSL sertifikası bekleniyor.</div></section></div>
<div class="col" style="grid-column:span 2"><section class="card">${L===null?'<p class="mute">Yükleniyor…</p>':L.length?`<table class="tbl stack"><thead><tr><th>Mağaza</th><th>Alan adı</th><th>Durum</th><th>Son kontrol</th><th></th></tr></thead><tbody>${rows}</tbody></table>`:`<div class="empty">${IC.globe||IC.link}<p>Henüz özel alan adı bağlanmadı.</p></div>`}</section></div></div>`}
F.srvip45=f=>{const ip=String(new FormData(f).get('ip')||'').trim();if(ip&&!/^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)$/.test(ip)){toast('Geçerli bir IPv4 adresi yazın (ör. 185.123.45.67).','err');return}
 DB.platform=DB.platform||{};DB.platform.serverIp=ip||undefined;IP45=null;IP45p=null;save();render();toast(ip?'Sunucu IP adresi kaydedildi.':'Sunucu IP adresi kaldırıldı; mağaza alt alan adının IP\'si kullanılacak.')};
A.sadchk45=async(v,a)=>{if(a){a.disabled=true;a.innerHTML='<span class="spin"></span>'}
 try{if(sbOn()){await domFn45('check',v,'a');SAD45.list=null}else{const t=DB.tenants[v];const D=dn45(t);const r=await dnsCheck45(t);Object.assign(D,{checks:{...r.checks},found:r.found,checkedAt:Date.now(),tries:(D.tries||0)+1,msg:r.ok?'':r.probs.join(' '),status:r.ok?'active':'dns'});save()}toast('Kontrol tamamlandı.')}
 catch(e){toast(e.message,'err')}finally{render()}};
{const st=A.satab;if(st)A.satab=function(v){if(v==='alanadi')SAD45.list=null;return st.apply(this,arguments)}}

/* ---------------- 2. SÜPER YÖNETİCİ: MÜŞTERİ EKLE ---------------- */
{const ss=saStores;saStores=function(){const h=ss.apply(this,arguments);return h.replace('<p class="mute">Kayıtlı tüm vergi mükellefi işletmeler. Kalan gün anlık hesaplanır.</p></div>',
 '<p class="mute">Kayıtlı tüm vergi mükellefi işletmeler. Kalan gün anlık hesaplanır.</p><button class="btn pri" data-act="sanew45">'+IC.plus+' Müşteri ekle</button></div>')}}
const pw45=()=>{const a='abcdefghjkmnpqrstuvwxyz',A='ABCDEFGHJKLMNPQRSTUVWXYZ',n='23456789';const r=new Uint32Array(10);crypto.getRandomValues(r);const all=a+A+n;let s=A[r[0]%A.length]+a[r[1]%a.length]+n[r[2]%n.length];for(let i=3;i<10;i++)s+=all[r[i]%all.length];return s};
A.sanew45=()=>{const P=PLANS;openModal(`<div class="mh"><div><h3>Müşteri ekle</h3><small class="mute">Mağaza sahibi hesabı ve mağaza birlikte açılır. Hesap e-posta doğrulaması gerektirmez.</small></div><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div>
<form data-form="sanew45" style="display:grid;gap:14px" autocomplete="off">
<div class="g3 p29r"><label class="f"><span>İşletme türü</span><select name="type"><option value="ltd">Limited Şirket (VKN)</option><option value="as">Anonim Şirket (VKN)</option><option value="sahis">Şahıs İşletmesi (TCKN)</option></select></label>
<label class="f"><span>VKN / TCKN</span><input name="taxId" inputmode="numeric" maxlength="11" required></label><label class="f"><span>Vergi dairesi</span><input name="office" required></label></div>
<label class="f"><span>Ticari unvan / Ad Soyad</span><input name="title" maxlength="160" required></label>
<div class="g3 p29r"><label class="f"><span>Yetkili ad soyad</span><input name="owner" maxlength="80" required></label><label class="f"><span>E-posta (giriş adresi)</span><input name="email" type="email" required></label><label class="f"><span>Telefon</span><input name="phone" type="tel" placeholder="05xx xxx xx xx" required></label></div>
<label class="f"><span>Fatura adresi</span><input name="address" maxlength="250" required></label>
<div class="g3 p29r"><label class="f"><span>Mağaza adresi</span><div class="slugin"><input name="slug" maxlength="30" pattern="[a-z0-9-]+" required><span>.${DOMAIN}</span></div></label>
<label class="f"><span>Paket</span><select name="plan">${P.map(p=>`<option value="${p.id}" ${p.id==='pro'?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label><label class="f"><span>Dönem</span><select name="cycle"><option value="yillik">Yıllık</option><option value="aylik">Aylık</option></select></label></div>
<div class="g2"><label class="f"><span>Başlangıç durumu</span><select name="mode"><option value="trial">${trialDays()} günlük deneme</option><option value="active">Aktif abonelik (ödeme alındı / hediye)</option></select></label><label class="f"><span>Abonelik bitişi (aktif seçilirse)</span><input name="until" type="date"></label></div>
<div class="g2"><label class="f"><span>Geçici şifre</span><div class="row"><input name="password" value="${pw45()}" minlength="8" required style="flex:1"><button type="button" class="btn ghost sm" data-act="sapw45">Yenile</button></div></label>
<label class="row sm" style="align-self:end;font-weight:600;gap:8px"><input type="checkbox" name="notify" value="1" checked> Müşteriye "mağazanız açıldı" e-postası gönder (şifre e-postada yer almaz)</label></div>
<div id="sanew45e" class="errs"></div>
<div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" data-act="close">Vazgeç</button><button class="btn pri">Müşteriyi ve mağazayı oluştur</button></div></form>`,'wide')};
A.sapw45=()=>{const i=document.querySelector('form[data-form=sanew45] input[name=password]');if(i)i.value=pw45()};
F.sanew45=async f=>{const fd=Object.fromEntries(new FormData(f));const S=k=>String(fd[k]||'').trim();const E=[];const id=S('taxId').replace(/\D/g,'');
 if(fd.type==='sahis'?!tcknOk(id):!vknOk(id))E.push(fd.type==='sahis'?'Geçerli bir TCKN girin (11 hane).':'Geçerli bir VKN girin (10 hane).');
 if(S('title').length<3)E.push('Unvanı girin.');if(S('office').length<2)E.push('Vergi dairesini girin.');if(S('owner').split(/\s+/).length<2)E.push('Yetkilinin adını ve soyadını girin.');
 if(!EMAIL.test(S('email')))E.push('Geçerli bir e-posta girin.');if(S('phone').replace(/\D/g,'').length<10)E.push('Telefon numarasını girin.');if(S('address').length<8)E.push('Fatura adresini girin.');
 const slug=S('slug').toLowerCase();const ss=slugState(slug);if(!ss.ok)E.push(ss.msg||'Mağaza adresini kontrol edin.');if(!pwOk(S('password')))E.push('Şifre en az 8 karakter olmalı, harf ve rakam içermeli.');
 if(fd.mode==='active'&&fd.until&&Date.parse(fd.until)<Date.now())E.push('Abonelik bitişi bugünden sonra olmalı.');
 const eb=$('#sanew45e');if(E.length){eb.innerHTML=E.map(e=>`<div>${esc(e)}</div>`).join('');return}eb.innerHTML='';
 const b=f.querySelector('button.btn.pri');b.disabled=true;b.innerHTML='<span class="spin"></span> Oluşturuluyor…';
 const W={...newDraft(),type:fd.type,taxId:id,tc:fd.type==='sahis'?id:'',office:S('office'),title:S('title'),owner:S('owner'),email:S('email').toLowerCase(),phone:S('phone'),address:S('address'),adres:S('address'),slug,plan:fd.plan,cycle:fd.cycle,mode:fd.mode==='active'?'buy':'trial',iban:'TR000000000000000000000000'};
 const until=fd.mode==='active'?(fd.until?Date.parse(fd.until+'T23:59:00'):Date.now()+(fd.cycle==='yillik'?365:30)*DAY):null;
 try{if(sbOn()){const keep={...DB.tenants},ks=DB.session;const t0=createTenant({...W,mode:'trial'});delete DB.tenants[t0.slug];Object.assign(DB.tenants,keep);DB.session=ks;
   t0.products=[];t0.orders=[];t0.customers=[];t0.domainSetup='pending';t0.settings.pay={havale:false,kapida:false,kapidaFee:0};delete t0.owner;if(fd.mode==='active')t0.trial=false;const{pub,priv}=splitTenant(t0);
   const r=await sbReq('/functions/v1/kayit',{ctx:'a',method:'POST',body:{action:'admin_create',email:W.email,password:S('password'),name:W.owner,phone:W.phone,slug,tax_id:id,pub,priv,plan:fd.plan,cycle:fd.cycle,mode:fd.mode,until:until?new Date(until).toISOString():null,notify:!!fd.notify}});
   closeModal();toast(`${W.title} eklendi: ${slug}.${DOMAIN}${r.mailed?' · bilgilendirme e-postası gönderildi':''}`);try{await sbLoadAdmin()}catch(e){}render()}
  else{const keep=DB.session;const t=createTenant(W);DB.session=keep;t.owner={pass:await phash('own:'+S('password')),at:Date.now()};
   if(fd.mode==='active'){t.trial=false;t.plan.renew=until}else{t.trial=true;t.plan.renew=Date.now()+trialDays()*DAY}t.domainSetup='pending';t.addedByAdmin=Date.now();
   ledger(t.slug,'manuel',0,`Süper yönetici tarafından eklendi · ${fd.mode==='active'?'aktif abonelik':'deneme'}`);save();closeModal();render();toast(`${W.title} eklendi: ${t.slug}.${DOMAIN}`)}}
 catch(e){b.disabled=false;b.textContent='Müşteriyi ve mağazayı oluştur';eb.innerHTML=`<div>${esc(e.message)}</div>`}};

IC.clip45=ic('<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>');
IC.upload45=ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>');
IC.image45=ic('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>');
/* ---------------- 3. PLATFORM DESTEĞİ: dosya eki, talep/öneri, müşteri bilgisi ---------------- */
if(!TKCAT.includes('Talep / Öneri'))TKCAT.splice(Math.max(0,TKCAT.indexOf('Diğer')),0,'Talep / Öneri');
const ATT45={new:[],reply:[]};const FMAX45=3,FSIZE45=3*1024*1024;
const fsz45=n=>n>1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB';
const attInput45=(k)=>`<div class="att45"><label class="att45-b">${IC.upload45}<span>Dosya ekle</span><input type="file" data-ch="att45" data-v="${k}" multiple accept="image/png,image/jpeg,image/webp,application/pdf"></label><small class="mute">Ekran görüntüsü (PNG, JPG, WebP) veya PDF · en fazla ${FMAX45} dosya, her biri 3 MB</small><ul class="att45-l" id="att45-${k}">${attList45(k)}</ul></div>`;
function attList45(k){return ATT45[k].map((f,i)=>`<li>${f.mime==='application/pdf'?(IC.doc||''):`<img src="data:${f.mime};base64,${f.data}" alt="">`}<span>${esc(f.name)}<small>${fsz45(f.size)}</small></span><button type="button" class="ib" data-act="att45rm" data-v="${k}|${i}" aria-label="Kaldır">${IC.x}</button></li>`).join('')}
const rdURL45=file=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(new Error('Dosya okunamadı'));r.readAsDataURL(file)});
C.att45=async el=>{const k=el.dataset.v;const files=[...el.files];el.value='';
 for(const file of files){if(ATT45[k].length>=FMAX45){toast(`En fazla ${FMAX45} dosya ekleyebilirsiniz.`,'err');break}
  const ok=['image/png','image/jpeg','image/webp','application/pdf'].includes(file.type);if(!ok){toast(`${file.name}: yalnızca PNG, JPG, WebP veya PDF eklenebilir.`,'err');continue}
  try{let url=await rdURL45(file),mime=file.type;
   if(mime!=='application/pdf'){const w=await toWebp(url,1800);if(w&&w.startsWith('data:image/webp')){url=w;mime='image/webp'}}
   const data=url.split(',')[1]||'';const size=Math.floor(data.length*3/4);
   if(mime==='application/pdf'&&!data.startsWith('JVBER')){toast(`${file.name}: geçerli bir PDF değil.`,'err');continue}
   const lim=sbOn()?FSIZE45:1.5*1024*1024;if(size>lim){toast(`${file.name}: ${sbOn()?'3 MB':'önizlemede 1,5 MB'} sınırını aşıyor.`,'err');continue}
   ATT45[k].push({name:file.name.replace(/[^\w .()-ğüşöçıİĞÜŞÖÇ]/g,'').slice(0,150)||'dosya',mime,size,data})}catch(e){toast(e.message,'err')}}
 const ul=document.getElementById('att45-'+k);if(ul)ul.innerHTML=attList45(k)};
A.att45rm=v=>{const[k,i]=v.split('|');ATT45[k].splice(+i,1);const ul=document.getElementById('att45-'+k);if(ul)ul.innerHTML=attList45(k)};
async function attUpload45(tk,list,role){const out=[];for(const f of list){
  if(sbOn()){const t=DB.tenants[tk.slug];const sid=t&&t._sb&&t._sb.id;if(!sid)throw new Error('Mağaza bilgisi bulunamadı.');
   const r=await SB.rest('ticket_files',{ctx:role==='admin'?'a':'o',method:'POST',body:{ticket_id:tk.id,store_id:sid,name:f.name,mime:f.mime,size:f.size,data:f.data,by_admin:role==='admin'},headers:{Prefer:'return=representation'}});
   out.push({id:(r&&r[0]&&r[0].id)||uid(),name:f.name,mime:f.mime,size:f.size})}
  else{const id=uid();DB.files45=DB.files45||{};DB.files45[id]={name:f.name,mime:f.mime,data:f.data};out.push({id,name:f.name,mime:f.mime,size:f.size})}}return out}
A.att45open=async v=>{const[id,role]=v.split('|');try{let f;
  if(sbOn()){const r=await SB.rest(`ticket_files?select=name,mime,data&id=eq.${encodeURIComponent(id)}`,{ctx:role==='admin'?'a':'o'});f=r&&r[0]}else f=(DB.files45||{})[id];
  if(!f)throw new Error('Dosya bulunamadı.');const bin=atob(f.data);const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  const url=URL.createObjectURL(new Blob([u8],{type:f.mime}));const w=window.open(url,'_blank','noopener');if(!w){const a=document.createElement('a');a.href=url;a.download=f.name;document.body.appendChild(a);a.click();a.remove()}setTimeout(()=>URL.revokeObjectURL(url),60000)}
 catch(e){toast(e.message,'err')}};
const filesHtml45=(fs,role)=>fs&&fs.length?`<div class="tmf45">${fs.map(f=>`<button type="button" class="tmf45-i" data-act="att45open" data-v="${esc(f.id)}|${role}">${f.mime==='application/pdf'?(IC.doc||''):IC.image45}<span>${esc(f.name)}</span><small>${fsz45(f.size||0)}</small></button>`).join('')}</div>`:'';
function who45(tk){const t=DB.tenants[tk.slug],w=tk.who||{},c=t&&t.company||{};return{title:c.title||w.title||tk.slug,owner:c.owner||w.owner||'',email:c.email||(t&&t._sb&&t._sb.owner_email)||w.email||'',phone:c.phone||w.phone||'',slug:tk.slug,plan:t?planOf(t).name:(w.plan||''),tax:c.taxId?`${TYPES[c.type]?TYPES[c.type].id:'VKN'} ${c.taxId}`:(w.tax||'')}}
/* talep formu: öncelik kaldırıldı, dosya eki eklendi */
{const td=tDestek;tDestek=function(t){let h=td.apply(this,arguments);
 h=h.replace(/<label class="f"><span>Öncelik<\/span><select name="prio">[\s\S]*?<\/select><\/label>/,'');
 h=h.replace(/(<label class="f"><span>Açıklama<\/span><textarea name="text" rows="4" required><\/textarea><\/label>)/,`$1${attInput45('new')}`);
 return h}}
F.tknew=async f=>{const t=T(),fd=Object.fromEntries(new FormData(f));const s=String(fd.subject||'').trim(),x=String(fd.text||'').trim();if(s.length<4||x.length<10){toast('Konu ve en az 10 karakterlik açıklama girin.','err');return}
 const b=f.querySelector('button.btn.pri');if(b){b.disabled=true;b.innerHTML='<span class="spin"></span> Gönderiliyor…'}
 DB.tickets=DB.tickets||[];DB.tkSeq=(DB.tkSeq||1000)+1;const now=Date.now(),c=t.company;
 const tk={id:uid(),no:'T-'+DB.tkSeq,slug:t.slug,subject:s,cat:TKCAT.includes(fd.cat)?fd.cat:'Diğer',status:'acik',msgs:[{from:'merchant',text:x,at:now}],created:now,updated:now,unreadA:true,unreadM:false,
  who:{title:c.title,owner:c.owner,email:c.email||(t._sb&&t._sb.owner_email)||'',phone:c.phone,plan:planOf(t).name,tax:`${TYPES[c.type]?TYPES[c.type].id:'VKN'} ${c.taxId}`}};
 try{if(ATT45.new.length){tk.msgs[0].files=await attUpload45(tk,ATT45.new,'merchant');ATT45.new=[]}
  DB.tickets.unshift(tk);save();render();toast(`Talebiniz ${tk.no} numarasıyla platform ekibine iletildi.`)}
 catch(e){if(b){b.disabled=false;b.textContent='Talebi gönder'}DB.tkSeq--;toast('Dosya yüklenemedi: '+e.message,'err')}};
F.tkreply=async f=>{const fd=Object.fromEntries(new FormData(f));const tk=(DB.tickets||[]).find(k=>k.id===fd.id);const x=String(fd.text||'').trim();if(!tk||(!x&&!ATT45.reply.length))return;if(fd.role==='admin'&&!SA.on)return;const now=Date.now();
 const b=f.querySelector('button.btn.pri');if(b){b.disabled=true;b.innerHTML='<span class="spin"></span>'}
 let files=[];try{if(ATT45.reply.length){files=await attUpload45(tk,ATT45.reply,fd.role);ATT45.reply=[]}}catch(e){if(b){b.disabled=false;b.textContent='Gönder'}toast('Dosya yüklenemedi: '+e.message,'err');return}
 const m={from:fd.role,text:x||'(dosya eklendi)',at:now};if(files.length)m.files=files;tk.msgs.push(m);tk.updated=now;
 if(fd.role==='admin'){tk.status=fd.status||'yanit';tk.unreadM=true;tk.unreadA=false}else{tk.status='acik';tk.unreadA=true}save();render();openTicket(tk.id,fd.role);toast(fd.role==='admin'?'Yanıt mağaza paneline iletildi.':'Mesajınız iletildi.')};
/* talep penceresi: müşteri kartı, ekler, öncelik yok */
{const tt=ticketThread;ticketThread=function(tk,role){ATT45.reply=[];let h=tt.apply(this,arguments);const w=who45(tk);
 h=h.replace(/ · öncelik [^·<]*?(?= ·)/,'');
 if(role==='admin')h=h.replace(/(<\/div><button class="ib" data-act="close")/,`$1`).replace('<div class="thread">',`<div class="cust45"><div><small>Müşteri</small><b>${esc(w.title)}</b><span>${esc(w.owner)}${w.tax?' · '+esc(w.tax):''}</span></div><div><small>İletişim</small><span>${w.email?`<a href="mailto:${esc(w.email)}">${esc(w.email)}</a>`:'—'}</span><span>${esc(w.phone||'')}</span></div><div><small>Mağaza</small><span>${esc(w.slug)}.${DOMAIN}</span><span>${esc(w.plan)}</span></div>${DB.tenants[tk.slug]?`<button type="button" class="btn sm ghost" data-act="sastore" data-v="${esc(tk.slug)}">Mağaza kartı</button>`:''}</div><div class="thread">`);
 let i=0;h=h.replace(/<div class="tm( ?adm2| )?">([\s\S]*?)<\/div>(?=<div class="tm|<\/div>)/g,(m0,a,inner)=>{const msg=tk.msgs[i++];return `<div class="tm${a||''}">${inner}${filesHtml45(msg&&msg.files,role)}</div>`});
 h=h.replace(/(<textarea name="text" rows="3")( required)?(><\/textarea><\/label>)/,`$1$3${attInput45('reply')}`);return h}}
/* süper yönetici destek listesi: müşteri bilgisi, öncelik yok */
saTickets=function(){const f=ui.satf||'';const L=(DB.tickets||[]).filter(k=>!f||k.status===f).sort((a,b)=>(a.status==='acik'?0:1)-(b.status==='acik'?0:1)||b.updated-a.updated);
 return `<div class="hd2"><h2>Destek talepleri</h2><p class="mute">Mağaza sahiplerinin platforma açtığı talepler. Yanıtlarınız mağaza panelinde anında görünür.</p></div>
<div class="card" style="display:grid;gap:14px"><div class="chips">${[['','Tümü'],...Object.entries(TKST)].map(([k,n])=>`<button class="${f===k?'on':''}" data-act="satf" data-v="${k}">${n}<b>${(DB.tickets||[]).filter(x=>!k||x.status===k).length}</b></button>`).join('')}</div>
${L.length?`<table class="tbl stack click"><thead><tr><th>Talep</th><th>Müşteri</th><th>İletişim</th><th>Kategori</th><th>Durum</th><th>Güncelleme</th></tr></thead><tbody>${L.map(k=>{const w=who45(k);const nf=(k.msgs||[]).reduce((s,m)=>s+((m.files||[]).length),0);return `<tr data-act="satk" data-v="${k.id}" tabindex="0"><td><b>${esc(k.no)}</b> ${esc(k.subject)}${k.unreadA?' <span class="pill st-yeni">Yeni mesaj</span>':''}${nf?`<small class="mute d">${IC.clip45} ${nf} ek</small>`:''}</td><td><b>${esc(w.title)}</b><small class="mute d">${esc(w.owner)} · ${esc(w.slug)}.${DOMAIN}</small></td><td>${esc(w.email||'—')}<small class="mute d">${esc(w.phone||'')}</small></td><td>${esc(k.cat)}</td><td>${tkPill(k.status)}</td><td>${fdt(k.updated)}</td></tr>`}).join('')}</tbody></table>`:`<div class="empty">${IC.chat}<p>Talep yok.</p></div>`}</div>`};
