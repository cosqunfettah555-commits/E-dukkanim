/* ================= v27: kısa kayıt formu · paket izinleri · yalnızca kartla güvenli ödeme · e-posta doğrulama · il/ilçe · marka logoları ================= */

/* ---------- 1) Paketler: ekleme/silme ve izin matrisi ---------- */
const PFEATS=[['domain','Kendi alan adını bağlama'],['market','Trendyol / Hepsiburada entegrasyonu'],['efat','e-Fatura / e-Arşiv entegrasyonları'],['seo','Ürün bazlı SEO yeterlilik skoru'],['premium','Premium temaları ücretsiz kullanma'],['ticket','Destek talebi (ticket)'],['reports','Raporlar sayfası'],['loyalty','Puan toplama / harcama sistemi']];
const PFDEF={baslangic:{domain:false,market:false,efat:true,seo:true,premium:false,ticket:true,reports:false,loyalty:false},pro:{domain:true,market:true,efat:true,seo:true,premium:false,ticket:true,reports:true,loyalty:true},kurumsal:{domain:true,market:true,efat:true,seo:true,premium:true,ticket:true,reports:true,loyalty:true}};
applyPlanCfg=function(){const C=(DB.platform||{}).planCfg;const src=Array.isArray(C)&&C.length?C:PLAN_DEF;const out=[];
 for(const c of src){const d=PLAN_DEF.find(x=>x.id===c.id)||{};const fd=PFDEF[c.id]||PFDEF.baslangic;const m=+c.m||+d.m||0;const lim=c.limit===undefined?d.limit:+c.limit;
  const p={id:c.id,name:c.name||d.name||c.id,d:c.d??d.d??'',m,y:+c.y||Math.round(m*10),f:Array.isArray(c.f)&&c.f.length?c.f:(d.f||[]),limit:lim>0?lim:Infinity,pop:!!(c.pop===undefined?d.pop:c.pop),badge:c.badge||'En çok tercih edilen'};
  for(const[k]of PFEATS)p[k]=c[k]===undefined?(d[k]!==undefined?!!d[k]:!!fd[k]):!!c[k];out.push(p)}
 PLANS.splice(0,PLANS.length,...out)};
applyPlanCfg();
{const r0=render;let sig='';render=function(){const s=JSON.stringify((DB.platform||{}).planCfg||null);if(s!==sig){sig=s;applyPlanCfg()}return r0.apply(this,arguments)}}
/* deneme süresinde kendi alan adı yok; ek özellik "alanadi" ile açılabilir */
{const po=planOf;planOf=function(t){const p=po.apply(this,arguments);if(t&&t.trial&&!(t.extras||[]).includes('alanadi'))return{...p,domain:false};return p}}
const PF=(t,k)=>!!(t&&(t.isDemo||planOf(t)[k]));
{const to=themeOwned;themeOwned=(t,id)=>to(t,id)||(!!t&&planOf(t).premium&&!!THEMES.find(x=>x.id===id))}
let PLX=null;/* düzenleme taslağı */
saPlans=function(){if(!PLX)PLX=PLANS.map(p=>({...p,f:[...p.f]}));const used=id=>Object.values(DB.tenants||{}).filter(t=>t.plan&&t.plan.id===id&&!t.isDemo).length;
 return `<div class="hd2"><h2>Paketler, fiyatlar ve izinler</h2><p class="mute">Ana sayfadaki, mağaza açma adımlarındaki ve satın alma ekranındaki paketler buradan beslenir. Fiyatlar KDV hariçtir; tahsilatta sunucu bu fiyatları kullanır. En fazla 6 paket tanımlayabilirsiniz.</p></div>
<form data-form="saplans" class="plned">${PLX.map((p,i)=>`<section class="card pe"><div class="row between" style="gap:10px;flex-wrap:wrap"><h3 style="margin:0">${i+1}. paket <small class="mute">(${esc(p.id)})</small></h3><div class="row" style="gap:12px"><label class="row sm"><input type="radio" name="pop" value="${esc(p.id)}" ${p.pop?'checked':''}> Öne çıkan</label>${PLX.length>1?`<button type="button" class="btn sm ghost" data-act="pldel" data-v="${esc(p.id)}">${IC.trash} Sil</button>`:''}</div></div>
${used(p.id)?`<p class="note sm" style="margin:0">Bu pakette ${used(p.id)} mağaza var.</p>`:''}
<div class="g3"><label class="f"><span>Paket adı</span><input name="${p.id}.name" value="${esc(p.name)}" maxlength="30" data-in="plx" data-id="${esc(p.id)}" data-k="name"></label><label class="f"><span>Aylık fiyat (₺, KDV hariç)</span><input name="${p.id}.m" inputmode="decimal" value="${p.m||''}"></label><label class="f"><span>Yıllık fiyat (₺, KDV hariç)</span><input name="${p.id}.y" inputmode="decimal" value="${p.y||''}"></label></div>
<label class="f"><span>Kısa açıklama</span><input name="${p.id}.d" value="${esc(p.d||'')}" maxlength="90"></label>
<div class="plim"><span class="pl-l">Ürün limiti</span><input name="${p.id}.limit" inputmode="numeric" value="${p.limit===Infinity?'':p.limit}" ${p.limit===Infinity?'disabled':''} aria-label="Ürün limiti" placeholder="ör. 500"><label class="row sm"><input type="checkbox" name="${p.id}.inf" value="1" ${p.limit===Infinity?'checked':''} data-ch="plinf" data-id="${esc(p.id)}"> Sınırsız ürün</label></div>
<fieldset class="pperm"><legend>Bu pakette açık olan özellikler</legend>${PFEATS.map(([k,n])=>`<label class="psw"><input type="checkbox" name="${p.id}.${k}" value="1" ${p[k]?'checked':''}><span>${n}</span></label>`).join('')}</fieldset>
<label class="f"><span>Paket kartında görünen özellik listesi (her satır bir madde)</span><textarea name="${p.id}.f" rows="4">${esc((p.f||[]).join('\n'))}</textarea></label></section>`).join('')}
<div id="pleerr" class="errs"></div><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost" data-act="pladd" ${PLX.length>=6?'disabled':''}>${IC.plus} Paket ekle</button><button class="btn pri">Paketleri kaydet ve yayınla</button><button type="button" class="btn ghost" data-act="plreset">Varsayılanlara dön</button></div></form>
<section class="card"><h3 style="margin-top:0">Önizleme (ana sayfadaki görünüm)</h3>${pricing('home',null,ui.hc||'yillik')}</section>`};
const plxSync=()=>{const f=$('form[data-form=saplans]');if(!f||!PLX)return;const fd=new FormData(f);for(const p of PLX){const g=k=>fd.get(p.id+'.'+k);if(g('name')!==null)p.name=String(g('name'));p.m=g('m')??p.m;p.y=g('y')??p.y;p.d=g('d')??p.d;const inf=!!g('inf');p.limit=inf?Infinity:(g('limit')!==null?g('limit'):p.limit);for(const[k]of PFEATS)p[k]=!!g(k);if(g('f')!==null)p.f=String(g('f')).split('\n');p.pop=fd.get('pop')===p.id}};
A.pladd=()=>{plxSync();if(PLX.length>=6)return;let n=PLX.length+1,id='paket'+n;while(PLX.some(p=>p.id===id))id='paket'+(++n);PLX.push({id,name:'Yeni paket',d:'',m:'',y:'',limit:1000,f:['1.000 ürün'],pop:false,...PFDEF.pro,domain:false,market:false});render();setTimeout(()=>{const s=[...document.querySelectorAll('.pe')].pop();if(s)s.scrollIntoView({behavior:'smooth',block:'center'})},50)};
A.pldel=v=>{plxSync();const n=Object.values(DB.tenants||{}).filter(t=>t.plan&&t.plan.id===v&&!t.isDemo).length;if(!confirm(n?`Bu pakette ${n} mağaza var. Paketi silerseniz bu mağazalar mevcut paketleriyle çalışmaya devam eder ama yeni satış yapılamaz. Silinsin mi?`:'Paket silinsin mi? (Kaydet’e bastığınızda uygulanır)'))return;PLX=PLX.filter(p=>p.id!==v);render()};
C.plinf=el=>{const i=el.form.querySelector(`[name="${el.dataset.id}.limit"]`);if(i){i.disabled=el.checked;if(!el.checked&&!i.value)i.value='1000'}};
I.plx=()=>{};
F.saplans=f=>{plxSync();const E=[],cfg=[];const num=v=>parseFloat(String(v??'').replace(/\./g,'').replace(',','.'));
 for(const p of PLX){const m=num(p.m),y=num(p.y),name=String(p.name||'').trim(),F0=(p.f||[]).map(x=>String(x).trim()).filter(Boolean);const lim=p.limit===Infinity?0:parseInt(p.limit,10);
  if(name.length<2)E.push(`${p.id}: paket adı boş olamaz.`);if(!(m>0))E.push(`${name||p.id}: aylık fiyat girin.`);if(!(y>0))E.push(`${name||p.id}: yıllık fiyat girin.`);if(p.limit!==Infinity&&!(lim>0))E.push(`${name||p.id}: ürün limiti girin veya “Sınırsız ürün”ü işaretleyin.`);if(!F0.length)E.push(`${name||p.id}: en az bir özellik maddesi yazın.`);
  const c={id:p.id,name,d:String(p.d||'').trim(),m:Math.round(m*100)/100,y:Math.round(y*100)/100,limit:p.limit===Infinity?0:lim,f:F0.slice(0,12),pop:!!p.pop};for(const[k]of PFEATS)c[k]=!!p[k];cfg.push(c)}
 if(new Set(cfg.map(c=>trLow(c.name))).size<cfg.length)E.push('Paket adları birbirinden farklı olmalı.');
 if(E.length){$('#pleerr').innerHTML=E.map(e=>`<div>${esc(e)}</div>`).join('');return}
 DB.platform=DB.platform||{};DB.platform.planCfg=cfg;DB.platform.plans=Object.fromEntries(cfg.map(c=>[c.id,c.m]));applyPlanCfg();PLX=null;save();render();toast('Paketler ve izinler kaydedildi; ana sayfa ve kayıt ekranları güncellendi.')};
{const pr=A.plreset;A.plreset=()=>{PLX=null;pr()}}
{const st=A.satab;if(st)A.satab=v=>{if(v!=='paketler')PLX=null;return st(v)}}
/* izin kapıları: raporlar, destek, e-fatura, SEO */
const upsell=(t,ttl,txt)=>`<div class="hd2"><h2>${ttl}</h2></div><section class="card upsell"><div class="upi">${IC.lock}</div><div><h3>${ttl} paketinizde yer almıyor</h3><p class="mute">${txt}</p><button class="btn pri" data-act="tab" data-v="hesap">Paketleri incele</button></div></section>`;
{const tr=tRapor;tRapor=function(t){return PF(t,'reports')?tr.apply(this,arguments):upsell(t,'Raporlar','Sepete ekleme, dönüşüm ve ürün performansı raporlarını görmek için bu özelliği içeren bir pakete geçin.')}}
{const td=tDestek;tDestek=function(t){return PF(t,'ticket')?td.apply(this,arguments):upsell(t,'Platform Desteği','Destek talebi (ticket) açabilmek için bu özelliği içeren bir pakete geçin. Acil durumlar için ana sitemizdeki iletişim bilgilerini kullanabilirsiniz.')}}
const EFAT=new Set(['parasut','bizimhesap',...(typeof XINV!=='undefined'?XINV.map(x=>x.id):[])]);
{const ic=icard;icard=function(t,g,it,locked){return ic.call(this,t,g,it,locked||(EFAT.has(it.id)&&!PF(t,'efat')))}}
{const r0=render;render=function(){const x=r0.apply(this,arguments);const t=view()==='panel'?T():null;document.body.classList.toggle('pl-noseo',!!t&&!PF(t,'seo'));return x}}
{const tk=tKampanya;tKampanya=function(t){let h=tk.apply(this,arguments);if(PF(t,'loyalty'))return h;return h.replace(/<section class="card loyset"[\s\S]*?<\/section>(?![\s\S]*<section class="card loyset")/,`<section class="card loyset upsell"><div class="upi">${IC.lock}</div><div><h3>Puan sistemi paketinizde yer almıyor</h3><p class="mute">Müşterilerinize sipariş başına puan kazandırıp puanla ödeme almak için bu özelliği içeren bir pakete geçin.</p><button class="btn pri" data-act="tab" data-v="hesap">Paketleri incele</button></div></section>`)}}
/* ana sayfa karşılaştırma tablosu: tüm izinler */
{const lp=vHome;vHome=function(){let h=lp.apply(this,arguments);const cyc=ui.hc||'yillik';
 return h.replace(/<div class="lp-cmp"><table>[\s\S]*?<\/table><\/div>/,`<div class="lp-cmp"><table><thead><tr><th>Karşılaştırma</th>${PLANS.map(p=>`<th>${esc(p.name)}</th>`).join('')}</tr></thead><tbody>
<tr><td>Ürün limiti</td>${PLANS.map(p=>`<td>${p.limit===Infinity?'Sınırsız':p.limit.toLocaleString('tr-TR')}</td>`).join('')}</tr><tr><td>Alt alan adı (${esc(DOMAIN)})</td>${PLANS.map(()=>`<td>${IC.check}</td>`).join('')}</tr>
${PFEATS.map(([k,n])=>`<tr><td>${n}</td>${PLANS.map(p=>`<td>${p[k]?IC.check:'—'}</td>`).join('')}</tr>`).join('')}
<tr><td>${cyc==='yillik'?'Yıllık':'Aylık'} ücret</td>${PLANS.map(p=>`<td><b>${tl0(cyc==='yillik'?yr(p):p.m)}</b></td>`).join('')}</tr></tbody></table></div>`)}}

/* ---------- 2) Mağaza açma: 3 adım, kısa form ---------- */
const WMAP={1:1,2:1,3:1,4:2,5:3};
vWizard=function(){const W=ui.w;if(W.step===2||W.step===3)W.step=1;W.step=Math.min(5,Math.max(1,W.step|0||1));const S=['Şirket bilgileri','Paket seçimi','Kurulum'];const cur=WMAP[W.step];
 return `<div class="wz wz3"><aside class="wz-rail"><a href="#home" style="text-decoration:none;color:#fff">${brand()}</a><h2>Mağazanızı açın</h2><p class="mutew">Vergi mükellefi işletmeler için e-ticaret sitesi.</p>
<ol class="wsteps">${S.map((s,i)=>`<li class="${cur>i+1||W.created?'done':cur===i+1?'cur':''}"><span>${cur>i+1||W.created?IC.check:i+1}</span>${s}</li>`).join('')}</ol></aside>
<main class="wz-body"><div class="wz-in">${W.step===1?wCompany():W.step===4?w4():w5()}</div></main></div>`};
const wf=(k,label,attrs='',cls='',val)=>`<label class="f ${cls}"><span>${label}</span><input data-in="wc" data-k="${k}" value="${esc(val??ui.w[k]??'')}" ${attrs}></label>`;
function wCompany(){const W=ui.w,ty=W.type,sah=ty==='sahis',co=ty==='ltd'||ty==='as';const off=!ty;const dis=c=>c?'disabled':'';
 const il=W.il||'',ils=ilceler(il);
 return `<div class="wh"><span>Adım 1 / 3</span><h1>Şirket bilgileri</h1><p class="mute">Faturalarınız ve yasal sayfalarınız bu bilgilerle hazırlanır. Önce şirket türünüzü seçin.</p></div>
<section class="card wcs"><h3>Şirket türü</h3><div class="wtypes" role="radiogroup" aria-label="Şirket türü">${[['sahis','Şahıs işletmesi','T.C. kimlik no ile'],['ltd','Limited şirket','Vergi kimlik no ile'],['as','Anonim şirket','Vergi kimlik no ile']].map(([k,n,d])=>`<button type="button" class="wt ${ty===k?'on':''}" data-act="wtype2" data-v="${k}" role="radio" aria-checked="${ty===k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div></section>
<section class="card wcs ${off?'wcoff':''}"><h3>Kimlik ve vergi bilgileri</h3>${off?'<p class="mute sm wchint">Alanları doldurmak için önce şirket türünü seçin.</p>':''}
<div class="g2">${wf('ad','Ad',`${dis(off||co)} autocomplete="given-name"`)}${wf('soyad','Soyad',`${dis(off||co)} autocomplete="family-name"`)}
${wf('tc','T.C. kimlik no',`${dis(off||co)} inputmode="numeric" maxlength="11" autocomplete="off"`)}${wf('vkn','Vergi kimlik no (VKN)',`${dis(off||sah)} inputmode="numeric" maxlength="10" autocomplete="off"`)}
${wf('unvan','Ticari unvan',`${dis(off||sah)} placeholder="${sah?'Şahıs işletmelerinde ad soyad kullanılır':ty==='ltd'?'… Limited Şirketi':ty==='as'?'… Anonim Şirketi':''}"`,'span2')}</div></section>
<section class="card wcs ${off?'wcoff':''}"><h3>Adres ve vergi dairesi</h3><div class="g2">
<label class="f"><span>İl</span><select data-ch="wil" ${dis(off)}><option value="">İl seçin</option>${TR_ILLER.map(x=>`<option ${x===il?'selected':''}>${x}</option>`).join('')}</select></label>
<label class="f"><span>İlçe</span><select data-ch="wilce" ${dis(off||!il)}><option value="">${il?'İlçe seçin':'Önce il seçin'}</option>${ils.map(x=>`<option ${x===W.ilce?'selected':''}>${x}</option>`).join('')}</select></label>
<label class="f span2"><span>Vergi dairesi <small class="mute">(yazarak arayın)</small></span><input data-in="wc" data-k="office" list="wvd" value="${esc(W.office||'')}" ${dis(off||!il)} placeholder="${il?il+' vergi dairelerinde arayın':'Önce il seçin'}" autocomplete="off"><datalist id="wvd">${vdListesi(il).map(v=>`<option value="${esc(v)}">`).join('')}</datalist></label>
<label class="f span2"><span>Açık adres <small class="mute">(mahalle, cadde/sokak, no)</small></span><textarea data-in="wc" data-k="adres" rows="2" ${dis(off)} maxlength="250">${esc(W.adres||'')}</textarea></label></div></section>
<section class="card wcs ${off?'wcoff':''}"><h3>İletişim</h3><div class="g2">${wf('email','E-posta',`type="email" ${dis(off)} autocomplete="email"`)}${wf('phone','Cep telefonu',`type="tel" ${dis(off)} autocomplete="tel" placeholder="05xx xxx xx xx"`)}</div></section>
<div id="wcerr" class="errs"></div><div class="wnav"><a class="btn ghost" href="#home">← Vazgeç</a><button class="btn pri" id="wnext" data-act="wgo" data-v="4" ${ty?'':'disabled'}>Devam →</button></div>`}
A.wtype2=v=>{const W=ui.w;W.type=v;if(v==='sahis'){W.unvan='';W.vkn=''}else{W.ad='';W.soyad='';W.tc=''}saveDraft();render()};
I.wc=el=>{ui.w[el.dataset.k]=el.value;saveDraft()};
C.wil=el=>{const W=ui.w;W.il=el.value;W.ilce='';W.office='';saveDraft();render()};
C.wilce=el=>{ui.w.ilce=el.value;saveDraft()};
function wcValidate(){const W=ui.w,E=[],s=k=>String(W[k]||'').trim();if(!W.type)E.push('Şirket türünü seçin.');
 if(W.type==='sahis'){if(s('ad').length<2)E.push('Adınızı yazın.');if(s('soyad').length<2)E.push('Soyadınızı yazın.');if(!tcknOk(s('tc').replace(/\D/g,'')))E.push('T.C. kimlik numarası geçersiz (11 hane).')}
 else if(W.type){if(s('unvan').length<5)E.push('Ticari unvanı yazın.');if(!vknOk(s('vkn').replace(/\D/g,'')))E.push('Vergi kimlik numarası geçersiz (10 hane).')}
 if(!W.il)E.push('İl seçin.');if(!W.ilce)E.push('İlçe seçin.');if(s('office').length<2)E.push('Vergi dairesini seçin veya yazın.');if(s('adres').length<10)E.push('Açık adresi yazın (en az 10 karakter).');
 if(!EMAIL.test(s('email')))E.push('Geçerli bir e-posta yazın.');if(s('phone').replace(/\D/g,'').length<10)E.push('Cep telefonu numarası eksik.');return E}
{const wg=A.wgo;A.wgo=v=>{const W=ui.w;let n=+v;if(n===2||n===3)n=1;
 if(W.step===1&&n>1){const E=wcValidate();const b=$('#wcerr');if(E.length){if(b)b.innerHTML=E.map(e=>`<div>${esc(e)}</div>`).join('');b&&b.scrollIntoView({block:'center'});return}
  const sah=W.type==='sahis',s=k=>String(W[k]||'').trim();W.owner=sah?`${s('ad')} ${s('soyad')}`:s('unvan');W.title=sah?`${s('ad')} ${s('soyad')}`:s('unvan');W.taxId=(sah?s('tc'):s('vkn')).replace(/\D/g,'');
  W.address=`${s('adres')}, ${W.ilce} / ${W.il}`;W.city=W.il;W.ver={ok:true,since:'',form:true};W.doc=W.doc||{name:'',code:''};W.ibanRes=W.ibanRes||{ok:true};W.iban=W.iban||'';W.mersis=W.mersis||'';
  if(!W.slug||W.slugAuto!==false){W.slug=slugify(W.title)||'magazam'}W.step=4;saveDraft();render();window.scrollTo(0,0);return}
 if(n===1){W.step=1;saveDraft();render();window.scrollTo(0,0);return}return wg(String(n))}}
/* hızlı başlangıç formundan gelen bilgileri yeni alanlara taşı */
{const r0=render;render=function(){const W=ui.w;if(view()==='kayit'&&W&&W.taxId&&!W._mig){W._mig=1;if(W.type==='sahis'&&!W.tc)W.tc=W.taxId;if(W.type&&W.type!=='sahis'&&!W.vkn)W.vkn=W.taxId}return r0.apply(this,arguments)}}
/* adım başlıkları */
{const o4=w4;w4=function(){return o4.apply(this,arguments).replace('Adım 4 / 5','Adım 2 / 3').replace(/data-act="wgo" data-v="3"/g,'data-act="wgo" data-v="1"')}}
{const o5=w5;w5=function(){return o5.apply(this,arguments).replace('Adım 5 / 5','Adım 3 / 3')}}

/* ---------- 3) Paket satın alma: yalnızca kart, güvenli ödeme sayfası ---------- */
const provName=()=>{const c=payCfgP();return (GWS.find(g=>g.id===c.provider)||{}).n||'PayTR'};
/* kayıt sihirbazında satın alma */
{const o4=w4;w4=function(){let h=o4.apply(this,arguments);const W=ui.w;if(W.mode!=='buy')return h;const p=PLANS.find(x=>x.id===W.plan)||PLANS[0];const pr=(W.cycle==='yillik'?yr(p):p.m)*1.2;W.payM='kart';
 const on=!sbOn()||gwOn();
 h=h.replace(/<div class="wpm">[\s\S]*?<\/div>(?=<div class="g2 wpay">)/,'');
 h=h.replace(/(<div class="g2 wpay">[\s\S]*?<\/div>)(?:<div class="card"[^>]*>(?:(?!<div class="card")[\s\S])*?<\/div>)?<\/div>\s*<div id="wperr"/,(m,a)=>m);
 const card=`<div class="card wsecure"><h3 style="margin:0">${IC.lock} Kredi / banka kartı ile ödeme</h3><p class="mute sm" style="margin:0">${on?`Mağazanız kurulduktan sonra <b>${esc(provName())}</b> güvenli ödeme sayfasına yönlendirilirsiniz. Kart bilgileriniz sitemize girilmez; ödemenizi ${esc(provName())} ekranında tamamlarsınız.`:'Kartla ödeme altyapısı henüz etkin değil. Şimdilik ücretsiz denemeyle başlayabilirsiniz.'}</p><div class="row between"><span>Ödenecek tutar</span><b>${tl(pr)} <small class="mute">KDV dahil</small></b></div>${sbOn()?'':`<input type="hidden" id="wcn" value="${esc(W.owner||'Test Kart')}"><input type="hidden" id="wcc" value="5528790000000008"><input type="hidden" id="wce" value="12/30"><input type="hidden" id="wcv" value="123">`}</div>`;
 h=h.replace(/<div class="card" style="display:grid;gap:10px"><h3 style="margin:0"><svg(?:(?!<\/svg>)[\s\S])*<\/svg>\s*(?:Abonelik ödemesi|Havale \/ EFT ile ödeme)[\s\S]*?(?=<\/div>\s*<div id="wperr")/,card);
 h=h.replace(/<div class="insttbl">[\s\S]*?<\/div><\/div>/,'');
 h=h.replace(/(<button class="btn pink" id="wpaybtn" data-act="wpay")([^>]*)>[\s\S]*?<\/button>/,(m,a,b)=>`${a}${b} ${on?'':'disabled'}>${IC.lock} ${esc(provName())} ile güvenli ödeme yap · ${tl(pr)}</button>`);
 return h.replace('Ödeme bu prototipte alınmaz.','')}}
/* panelden paket satın alma */
A.buynow=v=>{const t=T();const[pid,cyc0]=String(v||'').split('|');const p=PLANS.find(x=>x.id===(pid||t.plan.id))||PLANS[0];const cyc=cyc0||ui.bc||t.plan.cycle||'yillik';const amt=cyc==='yillik'?yr(p):p.m;
 if(view()!=='panel'){ui.keepModal=true;location.hash='panel'}const on=!sbOn()||gwOn();
 openModal(`<div class="mh"><h3>${esc(p.name)} paketini satın al</h3><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div>
<div class="box" style="display:grid;gap:6px"><div class="row between"><span>Paket</span><b>${esc(p.name)} · ${cyc==='yillik'?'yıllık':'aylık'}</b></div><div class="row between"><span>Tutar</span><b>${tl(amt)} + KDV = ${tl(amt*1.2)}</b></div><div class="row between"><span>Fatura</span><b>${esc(t.company.title)}</b></div></div>
<form data-form="buy" style="display:grid;gap:12px;margin-top:14px"><input type="hidden" name="plan" value="${p.id}"><input type="hidden" name="cycle" value="${cyc}"><input type="hidden" name="m" value="kart">
<div class="opt on buycard"><span class="bc-i">${IC.card2}</span><span><b>Kredi / banka kartı</b><small class="d mute">${on?`Ödemenizi ${esc(provName())} güvenli ödeme sayfasında tamamlarsınız. Kart bilgileriniz sitemize girilmez.`:'Kartla ödeme altyapısı henüz etkin değil; lütfen daha sonra tekrar deneyin.'}</small></span></div>
<div id="buyerr" class="errs"></div><div class="row" style="justify-content:flex-end;gap:8px"><button type="button" class="btn ghost" data-act="close">Vazgeç</button><button class="btn pri" ${on?'':'disabled'}>${IC.lock} ${esc(provName())} ile güvenli ödeme yap · ${tl(amt*1.2)}</button></div></form>`)};
{const fb=F.buy;F.buy=async f=>{const t=T(),fd=Object.fromEntries(new FormData(f));if(sbOn())return fb(f);
 /* önizleme: güvenli ödeme sayfası simülasyonu */
 const btn=f.querySelector('button.btn.pri');btn.disabled=true;btn.innerHTML=`<span class="spin"></span> ${esc(provName())} güvenli ödeme sayfası açılıyor…`;await sleep(900);
 const p=PLANS.find(x=>x.id===fd.plan);const len=fd.cycle==='yillik'?365:30;const first=t.trial||!t.paidOnce;t.plan={id:fd.plan,cycle:fd.cycle,start:Date.now(),renew:Math.max(t.plan.renew||0,Date.now())+len*DAY};t.trial=false;t.paidOnce=true;
 ledger(t.slug,'yenileme',fd.cycle==='yillik'?yr(p):p.m,`${p.name} · ${fd.cycle==='yillik'?'yıllık':'aylık'} · kart`);if(first)t.domainSetup='pending';ui.paidJust={plan:p.name,cycle:fd.cycle,renew:t.plan.renew};save();closeModal();render();window.scrollTo(0,0)}}
/* ödeme sayfasına tam sayfa yönlendirme (iframe yok) */
startCard=async function(t,pay){const s=await sbFresh('o');const x=await fetch(SBC.url+'/functions/v1/odeme',{method:'POST',headers:{apikey:SBC.key,Authorization:'Bearer '+(s||{}).access_token,'Content-Type':'application/json'},body:JSON.stringify({action:'start',payment_id:pay.id,origin:location.href.split('#')[0]})});
 const j=await x.json().catch(()=>({}));if(!x.ok)throw new Error(j.error||(x.status===404?'Kart ödemesi şu an kullanılamıyor (sunucu fonksiyonu kurulmamış).':'Ödeme başlatılamadı.'));location.href=j.url};
/* dönüş: ödeme doğrulanır, başarı ekranı ve alan adı adımı */
{const r0=render;render=function(){if(ui.payBack==='ok'&&sbOn()&&ui.sbReady!==false&&view()==='panel'&&T()){ui.payBack=null;payVerify()}else if(ui.payBack==='hata'&&view()==='panel'&&T()){ui.payBack=null;setTimeout(()=>toast('Ödeme tamamlanamadı; kartınızdan çekim yapılmadı. Tekrar deneyebilirsiniz.','err'),50)}return r0.apply(this,arguments)}}
async function payVerify(){ui.payChecking=true;render();const t0=Date.now();
 while(Date.now()-t0<45000){try{const t=await sbLoadOwner();const ok=t&&(t._pays||[]).some(p=>p.method==='kart'&&p.status==='onaylandi'&&Date.parse(p.decided_at||p.created_at)>Date.now()-3600e3);if(ok){const first=!t.paidOnce;t.paidOnce=true;if(first||!t.domainSetup||t.domainSetup==='pending')t.domainSetup='pending';ui.paidJust={plan:planOf(t).name,cycle:t.plan.cycle,renew:t.plan.renew};ui.payChecking=false;save();render();window.scrollTo(0,0);return}}catch(e){}await sleep(3000)}
 ui.payChecking=false;render();toast('Ödemeniz bankadan onay bekliyor. Onaylandığında paketiniz otomatik başlar; birkaç dakika sonra sayfayı yenileyin.')}
{const va=vAdmin;vAdmin=function(t){if(ui.payChecking)return `<div class="paychk"><div class="card"><span class="spin big"></span><h2>Ödemeniz doğrulanıyor…</h2><p class="mute">${esc(provName())} ödeme sonucunu bildiriyor. Bu sayfayı kapatmayın.</p></div></div>`;return va.apply(this,arguments)}}
{const dw=vDomWiz;vDomWiz=function(t){let h=dw.apply(this,arguments);const pj=ui.paidJust;const okb=`<div class="okbox big paysucc">${IC.check}<div><b>${pj?'Ödemeniz başarıyla alındı':'Mağazanız hazır'} · ${esc(planOf(t).name)} paketi aktif</b><small>${t.trial?`${trialDays()} günlük deneme · bitiş ${fdate(t.plan.renew)}`:`${t.plan.cycle==='yillik'?'Yıllık':'Aylık'} abonelik · bitiş ${fdate(t.plan.renew)} · Fatura ${esc(t.company.title)} adına kesilir.`}</small></div></div>`;
 h=h.replace(/<div class="okbox big">[\s\S]*?<\/div><\/div>/,okb);
 if(t.trial)h=h.replace(/(<button class="dopt[^"]*" data-act="dwc" data-v="custom")[^>]*>([\s\S]*?)<small>[\s\S]*?<\/small><\/button>/,`$1 disabled>$2<small>Deneme süresince yalnızca alt alan adı kullanılabilir. Paket satın aldıktan sonra bağlayabilirsiniz.</small></button>`);
 else if(!planOf(t).domain)h=h.replace(/(<button class="dopt[^"]*" data-act="dwc" data-v="custom")[^>]*>([\s\S]*?)<small>[\s\S]*?<\/small><\/button>/,`$1 disabled>$2<small>Paketinizde kendi alan adı bağlama yok. Bu özelliği içeren bir pakete geçerek bağlayabilirsiniz.</small></button>`);
 return h}}
{const ds=A.dwsub;A.dwsub=function(){ui.paidJust=null;return ds.apply(this,arguments)}}
/* ---------- 4) Müşterinin müşterisi: kart bilgisi sitede girilmez ---------- */
{const sc=sfCheckout;sfCheckout=function(t){let h=sc.apply(this,arguments);const pos=activePos(t);const pn=(t.settings.pay&&t.settings.pay.providerName)||(pos&&pos.n)||'güvenli ödeme';const tot=calcTotals(cartItems(t),t.settings).total;
 h=h.replace(/<div id="cardf"([^>]*)>[\s\S]*?<\/div>(?=<\/div>\n?<label class="opt"><input type="checkbox" name="soz")/,(m,a)=>`<div id="cardf"${a}><div class="sfsecure">${IC.lock}<div><b>${esc(pn)} güvenli ödeme sayfası</b><small>Siparişi onayladığınızda ${esc(pn)} ödeme ekranına yönlendirilirsiniz. Kart bilgileriniz bu siteye girilmez; 3D Secure ile korunur.</small></div></div>${sbOn()?'':`<div hidden><input name="cname" value="TEST KART"><input name="ccn" value="5528 7900 0000 0008"><input name="cexp" value="12/30"><input name="cvc" value="123"></div>`}</div>`);
 return h.replace(/(<button class="pbtn full" id="copay"[^>]*>)[\s\S]*?<\/button>/,(m,a)=>/value="kart" checked|value="kart" [^>]*checked/.test(h)||!/name="paym"/.test(h)?`${a}${IC.lock} ${esc(pn)} ile güvenli öde · ${tl(tot)}</button>`:m)}}
{const cp=C.paym;C.paym=el=>{cp(el);const b=$('#copay');if(b&&el.value==='kart'){const t=T(),pos=activePos(t);const pn=(t.settings.pay&&t.settings.pay.providerName)||(pos&&pos.n)||'güvenli ödeme';b.innerHTML=`${IC.lock} ${esc(pn)} ile güvenli öde · ${tl(calcTotals(cartItems(t),t.settings).total)}`}}}
{const ca=A.cofill;if(ca)A.cofill=()=>{ca();const f=$('form[data-form="co"]');if(f&&!sbOn()){const s=(n,v)=>{const i=f.querySelector(`[name=${n}]`);if(i)i.value=v};s('cname','TEST KART');s('ccn','5528 7900 0000 0008');s('cexp','12/30');s('cvc','123')}ilEnhance();if(f){const il=f.querySelector('select[name=il]'),ic=f.querySelector('select[name=ilce]');if(il&&ic&&!ic.value){il.value='İstanbul';il.dispatchEvent(new Event('change'));ic.value='Kadıköy'}}}}

/* ---------- 5) Adres formlarında il / ilçe listeleri ---------- */
function ilEnhance(){for(const inp of document.querySelectorAll('input[name=il]:not([data-ilx])')){const f=inp.form;if(!f)continue;const ic=f.querySelector('input[name=ilce]');if(!ic)continue;
  const cur=inp.value,curI=ic.value;const s1=document.createElement('select');s1.name='il';s1.setAttribute('data-ilx','1');s1.className=inp.className;s1.innerHTML=`<option value="">İl seçin</option>`+TR_ILLER.map(x=>`<option ${trLow(x)===trLow(cur)?'selected':''}>${x}</option>`).join('');
  const s2=document.createElement('select');s2.name='ilce';s2.className=ic.className;const fill=()=>{const L=ilceler(s1.value);s2.innerHTML=`<option value="">${s1.value?'İlçe seçin':'Önce il seçin'}</option>`+L.map(x=>`<option ${trLow(x)===trLow(curI)?'selected':''}>${x}</option>`).join('');s2.disabled=!s1.value};
  s1.addEventListener('change',()=>{fill()});inp.replaceWith(s1);ic.replaceWith(s2);fill();
  const ad=f.querySelector('[name=adres]');if(ad&&!ad.placeholder)ad.placeholder='Mahalle, cadde/sokak, bina ve daire no'}}
{const r0=render;render=function(){const x=r0.apply(this,arguments);try{ilEnhance()}catch(e){}return x}}
{const om=openModal;openModal=function(){const r=om.apply(this,arguments);try{ilEnhance()}catch(e){}return r}}

/* ---------- 6) Marka logoları (markanın kendi sitesindeki simge) ---------- */
const BRANDDOM={iyzico:'iyzico.com',paytr:'paytr.com',sipay:'sipay.com.tr',yurtici:'yurticikargo.com',aras:'araskargo.com.tr',mng:'mngkargo.com.tr',trendyol:'trendyol.com',hepsiburada:'hepsiburada.com',parasut:'parasut.com',bizimhesap:'bizimhesap.com',
 nilvera:'nilvera.com',uyumsoft:'uyumsoft.com',izibiz:'izibiz.com.tr',qnbefinans:'qnbesolutions.com.tr',edm:'edmbilisim.com.tr',elogo:'elogo.com.tr',sovos:'sovos.com',mysoft:'mysoft.com.tr',veriban:'veriban.com.tr',birfatura:'birfatura.com',esirket:'turkcell.com.tr',digitalplanet:'digitalplanet.com.tr',kolaysoft:'kolaysoft.com.tr',
 surat:'suratkargo.com.tr',ptt:'pttkargo.com.tr',ups:'ups.com',hepsijet:'hepsijet.com',sendeo:'sendeo.com.tr',kolaygelsin:'kolaygelsin.com',dhl:'dhl.com',geliver:'geliver.io',basitkargo:'basitkargo.com'};
BRANDDOM.whatsapp='whatsapp.com';BRANDDOM.gmerchant='merchants.google.com';BRANDDOM.gib='gib.gov.tr';
/* orijinal logolar: vektörel (SVG) kaynaklar; yoksa markanın kendi site ikonu (256 px) */
const WM='https://upload.wikimedia.org/wikipedia/commons/';
const LOGOS={trendyol:{src:WM+'c/c7/Trendyol_logo.svg',wm:1},hepsiburada:{src:WM+'2/20/Hepsiburada_logo_official.svg',wm:1},mng:{src:WM+'d/dc/MNG_Cargo_logo.svg',wm:1},iyzico:{src:WM+'f/f8/Iyzico_logo.svg',wm:1},
 whatsapp:{src:WM+'4/4c/WhatsApp_Logo_green.svg'},gmerchant:{src:WM+'a/ab/Google_Shopping_Logo_2025.svg'}};
const favUrl=d=>`https://www.google.com/s2/favicons?domain=${d}&sz=256`;
let logoOf=id=>{const ov=((DB.platform||{}).brandLogos||{})[id];if(ov&&(/^https:\/\//.test(ov)||/^data:image\/(png|jpeg|webp|svg\+xml);base64,/.test(ov)))return{src:ov,wm:!!(((DB.platform||{}).brandLogoWm||{})[id])};const L=LOGOS[id];if(L)return L;const d=BRANDDOM[id];return d?{src:favUrl(d),wm:0}:null};
let brandLogo=(id,fallback,cls='blogo')=>{const L=logoOf(id);if(!L)return fallback;const fb=BRANDDOM[id]&&!/google\.com\/s2/.test(L.src)?favUrl(BRANDDOM[id]):'';
 return `<span class="${cls}${L.wm?' wm':''}"><img src="${esc(L.src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" ${fb?`data-fb="${esc(fb)}" `:''}onerror="if(this.dataset.fb){this.src=this.dataset.fb;this.removeAttribute('data-fb');this.parentNode.classList.remove('wm')}else{this.parentNode.classList.add('nologo');this.remove()}"><i>${fallback}</i></span>`};
{const ic=icard;icard=function(t,g,it,locked){const h=ic.apply(this,arguments);return h.replace(/<span class="ilogo" style="([^"]*)">([\s\S]*?)<\/span>/,(m,st,inner)=>{const L=logoOf(it.id);return `<span class="ilogo hasimg${L&&L.wm?' wm':''}" style="${st}">${brandLogo(it.id,inner,'bl-in')}</span>`})}}
{const vh=vHome;vHome=function(){let h=vh.apply(this,arguments);const all=INTEG.flatMap(g=>g.items);
 return h.replace(/<div class="lp-int-r">([\s\S]*?)<\/div>/g,(blk,inner)=>`<div class="lp-int-r">${inner.replace(/<span>([^<]{2,40})<\/span>/g,(m,n)=>{const X={'Google Merchant':'gmerchant','WhatsApp':'whatsapp','e-Fatura':'gib','e-Arşiv':'gib'};const it=all.find(i=>i.n===n||i.n===n.replace(/&amp;/g,'&'))||(X[n]?{id:X[n]}:null);const L=it&&logoOf(it.id);return L?(L.wm?`<span class="lpb wm" title="${n}"><span class="lpb-i wm">${brandLogo(it.id,'','lpb-x').replace(/^<span class="lpb-x( wm)?">|<\/span>$/g,'')}</span><b class="sr">${n}</b></span>`:`<span class="lpb">${brandLogo(it.id,'','lpb-i')}${n}</span>`):m})}</div>`)}}

/* ---------- 7) E-posta doğrulama ---------- */
const H0=window.EDK_H0||'';
const confirmURL=c=>location.origin+location.pathname+(c&&c.startsWith('c_')?'#dogrulandi':'#dogrulandi');
SB.signUp=async function(c,email,password,data){const j=await sbReq('/auth/v1/signup?redirect_to='+encodeURIComponent(confirmURL(c)),{ctx:c,anon:true,method:'POST',body:{email,password,data}});
 if(j&&j.access_token){sbSetSess(c,sessFrom(j));return{session:true,user:j.user}}if(j&&j.user&&Array.isArray(j.user.identities)&&!j.user.identities.length)throw new Error('Bu e-posta ile kayıtlı bir hesap var.');return{session:false,user:j&&(j.user||j)}};
SB.resend=async(c,email)=>sbReq('/auth/v1/resend?redirect_to='+encodeURIComponent(confirmURL(c)),{ctx:c,anon:true,method:'POST',body:{type:'signup',email}});
function verifyScreen(email,ctx,demo){return `<div class="vfy"><div class="vfy-ic">${IC.mail||IC.check}</div><h2>E-posta adresinizi doğrulayın</h2><p><b>${esc(email)}</b> adresine bir doğrulama bağlantısı gönderdik. Hesabınız, bu bağlantıya tıkladığınızda aktif olur.</p>
<ol class="vfy-s"><li>E-posta kutunuzu açın (gelmediyse <b>gereksiz/spam</b> klasörüne bakın).</li><li>“E-posta adresimi doğrula” bağlantısına tıklayın.</li><li>Açılan sayfada giriş yapın.</li></ol>
<div class="vfy-a">${demo?`<button class="pbtn btn pri" data-act="vfydemo" data-v="${esc(ctx)}">Doğrulama bağlantısını aç (önizleme)</button>`:''}<button class="pbtn alt btn ghost" data-act="vfyre" data-v="${esc(ctx)}|${esc(email)}">Bağlantıyı tekrar gönder</button></div><small class="mute">Yanlış adres mi yazdınız? Kaydı yeni bir e-posta ile tekrarlayabilirsiniz.</small></div>`}
A.vfyre=async v=>{const i=v.indexOf('|'),c=v.slice(0,i),em=v.slice(i+1);if(!sbOn()){toast('Doğrulama bağlantısı tekrar gönderildi (önizleme).');return}try{await SB.resend(c,em);toast('Doğrulama bağlantısını tekrar gönderdik. E-posta kutunuzu kontrol edin.')}catch(e){toast(/rate|limit|seconds/i.test(e.message)?'Çok sık deneme yapıldı; bir dakika sonra tekrar deneyin.':e.message,'err')}};
/* müşteri (vitrin) — Supabase */
if(sbOn()){const fr=F.reg;F.reg=async f=>{const t=T();const em=String((f.elements.email||{}).value||'').trim();const before=CU(t);const ct=toast;let pending=false;
  toast=(m,k)=>{if(/onay bağlantısı gönderdik/.test(m)){pending=true;return}return ct(m,k)};try{await fr(f)}finally{toast=ct}
  if(pending){openModal(verifyScreen(em,cctx(t),false),'vfym')}}}
/* müşteri (vitrin) — önizleme */
if(!sbOn()){const fr=F.reg;F.reg=async f=>{const t=T();const n0=t.customers.length;const hold=ui.afterAuth;ui.afterAuth=null;const ct=toast;toast=(m,k)=>/Hoş geldiniz/.test(m)?0:ct(m,k);try{await fr(f)}finally{toast=ct}
  if(t.customers.length>n0){const c=t.customers[t.customers.length-1];c.verified=false;delete DB.cust[t.slug];ui.afterAuthHold=hold;save();render();openModal(verifyScreen(c.email,'c_'+c.id,true),'vfym')}else ui.afterAuth=hold}
 const fl=F.login;F.login=async f=>{const t=T();const em=trLow(String(new FormData(f).get('email')||'').trim());const c=t.customers.find(x=>trLow(x.email)===em);if(c&&c.verified===false){$('#aerr').innerHTML=`<div>E-posta adresiniz henüz doğrulanmamış. Gelen kutunuzdaki doğrulama bağlantısına tıklayın. <button type="button" class="lk" data-act="vfyshow" data-v="${esc(c.id)}">Doğrulama ekranını aç</button></div>`;return}return fl(f)}}
A.vfyshow=v=>{const t=T();const c=t.customers.find(x=>x.id===v);if(c)openModal(verifyScreen(c.email,'c_'+c.id,true),'vfym')};
A.vfydemo=v=>{const t=T();if(v.startsWith('c_')){const c=t.customers.find(x=>x.id===v.slice(2));if(!c)return;c.verified=true;DB.cust[t.slug]=c.id;save();closeModal();render();openModal(`<div class="vfy ok"><div class="vfy-ic">${IC.check}</div><h2>E-posta adresiniz doğrulandı</h2><p>Hoş geldiniz ${esc(c.name.split(' ')[0])}! Hesabınız aktif; alışverişe devam edebilirsiniz.</p><div class="vfy-a"><button class="pbtn btn pri" data-act="vfygo">Alışverişe devam et</button></div></div>`,'vfym')}
 else if(v==='o'){const W=ui.w;W.mailOK=true;W.confirm=false;saveDraft();render();if(W._resume)W._resume()}};
A.vfygo=()=>{closeModal();ui.afterAuth=ui.afterAuthHold||null;ui.afterAuthHold=null;afterAuthDo&&afterAuthDo();render()};
/* giriş: doğrulanmamış hesap mesajında tekrar gönder */
if(sbOn()){const fl=F.login;F.login=async f=>{await fl(f);const b=$('#aerr');if(b&&/onaylanmadı|doğrulanmamış/.test(b.textContent)){const em=String((f.elements.email||{}).value||'').trim();b.innerHTML=`<div>E-posta adresiniz henüz doğrulanmamış. Gelen kutunuzdaki doğrulama bağlantısına tıklayın. ${EMAIL.test(em)?`<button type="button" class="lk" data-act="vfyre" data-v="${esc(cctx(T()))}|${esc(em)}">Bağlantıyı tekrar gönder</button>`:''}</div>`}}}
/* mağaza sahibi: doğrulama ekranı (Supabase ve önizleme) */
{const o5=w5;w5=function(){const W=ui.w;if(W&&W.confirm)return `<div class="wh"><span>Adım 3 / 3</span></div><div class="card">${verifyScreen(W.email||'',sbOn()?'o':'o',!sbOn())}${sbOn()?`<p class="mute sm" style="text-align:center;margin:12px 0 0">Bağlantıya tıkladığınızda bu sayfaya dönersiniz ve kurulum kendiliğinden devam eder.</p>`:''}</div>`;return o5.apply(this,arguments)}}
if(!sbOn()){const wp=A.wpay;A.wpay=async(v,a)=>{const W=ui.w;if(W.mailOK)return wp(v,a);const E=[];const p1=($('#wp1')||{}).value||'',p2=($('#wp2')||{}).value||'';if(!slugState(W.slug||'').ok)E.push('Mağaza adresini kontrol edin.');if(!W.cons)E.push('Sözleşmeleri onaylayın.');if(!pwOk(p1))E.push('Şifre en az 8 karakter olmalı, harf ve rakam içermeli.');else if(p1!==p2)E.push('Şifreler eşleşmiyor.');
 const b=$('#wperr');if(E.length){if(b)b.innerHTML=E.map(e=>`<div>${esc(e)}</div>`).join('');return}W._p=[p1,p2];W.confirm=true;W.step=5;
 W._resume=()=>{W.step=4;render();setTimeout(()=>{const x=$('#wp1'),y=$('#wp2');if(x&&y){x.value=W._p[0];y.value=W._p[1];const btn=$('#wpaybtn');if(btn)A.wpay(null,btn)}},30)};render();window.scrollTo(0,0)}}
/* doğrulama bağlantısıyla dönüş */
{let done=false;const r0=render;render=function(){const x=r0.apply(this,arguments);if(!done&&ui.sbReady!==false&&/type=signup/.test(H0)){done=true;setTimeout(async()=>{const tg=visitTarget();
  if(tg){openModal(`<div class="vfy ok"><div class="vfy-ic">${IC.check}</div><h2>E-posta adresiniz doğrulandı</h2><p>Hesabınız aktif. Alışverişe başlayabilirsiniz.</p><div class="vfy-a"><button class="pbtn btn pri" data-act="close">Alışverişe başla</button></div></div>`,'vfym');try{await sbLoadCustomer(T());render()}catch(e){}return}
  const dr=(()=>{try{return JSON.parse(localStorage.getItem('edk_draft')||'null')}catch(e){return null}})();
  if(dr&&dr.sbPending&&sbSess('o')){ui.w=dr;location.hash='kayit';toast('E-posta adresiniz doğrulandı; mağazanız kuruluyor.');try{await sbFinishSetup()}catch(e){toast(e.message,'err')}}
  else toast('E-posta adresiniz doğrulandı. Bilgilerinizle giriş yapabilirsiniz.')},300)}return x}}
/* abonelik yenileme de güvenli ödeme sayfasından */
A.renew=()=>{const t=T();if(!t)return;if(t.isDemo){toast('Örnek mağazada ödeme yapılamaz.','err');return}A.buynow(`${t.plan.id}|${t.plan.cycle||'yillik'}`)};
/* "Mağaza aç" sekmesi doğrudan 3 adımlı forma gider (eski ön form kaldırıldı) */
{const lm=A.lmode;A.lmode=v=>{if(v==='kayit'){if(!DB.draft){const W=newDraft();W.step=1;ui.w=W;DB.draft=W;save()}location.hash='kayit';return}lm(v)}}
/* Ana sayfa metinleri yeni 3 adımlı akışa uyarlanır */
{const vh=vHome;vHome=function(){let h=vh.apply(this,arguments);
 h=h.replace(/(<ol class="lp-steps">)[\s\S]*?<\/ol>/,()=>`<ol class="lp-steps lp-steps3">${[['Şirket bilgileri','Şirket türü, unvan veya ad soyad, vergi dairesi ve adres bilgilerinizi girin.'],['Paket seçimi','Deneme ile başlayın ya da paketinizi PayTR güvenli ödeme sayfasında satın alın.'],['Kurulum','E-postanızı doğrulayın, alt alan adınızla veya kendi alan adınızla yayına alın.']].map(([a,b],i)=>`<li><em>${i+1}</em><b>${a}</b><p>${b}</p></li>`).join('')}</ol>`);
 return h.replace(/Mağazanız 4 adımda yayında/g,'Mağazanız 3 adımda yayında').replace(/4 adımda yayında/g,'3 adımda yayında').replace(/mükellef doğrulamasının ardından mağazanız kurulsun\./g,'e-postanızı doğrulayın, mağazanız hemen kurulsun.')}}
/* Ürün limiti değişince "N ürün" özellik satırı da otomatik güncellenir */
{const fs=F.saplans;F.saplans=f=>{const before=JSON.stringify((DB.platform||{}).planCfg||null);fs(f);const C=(DB.platform||{}).planCfg;if(!Array.isArray(C)||JSON.stringify(C)===before)return;let ch=false;
 for(const c of C){if(!Array.isArray(c.f))continue;const lab=!c.limit||c.limit<=0?'Sınırsız ürün':Number(c.limit).toLocaleString('tr-TR')+' ürün';c.f=c.f.map(x=>/^(sınırsız|[\d.]+)\s+ürün$/i.test(String(x).trim())&&x!==lab?(ch=true,lab):x)}
 if(ch){applyPlanCfg();save();render()}}}
