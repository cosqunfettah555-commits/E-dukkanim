/* ================= v38 · marka logoları ve platform bildirim altyapısı ================= */
/* Logolar yalnızca doğrulanmış resmi kaynaklardan (Wikimedia Commons, markanın kendi yayınladığı dosya) ya da
   süper adminin yüklediği resmi dosyadan gösterilir. Bulunamayan markada tahmini/bulanık site ikonu gösterilmez;
   markanın adı ve baş harfleriyle sade bir kutu gösterilir. */
const FP38='https://commons.wikimedia.org/wiki/Special:FilePath/';
const LOGO38={trendyol:{f:'Trendyol_logo.svg',wm:1},hepsiburada:{f:'Hepsiburada_logo_official.svg',wm:1},iyzico:{f:'Iyzico_logo.svg',wm:1},mng:{f:'MNG_Cargo_logo.svg',wm:1},
 dhl:{f:'DHL_Logo.svg',wm:1},ups:{f:'United_Parcel_Service_logo_2014.svg',wm:0},qnbefinans:{f:'QNB_Logo.svg',wm:1}};
logoOf=function(id){const P=DB.platform||{};const ov=(P.brandLogos||{})[id];
 if(ov&&(/^https:\/\//.test(ov)||/^data:image\/(png|jpeg|webp|svg\+xml);base64,/.test(ov)))return{src:ov,wm:!!((P.brandLogoWm||{})[id])};
 const L=LOGO38[id];if(L)return{src:FP38+encodeURIComponent(L.f),wm:L.wm};
 if(id==='whatsapp'||id==='gmerchant'){const o=LOGOS[id];return o||null}
 return null};
brandLogo=function(id,fallback,cls='blogo'){const L=logoOf(id);if(!L)return fallback;
 return `<span class="${cls}${L.wm?' wm':''}"><img src="${esc(L.src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('nologo');this.remove()"><i>${fallback}</i></span>`};
/* entegrasyon kartı: logo yoksa marka renginde baş harf kutusu (kart düzeni bozulmasın diye sabit ölçü) */
const ini38=it=>esc(it.s||String(it.n||'?').split(/[\s(]+/).filter(Boolean).map(w=>w[0]).join('').slice(0,3).toLocaleUpperCase('tr-TR'));
{const ic=icard;icard=function(t,g,it,locked){let h=ic.apply(this,arguments);if(!it)return h;
 h=h.replace(/<span class="ilogo hasimg( wm)?" style="([^"]*)">/,(m,wm,st)=>logoOf(it.id)?m:`<span class="ilogo ini38" style="${st}">`);
 /* görsel yüklenemezse gösterilecek yedek: her zaman baş harfler */
 return h.replace(/(<span class="ilogo hasimg[^"]*"[^>]*><span class="bl-in[^"]*"><img [^>]*>)<i>[\s\S]*?<\/i>/,`$1<i>${ini38(it)}</i>`)}}
APPCAT28.pazarlama='Pazarlama';

/* --- e-posta / SMS: mağazalardan sağlayıcı istenmez; platformun kendi altyapısı kullanılır --- */
{const to=tOto;tOto=function(t){let h=to.apply(this,arguments);const P=(auU().prov)||{};const live=auLive(t);
 const ready=live&&!P.missing&&P.email;
 const card=`<section class="card nf38"><div class="nf38-i" aria-hidden="true">✉</div><div><h3 style="margin:0">E-posta ve SMS gönderimi</h3>
  <p class="mute" style="margin:4px 0 0">Bildirimleriniz <b>e-dukkanim.com altyapısı</b> üzerinden gönderilir. Ayrı bir e-posta ya da SMS hesabı açmanız veya ayar yapmanız gerekmez. E-postalarda gönderen adı olarak mağazanızın adı görünür, müşterilerin yanıtları mağaza e-posta adresinize gelir.</p>
  <div class="row wrap" style="margin-top:10px;gap:8px">${!live?'<span class="ds-badge">Demo modunda gönderim yapılmaz</span>':ready?'<span class="ds-badge ok">E-posta gönderimi aktif</span>':'<span class="ds-badge warn">Platform bildirim altyapısı hazırlanıyor</span>'}${live&&!P.missing?(P.sms?'<span class="ds-badge ok">SMS gönderimi aktif</span>':'<span class="ds-badge">SMS yakında</span>'):''}<span class="ds-badge info">Pazarlama iletileri yalnızca izin veren müşterilere</span></div></div></section>`;
 h=h.replace(/<section class="card"><h3 style="margin-top:0">Gönderim sağlayıcıları<\/h3>[\s\S]*?<\/section>/,card);
 /* çalıştırma kayıtlarındaki teknik sağlayıcı hatası satıcıya sade dille gösterilir */
 h=h.replace(/(E-posta|SMS) sağlayıcısı yapılandırılmadı \([^)]*\)/g,'Platform bildirim altyapısı henüz hazır değil; hazır olduğunda “Yeniden dene” ile gönderebilirsiniz');
 return h}}
/* süper admin › Sistem: teknik sağlayıcı durumu yalnızca platform yöneticisine gösterilir */
const nfU=()=>ui.nf38||(ui.nf38={d:null,loading:false});
async function nfLoad(){const U=nfU();if(U.loading||U.d)return;U.loading=true;try{const s=await sbFresh('a');const r=await fetch(SBC.url+'/functions/v1/otomasyon?status=1',{headers:{apikey:SBC.key,Authorization:'Bearer '+(s||{}).access_token}});U.d=r.ok?await r.json():{missing:true}}catch(e){U.d={missing:true}}U.loading=false;render()}
{const ss=saSystem;saSystem=function(){let h=ss.apply(this,arguments);if(!sbOn())return h;const U=nfU();if(!U.d&&!U.loading)setTimeout(nfLoad,0);const D=U.d||{};
 const row=(ok,n,need)=>`<div><b>${n}</b>${D.missing?'<span class="ds-badge warn">“otomasyon” fonksiyonu kurulmamış</span>':ok?'<span class="ds-badge ok">Bağlı</span>':`<span class="ds-badge warn">Eksik</span><small class="mute">${need}</small>`}</div>`;
 const card=`<section class="card"><h3 style="margin-top:0">Bildirim altyapısı (tüm mağazalar için ortak)</h3><p class="sm mute" style="margin:0 0 10px">Mağazalar kendi e-posta/SMS hesabını bağlamaz; tüm bildirimler buradaki platform hesaplarıyla gönderilir. Anahtarlar Supabase › Edge Functions › Secrets bölümüne eklenir.</p>
  <div class="au35-prov">${U.loading&&!U.d?'<p class="mute">Kontrol ediliyor…</p>':row(D.email,'E-posta (Resend)','RESEND_API_KEY ve MAIL_FROM')+row(D.sms,'SMS (Netgsm)','NETGSM_USERCODE, NETGSM_PASSWORD, NETGSM_HEADER')+row(D.scheduler,'Zamanlayıcı','CRON_SECRET ve otomasyon_cron.sql')}</div></section>`;
 const k=h.indexOf('<section');return k<0?h+card:h.slice(0,k)+card+h.slice(k)}}

/* --- süper admin: tüm markaların logo durumu ve resmi logo yükleme --- */
function saLogos38(){const P=DB.platform||{};const B=P.brandLogos||{};
 const groups=INTEG.map(g=>({n:g.t||g.g,items:g.items}));
 return `<section class="card" id="logos38"><h3 style="margin-top:0">Marka logoları</h3><p class="sm mute" style="margin:0 0 12px">Entegrasyon kartlarında ve ana sayfada görünen logolar. Resmi kaynağı doğrulanmış logolar otomatik gelir; diğerleri için markanın basın/medya kitindeki resmi logoyu (SVG veya PNG, en fazla 300 KB) yükleyin. Yüklenmeyen markalarda adının baş harfleri gösterilir.</p>
 ${groups.map(g=>`<h4 style="margin:14px 0 8px">${esc(g.n||'')}</h4><div class="lg38">${g.items.map(it=>{const L=logoOf(it.id),own=!!B[it.id];
  return `<div class="lg38-i"><span class="ilogo ${L?'hasimg'+(L.wm?' wm':''):'ini38'}" style="--c:${esc(it.c||'#64748b')}">${L?brandLogo(it.id,esc(it.s||it.n.slice(0,2)),'bl-in'):esc(it.s||it.n.slice(0,2))}</span><div class="lg38-t"><b>${esc(it.n)}</b><small>${own?'Yüklenen logo':L?'Resmi kaynak (Wikimedia Commons)':'<span style="color:var(--ds-warn)">Logo yok</span>'}</small></div>
  <div class="lg38-a"><label class="btn sm">${own?'Değiştir':'Logo yükle'}<input type="file" accept="image/svg+xml,image/png,image/webp,image/jpeg" data-ch="logoup30" data-v="${esc(it.id)}" hidden></label>${own?`<button class="btn sm ghost" data-act="logorm30" data-v="${esc(it.id)}">Kaldır</button>`:''}</div></div>`}).join('')}</div>`).join('')}</section>`}
{const sa=saApps;saApps=function(){const h=sa.apply(this,arguments);return h+saLogos38()}}
