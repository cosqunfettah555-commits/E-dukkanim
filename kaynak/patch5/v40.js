/* ================= v40 · YENİ NESİL GÖSTERGE PANELLERİ (koyu cam tasarım, yumuşak grafikler) ================= */
const C40={teal:'#5eead4',amber:'#fbbf24',violet:'#a78bfa',pink:'#f472b6',sky:'#7dd3fc',green:'#4ade80',red:'#fb7185',orange:'#fb923c',slate:'#94a3b8'};
let ID40=0;
const n40=v=>(Math.round(v*10)/10).toLocaleString('tr-TR');
const sh40=v=>{v=+v||0;const a=Math.abs(v);return a>=1e6?'₺'+(v/1e6).toLocaleString('tr-TR',{maximumFractionDigits:2})+' Mn':a>=1e4?'₺'+(v/1e3).toLocaleString('tr-TR',{maximumFractionDigits:1})+' B':tl0(Math.round(v))};
/* monoton kübik eğri: aşırı salınım yapmaz, sıfırın altına inmez */
function mono40(P){const n=P.length;if(!n)return '';if(n===1)return `M${P[0][0]},${P[0][1]}`;if(n===2)return `M${P[0][0]},${P[0][1]}L${P[1][0]},${P[1][1]}`;
 const dx=[],m=[],t=[];for(let i=0;i<n-1;i++){dx[i]=P[i+1][0]-P[i][0];m[i]=(P[i+1][1]-P[i][1])/(dx[i]||1)}
 t[0]=m[0];t[n-1]=m[n-2];for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:3*(dx[i-1]+dx[i])/((2*dx[i]+dx[i-1])/m[i-1]+(dx[i]+2*dx[i-1])/m[i]);
 let d=`M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;for(let i=0;i<n-1;i++){const h=dx[i]/3;d+=`C${(P[i][0]+h).toFixed(1)},${(P[i][1]+t[i]*h).toFixed(1)} ${(P[i+1][0]-h).toFixed(1)},${(P[i+1][1]-t[i+1]*h).toFixed(1)} ${P[i+1][0].toFixed(1)},${P[i+1][1].toFixed(1)}`}return d}
const dlt40=(a,b,inv)=>{if(!b)return a?'<span class="dp40 up">yeni</span>':'<span class="dp40">—</span>';const d=(a-b)/b*100,good=inv?d<=0:d>=0;return `<span class="dp40 ${good?'up':'dn'}">${d>=0?'▲':'▼'} %${Math.abs(d).toFixed(1).replace('.',',')}</span>`};
/* küçük eğilim grafiği */
function spark40(V,col){const W=200,H=52;const id='s40'+(++ID40);if(!V.length)V=[0,0];const mx=Math.max(1e-9,...V),mn=Math.min(0,...V);const x=i=>V.length<2?W/2:4+i*((W-8)/(V.length-1)),y=v=>H-6-(v-mn)/((mx-mn)||1)*(H-16);
 const P=V.map((v,i)=>[x(i),y(v)]);const d=mono40(P);const L=P[P.length-1];
 return `<svg class="sp40" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${L[0]},${H}L${P[0][0]},${H}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" vector-effect="non-scaling-stroke"/><circle cx="${L[0]}" cy="${L[1]}" r="3.2" fill="#fff" stroke="${col}" stroke-width="2"/></svg>`}
/* iki seri: bu dönem / önceki dönem; aradaki fark yeşil (öndeyiz) veya kırmızı (geride) */
function dual40(cur,prev,lab,opt={}){const W=820,H=280,pl=62,pr=14,pt=14,pb=30;const id='d40'+(++ID40);const n=Math.max(cur.length,1);
 const mxv=Math.max(1,...cur,...prev);const nice=v=>{const p=Math.pow(10,Math.floor(Math.log10(v)));const f=v/p;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p};const mx=opt.num?Math.max(4,Math.ceil(mxv*1.08/4)*4):nice(mxv*1.08);
 const x=i=>n<2?pl+(W-pl-pr)/2:pl+i*((W-pl-pr)/(n-1)),y=v=>pt+(H-pt-pb)*(1-v/mx);
 const PC=cur.map((v,i)=>[x(i),y(v)]),PP=prev.map((v,i)=>[x(i),y(v)]);const dc=mono40(PC),dp=mono40(PP);const B=H-pb;
 const ac=`${dc}L${x(n-1)},${B}L${x(0)},${B}Z`,ap=`${dp}L${x(n-1)},${B}L${x(0)},${B}Z`;
 const grid=[0,.25,.5,.75,1].map(k=>`<line x1="${pl}" x2="${W-pr}" y1="${y(mx*k).toFixed(1)}" y2="${y(mx*k).toFixed(1)}"/><text x="${pl-10}" y="${(y(mx*k)+4).toFixed(1)}" text-anchor="end">${opt.num?Math.round(mx*k).toLocaleString('tr-TR'):sh40(mx*k)}</text>`).join('');
 const step=Math.max(1,Math.ceil(n/(opt.ticks||9)));
 /* kesişim noktaları (doğrusal yaklaşık) */
 let X='';for(let i=0;i<n-1;i++){const a=cur[i]-prev[i],b=cur[i+1]-prev[i+1];if(a*b<0){const f=a/(a-b);const xx=x(i)+f*(x(i+1)-x(i));const yy=y(cur[i]+f*(cur[i+1]-cur[i]));X+=`<circle class="xp" cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="4"/>`}}
 const tt=JSON.stringify(lab.map((l,i)=>[l,cur[i]||0,prev[i]||0]));
 return `<div class="ch40w"><svg class="ch40" viewBox="0 0 ${W} ${H}" data-x0="${pl}" data-x1="${W-pr}" data-n="${n}" data-tt="${esc(tt)}" data-l1="${esc(opt.l1||'Bu dönem')}" data-l2="${esc(opt.l2||'Önceki dönem')}" data-num="${opt.num?1:''}" role="img" aria-label="${esc(opt.aria||'Ciro grafiği')}">
 <defs><linearGradient id="${id}u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C40.teal}" stop-opacity=".55"/><stop offset="1" stop-color="${C40.teal}" stop-opacity=".12"/></linearGradient>
 <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C40.red}" stop-opacity=".55"/><stop offset="1" stop-color="${C40.red}" stop-opacity=".12"/></linearGradient>
 <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C40.teal}" stop-opacity=".16"/><stop offset="1" stop-color="${C40.teal}" stop-opacity="0"/></linearGradient>
 <mask id="${id}mu" maskUnits="userSpaceOnUse"><rect width="${W}" height="${H}" fill="#fff"/><path d="${ap}" fill="#000"/></mask><mask id="${id}md" maskUnits="userSpaceOnUse"><rect width="${W}" height="${H}" fill="#fff"/><path d="${ac}" fill="#000"/></mask></defs>
 <g class="gr">${grid}</g><path d="${ac}" fill="url(#${id}b)"/><path d="${ac}" fill="url(#${id}u)" mask="url(#${id}mu)"/><path d="${ap}" fill="url(#${id}d)" mask="url(#${id}md)"/>
 <path class="lp" d="${dp}" stroke="${C40.amber}"/><path class="lc" d="${dc}" stroke="${C40.teal}"/>${X}
 <circle class="ep" cx="${x(n-1)}" cy="${y(cur[n-1]||0)}" r="5" stroke="${C40.teal}"/>
 ${lab.map((l,i)=>(i%step===0&&(i===n-1||n-1-i>=step*.7))||i===n-1?`<text class="xl" x="${x(i).toFixed(1)}" y="${H-8}" text-anchor="${i===0?'start':i===n-1?'end':'middle'}">${esc(l)}</text>`:'').join('')}
 <line class="hx" x1="0" x2="0" y1="${pt}" y2="${B}" style="display:none"/><circle class="hc" r="5" style="display:none" stroke="${C40.teal}"/><circle class="hp" r="4" style="display:none" stroke="${C40.amber}"/></svg><div class="tt40" hidden></div></div>`}
/* halka grafik */
function donut40(S,center,sub){const R=74,sw=20,C=2*Math.PI*R;const tot=S.reduce((s,x)=>s+x.v,0);let off=0;const gap=S.filter(x=>x.v>0).length>1?6:0;
 const arcs=tot?S.filter(x=>x.v>0).map(x=>{const len=Math.max(0,x.v/tot*C-gap);const a=`<circle r="${R}" cx="100" cy="100" fill="none" stroke="${x.c}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${len.toFixed(2)} ${(C-len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 100 100)"><title>${esc(x.n)}</title></circle>`;off+=x.v/tot*C;return a}).join(''):`<circle r="${R}" cx="100" cy="100" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="${sw}"/>`;
 return `<div class="dn40"><svg viewBox="0 0 200 200" role="img" aria-label="Dağılım"><circle r="${R}" cx="100" cy="100" fill="none" stroke="rgba(255,255,255,.05)" stroke-width="${sw+10}"/>${arcs}<text x="100" y="90" text-anchor="middle" class="dl1">${esc(sub||'Toplam')}</text><text x="100" y="118" text-anchor="middle" class="dl2">${esc(center)}</text></svg>
 <ul>${S.map(x=>`<li><i style="background:${x.c}"></i><span>${esc(x.n)}</span><b>${esc(x.f||String(x.v))}</b><em>${tot?'%'+Math.round(x.v/tot*100):'—'}</em></li>`).join('')}</ul></div>`}
/* yığılmış sütunlar */
function stack40(B,keys,lab){const W=460,H=230,pl=44,pb=26,pt=10;const n=B.length||1;const tot=B.map(b=>keys.reduce((s,k)=>s+(b[k.k]||0),0));const mxv=Math.max(1,...tot);
 const nice=v=>{const p=Math.pow(10,Math.floor(Math.log10(v)));const f=v/p;return (f<=1?1:f<=2?2:f<=5?5:10)*p};const mx=nice(mxv);const y=v=>pt+(H-pt-pb)*(1-v/mx);
 const bw=Math.min(30,(W-pl-10)/n*.56),gx=(W-pl-10)/n;let g='';
 B.forEach((b,i)=>{let acc=0;const cx=pl+gx*i+gx/2;keys.forEach(k=>{const v=b[k.k]||0;if(!v)return;const y0=y(acc),y1=y(acc+v);const hh=Math.max(0,y0-y1-2);g+=`<rect x="${(cx-bw/2).toFixed(1)}" y="${(y1+1).toFixed(1)}" width="${bw.toFixed(1)}" height="${hh.toFixed(1)}" rx="5" fill="${k.c}"><title>${esc(lab[i]+' · '+k.n+': '+tl0(Math.round(v)))}</title></rect>`;acc+=v})});
 const grid=[0,.5,1].map(k=>`<line x1="${pl}" x2="${W}" y1="${y(mx*k).toFixed(1)}" y2="${y(mx*k).toFixed(1)}"/><text x="${pl-8}" y="${(y(mx*k)+4).toFixed(1)}" text-anchor="end">${sh40(mx*k)}</text>`).join('');
 const step=Math.max(1,Math.ceil(n/8));
 return `<svg class="st40" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kategori bazında satış"><g class="gr">${grid}</g>${g}${lab.map((l,i)=>i%step===0?`<text class="xl" x="${(pl+gx*i+gx/2).toFixed(1)}" y="${H-6}" text-anchor="middle">${esc(l)}</text>`:'').join('')}</svg>`}
/* fareyle üzerine gelince değerler */
window.__tl40=v=>tl(v);
window.addEventListener('resize',()=>document.querySelectorAll('.tt40').forEach(t=>t.hidden=true),{passive:true});
document.addEventListener('mousemove',e=>{const s=e.target.closest&&e.target.closest('svg.ch40');document.querySelectorAll('.tt40:not([hidden])').forEach(t=>{if(!s||t.previousElementSibling!==s){t.hidden=true;const o=t.previousElementSibling;if(o)o.querySelectorAll('.hx,.hc,.hp').forEach(z=>z.style.display='none')}});if(!s)return;
 let D;try{D=JSON.parse(s.dataset.tt)}catch(_){return}const r=s.getBoundingClientRect(),vb=s.viewBox.baseVal;const vx=(e.clientX-r.left)/r.width*vb.width;const x0=+s.dataset.x0,x1=+s.dataset.x1,n=+s.dataset.n;
 const i=Math.max(0,Math.min(n-1,Math.round(n<2?0:(vx-x0)/((x1-x0)/(n-1)))));const X=n<2?(x0+x1)/2:x0+i*((x1-x0)/(n-1));
 const lc=s.querySelector('.lc'),lp=s.querySelector('.lp');const ptAt=(p,xx)=>{if(!p)return null;let lo=0,hi=p.getTotalLength();for(let k=0;k<22;k++){const m=(lo+hi)/2;if(p.getPointAtLength(m).x<xx)lo=m;else hi=m}return p.getPointAtLength((lo+hi)/2)};
 const a=ptAt(lc,X),b=ptAt(lp,X);const hx=s.querySelector('.hx'),hc=s.querySelector('.hc'),hp=s.querySelector('.hp');hx.setAttribute('x1',X);hx.setAttribute('x2',X);hx.style.display='';if(a){hc.setAttribute('cx',a.x);hc.setAttribute('cy',a.y);hc.style.display=''}if(b){hp.setAttribute('cx',b.x);hp.setAttribute('cy',b.y);hp.style.display=''}
 const t=s.nextElementSibling;const d=D[i]||['',0,0];const tl=s.dataset.num?(v=>Math.round(v).toLocaleString('tr-TR')):window.__tl40;const df=d[1]-d[2];t.innerHTML=`<b>${esc(d[0])}</b><div><i style="background:${C40.teal}"></i>${esc(s.dataset.l1)}<span>${tl(d[1])}</span></div><div><i style="background:${C40.amber}"></i>${esc(s.dataset.l2)}<span>${tl(d[2])}</span></div><div class="${df>=0?'up':'dn'}">Fark<span>${df>=0?'+':'−'}${tl(Math.abs(df))}</span></div>`;t.hidden=false;
 const w=t.parentElement.getBoundingClientRect();let L=(X/vb.width)*r.width+(r.left-w.left)+14;if(L+190>w.width)L-=208;t.style.left=L+'px';t.style.top=Math.max(4,((a?a.y:0)/vb.height)*r.height-30)+'px'},{passive:true});

/* ---------- mağaza › Genel bakış ---------- */
const STC40={yeni:C40.sky,odendi:C40.sky,hazir:C40.amber,kargo:C40.violet,teslim:C40.green,iptal:C40.slate,iade:C40.red,odeme:C40.orange};
function topCat40(t,pid){const p=t.products.find(x=>x.id===pid);if(!p)return 'Diğer';let c=(t.categories||[]).find(x=>x.id===p.cat);let g=0;while(c&&c.parent&&g++<6){const up=(t.categories||[]).find(x=>x.id===c.parent);if(!up)break;c=up}return c?c.n:'Diğer'}
function buckets40(R,maxB){const span=R.b-R.a;if(R.hourly){const k=4;return [...Array(6)].map((_,i)=>({a:R.a+i*k*36e5,b:R.a+(i+1)*k*36e5-1,l:String(i*k).padStart(2,'0')+':00'}))}
 const days=Math.max(1,Math.round(span/864e5));const nb=Math.min(maxB,days);const per=Math.ceil(days/nb);const out=[];for(let i=0;i<nb;i++){const a=R.a+i*per*864e5;if(a>R.b)break;out.push({a,b:Math.min(R.b,a+per*864e5-1),l:new Date(a).toLocaleDateString('tr-TR',{day:'numeric',month:'short'})})}return out}
function series40(t,R,fn){const out=[],prev=[],lab=[];if(R.hourly){for(let h=0;h<24;h++){const a=R.a+h*36e5;out.push(fn(gStats29(t,a,a+36e5-1)));prev.push(fn(gStats29(t,R.pa+h*36e5,R.pa+h*36e5+36e5-1)));lab.push(String(h).padStart(2,'0')+':00')}}
 else{const n=Math.round((R.b-R.a)/864e5)+1;for(let i=0;i<n;i++){const a=R.a+i*864e5;if(a>R.b)break;out.push(fn(gStats29(t,a,a+864e5-1)));prev.push(fn(gStats29(t,R.pa+i*864e5,R.pa+i*864e5+864e5-1)));lab.push(new Date(a).toLocaleDateString('tr-TR',{day:'numeric',month:'short'}))}}return{out,prev,lab}}
const kpi40=(ic,col,l,v,dl,sub,sp)=>`<div class="kp40" style="--kc:${col}"><div class="kp40-h"><span class="kp40-i">${ic}</span>${dl}</div><span class="kp40-l">${l}</span><b class="kp40-v">${v}</b><small>${sub}</small>${sp}</div>`;
tGenel=function(t){const k=ui.gp29||'bugun';const R=gRange29(k);const S=gStats29(t,R.a,R.b),P=gStats29(t,R.pa,R.pb);const lbl=(GP29.find(x=>x[0]===k)||[])[1]||'';
 /* rapor verisi (sepete ekleme, dönüşüm) */
 const ev=sbOn()?(REV[t.slug+'|'+(k==='bugun'||k==='dun'?'7':k)]||null):((t.stats&&t.stats.ev)||[]);if(sbOn()&&!ev){const kk=k==='bugun'||k==='dun'?'7':k;const key=t.slug+'|'+kk;REV[key]=[];const[s0]=rangeOf(kk);const o0=ui.rper;ui.rper=kk;let pr;try{pr=loadEvents(t,s0)}finally{ui.rper=o0}Promise.resolve(pr).then(e=>{if(Array.isArray(e))REV[key]=e;render()}).catch(()=>{})}
 const old=ui.rper;ui.rper=k==='bugun'?'bugun':k==='dun'?'7':k;let D={};try{D=repData(t,ev||[])}catch(e){}ui.rper=old;
 const SR=series40(t,R,s=>s.rev),SN=series40(t,R,s=>s.n),SA=series40(t,R,s=>s.aov),SM=series40(t,R,s=>s.mem);
 const diff=S.rev-P.rev;
 /* sipariş durumu dağılımı */
 const O=S.O;const stl=['yeni','hazir','kargo','teslim','iptal','iade'];const stv=stl.map(s=>{const L=O.filter(o=>s==='yeni'?['yeni','odendi'].includes(o.status):o.status===s);return{n:STN[s]||s,v:L.length,f:tl0(Math.round(L.reduce((a,o)=>a+(+o.total||0),0))),c:STC40[s]}});
 /* kategori bazında satış */
 const BK=buckets40(R,8);const catTot={};S.V.forEach(o=>(o.items||[]).forEach(i=>{const c=topCat40(t,i.pid);catTot[c]=(catTot[c]||0)+(+i.price||0)*(+i.qty||0)}));
 const topC=Object.entries(catTot).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);const pal=[C40.violet,C40.sky,C40.pink,C40.amber];
 const keys=[...topC.map((c,i)=>({k:c,n:c,c:pal[i]})),{k:'__d',n:'Diğer',c:pal[3]}];
 const bars=BK.map(b=>{const o={};S.V.filter(x=>x.date>=b.a&&x.date<=b.b).forEach(x=>(x.items||[]).forEach(i=>{let c=topCat40(t,i.pid);if(!topC.includes(c))c='__d';o[c]=(o[c]||0)+(+i.price||0)*(+i.qty||0)}));return o});
 const perWeek=BK.length?S.rev/BK.length:0;
 /* sipariş ekonomisi */
 const sub=S.V.reduce((s,o)=>s+(+o.sub||0),0),ship=S.V.reduce((s,o)=>s+(+o.ship||0),0),disc=S.V.reduce((s,o)=>s+(+o.disc||0),0);const gross=sub+ship+disc||1;
 const allByC={};t.orders.filter(o=>!['iptal','odeme'].includes(o.status)).forEach(o=>{const e=((o.customer||{}).email||(o.customer||{}).name||'').toLowerCase();if(e)allByC[e]=(allByC[e]||0)+1});
 const perC=new Set(S.V.map(o=>((o.customer||{}).email||(o.customer||{}).name||'').toLowerCase()).filter(Boolean));const rep=[...perC].filter(e=>allByC[e]>1).length;
 const tile=(l,v)=>`<div class="ue40-t"><span>${l}</span><b>${v}</b></div>`;
 /* bekleyen işler, son siparişler, kritik stok */
 const crit=critOf(t);const low=t.products.filter(p=>p.on!==false&&Object.values(p.stock||{}).some(v=>+v<=crit));const rec=[...t.orders].sort((a,b)=>b.date-a.date).slice(0,6);
 const todo=[['yeni','Yeni sipariş','siparisler',t.orders.filter(o=>o.status==='yeni'||o.status==='odendi').length,C40.sky],['hazir','Hazırlanıyor','siparisler',t.orders.filter(o=>o.status==='hazir').length,C40.amber],['iade','İade talebi','siparisler',retList29(t).filter(r=>retStatus29(t,r)==='bekliyor').length,C40.red],['yorum','Onay bekleyen yorum','pazarlama',typeof revPending28==='function'?revPending28(t).length:0,C40.violet],['stok','Kritik stok','stok',low.length,C40.orange]];
 const hl=(title,r,s2,col)=>`<div class="hl40" style="--kc:${col}"><small>${title}</small>${r?`<div class="hl40-p">${art(r.p,'rt')}<div><b>${esc(r.p.name)}</b><span>${s2(r)}</span></div></div>`:'<p class="mu40">Bu dönemde veri yok</p>'}</div>`;
 const nm=(t.company&&t.company.owner)||'';
 return `<div class="db40">
 <div class="db40-h"><div><h2>Genel bakış</h2><p>${nm?`Merhaba ${esc(nm.split(' ')[0])} · `:''}${new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'})} · ciro, sipariş ve müşteri özeti</p></div>
 <div class="sg40" role="tablist" aria-label="Dönem">${GP29.map(([v,n])=>`<button role="tab" aria-selected="${k===v}" class="${k===v?'on':''}" data-act="gp29" data-v="${v}">${n}</button>`).join('')}</div></div>
 <div class="db40-top">
  <section class="gl40 big40"><div class="gl40-h"><div><h3>Ciro · bu dönem ve önceki dönem</h3><div class="big40-v"><b class="${diff>=0?'up':'dn'}">${diff>=0?'+':'−'}${sh40(Math.abs(diff))}</b><span>önceki döneme göre fark</span>${S.rev>P.rev&&P.rev?'<em class="ok40">Önceki dönemin önünde</em>':S.rev<P.rev?'<em class="bd40">Önceki dönemin gerisinde</em>':''}</div></div>
  <div class="lg40"><span><i style="background:${C40.teal}"></i>${esc(lbl)}</span><span><i style="background:${C40.amber}"></i>Önceki dönem</span><span><i class="sq" style="background:${C40.teal}"></i>Önde</span><span><i class="sq" style="background:${C40.red}"></i>Geride</span></div></div>
  ${dual40(SR.out,SR.prev,SR.lab,{l1:lbl,l2:'Önceki dönem',aria:'Ciro grafiği'})}</section>
  <div class="kps40">${kpi40('<b>₺</b>',C40.teal,'Ciro',sh40(S.rev),dlt40(S.rev,P.rev),'önceki döneme göre',spark40(SR.out,C40.teal))}
  ${kpi40(IC.box||'',C40.pink,'Sipariş',S.n,dlt40(S.n,P.n),`${S.items} ürün satıldı`,spark40(SN.out,C40.pink))}
  ${kpi40(IC.cart||'',C40.violet,'Ortalama sepet',sh40(S.aov),dlt40(S.aov,P.aov),'sipariş başına',spark40(SA.out,C40.violet))}
  ${kpi40(IC.users||'',C40.sky,'Yeni üye',S.mem,dlt40(S.mem,P.mem),`iptal ${S.iptal} · iade ${S.iade}`,spark40(SM.out,C40.sky))}</div>
 </div>
 <div class="db40-mid">
  <section class="gl40"><h3>Sipariş durumları</h3><p class="mu40">${esc(lbl)} · ${O.length} sipariş</p>${donut40(stv,sh40(O.reduce((a,o)=>a+(+o.total||0),0)),'Toplam')}</section>
  <section class="gl40"><div class="gl40-h"><div><h3>Kategoriye göre satış</h3><p class="mu40">${R.hourly?'4 saatlik dilimler':BK.length+' dilim'} · ürün tutarı</p></div><b class="tag40">${sh40(perWeek)} / dilim</b></div>
   <div class="lg40 sm">${keys.filter(x=>x.k==='__d'?bars.some(b=>b.__d):1).map(x=>`<span><i style="background:${x.c}"></i>${esc(x.n)}</span>`).join('')}</div>${stack40(bars,keys,BK.map(b=>b.l))}</section>
  <section class="gl40"><div class="gl40-h"><div><h3>Sipariş ekonomisi</h3><p class="mu40">Sipariş başına ortalamalar</p></div><b class="tag40">${sh40(S.aov)} / sipariş</b></div>
   <div class="ue40-bar"><i style="width:${(sub/gross*100).toFixed(1)}%;background:${C40.violet}"></i><i style="width:${(ship/gross*100).toFixed(1)}%;background:${C40.sky}"></i><i style="width:${(disc/gross*100).toFixed(1)}%;background:${C40.pink}"></i></div>
   <div class="lg40 sm"><span><i style="background:${C40.violet}"></i>Ürün</span><span><i style="background:${C40.sky}"></i>Kargo</span><span><i style="background:${C40.pink}"></i>İndirim</span></div>
   <div class="ue40">${tile('Ortalama sepet',sh40(S.aov))}${tile('Sipariş başına ürün',S.n?n40(S.items/S.n):'—')}${tile('Sepetten siparişe',D.addC?'%'+n40(D.rate):'—')}${tile('Ortalama kargo',S.n?sh40(ship/S.n):'—')}${tile('Tekrar eden müşteri',perC.size?'%'+Math.round(rep/perC.size*100):'—')}${tile('İptal + iade oranı',O.length?'%'+Math.round((S.iptal+S.iade)/O.length*100):'—')}</div></section>
 </div>
 <div class="db40-hl">${hl('En çok sipariş verilen ürün',D.topOrd,r=>`${r.ordQty} adet · ${r.ord} sipariş`,C40.green)}${hl('Sepete eklenip alınmayan',D.topNo,r=>`${r.addQty} kez sepete eklendi · ${r.ordQty} adet satıldı`,C40.orange)}${hl('En çok favorilere eklenen',D.topFav,r=>`${r.favAll} müşterinin favorisinde`,C40.pink)}</div>
 <div class="db40-bot">
  <section class="gl40"><h3>Bekleyen işler</h3><ul class="td40">${todo.map(([c,l,tab,n,col])=>`<li><button data-act="tab" data-v="${tab}" class="${n?'has':''}" style="--kc:${col}"><i></i>${l}<b>${n}</b></button></li>`).join('')}</ul></section>
  <section class="gl40"><div class="gl40-h"><h3>Son siparişler</h3><button class="lk40" data-act="tab" data-v="siparisler">Tümü →</button></div>${rec.length?`<table class="tb40"><tbody>${rec.map(o=>`<tr data-act="order" data-v="${o.id}" tabindex="0"><td><b>${esc(o.no)}</b><small>${fdt(o.date)}</small></td><td>${esc((o.customer||{}).name||'')}</td><td><span class="st40" style="--kc:${STC40[o.status]||C40.slate}">${esc(STN[o.status]||o.status)}</span></td><td class="n"><b>${tl(o.total)}</b></td></tr>`).join('')}</tbody></table>`:'<p class="mu40">Henüz sipariş yok. Mağazanızı paylaşın; ilk siparişler burada görünür.</p>'}</section>
  <section class="gl40"><div class="gl40-h"><h3>Kritik stok</h3><button class="lk40" data-act="tab" data-v="stok">Stok →</button></div>${low.length?`<ul class="cr40">${low.slice(0,6).map(p=>{const m=Math.min(...Object.values(p.stock||{}).map(Number));return `<li>${art(p,'rt')}<span>${esc(p.name)}</span><b class="${m<=0?'bd':''}">${m<=0?'Tükendi':m+' adet'}</b></li>`}).join('')}</ul>`:'<p class="mu40">Kritik seviyede ürün yok.</p>'}</section>
 </div></div>`};

/* ---------- süper yönetici › Platform genel bakış ---------- */
saGenel=function(){const TS=Object.values(DB.tenants).filter(t=>!t.isDemo),L=DB.ledger||[],now=new Date();const nDemo=Object.values(DB.tenants).filter(t=>t.isDemo).length;const mk=d=>new Date(d).getFullYear()+'-'+new Date(d).getMonth();
 const act=TS.filter(isOpen),exp=TS.filter(t=>!t.suspended&&daysLeft(t)<0),soon=TS.filter(t=>isOpen(t)&&daysLeft(t)<=7).sort((a,b)=>a.plan.renew-b.plan.renew);
 const tot=L.reduce((s,x)=>s+x.amount,0),MRR=act.reduce((s,t)=>s+mrr(t),0);
 const M=[...Array(12)].map((_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-11+i,1);const k=d.getFullYear()+'-'+d.getMonth();const xs=L.filter(x=>mk(x.at)===k);const ab=xs.filter(x=>x.type!=='tema').reduce((s,x)=>s+x.amount,0),tm=xs.filter(x=>x.type==='tema').reduce((s,x)=>s+x.amount,0);
  const nw=TS.filter(t=>mk(t.createdAt||0)===k).length;return{d,ab,tm,all:ab+tm,nw}});
 const PM=[...Array(12)].map((_,i)=>{const d=new Date(now.getFullYear()-1,now.getMonth()-11+i,1);const k=d.getFullYear()+'-'+d.getMonth();return L.filter(x=>mk(x.at)===k).reduce((s,x)=>s+x.amount,0)});
 const cm=M[11],pm=M[10];const lab=M.map(m=>m.d.toLocaleDateString('tr-TR',{month:'short',year:'2-digit'}));
 const openT=(DB.tickets||[]).filter(k=>k.status==='acik').length;const tk=(DB.tickets||[]).slice().sort((a,b)=>b.updated-a.updated).slice(0,5);
 const pc=[C40.slate,C40.violet,C40.teal,C40.pink,C40.amber];const dist=PLANS.map((p,i)=>({n:p.name,v:act.filter(t=>t.plan.id===p.id).length,c:pc[(i+1)%pc.length]}));dist.forEach(d=>d.f=String(d.v));
 const arpu=act.length?MRR/act.length:0;const themeShare=tot?L.filter(x=>x.type==='tema').reduce((s,x)=>s+x.amount,0)/tot:0;
 const tile=(l,v)=>`<div class="ue40-t"><span>${l}</span><b>${v}</b></div>`;
 const warn=!(DB.platform.title&&DB.platform.vkn)?'<div class="wr40"><span><b>Platform şirket bilgileri eksik.</b> Sözleşmelerde ve ana site alt bilgisinde yer tutucular görünüyor.</span><button class="btn sm" data-act="satab" data-v="sirket">Şimdi gir</button></div>':'';
 const u=typeof usageCard==='function'?usageCard():'';
 return `<div class="db40">${warn}
 <div class="db40-h"><div><h2>Platform genel bakış</h2><p>${TS.length} mağaza${nDemo?' · '+nDemo+' demo':''} · ${act.length} aktif abonelik · toplam ciro ${tl(tot)} (KDV hariç)</p></div></div>
 <div class="db40-top">
  <section class="gl40 big40"><div class="gl40-h"><div><h3>Son 12 ay ciro</h3><div class="big40-v"><b class="${cm.all>=pm.all?'up':'dn'}">${sh40(cm.all)}</b><span>bu ay · KDV hariç</span>${cm.all>pm.all&&pm.all?'<em class="ok40">Geçen aydan yüksek</em>':''}</div></div>
  <div class="lg40"><span><i style="background:${C40.teal}"></i>Son 12 ay</span><span><i style="background:${C40.amber}"></i>Önceki 12 ay</span></div></div>
  ${dual40(M.map(m=>m.all),PM,lab,{l1:'Bu yıl',l2:'Geçen yıl',ticks:12,aria:'Aylık platform cirosu'})}</section>
  <div class="kps40">${kpi40(IC.store||IC.home||'',C40.teal,'Aktif mağaza',act.length,dlt40(act.length,Math.max(0,act.length-cm.nw)),`${exp.length} süresi dolmuş · ${TS.filter(t=>t.suspended).length} askıda`,spark40(M.map((m,i)=>M.slice(0,i+1).reduce((s,x)=>s+x.nw,0)),C40.teal))}
  ${kpi40('<b>₺</b>',C40.pink,'Bu ay ciro',sh40(cm.all),dlt40(cm.all,pm.all),'KDV hariç',spark40(M.map(m=>m.all),C40.pink))}
  ${kpi40(IC.spark||IC.sparkle||'',C40.violet,'Aylık yinelenen gelir',sh40(MRR),'<span class="dp40">MRR</span>','aktif aboneliklerin aylık karşılığı',spark40(M.map(m=>m.ab),C40.violet))}
  ${kpi40(IC.headset||IC.help||'',C40.sky,'Açık destek talebi',openT,openT?'<span class="dp40 dn">açık</span>':'<span class="dp40 up">temiz</span>',`${soon.length} abonelik 7 gün içinde bitiyor`,spark40(M.map(m=>m.nw),C40.sky))}</div>
 </div>
 <div class="db40-mid">
  <section class="gl40"><h3>Paket dağılımı</h3><p class="mu40">Aktif abonelikler</p>${donut40(dist,String(act.length),'Abonelik')}</section>
  <section class="gl40"><div class="gl40-h"><div><h3>Gelir kaynakları</h3><p class="mu40">Aylık · abonelik ve tema satışı</p></div><b class="tag40">${sh40(M.slice(-6).reduce((s,m)=>s+m.all,0)/6)} / ay</b></div>
   <div class="lg40 sm"><span><i style="background:${C40.violet}"></i>Abonelik</span><span><i style="background:${C40.pink}"></i>Tema</span></div>${stack40(M.slice(-8).map(m=>({ab:m.ab,tm:m.tm})),[{k:'ab',n:'Abonelik',c:C40.violet},{k:'tm',n:'Tema',c:C40.pink}],M.slice(-8).map(m=>m.d.toLocaleDateString('tr-TR',{month:'short'})))}</section>
  <section class="gl40"><div class="gl40-h"><div><h3>Birim ekonomi</h3><p class="mu40">Aktif mağaza başına, aylık</p></div><b class="tag40">${sh40(arpu)} / mağaza</b></div>
   <div class="ue40-bar"><i style="width:${((1-themeShare)*100).toFixed(1)}%;background:${C40.violet}"></i><i style="width:${(themeShare*100).toFixed(1)}%;background:${C40.pink}"></i></div>
   <div class="lg40 sm"><span><i style="background:${C40.violet}"></i>Abonelik payı</span><span><i style="background:${C40.pink}"></i>Tema payı</span></div>
   <div class="ue40">${tile('Mağaza başına gelir',sh40(arpu))}${tile('Yıllık gelir hızı',sh40(MRR*12))}${tile('Bu ay yeni mağaza',cm.nw)}${tile('Süresi dolan',exp.length)}${tile('7 gün içinde bitecek',soon.length)}${tile('Toplam ciro',sh40(tot))}</div></section>
 </div>
 ${u?`<div class="db40-u">${u}</div>`:''}
 <div class="db40-bot two">
  <section class="gl40"><div class="gl40-h"><h3>Süresi yaklaşan / dolan abonelikler</h3><button class="lk40" data-act="satab" data-v="magazalar">Tümü →</button></div>${[...exp,...soon].length?`<table class="tb40"><tbody>${[...exp,...soon].slice(0,6).map(t=>`<tr data-act="sastore" data-v="${esc(t.slug)}" tabindex="0"><td><b>${esc(t.company.title)}</b><small>${esc(planOf(t).name)}</small></td><td>${fdate(t.plan.renew)}</td><td class="n">${dlPill(t)}</td></tr>`).join('')}</tbody></table>`:'<p class="mu40">Yakın tarihte biten abonelik yok.</p>'}</section>
  <section class="gl40"><div class="gl40-h"><h3>Son destek talepleri</h3><button class="lk40" data-act="satab" data-v="destek">Tümü →</button></div>${tk.length?`<table class="tb40"><tbody>${tk.map(k=>`<tr data-act="satab" data-v="destek" tabindex="0"><td><b>${esc(k.subject||k.title||'Talep')}</b><small>${esc((DB.tenants[k.slug]||{company:{}}).company.title||k.slug||'')}</small></td><td>${fdate(k.updated)}</td><td class="n"><span class="st40" style="--kc:${k.status==='acik'?C40.amber:C40.green}">${k.status==='acik'?'Açık':'Kapandı'}</span></td></tr>`).join('')}</tbody></table>`:'<p class="mu40">Talep yok.</p>'}</section>
 </div></div>`};

/* ---------- koyu gösterge modu: hangi sekmeler ---------- */
function isDash40(){return !!document.querySelector('.adm')}
{const r0=render;render=function(){const o=r0.apply(this,arguments);try{const a=document.querySelector('.adm');if(a){const d=isDash40();a.classList.toggle('dash40',d);document.documentElement.classList.toggle('dash40-on',d)}else document.documentElement.classList.remove('dash40-on')}catch(e){}return o}}
/* koyu zeminde kalan koyu renkli yazıları okunur hâle getir (CSS'in yakalayamadığı satır içi renkler için) */
function dkText40(root){if(!root)return;const lum=(r,g,b)=>{const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
 const bgDark=e=>{let x=e;while(x&&x!==document.body){const m=getComputedStyle(x).backgroundColor.match(/[\d.]+/g);if(m&&(m[3]===undefined||+m[3]>.35))return lum(+m[0],+m[1],+m[2])<.3;x=x.parentElement}return true};
 const W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const seen=new Set();let n;while((n=W.nextNode())){const e=n.parentElement;if(!e||seen.has(e)||!n.textContent.trim())continue;seen.add(e);if(e.dataset.dk40||e.closest('.sf,svg,iframe,.ilogo,.lpm,.tc37,.tp37'))continue;
  const m=getComputedStyle(e).color.match(/[\d.]+/g);if(!m)continue;const r=+m[0],g=+m[1],b=+m[2];if(lum(r,g,b)>=.2)continue;if(!bgDark(e))continue;
  const k=.62;e.style.setProperty('color',`rgb(${Math.round(r+(255-r)*k)},${Math.round(g+(255-g)*k)},${Math.round(b+(255-b)*k)})`,'important');e.dataset.dk40='1'}}
let dkQ40=0;function dkRun40(){if(dkQ40)return;dkQ40=requestAnimationFrame(()=>{dkQ40=0;if(!document.documentElement.classList.contains('dash40-on'))return;try{dkText40(document.querySelector('.adm .main'));const m=document.getElementById('modal');if(m)dkText40(m)}catch(e){}})}
{const r0=render;render=function(){const o=r0.apply(this,arguments);dkRun40();return o}}
{const om=openModal;openModal=function(){const o=om.apply(this,arguments);dkRun40();return o}}

/* ---------- ana sayfa: yeni yönetim paneli örnek görseli ---------- */
lpMock=function(){const cur=[3.2,4.1,3.6,5.2,4.8,6.4,5.9,7.6,7.1,8.8,8.2,10.4],prev=[3.8,3.6,4.4,4.0,5.1,4.9,5.6,5.4,6.2,6.0,6.9,7.3];
 const kp=(l,v,d,c,S)=>`<div class="lpk40" style="--kc:${c}"><small>${l}</small><b>${v}</b><em>${d}</em>${spark40(S,c)}</div>`;
 return `<div class="lpm lpm40" aria-hidden="true"><div class="lpm-win"><div class="lpm-bar"><i></i><i></i><i></i><span>${esc(DOMAIN)}/panel</span></div><div class="lpm-body"><aside><b>${brand()}</b>${[['Genel bakış',IC.home],['Ürünler',IC.box],['Siparişler',IC.cart],['Kampanyalar',IC.ticket],['Tema',IC.edit||IC.brush],['Raporlar',IC.sparkle]].map(([x,ic],i)=>`<span class="${i?'':'on'}">${ic||''}${x}</span>`).join('')}</aside>
 <div class="lpm-main"><div class="lpm-hd"><b>Genel bakış</b><span>Son 30 gün</span></div>
 <div class="lpm-k">${kp('Satış','₺18.420','▲ %12',C40.teal,[3,4,3.5,5,4.6,6,7.2])}${kp('Sipariş','46','▲ 8',C40.pink,[2,3,2.6,3.4,3.1,4.2,4.6])}${kp('Sepet','₺400','▲ %4',C40.violet,[4,3.8,4.2,4.1,4.5,4.4,4.8])}</div>
 <div class="lpm-g"><div class="lpm-ch40"><div class="lpm-cht"><b>Ciro</b><span><i style="background:${C40.teal}"></i>Bu ay <i style="background:${C40.amber}"></i>Geçen ay</span></div>${dual40(cur,prev,['','','','','','','','','','','',''],{ticks:1,aria:'Örnek ciro grafiği'}).replace('class="ch40"','class="ch40 lpch" preserveAspectRatio="none"')}</div>
 <div class="lpm-dn">${donut40([{n:'Teslim',v:46,c:C40.green},{n:'Kargoda',v:24,c:C40.violet},{n:'Hazırlanıyor',v:18,c:C40.amber},{n:'Yeni',v:12,c:C40.sky}],'46','Sipariş')}</div></div>
 <div class="lpm-rows">${[['#10248','Hazırlanıyor','₺1.240',C40.amber],['#10247','Kargoda','₺689',C40.violet],['#10246','Teslim edildi','₺2.115',C40.green]].map(([a,b,c,col])=>`<div><b>${a}</b><span class="st40" style="--kc:${col}">${b}</span><em>${c}</em></div>`).join('')}</div></div></div></div>
<div class="lpm-phone"><div class="lpm-ph-h"><b>Mağazanız</b>${IC.bag}</div><div class="lpm-ph-hero"><b>Yeni sezon</b><span>Alışverişe başla</span></div><div class="lpm-ph-g">${['#f4d6c8','#d9e4f5','#e3efd9','#f1e3f3'].map(c=>`<div><i style="background:${c}"></i><small>Ürün</small><b>₺349</b></div>`).join('')}</div></div>
<div class="lpm-toast">${IC.check}<div><b>Yeni sipariş</b><small>#10249 · ₺1.480 · kartla ödendi</small></div></div></div>`};
