/* ================= v42 · SİTE ZİYARETLERİ, CANLI ZİYARETÇİLER, SAYFA GEÇİŞ ANİMASYONLARI ================= */
Object.assign(IC,{chart42:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/></svg>',
 live42:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 15.8a5.4 5.4 0 0 0 0-7.6M5.2 5.2a9.6 9.6 0 0 0 0 13.6M18.8 18.8a9.6 9.6 0 0 0 0-13.6"/></svg>',
 mob42:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.4"/><path d="M11 18.5h2"/></svg>',
 desk42:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
 tab42:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2.4"/><path d="M11 18h2"/></svg>'});

/* ---------- 1) ziyaret takibi (yalnızca ana site sayfaları) ---------- */
const VLS42='edk_visits42',LIVE42='edk_live42';
const vsid42=(()=>{let s='';try{s=sessionStorage.getItem('edk_vsid')||''}catch(e){}if(!/^[a-z0-9]{12,40}$/.test(s)){const a=new Uint8Array(12);(crypto.getRandomValues?crypto.getRandomValues(a):a.forEach((_,i)=>a[i]=Math.random()*256|0));s=[...a].map(x=>(x%36).toString(36)).join('')+Date.now().toString(36);s=s.slice(0,30);try{sessionStorage.setItem('edk_vsid',s)}catch(e){}}return s})();
const dev42=()=>{const u=navigator.userAgent||'';return /iPad|Tablet|PlayBook|Silk/i.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?'tablet':/Mobi|Android|iPhone|iPod/i.test(u)?'mobil':'masaustu'};
const brw42=()=>{const u=navigator.userAgent||'';return /Edg\//.test(u)?'Edge':/OPR\/|Opera/.test(u)?'Opera':/SamsungBrowser/.test(u)?'Samsung':/Firefox\//.test(u)?'Firefox':/Chrome\//.test(u)?'Chrome':/Safari\//.test(u)?'Safari':'Diğer'};
const bot42=()=>/bot|crawl|spider|slurp|facebookexternalhit|preview|lighthouse|headlesschrome/i.test(navigator.userAgent||'');
function refDom42(){try{const r=document.referrer;if(!r)return '';const h=new URL(r).hostname.replace(/^www\./,'');const me=location.hostname.replace(/^www\./,'');return h===me?'':h}catch(e){return ''}}
const trackable42=()=>{if(ui.visit)return false;const v=view();return ['home','kayit','giris'].includes(v)};
const page42=()=>{const h=location.hash||'';return (location.pathname.replace(/index\.html$/,'')||'/')+(h&&h!=='#'&&h!=='#home'?h:'')};
let vLast42='',vRef42=refDom42(),vT42=0;
function vSend42(kind,o){if(bot42())return;if(sbOn()){SB.rpc('track_visit',{p_sid:vsid42,p_kind:kind,...o},{anon:true}).catch(()=>{});return}
 /* prototip modu: yalnızca bu tarayıcıdaki ziyaretler */
 try{const now=Date.now();if(kind==='view'){const L=JSON.parse(localStorage.getItem(VLS42)||'[]');L.push({sid:vsid42,path:o.p_path,title:o.p_title,ref:o.p_ref||'',device:o.p_device,browser:o.p_browser,at:now});localStorage.setItem(VLS42,JSON.stringify(L.slice(-3000)))}
  const P=JSON.parse(localStorage.getItem(LIVE42)||'{}');const c=P[vsid42];if(kind==='view')P[vsid42]={sid:vsid42,path:o.p_path,title:o.p_title,ref:(c&&c.ref)||o.p_ref||'',device:o.p_device,browser:o.p_browser,views:(c?c.views:0)+1,first_at:c?c.first_at:now,last_at:now};else if(c)c.last_at=now;
  for(const k in P)if(now-P[k].last_at>864e5)delete P[k];localStorage.setItem(LIVE42,JSON.stringify(P))}catch(e){}}
function vTrack42(){if(!trackable42())return;const p=page42();if(p===vLast42)return;vLast42=p;setTimeout(()=>vSend42('view',{p_path:p,p_title:(document.title||'').slice(0,140),p_ref:vRef42||null,p_device:dev42(),p_browser:brw42()}),0)}
setInterval(()=>{if(document.visibilityState==='visible'&&trackable42()&&vLast42)vSend42('ping',{})},25000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&trackable42()&&vLast42)vSend42('ping',{})});
/* panel veya mağaza sayfasına geçen oturum canlı listeden düşsün */
function vLeave42(){if(!vLast42)return;vLast42='';if(!sbOn()){try{const P=JSON.parse(localStorage.getItem(LIVE42)||'{}');if(P[vsid42]){P[vsid42].last_at=0;localStorage.setItem(LIVE42,JSON.stringify(P))}}catch(e){}}}

/* ---------- 2) süper yönetici › Site ziyaretleri ---------- */
const VP42=[['bugun','Bugün'],['dun','Dün'],['7','Son 7 gün'],['30','Son 30 gün']];
function vRange42(k){const d0=new Date();d0.setHours(0,0,0,0);const day=864e5;const t0=d0.getTime();
 if(k==='bugun')return{a:t0,b:t0+day,pa:t0-day,pb:t0,hourly:true};if(k==='dun')return{a:t0-day,b:t0,pa:t0-2*day,pb:t0-day,hourly:true};
 const n=+k;return{a:t0-(n-1)*day,b:t0+day,pa:t0-(2*n-1)*day,pb:t0-(n-1)*day,hourly:false}}
const VST42={};
function vLocalStats42(R){let L=[];try{L=JSON.parse(localStorage.getItem(VLS42)||'[]')}catch(e){}const cur=L.filter(x=>x.at>=R.a&&x.at<R.b),prv=L.filter(x=>x.at>=R.pa&&x.at<R.pb);
 const step=R.hourly?36e5:864e5;const ser=(X,a,b)=>{const out=[];for(let t=a;t<b;t+=step){const s=X.filter(x=>x.at>=t&&x.at<t+step);out.push({v:s.length,s:new Set(s.map(x=>x.sid)).size})}return out};
 const grp=(X,f)=>{const m={};X.forEach(x=>{const k=f(x);(m[k]=m[k]||[]).push(x)});return m};
 const first=Object.values(grp(cur,x=>x.sid)).map(a=>a.sort((p,q)=>p.at-q.at)[0]);
 const pages=Object.entries(grp(cur,x=>x.path)).map(([path,a])=>({path,title:a[a.length-1].title,n:a.length,u:new Set(a.map(x=>x.sid)).size})).sort((a,b)=>b.n-a.n).slice(0,10);
 const refs=Object.entries(grp(first,x=>x.ref||'')).map(([ref,a])=>({ref,n:a.length})).sort((a,b)=>b.n-a.n).slice(0,8);
 const cnt=(X,f)=>{const o={};Object.entries(grp(X,f)).forEach(([k,a])=>o[k]=new Set(a.map(x=>x.sid)).size);return o};
 return{views:cur.length,visits:new Set(cur.map(x=>x.sid)).size,pviews:prv.length,pvisits:new Set(prv.map(x=>x.sid)).size,series:ser(cur,R.a,R.b),pseries:ser(prv,R.pa,R.pb),pages,refs,devices:cnt(cur,x=>x.device),browsers:cnt(cur,x=>x.browser||'Diğer')}}
function vLoad42(k){const R=vRange42(k);if(!sbOn())return vLocalStats42(R);const S=VST42[k];if(S&&Date.now()-S.at<60000)return S.d;if(S&&S.loading)return S.d||null;
 VST42[k]={loading:true,d:S&&S.d,at:0};SB.rpc('admin_site_stats',{p_from:new Date(R.a).toISOString(),p_to:new Date(R.b).toISOString(),p_pfrom:new Date(R.pa).toISOString(),p_pto:new Date(R.pb).toISOString(),p_hourly:R.hourly},{ctx:'a'})
  .then(d=>{VST42[k]={d,at:Date.now()};if(ui.saTab==='ziyaret')render()}).catch(e=>{VST42[k]={d:{err:e.message||'Veri alınamadı'},at:Date.now()};if(ui.saTab==='ziyaret')render()});return S&&S.d||null}
const pgName42=(p,t)=>{if(/^e-d[uü]kkan[iı]m(\.com)?\s*[·|–-]/i.test(String(t||'')))t='Ana sayfa';t=String(t||'').replace(/\s*[·|–-]\s*e-dükkanım.*$/i,'').replace(/\s*[·|–-]\s*e-dukkanim\.com.*$/i,'').trim();if(t)return t;const h=String(p||'');return /#\/?fiyat/.test(h)?'Fiyatlar':/#\/?ozellik/.test(h)?'Özellikler':/#kayit/.test(h)?'Mağaza aç':/#giris/.test(h)?'Giriş':/#\/?sss/.test(h)?'Sık sorulanlar':'Ana sayfa'};
const refName42=r=>!r?'Doğrudan / yer imi':/google\./.test(r)?'Google':/instagram/.test(r)?'Instagram':/facebook|fb\./.test(r)?'Facebook':/t\.co$|twitter|x\.com/.test(r)?'X (Twitter)':/bing\./.test(r)?'Bing':/yandex/.test(r)?'Yandex':/linkedin/.test(r)?'LinkedIn':/youtube/.test(r)?'YouTube':r;
const devName42={mobil:'Mobil',masaustu:'Masaüstü',tablet:'Tablet'};
function saVisits42(){const k=ui.vp42||'7';const R=vRange42(k);const D=vLoad42(k);const lbl=(VP42.find(x=>x[0]===k)||[])[1];
 const head=`<div class="db40-h"><div><h2>Site ziyaretleri</h2><p>e-dukkanim.com ana site sayfaları · mağaza vitrinleri ve paneller sayılmaz</p></div><div class="sg40" role="tablist" aria-label="Dönem">${VP42.map(([v,n])=>`<button role="tab" aria-selected="${k===v}" class="${k===v?'on':''}" data-act="vp42" data-v="${v}">${n}</button>`).join('')}</div></div>`;
 if(!D)return `<div class="db40">${head}<section class="gl40"><p class="mu40">Ziyaret verileri yükleniyor…</p></section></div>`;
 if(D.err)return `<div class="db40">${head}<section class="gl40"><h3>Veriler alınamadı</h3><p class="mu40">${esc(D.err)} · Supabase'de v42 SQL dosyasının çalıştırıldığından emin olun.</p></section></div>`;
 const ser=D.series||[],pser=D.pseries||[];const lab=ser.map((_,i)=>R.hourly?String(i).padStart(2,'0')+':00':new Date(R.a+i*864e5).toLocaleDateString('tr-TR',{day:'numeric',month:'short'}));
 const live=liveCount42();const ppv=D.visits?D.views/D.visits:0,pppv=D.pvisits?D.pviews/D.pvisits:0;
 const dv=D.devices||{};const dvT=Object.values(dv).reduce((a,b)=>a+b,0);const br=Object.entries(D.browsers||{}).sort((a,b)=>b[1]-a[1]);const brT=br.reduce((a,b)=>a+b[1],0);
 const pages=D.pages||[];const pmax=Math.max(1,...pages.map(p=>p.n));const refs=D.refs||[];const rT=refs.reduce((a,b)=>a+b.n,0)||1;
 const sp=f=>ser.map(f);const nf=n=>(+n||0).toLocaleString('tr-TR');
 return `<div class="db40">${head}
 <div class="db40-top">
  <section class="gl40 big40"><div class="gl40-h"><div><h3>Ziyaretler · ${esc(lbl)} ve önceki dönem</h3><div class="big40-v"><b class="${D.visits>=D.pvisits?'up':'dn'}">${nf(D.visits)}</b><span>ziyaret · ${nf(D.views)} sayfa görüntüleme</span>${D.pvisits&&D.visits>D.pvisits?'<em class="ok40">Önceki dönemden yüksek</em>':D.visits<D.pvisits?'<em class="bd40">Önceki dönemden düşük</em>':''}</div></div>
  <div class="lg40"><span><i style="background:${C40.teal}"></i>${esc(lbl)}</span><span><i style="background:${C40.amber}"></i>Önceki dönem</span></div></div>
  ${dual40(sp(x=>x.s),pser.map(x=>x.s),lab,{l1:lbl,l2:'Önceki dönem',aria:'Ziyaret grafiği',ticks:R.hourly?8:10,num:1})}</section>
  <div class="kps40">${kpi40(IC.users||'',C40.teal,'Ziyaret',nf(D.visits),dlt40(D.visits,D.pvisits),'oturum sayısı',spark40(sp(x=>x.s),C40.teal))}
  ${kpi40(IC.doc||'',C40.pink,'Sayfa görüntüleme',nf(D.views),dlt40(D.views,D.pviews),'toplam açılan sayfa',spark40(sp(x=>x.v),C40.pink))}
  ${kpi40(IC.chart42,C40.violet,'Ziyaret başına sayfa',ppv?ppv.toFixed(1).replace('.',','):'—',dlt40(ppv,pppv),'ortalama gezinme',spark40(sp(x=>x.s?x.v/x.s:0),C40.violet))}
  <button class="kp40 kp42" style="--kc:${C40.green}" data-act="satab" data-v="canli"><div class="kp40-h"><span class="kp40-i">${IC.live42}</span><span class="dp40 up"><i class="lv42"></i>Canlı</span></div><span class="kp40-l">Şu an sitede</span><b class="kp40-v" id="lc42">${live}</b><small>Canlı ziyaretçileri görmek için tıklayın →</small><span class="kp42-pulse" aria-hidden="true"></span></button></div>
 </div>
 <div class="db40-mid">
  <section class="gl40"><h3>Cihazlar</h3><p class="mu40">${esc(lbl)} · ziyaret</p>${donut40([['mobil',C40.pink],['masaustu',C40.violet],['tablet',C40.sky]].map(([k2,c])=>({n:devName42[k2],v:dv[k2]||0,f:nf(dv[k2]||0),c})),nf(dvT),'Ziyaret')}
   ${br.length?`<div class="br42">${br.slice(0,5).map(([n,v])=>`<span><b>${esc(n)}</b><em>%${Math.round(v/(brT||1)*100)}</em></span>`).join('')}</div>`:''}</section>
  <section class="gl40"><div class="gl40-h"><div><h3>En çok görüntülenen sayfalar</h3><p class="mu40">Görüntüleme · tekil ziyaret</p></div></div>
   ${pages.length?`<ol class="tp42">${pages.map(p=>`<li><div><b>${esc(pgName42(p.path,p.title))}</b><small>${esc(p.path)}</small></div><span><b>${nf(p.n)}</b><small>${nf(p.u)} ziyaret</small></span><i style="width:${(p.n/pmax*100).toFixed(1)}%"></i></li>`).join('')}</ol>`:'<p class="mu40">Bu dönemde görüntüleme yok.</p>'}</section>
  <section class="gl40"><div class="gl40-h"><div><h3>Trafik kaynakları</h3><p class="mu40">Ziyaretçilerin geldiği yer</p></div></div>
   ${refs.length?`<ul class="rf42">${refs.map((r,i)=>`<li style="--kc:${[C40.teal,C40.violet,C40.pink,C40.amber,C40.sky,C40.green,C40.orange,C40.slate][i%8]}"><span><i></i>${esc(refName42(r.ref))}</span><b>${nf(r.n)}</b><em>%${Math.round(r.n/rT*100)}</em><u style="width:${(r.n/rT*100).toFixed(1)}%"></u></li>`).join('')}</ul>`:'<p class="mu40">Bu dönemde ziyaret yok.</p>'}</section>
 </div>
 ${sbOn()?'':'<p class="mu40 nt42">Prototip modu: yalnızca bu tarayıcıda açılan ana site sayfaları sayılır. Canlı kurulumda (Supabase) tüm ziyaretçiler sayılır.</p>'}
 </div>`}
A.vp42=v=>{ui.vp42=v;render()};

/* ---------- 3) süper yönetici › Canlı ziyaretçiler ---------- */
let LV42=null,LVt42=0,LVb42=false;
function liveLocal42(){let P={},L=[];try{P=JSON.parse(localStorage.getItem(LIVE42)||'{}');L=JSON.parse(localStorage.getItem(VLS42)||'[]')}catch(e){}const now=Date.now();
 const live=Object.values(P).filter(x=>now-x.last_at<75000).sort((a,b)=>b.last_at-a.last_at).map(x=>({...x,first_at:new Date(x.first_at).toISOString(),last_at:new Date(x.last_at).toISOString()}));
 const feed=L.filter(x=>now-x.at<18e5).slice(-20).reverse().map(x=>({...x,at:new Date(x.at).toISOString()}));
 const m0=Math.floor(now/6e4)*6e4;const minutes=[...Array(30)].map((_,i)=>{const a=m0-(29-i)*6e4;return L.filter(x=>x.at>=a&&x.at<a+6e4).length});return{now:new Date(now).toISOString(),live,feed,minutes}}
function liveFetch42(){if(!sbOn()){LV42=liveLocal42();LVt42=Date.now();return Promise.resolve()}if(LVb42)return Promise.resolve();LVb42=true;
 return SB.rpc('admin_live_visitors',{},{ctx:'a'}).then(d=>{LV42=d;LVt42=Date.now()}).catch(e=>{LV42={err:e.message||'Veri alınamadı'}}).finally(()=>{LVb42=false})}
function liveCount42(){if(!LV42||Date.now()-LVt42>15000)liveFetch42().then(()=>{const e=document.getElementById('lc42');if(e&&LV42&&LV42.live)e.textContent=LV42.live.length});return LV42&&LV42.live?LV42.live.length:'…'}
const ago42=(iso,now)=>{const s=Math.max(0,Math.round((now-new Date(iso).getTime())/1000));return s<5?'şimdi':s<60?s+' sn önce':Math.floor(s/60)+' dk önce'};
const dur42=(iso,now)=>{const s=Math.max(0,Math.round((now-new Date(iso).getTime())/1000));return s<60?s+' sn':s<3600?Math.floor(s/60)+' dk '+(s%60)+' sn':Math.floor(s/3600)+' sa '+Math.floor(s%3600/60)+' dk'};
const devIc42=d=>d==='mobil'?IC.mob42:d==='tablet'?IC.tab42:IC.desk42;
const avatar42=sid=>{let h=0;for(const c of String(sid))h=(h*31+c.charCodeAt(0))>>>0;const cols=[C40.teal,C40.violet,C40.pink,C40.amber,C40.sky,C40.green,C40.orange];return{c:cols[h%cols.length],n:'Z-'+String(sid).slice(0,4).toUpperCase()}};
function liveBody42(){const D=LV42;if(!D)return '<section class="gl40"><p class="mu40">Canlı veriler yükleniyor…</p></section>';if(D.err)return `<section class="gl40"><h3>Veriler alınamadı</h3><p class="mu40">${esc(D.err)}</p></section>`;
 const now=Date.now();const L=D.live||[];const M=D.minutes||[];const tot=M.reduce((a,b)=>a+b,0);const mx=Math.max(1,...M);
 const byPage={};L.forEach(v=>{const k=pgName42(v.path,v.title);byPage[k]=(byPage[k]||0)+1});const pg=Object.entries(byPage).sort((a,b)=>b[1]-a[1]);
 return `<div class="lv42-top">
  <section class="gl40 lv42-now"><div class="lv42-cnt"><span class="lv42-ring"><i></i><b>${L.length}</b></span><div><h3>Şu an sitede</h3><p class="mu40">Son 75 saniyede hareket eden ziyaretçiler · her 5 saniyede yenilenir</p>
   <div class="lv42-dv">${['masaustu','mobil','tablet'].map(d=>`<span>${devIc42(d)}${devName42[d]}<b>${L.filter(v=>v.device===d).length}</b></span>`).join('')}</div></div></div></section>
  <section class="gl40"><div class="gl40-h"><div><h3>Son 30 dakika</h3><p class="mu40">Dakika başına sayfa görüntüleme</p></div><b class="tag40">${tot} görüntüleme</b></div>
   <div class="mn42" role="img" aria-label="Son 30 dakikanın dakika başına görüntülemesi">${M.map((n,i)=>`<i style="height:${Math.max(4,n/mx*100)}%" class="${i===M.length-1?'last':''}" title="${30-i-1===0?'Bu dakika':(29-i)+' dk önce'}: ${n}"></i>`).join('')}</div><div class="mn42-l"><span>30 dk önce</span><span>şimdi</span></div></section>
  <section class="gl40"><h3>Hangi sayfada kaç kişi?</h3>${pg.length?`<ul class="lp42">${pg.slice(0,6).map(([n,c])=>`<li><span>${esc(n)}</span><b>${c}</b><u style="width:${(c/L.length*100).toFixed(1)}%"></u></li>`).join('')}</ul>`:'<p class="mu40">Şu an sitede kimse yok.</p>'}</section>
 </div>
 <div class="db40-bot two lv42-bot">
  <section class="gl40"><div class="gl40-h"><div><h3>Canlı ziyaretçiler</h3><p class="mu40">Kimlik bilgisi tutulmaz; her ziyaretçi rastgele bir oturum koduyla görünür.</p></div></div>
   ${L.length?`<table class="tb40 lv42-tb"><thead><tr><th>Ziyaretçi</th><th>Şu anki sayfa</th><th>Cihaz</th><th>Kaynak</th><th class="n">Sitede</th></tr></thead><tbody>${L.map(v=>{const a=avatar42(v.sid);return `<tr data-sid="${esc(v.sid)}"><td><span class="av42" style="--kc:${a.c}">${esc(a.n.slice(2,4))}</span><b>${esc(a.n)}</b><small>${v.views} sayfa · ${ago42(v.last_at,now)}</small></td><td><b>${esc(pgName42(v.path,v.title))}</b><small>${esc(v.path)}</small></td><td><span class="dv42">${devIc42(v.device)}${esc(v.browser||'')}</span></td><td>${esc(refName42(v.ref))}</td><td class="n"><b>${dur42(v.first_at,now)}</b></td></tr>`}).join('')}</tbody></table>`:'<div class="lv42-empty"><span class="lv42-ring sm"><i></i></span><p><b>Şu an sitede kimse yok</b><br><span class="mu40">Biri ana siteyi açtığında burada anında görünür.</span></p></div>'}</section>
  <section class="gl40"><h3>Son hareketler</h3><p class="mu40">Son 30 dakikada açılan sayfalar</p>${(D.feed||[]).length?`<ul class="fd42">${D.feed.map(f=>{const a=avatar42(f.sid);return `<li><span class="av42 sm" style="--kc:${a.c}">${esc(a.n.slice(2,4))}</span><div><b>${esc(a.n)}</b> <span class="mu40">→</span> ${esc(pgName42(f.path,f.title))}<small>${devName42[f.device]||''} · ${ago42(f.at,now)}</small></div></li>`}).join('')}</ul>`:'<p class="mu40">Henüz hareket yok.</p>'}</section>
 </div>
 ${sbOn()?'':'<p class="mu40 nt42">Prototip modu: yalnızca bu tarayıcıdaki sekmeler görünür (ana siteyi başka bir sekmede açarak deneyebilirsiniz). Canlı kurulumda tüm ziyaretçiler görünür.</p>'}`}
function saLive42(){if(!LV42||Date.now()-LVt42>4000)liveFetch42().then(()=>{const b=document.getElementById('lv42b');if(b)b.innerHTML=liveBody42()});
 return `<div class="db40"><div class="db40-h"><div><h2>Canlı ziyaretçiler <span class="lvb42"><i class="lv42"></i>CANLI</span></h2><p>e-dukkanim.com'da şu an kim hangi sayfada</p></div><button class="btn sm" data-act="satab" data-v="ziyaret">${IC.chart42} Ziyaret istatistikleri</button></div><div id="lv42b">${liveBody42()}</div></div>`}
/* canlı sayfa açıkken 5 saniyede bir yenile (yalnızca içerik bölümü) */
setInterval(()=>{const b=document.getElementById('lv42b');if(!b||document.visibilityState!=='visible')return;liveFetch42().then(()=>{const b2=document.getElementById('lv42b');if(b2)b2.innerHTML=liveBody42()})},5000);
window.addEventListener('storage',e=>{if(!sbOn()&&(e.key===LIVE42||e.key===VLS42)){const b=document.getElementById('lv42b');if(b){LV42=liveLocal42();b.innerHTML=liveBody42()}}});

/* ---------- 4) panellerde sayfa geçiş animasyonu ---------- */
let pgKey42='',navY42=null;
function pgAnim42(){const adm=document.querySelector('.adm');if(!adm){pgKey42='';navY42=null;return}
 const on=adm.querySelector('.navs .nav.on');const key=(adm.classList.contains('sa')?'sa:':'p:')+(on?on.dataset.v:'');
 const navs=adm.querySelector('.navs');
 /* menüde kayan vurgu */
 if(navs&&on){let g=navs.querySelector('.ng42');if(!g){g=document.createElement('span');g.className='ng42';g.setAttribute('aria-hidden','true');navs.prepend(g)}
  if(getComputedStyle(navs).position==='static')navs.style.position='relative';
  const y=on.offsetTop,h=on.offsetHeight;if(navY42!==null&&navY42!==y&&key!==pgKey42){g.style.transition='none';g.style.transform=`translateY(${navY42}px)`;g.style.height=h+'px';g.getBoundingClientRect();g.style.transition='';}
  requestAnimationFrame(()=>{g.style.transform=`translateY(${y}px)`;g.style.height=h+'px';g.classList.add('on')});navY42=y}
 if(key===pgKey42)return;const first=!pgKey42;pgKey42=key;if(first)return;
 const m=adm.querySelector('.main');if(!m||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const kids=[...m.children];const tgt=kids.length===1&&kids[0].classList.contains('db40')?[...kids[0].children]:kids;
 m.classList.remove('pg42');void m.offsetWidth;m.classList.add('pg42');tgt.slice(0,12).forEach((e,i)=>{e.style.setProperty('--i',i);e.classList.add('pgi42')});
 setTimeout(()=>{m.classList.remove('pg42');m.querySelectorAll('.pgi42').forEach(e=>e.classList.remove('pgi42'))},1100)}
{const r0=render;render=function(){const o=r0.apply(this,arguments);try{if(trackable42())vTrack42();else vLeave42();pgAnim42()}catch(e){}return o}}
window.addEventListener('hashchange',()=>{try{if(trackable42())vTrack42()}catch(e){}});

/* ---------- 5) giriş ekranları: panel temasında ---------- */
{const r0=render;render=function(){const o=r0.apply(this,arguments);try{const a=document.querySelector('#app');const lg=!!(a&&a.querySelector(':scope > .auth, :scope > .salog, .salog'));document.documentElement.classList.toggle('lg42',lg)}catch(e){}return o}}
{const sl=saLogin;saLogin=function(){let h=sl.apply(this,arguments);try{const a=brand('light'),b=brand('dark');if(a!==b)h=h.split(a).join(b)}catch(e){}return h}}
{const as=authSide;authSide=function(){let h=as.apply(this,arguments);const w=`<div class="ab42" aria-hidden="true"><div class="ab42-k"><small>Bugünkü satış</small><b>₺18.420</b><em>▲ %12</em>${spark40([3,4.2,3.6,5.1,4.7,6.3,5.8,7.4],C40.teal)}</div>
<div class="ab42-o">${IC.check}<div><b>Yeni sipariş</b><small>#10249 · ₺1.480 · kartla ödendi</small></div></div>
<div class="ab42-d">${donut40([{n:'Teslim',v:46,c:C40.green},{n:'Kargoda',v:24,c:C40.violet},{n:'Hazır',v:18,c:C40.amber}],'88','Sipariş')}</div></div>`;
 return h.replace('<div class="ab-in">',w+'<div class="ab-in">')}}
