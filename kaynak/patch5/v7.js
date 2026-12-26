/* ================= v7: platform logosu, mobil paneller, alt navigasyon, e-posta şablonları, 12 tema ================= */
@@PLOGO@@
IC.menu=ic('<path d="M4 7h16M4 12h16M4 17h16"/>');IC.grid=IC.grid||ic('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>');
IC.homeS=ic('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>');IC.mail=IC.mail||ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>');IC.car=ic('<path d="M5 16l1.5-5a2 2 0 0 1 1.9-1.4h7.2a2 2 0 0 1 1.9 1.4L19 16"/><rect x="3" y="15" width="18" height="4" rx="1.5"/><circle cx="7.5" cy="19.5" r="1.5"/><circle cx="16.5" cy="19.5" r="1.5"/>');
/* ---- 12 tema: her biri farklı grid / tipografi / UX ---- */
{const set=(id,o)=>Object.assign(THEMES.find(x=>x.id===id),o);
 set('sade',{n:'Sade',sec:'Minimalist Butik',ld:'Büyük görseller, iki geniş sütun, sade tipografi'});
 set('pazar',{n:'Pazar',sec:'Mega Menülü Süpermarket',ld:'Mega menü, yoğun 5 sütun, kartta hızlı sepete ekle'});
 set('kurum',{n:'Kurum',sec:'B2B Kurumsal Tablo',ld:'Liste/tablo görünümü, satırdan toplu adet girişi'});
 set('atolye',{n:'Manşet',sec:'Moda & Manşet',ld:'Tam ekran büyük slideshow, dikey uzun ürün grid'});
 set('devre',{n:'Devre',sec:'Modern Elektronik',lay:'list',ld:'Koyu teknoloji teması, teknik özellik tablolu satırlar'});
 set('lavanta',{n:'Toprak',sec:'Organik & Doğal',f:"'Nunito'",p:'#4a7c3a',bg:'#f4f7ee',cb:'#ffffff',tx:'#1f2a1a',mut:'#66705c',l2:'#dfe7d3',r:22,ld:'Yumuşak hatlı mozaik grid, yeşil tonlar, büyük rozetler'});
 set('pirlanta',{n:'Pırlanta',sec:'Lüks Takı & Aksesuar',p:'#c9a24b',bg:'#0d0c0a',cb:'#16140f',tx:'#f3ead7',mut:'#b3a68a',l2:'#3a3324',dark:true,ld:'Asil siyah/gold kontrast, zarif çerçeveli geniş galeri'});
 set('zirve',{n:'Zirve',sec:'Spor & Outdoor',lay:'hscroll',ld:'Dinamik yatay şeritler, enerjik hatlar, büyük butonlar'});
 set('mese',{n:'Raf',sec:'Kitap & Kırtasiye',f:"'Lora'",p:'#7a3b2e',bg:'#faf6ef',cb:'#fffdf8',tx:'#2a1f1a',mut:'#756a5f',l2:'#e7ddcf',r:3,meta:'Yazar / Yayınevi',ld:'Kütüphane düzeni: raf karoları, yazar/yayınevi bilgisi'});
 set('pamuk',{n:'Pamuk',sec:'Bebek & Anne',p:'#e07a9b',bg:'#fdf6f9',cb:'#ffffff',tx:'#2b2130',mut:'#7a6a7c',l2:'#f1e1ea',ld:'Pastel tonlar, yuvarlak kategori balonları, sempatik rozetler'});
 set('pist',{n:'Pist',sec:'Oto Aksesuar',lay:'sidebar',p:'#d62828',bg:'#e8e9eb',cb:'#ffffff',tx:'#1c1d20',mut:'#5d6168',l2:'#cfd2d6',r:2,dark:false,fit:true,f:"'Barlow'",ld:'Endüstriyel gri/kırmızı, sol menü, araç–parça uyum filtresi'});
 set('sayfa',{n:'Sayfa',sec:'Dergi Tarzı Blog + Mağaza',ld:'İçerik ve ticaret bir arada: yazılar + ürün seçkisi'});
 const ord=['sade','pazar','kurum','atolye','devre','lavanta','pirlanta','zirve','mese','pamuk','pist','sayfa'];THEMES.sort((a,b)=>ord.indexOf(a.id)-ord.indexOf(b.id));}
/* oto: araç uyum filtresi */
const FIT_BR=['Audi','BMW','Citroën','Dacia','Fiat','Ford','Honda','Hyundai','Mercedes-Benz','Opel','Peugeot','Renault','Skoda','Toyota','Volkswagen'];
const fitOn=t=>!!themeOf(t.theme).fit;
const fitOk=(p,f)=>{const a=(p.attrs||[]).find(x=>/uyumlu|ara[çc]/i.test(x.k||''));if(!a)return true;const v=trLow(a.v||'');return /evrensel|universal|tüm/.test(v)||v.includes(trLow(f.marka))};
{const lv=live;live=t=>{const L=lv(t);const f=ui.sf&&ui.sf.fit;return f&&fitOn(t)&&view()==='magaza'?L.filter(p=>fitOk(p,f)):L}}
function fitBar(t,prev){if(!fitOn(t))return '';const f=(!prev&&ui.sf.fit)||{};const Y=[];for(let y=new Date().getFullYear();y>=1995;y--)Y.push(y);
 return `<div class="fitbar"><div class="fitin">${IC.car}<b>Aracınıza uygun parçaları bulun</b>${f.marka?`<span class="fitchip">${esc(f.marka)} ${esc(f.model||'')} ${esc(f.yil||'')} <button data-act="fitclr" aria-label="Araç filtresini kaldır">×</button></span>`:''}</div>
<form data-form="fit" class="fitf"><select name="marka" aria-label="Marka"><option value="">Marka</option>${FIT_BR.map(b=>`<option ${f.marka===b?'selected':''}>${b}</option>`).join('')}</select><input name="model" placeholder="Model (örn. Clio)" value="${esc(f.model||'')}" aria-label="Model"><select name="yil" aria-label="Model yılı"><option value="">Yıl</option>${Y.map(y=>`<option ${+f.yil===y?'selected':''}>${y}</option>`).join('')}</select><button class="pbtn" ${prev?'type="button"':''}>Uyumlu parçaları göster</button></form></div>`}
F.fit=f=>{const fd=Object.fromEntries(new FormData(f));if(!fd.marka){toast('Lütfen araç markası seçin.','err');return}ui.sf.fit={marka:fd.marka,model:String(fd.model||'').trim(),yil:fd.yil};Object.assign(ui.sf,{view:'list',cat:'',q:'',f:newF()});render();
 const n=live(T()).length;toast(`${fd.marka} ${ui.sf.fit.model} için ${n} uyumlu ürün listelendi (uyum bilgisi girilmemiş ürünler evrensel kabul edilir).`)};
A.fitclr=()=>{ui.sf.fit=null;render()};
{const sh=sfHeader;sfHeader=function(t,prev){return sh(t,prev)+fitBar(t,prev)}}
/* kitap: kartta yazar/yayınevi */
{const pc=pcard;pcard=function(t,p,prev,v){let h=pc(t,p,prev,v);const m=themeOf(t.theme).meta;if(m&&p.brand)h=h.replace('<span class="pn"',`<span class="pcat pmeta">${esc(p.brand)}</span><span class="pn"`);return h}}
/* ---- platform logosu: tüm platform sayfaları + favicon ---- */
function brandImg(v){return `<span class="brand plb"><img src="${PLOGO[v||'dark']}" alt="${esc(SN())}" width="${PLOGO.w}" height="${PLOGO.h}"></span>`}
/* ---- admin & süper admin: hamburger menü ---- */
A.hmb=()=>{ui.navOpen=!ui.navOpen;const s=$('.adm .side');if(s){s.classList.toggle('open',ui.navOpen);const b=s.querySelector('.hmb');if(b)b.setAttribute('aria-expanded',ui.navOpen)}};
{const ot=A.tab,os=A.satab;A.tab=(v,a,e)=>{ui.navOpen=false;ot(v,a,e)};A.satab=(v,a,e)=>{ui.navOpen=false;os(v,a,e)}}
/* ---- vitrin: alt mobil navigasyon + kategori çekmecesi ---- */
{const vs=vStore;vStore=function(t){let h=vs(t);if(!isOpen(t))return h;const n=cartCount(t),cu=CU(t),v=ui.sf.view;const on=k=>k?'on':'';
 const nav=`<nav class="bnav" aria-label="Mobil gezinme"><button class="${on(v==='home')}" data-act="shome">${IC.homeS}<span>Ana sayfa</span></button><button data-act="mcats">${IC.grid}<span>Kategoriler</span></button><button data-act="cart" class="bcart">${IC.bag}<span>Sepet</span>${n?`<i>${n}</i>`:''}</button><button class="${on(v==='account'&&ui.sf.acc==='favori')}" data-act="sacc" data-v="favori">${IC.heart}<span>Favoriler</span></button><button class="${on(v==='account'&&ui.sf.acc!=='favori')}" data-act="${cu?'sacc':'auth'}" data-v="">${IC.user}<span>${cu?'Hesabım':'Giriş'}</span></button></nav>`;
 return h.replace(/<\/div>$/,'')+nav+'</div>'}}
A.mcats=()=>{const t=T(),th=t.theme,lg=safeImg(th.logo),cu=CU(t);
 openModal(`<div class="mh" style="margin:0"><div class="mlogo">${lg?`<img src="${lg}" alt="${esc(th.logoText)}">`:`<b style="color:var(--p);font-size:20px">${esc(th.logoText)}</b>`}</div><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div>
<div class="mcl"><button class="mci" data-act="shome">${IC.homeS} Ana sayfa</button>${topCats(t).map(c=>`<div class="mcg"><button class="mci" data-act="scat" data-v="${esc(c.id)}"><b>${esc(c.n)}</b><span class="mute">›</span></button>${subCats(t,c.id).map(s=>`<button class="mci sub" data-act="scat" data-v="${esc(s.id)}">${esc(s.n)}</button>`).join('')}</div>`).join('')}
<button class="mci" data-act="sflag" data-v="kamp" style="color:#e0245e"><b>Kampanyalar</b></button><button class="mci" data-act="${cu?'sacc':'auth'}" data-v="">${IC.user} ${cu?'Hesabım':'Giriş yap / Üye ol'}</button><button class="mci" data-act="legal" data-v="iade">İptal ve iade şartları</button></div>
<p class="mute sm" style="margin:auto 0 0">${esc(t.company.title)} · ${esc(primaryDomain(t))}</p>`,{...sfOpt(t),side:true})};
/* ---- vitrin footer telif alanı ---- */
{const sf=sfFooter;sfFooter=function(t,prev){const lg=safeImg(t.theme.logo);return sf(t,prev).replace(/<div class="sig">[\s\S]*<\/div>$/,`<div class="sig"><span class="cpy">${lg?`<img src="${lg}" alt="">`:''}© ${new Date().getFullYear()} ${esc(t.theme.logoText)} · Tüm hakları saklıdır.</span><span class="pby">Bu site <a href="#home" aria-label="${esc(SN())}"><img src="${PLOGO.light}" alt="${esc(SN())}"></a> altyapısıyla hazırlanmıştır.</span></div>`)}}
/* ---- e-posta şablonları (mağaza logosu ile) ---- */
const MAILK={onay:'Sipariş onayı',kargo:'Kargoya verildi',fatura:'Fatura bildirimi'};
function mailHTML(t,o,k){const th=t.theme,lg=safeImg(th.logo),P=prim(th),on=onColor(P),c=t.company,fn=String(o.customer.name||'').split(' ')[0];
 const head={onay:['Siparişiniz alındı',`Merhaba ${fn}, ${o.no} numaralı siparişiniz bize ulaştı. Ödemeniz onaylandı ve siparişiniz hazırlanıyor.`],kargo:['Siparişiniz yola çıktı',`Merhaba ${fn}, ${o.no} numaralı siparişiniz ${o.cargo.provider} ile kargoya verildi.${o.cargo.tracking?' Takip numaranız: '+o.cargo.tracking+'.':''}`],fatura:['Faturanız hazır',`Merhaba ${fn}, ${o.no} numaralı siparişinizin ${o.invoice?o.invoice.type+' faturası ('+o.invoice.no+')':'faturası'} düzenlendi.`]}[k];
 const td='padding:8px 0;border-bottom:1px solid #eceef1;font-size:14px';
 return `<div style="background:#eef1f5;padding:22px 10px;font-family:Arial,Helvetica,sans-serif;color:#16181d"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:10px;overflow:hidden;border:1px solid #e3e6ea">
<div style="padding:18px 24px;border-bottom:4px solid ${P};text-align:center">${lg?`<img src="${lg}" alt="${esc(th.logoText)}" style="max-height:52px;max-width:220px">`:`<span style="font-size:22px;font-weight:800;color:${P}">${esc(th.logoText)}</span>`}</div>
<div style="padding:22px 24px"><h2 style="margin:0 0 8px;font-size:20px">${esc(head[0])}</h2><p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:#3f4651">${esc(head[1])}</p>
<table style="width:100%;border-collapse:collapse">${o.items.map(i=>`<tr><td style="${td}">${esc(i.name)}${i.key?` <span style="color:#6b7280">(${esc(i.key)})</span>`:''} × ${i.qty}</td><td style="${td};text-align:right;white-space:nowrap">${tl(i.price*i.qty)}</td></tr>`).join('')}
<tr><td style="${td}">Kargo</td><td style="${td};text-align:right">${o.ship?tl(o.ship):'Ücretsiz'}</td></tr><tr><td style="padding:10px 0;font-weight:700">Genel toplam</td><td style="padding:10px 0;text-align:right;font-weight:700;color:${P}">${tl(o.total)}</td></tr></table>
<p style="margin:0 0 14px;font-size:11px;color:#8a8f98;text-align:right">Tüm fiyatlara KDV dahildir.</p>
<div style="background:#f5f7fa;border-radius:8px;padding:12px 14px;font-size:13px;line-height:1.6"><b>Fatura bilgileri</b><br>${billRows(o).slice(1).map(([a,b])=>`${esc(a)}: ${esc(b)}`).join('<br>')}</div>
<div style="text-align:center;margin:20px 0 4px"><span style="display:inline-block;background:${P};color:${on};padding:11px 22px;border-radius:8px;font-weight:700;font-size:14px">Siparişimi görüntüle</span></div></div>
<div style="padding:16px 24px;background:#fafbfc;border-top:1px solid #eceef1;font-size:12px;color:#6b7280;line-height:1.6;text-align:center">${lg?`<img src="${lg}" alt="" style="max-height:26px;max-width:120px;opacity:.9"><br>`:''}${esc(c.title)} · ${esc(c.address||'')}<br>${esc(c.phone)} · ${esc(c.email)} · https://${esc(primaryDomain(t))}<br>© ${new Date().getFullYear()} ${esc(th.logoText)}</div></div>
<div style="text-align:center;font-size:11px;color:#8a8f98;margin-top:12px">Bu e-posta <img src="${PLOGO.light}" alt="${esc(SN())}" style="height:16px;vertical-align:-4px"> altyapısıyla gönderilmiştir.</div></div>`}
A.mail=v=>{const[id,k0]=String(v).split('|');const t=T(),o=t.orders.find(x=>x.id===id)||t.orders.find(x=>!x.demo)||t.orders[0];if(!o){toast('Önizleme için en az bir sipariş gerekli.','err');return}const k=MAILK[k0]?k0:'onay';
 openModal(`<div class="mh"><div><h3>E-posta şablonu · ${MAILK[k]}</h3><small class="mute">Kime: ${esc(o.customer.email)} · Konu: ${esc(t.theme.logoText)} – ${esc(MAILK[k])} ${esc(o.no)}</small></div><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div>
<div class="seg" role="tablist">${Object.entries(MAILK).map(([kk,n])=>`<button class="${kk===k?'on':''}" data-act="mail" data-v="${o.id}|${kk}" role="tab" aria-selected="${kk===k}">${n}</button>`).join('')}</div><div class="mailprev">${mailHTML(t,o,k)}</div>`,view()==='magaza'?{...sfOpt(t),wide:true}:'wide')};
function mailCard(t){const o=t.orders.find(x=>!x.demo)||t.orders[0];return `<section class="card"><h3 style="margin-top:0">${IC.mail} E-posta şablonları</h3><p class="mute sm" style="margin:0 0 10px">Müşterilere giden e-postalarda mağaza logonuz ve şirket bilgileriniz otomatik kullanılır.</p><div class="row" style="flex-wrap:wrap;gap:8px">${Object.entries(MAILK).map(([k,n])=>`<button class="btn sm ghost" data-act="mail" data-v="${o?o.id:''}|${k}">${n}</button>`).join('')}</div></section>`}
{const ts=tSite;tSite=function(t){return ts(t)+mailCard(t)}}
const PJB=(()=>{const b=atob(PLOGO.jpg.split(',')[1]);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u})();
