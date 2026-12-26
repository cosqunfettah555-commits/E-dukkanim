/* =====================================================================
   v46 · Yeni tema ailesi: 4 yeni düzen, 8 tema
   - "Işık"/"Sahil"  (lay: vybe46)    : ortada logo, solda arama, iki büyük kategori paneli, galeri, özellik simgeleri, koyu + bülten paneli altbilgi
   - "Nefes"/"Lavin" (lay: breathe46) : koyu üst başlık, başlık altında renkli duyuru bandı, üçlü banner, oklu vitrin, bülten satırı
   - "Mercan"/"Şifa" (lay: coral46)   : üstte sosyal medya bandı, yuvarlak arama, sekmeli ürün şeritleri, renkli bülten bandı, siyah özellik sütunu
   - "Gece"/"Neon"   (lay: night46)   : koyu, kart odaklı teknoloji görünümü
   E-bülten formu gerçek çalışır: aboneler mağaza panelinde (Müşteriler) listelenir ve CSV olarak indirilir.
   ===================================================================== */
THEMES.push(
 {id:'isik',n:'Işık',sec:'Moda & Aksesuar',lay:'vybe46',ld:'Ortada logo, büyük kategori panelleri, galeri ve koyu altbilgi',f:"'Exo 2'",p:'#1e88e5',bg:'#fafafa',cb:'#ffffff',tx:'#141414',mut:'#5c5c5c',l2:'#e7e7e7',r:0,hdr:'center',card:'flat',nav:'line',btn:'sharp',slide:'full',free:true},
 {id:'sahil',n:'Sahil',sec:'Plaj & Yaz Ürünleri',lay:'vybe46',ld:'Kum-turkuaz tonları, iki büyük panel, galeri ve bülten paneli',f:"'Exo 2'",p:'#0e9aa7',bg:'#fbf8f3',cb:'#ffffff',tx:'#16221f',mut:'#5f6b68',l2:'#ebe4d8',r:0,hdr:'center',card:'flat',nav:'line',btn:'sharp',slide:'full',price:1290},
 {id:'nefes',n:'Nefes',sec:'Kamp & Outdoor',lay:'breathe46',ld:'Koyu üst başlık, yeşil duyuru bandı, üçlü banner ve oklu vitrin',f:"'Jost'",p:'#6aa338',bg:'#ffffff',cb:'#ffffff',tx:'#1f1f1f',mut:'#6b6b6b',l2:'#e6e6e6',r:0,hdr:'center',card:'flat',nav:'line',btn:'sharp',slide:'full',free:true},
 {id:'lavin',n:'Lavin',sec:'Ev & Dekorasyon',lay:'breathe46',ld:'Lavanta vurgulu koyu başlık, üçlü banner, sade kartlar',f:"'Jost'",p:'#7c5cbf',bg:'#ffffff',cb:'#ffffff',tx:'#1f1d24',mut:'#6c6876',l2:'#e8e5ef',r:4,hdr:'center',card:'flat',nav:'line',btn:'sharp',slide:'full',price:1290},
 {id:'mercan',n:'Mercan',sec:'Kozmetik & Kişisel Bakım',lay:'coral46',ld:'Mercan renkli manşet, sekmeli ürün şeritleri, renkli bülten bandı',f:"'Inter'",p:'#ff5a3c',bg:'#f7f7f7',cb:'#ffffff',tx:'#111111',mut:'#6b6b6b',l2:'#e9e9e9',r:22,hdr:'left',card:'shadow',nav:'line',btn:'pill',slide:'full',free:true},
 {id:'sifa',n:'Şifa',sec:'Eczane & Medikal',lay:'coral46',ld:'Ferah yeşil, yuvarlak arama, sekmeli ürünler ve güven sütunu',f:"'Inter'",p:'#0f9d8a',bg:'#f5f8f8',cb:'#ffffff',tx:'#0f1f1d',mut:'#5f6e6b',l2:'#e1eae8',r:22,hdr:'left',card:'shadow',nav:'line',btn:'pill',slide:'full',price:1490},
 {id:'gece',n:'Gece',sec:'Teknoloji & Dijital Ürün',lay:'night46',ld:'Koyu arka plan, mor vurgu, kart odaklı modern görünüm',f:"'DM Sans'",p:'#6d4aff',bg:'#050505',cb:'#141416',tx:'#f5f5f7',mut:'#a1a1aa',l2:'#26262b',r:18,hdr:'left',card:'border',nav:'pill',btn:'pill',dark:true,free:true},
 {id:'neon',n:'Neon',sec:'Oyun & Elektronik',lay:'night46',ld:'Siyah zemin, neon yeşil vurgu, cam efektli kartlar',f:"'Sora'",p:'#a3e635',bg:'#07080a',cb:'#111316',tx:'#f4f6f2',mut:'#9aa39a',l2:'#23262b',r:14,hdr:'left',card:'border',nav:'pill',btn:'pill',dark:true,price:1490});
const L46=['vybe46','breathe46','coral46','night46'];
try{loadFont('Exo 2');loadFont('Jost')}catch(e){}
if(typeof SECTORS!=='undefined'){SECTORS.push(['outdoor','Kamp & outdoor','nefes'],['eczane','Eczane & medikal','sifa'],['dekor','Ev & dekorasyon','lavin'],['oyun','Oyun & dijital ürün','gece']);
 Object.assign(ALT,{outdoor:['isik','sahil'],eczane:['mercan','lina'],dekor:['nefes','mese'],oyun:['neon','volt']})}

/* ---------- yardımcılar ---------- */
const sv46=d=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SOC46=[['ig','Instagram','https://instagram.com/','<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>'],
 ['fb','Facebook','https://facebook.com/','<path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6.5v3.5H9V21h3.5v-7.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z"/>'],
 ['x','X','https://x.com/','<path d="M4 4l16 16M20 4L4 20"/>'],
 ['yt','YouTube','https://youtube.com/@','<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>'],
 ['tt','TikTok','https://tiktok.com/@','<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.5 2.3 4 5 4.2"/>']];
const foot46=t=>((t.settings||{}).foot||{});
const socUrl46=(t,k)=>{const v=String(foot46(t)[k]||'').trim();if(!v)return '';if(/^https:\/\//.test(v))return v;const s=SOC46.find(x=>x[0]===k);return s[2]+v.replace(/^@/,'')};
const soc46=t=>SOC46.filter(([k])=>foot46(t)[k]).map(([k,n,,d])=>`<a href="${esc(socUrl46(t,k))}" target="_blank" rel="noopener" aria-label="${n}">${sv46(d)}</a>`).join('');
const FEAT46=t=>{const s=t.settings||{};return[
 ['<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 1.5M10 3h4M4 9h2M3 13h3M4 17h2"/>','Hızlı teslimat','Siparişleriniz 1–3 iş günü içinde kargoda'],
 ['<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M15.5 14.5h2"/><path d="M7 6V4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V6"/>','Güvenli alışveriş','Kart bilgileriniz 256-bit SSL ve 3D Secure ile korunur'],
 ['<path d="M20 11a8 8 0 1 0-2.3 5.6"/><path d="M20 4v7h-7"/>','Kolay iade','14 gün içinde cayma hakkı, zahmetsiz iade'],
 s.freeOver>0?['<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>','Ücretsiz kargo',`${tl0(s.freeOver)} ve üzeri siparişlerde kargo bedava`]
  :['<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>','Faturalı alışveriş','Tüm siparişler e-Fatura / e-Arşiv ile faturalandırılır']]};
const feats46=(t,cls='')=>`<section class="ft46 ${cls}">${FEAT46(t).map(([d,a,b])=>`<div><i>${sv46(d)}</i><b>${a}</b><span>${b}</span></div>`).join('')}</section>`;
const imgOf46=(t,c)=>{const B=(t.theme.banners||[]).find(b=>b.cat===c.id&&safeImg(b.img));if(B)return `<img class="pimg" src="${safeImg(B.img)}" alt="">`;const p=firstIn(t,c);return p?art(p):''};
const hsRow46=(t,k,title,center,prev)=>{const L=rowItems(t,k).slice(0,12);if(!L.length)return '';const id='hs46-'+k;
 return `<section class="row-s r46 ${center?'c':''}"><div class="rh"><h3>${esc(title)}</h3><span class="ar46">${prev?'':`<button data-act="hs46" data-v="${id}|p" aria-label="Önceki ürünler">‹</button><button data-act="hs46" data-v="${id}|n" aria-label="Sonraki ürünler">›</button>`}</span></div><div class="hs" id="${prev?'':id}">${L.map(p=>pcard(t,p,prev,'hsc')).join('')}</div></section>`};
const newsForm46=(t,prev,cls='')=>`<form class="nf46 ${cls}" ${prev?'onsubmit="return false"':'data-form="sub46"'}><div class="nf46-r"><input type="email" name="email" required placeholder="E-posta adresinizi yazın" aria-label="E-posta adresiniz" autocomplete="email"><button class="pbtn">Kaydol</button></div><label class="nf46-c"><input type="checkbox" name="ok" value="1" required> Kampanya ve duyurular için ticari elektronik ileti almayı kabul ediyorum.</label></form>`;
A.hs46=v=>{const[id,d]=String(v).split('|');const el=document.getElementById(id);if(el)el.scrollBy({left:(d==='n'?1:-1)*Math.max(260,el.clientWidth*.85),behavior:'smooth'})};
A.tab46=v=>{ui.tab46=v;render()};
A.srch46=()=>{const r=document.querySelector('.sf.lay-breathe46');if(!r)return;r.classList.toggle('s46o');const i=r.querySelector('.hd .ssr input');if(i&&r.classList.contains('s46o'))setTimeout(()=>i.focus(),30)};

/* ---------- ana sayfalar ---------- */
function home46(t,prev){const lay=themeOf(t.theme).lay,S=sfSlider(t,prev),all=live(t),cats=topCats(t),ig=foot46(t).ig;
 if(lay==='vybe46'){const two=cats.slice(0,2);const G=all.filter(p=>p.img&&safeImg(p.img)).slice(0,4);const g4=G.length>=4?G:all.slice(0,4);
  return `<div class="hero-full">${S}</div><div class="wrapx">
${two.length?`<section class="cp46 n${two.length}">${two.map(c=>`<button class="cp46-i" data-act="scat" data-v="${esc(c.id)}">${imgOf46(t,c)}<span><b>${esc(c.n)}</b><em>Şimdi keşfet</em></span></button>`).join('')}</section>`:''}
${hsRow46(t,'yeni','Yeni gelenler',1,prev)}${hsRow46(t,'kampanya','Kampanyalı ürünler',1,prev)}
${g4.length?`<section class="ig46"><h3>${ig?sv46(SOC46[0][3])+' Instagram':'Öne çıkanlar'}</h3><p>${ig?'Instagram\'da bizi takip edin, yeni ürünlerden ilk siz haberdar olun!':'Koleksiyonumuzdan sizin için seçtiklerimiz.'}</p>${ig?`<a class="pbtn" href="${esc(socUrl46(t,'ig'))}" target="_blank" rel="noopener">Takip et</a>`:''}<div class="ig46-g">${g4.map(p=>`<button data-act="pd" data-v="${esc(p.id)}" aria-label="${esc(p.name)}">${art(p)}</button>`).join('')}</div></section>`:''}
${feats46(t,'circ')}${bannersHTML(t)}</div>`}
 if(lay==='breathe46'){const B=(t.theme.banners||[]).slice(0,3);const tri=B.length?B.map(b=>({t:b.title,s:b.sub,cat:b.cat||'',img:safeImg(b.img),bg:BGP[b.bg||0](prim(t.theme)),ink:!safeImg(b.img)&&b.bg===2?'#16181d':!safeImg(b.img)&&b.bg===3?onColor(prim(t.theme)):'#fff'})):cats.slice(0,3).map((c,i)=>({t:c.n,s:`${catCount(t,c)} ürün`,cat:c.id,art:firstIn(t,c),bg:['var(--p)','#1f1f1f','#0ea5d7'][i]}));
  return `<div class="hero-full">${S}</div><div class="wrapx">
${tri.length?`<section class="bt46">${tri.map(x=>`<div><h4>${esc(x.t||'')}</h4>${x.s?`<small>${esc(x.s)}</small>`:''}<button data-act="scat" data-v="${esc(x.cat)}" style="background:${x.img?`url('${x.img}') center/cover`:x.bg};color:${x.ink||'#fff'}" aria-label="${esc(x.t||'Kampanya')}">${!x.img&&x.art?art(x.art):''}<em>Alışverişe git</em></button></div>`).join('')}</section>`:''}
${hsRow46(t,'yeni','Vitrindekiler',1,prev)}
<section class="wb46"><div><b>Kampanyalı ürünleri kaçırmayın</b><span>Seçili ürünlerde indirimler sizi bekliyor.</span></div><button class="pbtn" data-act="sflag" data-v="kampanya">Fırsatları gör</button></section>
${hsRow46(t,'cok','Çok satanlar',1,prev)}${feats46(t,'line')}</div>`}
 if(lay==='coral46'){const names={cok:'Çok satanlar',kampanya:'Kampanyalı ürünler',yeni:'Yeni gelenler'};const ord=['cok','kampanya','yeni'];const R=ROWS.filter(([k])=>rowItems(t,k).length&&(t.theme.rows||{})[k]!==false).sort((a,b)=>ord.indexOf(a[0])-ord.indexOf(b[0]));const cur=R.find(([k])=>k===ui.tab46)||R[0];const L=cur?rowItems(t,cur[0]).slice(0,12):[];
  return `<div class="hero-full">${S}</div><div class="wrapx">
${R.length?`<section class="row-s tb46s"><div class="rh"><div class="tb46t" role="tablist">${R.map(([k])=>`<button role="tab" aria-selected="${cur[0]===k}" class="${cur[0]===k?'on':''}" ${prev?'':`data-act="tab46" data-v="${k}"`}>${names[k]||k}</button>`).join('')}</div><span class="ar46">${prev?'':`<button data-act="hs46" data-v="hs46-tab|p" aria-label="Önceki">←</button><button data-act="hs46" data-v="hs46-tab|n" aria-label="Sonraki">→</button>`}</span></div><div class="hs" id="${prev?'':'hs46-tab'}">${L.map(p=>pcard(t,p,prev,'hsc')).join('')}</div></section>`:''}
${catTiles(t,'tiles')}${bannersHTML(t)}</div>`}
 /* night46 */
 return `<div class="wrapx">${S}${feats46(t,'chips')}${hsRow46(t,'kampanya','Fırsatlar',0,prev)}${rowsHTML(t,'')}${bannersHTML(t)}</div>`}
{const hh=homeHTML;homeHTML=function(t,prev){const lay=themeOf(t.theme).lay;if(!L46.includes(lay)||(ui.sf&&ui.sf.view==='iletisim')||(typeof homeSecs28==='function'&&homeSecs28(t)))return hh.apply(this,arguments);return home46(t,prev)}}

/* ---------- başlık ---------- */
{const sh=sfHeader;sfHeader=function(t,prev){let h=sh.apply(this,arguments);const lay=themeOf(t.theme).lay;if(!L46.includes(lay))return h;const c=t.company||{};
 if(lay==='breathe46'){h=h.replace('<header class="hd">',`<header class="hd"><div class="hc46"><button class="lk" ${prev?'':'data-act="sfilet"'}>${sv46('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>')}<span>Bize ulaşın</span></button>${c.phone?`<a href="tel:${esc(String(c.phone).replace(/[^\d+]/g,''))}">${sv46('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>')}<span>${esc(c.phone)}</span></a>`:''}</div>`);
  h=h.replace(/(<nav class="cats"[^>]*>[\s\S]*?)(<\/nav>)/,`$1<button class="srch46" ${prev?'':'data-act="srch46"'} aria-label="Ürün ara"><span>Ürün ara</span>${sv46('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>')}</button>$2`);
  const m=h.match(/<div class="ann"[^>]*>[\s\S]*?<\/div>/);if(m){h=h.replace(m[0],'');const i=h.indexOf('</nav>',h.indexOf('<nav class="cats"'));if(i>0)h=h.slice(0,i+6)+m[0]+h.slice(i+6)}}
 if(lay==='coral46'){const s=soc46(t);const ct=[c.phone?`<a href="tel:${esc(String(c.phone).replace(/[^\d+]/g,''))}">${esc(c.phone)}</a>`:'',c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:''].join('');
  if(s||ct)h=`<div class="tb46"><div class="tb46-w"><span class="tb46-s">${s}</span><span class="tb46-c">${ct}</span></div></div>`+h}
 return h}}

/* ---------- altbilgi ---------- */
{const sf=sfFooter;sfFooter=function(t,prev){let h=sf.apply(this,arguments);const lay=themeOf(t.theme).lay;if(!L46.includes(lay))return h;const s=soc46(t);
 const news=(title,sub,cls)=>`<div class="nb46 ${cls||''}"><div class="nb46-t"><h4>${title}</h4><p>${sub}</p></div>${newsForm46(t,prev)}${s&&cls==='band'?`<div class="nb46-s">${s}</div>`:''}</div>`;
 if(lay==='vybe46')return h.replace('<footer class="ft','<div class="fx46 vy"><footer class="ft').replace('</footer>',`${s?`<div class="fs46">${s}</div>`:''}</footer><aside class="fn46">${news('E-bülten','Kampanya ve duyurularımızdan haberdar olmak için kaydolabilirsiniz.')}</aside></div>`);
 if(lay==='breathe46')return h.replace('<footer class="ft',`${news('E-bültene kayıt olun','Kampanya ve özel tekliflerden ilk siz yararlanın.','row')}<footer class="ft`).replace('</footer>',`${s?`<div class="fs46 circ">${s}</div>`:''}</footer>`);
 if(lay==='coral46')return h.replace('<footer class="ft',`${news('E-bültenimize kaydolun','Kampanya ve duyurularımızdan ilk siz haberdar olun!','band')}<div class="fx46 co"><footer class="ft`).replace('</footer>',`</footer><aside class="ff46">${FEAT46(t).map(([d,a,b])=>`<div><i>${sv46(d)}</i><span><b>${a}</b><small>${b}</small></span></div>`).join('')}</aside></div>`);
 return h.replace('<footer class="ft',`${news('Bültene katılın','Yeni ürünler ve fırsatlar e-posta kutunuza gelsin.','card')}<footer class="ft`).replace('</footer>',`${s?`<div class="fs46">${s}</div>`:''}</footer>`)}}

/* ---------- e-bülten ---------- */
F.sub46=async f=>{const t=T();const em=String(new FormData(f).get('email')||'').trim().toLowerCase();const ok=new FormData(f).get('ok');
 if(!EMAIL.test(em)){toast('Geçerli bir e-posta adresi yazın.','err');return}if(!ok){toast('Kayıt için ileti onayını işaretleyin.','err');return}
 const b=f.querySelector('button');if(b)b.disabled=true;
 try{const tt=t;if(sbOn()){await SB.rpc('store_subscribe',{p_slug:tt.slug,p_email:em},{anon:true})}
  else{tt.subs=tt.subs||[];if(!tt.subs.some(x=>x.email===em))tt.subs.unshift({email:em,at:Date.now()});save()}
  f.reset();toast('Bültenimize kaydoldunuz. Teşekkür ederiz!')}catch(e){toast(e.message||'Kayıt yapılamadı.','err')}finally{if(b)b.disabled=false}};
const SUBS46={};
function subsOf46(t){if(!sbOn())return t.subs||[];if(SUBS46[t.slug])return SUBS46[t.slug]==='loading'?null:SUBS46[t.slug];SUBS46[t.slug]='loading';
 SB.rpc('store_subscribers',{p_store:t._sb.id},{ctx:'o'}).then(r=>{SUBS46[t.slug]=(r||[]).map(x=>({email:x.email,at:Date.parse(x.created_at)}))}).catch(()=>{SUBS46[t.slug]=[]}).finally(()=>render());return null}
{const tm=tMusteri;tMusteri=function(t){const h=tm.apply(this,arguments);const L=subsOf46(t);
 const card=`<section class="card" style="display:grid;gap:12px;margin-top:18px"><div class="row between"><div><h3 style="margin:0">E-bülten aboneleri</h3><small class="mute">Vitrindeki bülten formundan, ileti onayı vererek kaydolanlar.</small></div>${L&&L.length?`<button class="btn ghost sm" data-act="subcsv46">${IC.download||''} CSV indir (${L.length})</button>`:''}</div>
${L===null?'<p class="mute sm">Yükleniyor…</p>':L.length?`<table class="tbl stack"><thead><tr><th>E-posta</th><th>Kayıt tarihi</th><th></th></tr></thead><tbody>${L.slice(0,50).map(x=>`<tr><td>${esc(x.email)}</td><td>${fdt(x.at)}</td><td><button class="ib" data-act="subdel46" data-v="${esc(x.email)}" aria-label="Aboneliği sil">${IC.x}</button></td></tr>`).join('')}</tbody></table>${L.length>50?`<small class="mute">İlk 50 abone gösteriliyor; tamamı CSV dosyasında.</small>`:''}`:'<p class="mute sm" style="margin:0">Henüz abone yok. Bülten formu yeni temalarda (Işık, Nefes, Mercan, Gece ve benzerleri) altbilgide yer alır.</p>'}</section>`;
 return h+card}}
A.subcsv46=()=>{const t=T(),L=subsOf46(t)||[];const csv='\ufeff'+[['E-posta','Kayıt tarihi'],...L.map(x=>[x.email,new Date(x.at).toLocaleString('tr-TR')])].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(';')).join('\n');downloadFile(`bulten-aboneleri-${t.slug}.csv`,new Blob([csv],{type:'text/csv;charset=utf-8'}))};
A.subdel46=async v=>{const t=T();try{if(sbOn()){await SB.rpc('store_unsubscribe',{p_store:t._sb.id,p_email:v},{ctx:'o'});delete SUBS46[t.slug]}else{t.subs=(t.subs||[]).filter(x=>x.email!==v);save()}render();toast('Abonelik silindi.')}catch(e){toast(e.message,'err')}};
