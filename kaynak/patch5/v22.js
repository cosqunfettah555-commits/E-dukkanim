/* ================= v22: vitrin görsel düzeni · ürün sayfası · iletişim sayfası · footer ================= */
const IC2={phone:ic('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
 mail:ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),pin:ic('<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>'),
 clock:ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),nav:ic('<path d="m3 11 18-8-8 18-2-8z"/>'),send:ic('<path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4z"/>'),
 ext:ic('<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>')};
const sfInfo=t=>{t.site=t.site||{};const i=t.site.info||{};const demo=isShow(t);return{hours:i.hours||(demo?'Hafta içi 09:00 – 18:00\nCumartesi 10:00 – 16:00\nPazar kapalı':''),mapq:i.mapq||'',map:i.map!==false,note:i.note||''}};
const mapQ=t=>{const i=sfInfo(t);return i.mapq||t.company.address||''};
const telHref=p=>'tel:'+String(p||'').replace(/[^\d+]/g,'').replace(/^0/,'+90');
/* ---- İletişim sayfası ---- */
function sfContact(t){const c=t.company,i=sfInfo(t),q=mapQ(t),w=t.site.wa;const wa=w&&w.on&&w.phone?waNum(w.phone):'';
 const card=(ico,title,body,act)=>`<article class="ctc"><span class="cti">${ico}</span><div class="ctb"><h3>${title}</h3>${body}</div>${act?`<div class="cta">${act}</div>`:''}</article>`;
 const hrs=i.hours?i.hours.split('\n').filter(Boolean).map(l=>`<li>${esc(l)}</li>`).join(''):'';
 return `<div class="wrapx sfct"><nav class="crumb" aria-label="Konum"><button class="lk" data-act="shome0">Ana sayfa</button><span>/</span><span>İletişim</span></nav>
<header class="ct-h"><h1>İletişim ve mağaza bilgileri</h1><p>Sipariş, iade ve ürünlerle ilgili sorularınız için bize aşağıdaki kanallardan ulaşabilirsiniz.</p></header>
<div class="ctg">
${c.phone?card(IC2.phone,'Telefon',`<p class="ctv">${esc(c.phone)}</p>${i.hours?'<small>Çalışma saatlerinde yanıtlanır</small>':''}`,`<a class="pbtn ctbtn" href="${telHref(c.phone)}">${IC2.phone} Hemen ara</a>`):''}
${c.email?card(IC2.mail,'E-posta',`<p class="ctv"><span class="brk">${esc(c.email)}</span></p><small>Genellikle 1 iş günü içinde yanıt verilir</small>`,`<a class="pbtn alt ctbtn" href="mailto:${esc(c.email)}">${IC2.mail} E-posta gönder</a>`):''}
${wa?card(IC.wa||IC2.phone,'WhatsApp',`<p class="ctv">${esc(w.phone)}</p><small>Hızlı destek için mesaj yazın</small>`,`<a class="pbtn ctbtn wa" href="https://wa.me/${wa}" target="_blank" rel="noopener">${IC.wa||''} WhatsApp’tan yaz</a>`):''}
${c.address?card(IC2.pin,'Adres',`<p class="ctv sm">${esc(c.address)}</p>`,`<a class="pbtn alt ctbtn" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}" target="_blank" rel="noopener">${IC2.nav} Yol tarifi al</a>`):''}
${hrs?card(IC2.clock,'Çalışma saatleri',`<ul class="cth">${hrs}</ul>`,''):''}
</div>
<div class="ct2">
${q&&i.map?`<section class="ctmap"><div class="ctmh"><h2>Konum</h2><a class="lk" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}" target="_blank" rel="noopener">Haritada aç ${IC2.ext}</a></div><div class="ctmf"><iframe title="${esc(t.name)} konumu" src="https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div></section>`:''}
<section class="ctform"><h2>Bize yazın</h2><p class="mute">Formu doldurduğunuzda e-posta uygulamanız mesajınız hazır şekilde açılır.</p>
<form data-form="sfmsg" novalidate><div class="ctf2"><label class="pf"><span>Ad soyad</span><input name="n" autocomplete="name" required></label><label class="pf"><span>E-posta</span><input name="e" type="email" autocomplete="email" required></label></div>
<div class="ctf2"><label class="pf"><span>Telefon <i>(isteğe bağlı)</i></span><input name="p" type="tel" autocomplete="tel"></label><label class="pf"><span>Konu</span><select name="s"><option>Sipariş hakkında</option><option>İade ve değişim</option><option>Ürün bilgisi</option><option>Diğer</option></select></label></div>
<label class="pf"><span>Mesajınız</span><textarea name="m" rows="5" required></textarea></label><div id="ctferr" class="errs" role="alert"></div><button class="pbtn ctsend">${IC2.send} Mesajı gönder</button></form></section>
</div>
<section class="ctlegal"><h2>Firma bilgileri</h2><dl><div><dt>Unvan</dt><dd>${esc(c.title)}</dd></div><div><dt>Vergi dairesi / No</dt><dd>${esc(c.office)} V.D. · ${esc(c.type==='sahis'?maskId(c.taxId):c.taxId)}</dd></div>${c.mersis?`<div><dt>MERSİS</dt><dd>${esc(c.mersis)}</dd></div>`:''}${c.kep?`<div><dt>KEP</dt><dd>${esc(c.kep)}</dd></div>`:''}</dl></section></div>`}
{const hh=homeHTML;homeHTML=function(t){if(ui.sf&&ui.sf.view==='iletisim')return sfContact(t);return hh.apply(this,arguments)}}
A.sfilet=()=>{Object.assign(ui.sf,{view:'iletisim',cat:'',q:'',mega:false});ui.mcOpen=false;closeModal();render();window.scrollTo(0,0)};
A.shome0=()=>{Object.assign(ui.sf,{view:'home',cat:'',q:''});render();window.scrollTo(0,0)};
F.sfmsg=f=>{const t=T(),d=Object.fromEntries(new FormData(f)),E=[];const s=k=>String(d[k]||'').trim();if(s('n').length<3)E.push('Adınızı ve soyadınızı yazın.');if(!EMAIL.test(s('e')))E.push('Geçerli bir e-posta adresi yazın.');if(s('m').length<10)E.push('Mesajınız en az 10 karakter olmalı.');
 $('#ctferr').innerHTML=E.map(e=>`<div>${esc(e)}</div>`).join('');if(E.length)return;
 const body=`${s('m')}\n\n— ${s('n')}\n${s('e')}${s('p')?'\n'+s('p'):''}`;location.href=`mailto:${encodeURIComponent(t.company.email)}?subject=${encodeURIComponent(s('s')+' · '+t.name)}&body=${encodeURIComponent(body)}`;toast('E-posta uygulamanız açılıyor.')};
/* ---- Menü ve footer'a İletişim ---- */
{const sh=sfHeader;sfHeader=function(t,prev){let h=sh.apply(this,arguments);if(prev)return h;const on=ui.sf.view==='iletisim';const i=h.indexOf('<nav class="cats');if(i<0)return h;const j=h.indexOf('</nav>',i);if(j<0)return h;
 return h.slice(0,j)+`<button class="ctl sfnl ${on?'on':''}" data-act="sfilet" ${on?'aria-current="page"':''}>İletişim</button>`+h.slice(j)}}
{const sf0=sfFooter;sfFooter=function(t,prev){const H=sf0.apply(this,arguments);const c=t.company,pos=activePos(t),lg=safeImg(t.theme.logo),i=sfInfo(t);const L=(v,n)=>`<li><button class="lk" ${prev?'type="button"':`data-act="legal" data-v="${v}"`}>${n}</button></li>`;
 const cats=topCats(t).slice(0,5);
 const NF=`<footer class="ft ft2"><div class="ftw"><div class="ftc ftbrand">${lg?`<img class="ftlogo" src="${esc(lg)}" alt="${esc(t.name)}">`:`<b class="ftname">${esc(t.theme.logoText||t.name||c.title)}</b>`}<p>${esc(c.title)}</p>
 <ul class="ftct">${c.phone?`<li>${IC2.phone}<a href="${telHref(c.phone)}">${esc(c.phone)}</a></li>`:''}${c.email?`<li>${IC2.mail}<a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>`:''}${c.address?`<li>${IC2.pin}<span>${esc(c.address)}</span></li>`:''}${i.hours?`<li>${IC2.clock}<span>${esc(i.hours.split('\n')[0])}</span></li>`:''}</ul></div>
 ${cats.length?`<div class="ftc"><h5>Kategoriler</h5><ul>${cats.map(k=>`<li><button class="lk" ${prev?'type="button"':`data-act="scat" data-v="${k.id}"`}>${esc(k.n)}</button></li>`).join('')}</ul></div>`:''}
 <div class="ftc"><h5>Müşteri hizmetleri</h5><ul><li><button class="lk" ${prev?'type="button"':'data-act="sfilet"'}>İletişim</button></li>${L('iade','İptal ve iade şartları')}${L('mesafeli','Mesafeli satış sözleşmesi')}</ul></div>
 <div class="ftc"><h5>Yasal bilgiler</h5><ul>${L('gizlilik','Gizlilik ve güvenlik')}${L('kvkk','KVKK aydınlatma metni')}</ul><p class="ftfirm">${esc(c.office)} V.D. · ${c.type==='sahis'?'TCKN '+esc(maskId(c.taxId)):'VKN '+esc(c.taxId)}${c.mersis?`<br>MERSİS ${esc(c.mersis)}`:''}</p></div></div>
 <div class="ftw ftsafe"><span>${IC.shield} Ödemeler ${esc((t.settings.pay&&t.settings.pay.card&&t.settings.pay.providerName)||(pos&&pos.n)||'3D Secure')} altyapısıyla korunur</span><span>${IC.doc} Tüm siparişler e-Fatura / e-Arşiv ile faturalandırılır</span></div></footer>`;
 const a=H.indexOf('<footer'),b=H.indexOf('</footer>');return a<0||b<0?H:H.slice(0,a)+NF+H.slice(b+9)}}
/* ---- Mağaza sahibi: iletişim sayfası ayarları ---- */
{const ts=tSite;tSite=function(t){const h=ts.apply(this,arguments);const i=sfInfo(t);const k=h.lastIndexOf('</div></div>');if(k<0)return h;
 return h.slice(0,k)+`<section class="card"><h3 style="margin-top:0">Vitrin iletişim sayfası</h3><p class="mute sm">Mağazanızın “İletişim” sayfasında ve alt bilgide gösterilir. Telefon, e-posta ve adres yukarıdaki firma bilgilerinden alınır.</p>
<form data-form="sfinfo" style="display:grid;gap:12px"><label class="f"><span>Çalışma saatleri <small class="mute">(her satır ayrı gösterilir)</small></span><textarea name="hours" rows="3" placeholder="Hafta içi 09:00 – 18:00">${esc(i.hours)}</textarea></label>
<label class="f"><span>Harita konumu <small class="mute">(boş bırakılırsa açık adres kullanılır)</small></span><input name="mapq" value="${esc(i.mapq)}" placeholder="ör. Örnek Moda, Kadıköy İstanbul"></label>
<label class="opt"><input type="checkbox" name="map" value="1" ${i.map?'checked':''}><span>İletişim sayfasında harita göster</span></label><div><button class="btn pri sm">Kaydet</button></div></form></section>`+h.slice(k)}}
F.sfinfo=f=>{const t=T(),d=Object.fromEntries(new FormData(f));t.site.info={hours:String(d.hours||'').trim().slice(0,300),mapq:String(d.mapq||'').trim().slice(0,160),map:!!d.map};save();toast('İletişim sayfası güncellendi.');render()};
/* ---- Sabit üst alanların yüksekliği: çapa kaydırma payı ---- */
function setHdrVar(){const pv=document.querySelector('.pvbar');const h=(pv&&/^(fixed|sticky)$/.test(getComputedStyle(pv).position)?pv.offsetHeight:0)+16;document.documentElement.style.setProperty('--sfoff',h+'px')}
{const r0=render;render=function(){const x=r0.apply(this,arguments);if(view()==='magaza')requestAnimationFrame(setHdrVar);return x}}
addEventListener('resize',()=>{if(view()==='magaza')setHdrVar()});
/* ---- Ürün sayfası: stok/kargo özeti ve seçenek durumu ---- */
{const sp=sfPDP;sfPDP=function(t){let h=sp.apply(this,arguments);return h.replace('<div class="pdg2">','<div class="pdg2 pdg3">')}}
{const mc=A.mcats;A.mcats=function(){const r=mc.apply(this,arguments);const b=document.querySelector('.mnav [data-act=legal][data-v=iade]');if(b&&!document.querySelector('.mnav [data-act=sfilet]'))b.insertAdjacentHTML('afterend',`<button data-act="sfilet">${IC2.phone}<span>İletişim</span></button>`);return r}}
/* ana site hamburger menüsü: ayrı sayfalara giden bağlantılar */
{const pm2=A.pmenu;A.pmenu=function(){const r=pm2.apply(this,arguments);const m=$('#modal');if(!m)return r;const map={ozellikler:'ozellikler',nasil:'nasil-calisir',fiyat:'fiyatlar',sss:'sss'};
 m.querySelectorAll('a[href^="#"]').forEach(a=>{const k=a.getAttribute('href').slice(1);const k2=a.dataset.v&&map[a.dataset.v]?a.dataset.v:k;if(map[k2]){a.removeAttribute('data-act');a.removeAttribute('data-v');a.setAttribute('href',lpHref(map[k2]));if(lpPage()===map[k2])a.setAttribute('aria-current','page')}});
 const last=[...m.querySelectorAll('a[href]')].filter(a=>/ozellikler|fiyatlar|nasil-calisir|sss/.test(a.getAttribute('href'))).pop();
 if(last){[['iletisim','İletişim',IC2.phone],['entegrasyonlar','Entegrasyonlar',IC.plug]].forEach(([p,n,ico])=>{if(m.querySelector(`a[href="${lpHref(p)}"]`))return;const x=last.cloneNode(false);x.removeAttribute('data-act');x.removeAttribute('data-v');x.removeAttribute('aria-current');x.setAttribute('href',lpHref(p));x.innerHTML=`${ico}<span>${n}</span><em>›</em>`;last.after(x)})}
 m.querySelectorAll('a[href]').forEach(a=>a.addEventListener('click',()=>setTimeout(()=>{closeModal();scrollTo(0,0)},0)));return r}}
/* ================= Ürünler: toplu işlem alanı yerine "Güncelle" menüsü + seçim çubuğu ================= */
{const pt=prodTable;prodTable=function(t){let h=pt.apply(this,arguments);const k=h.indexOf('<table');if(k<0)return h;h=h.slice(k);
 h=h.replace('<table class="tbl stack">','<div class="ptwrap"><table class="tbl stack ptbl">').replace(/<\/table>$/,'</table></div>');
 const n=ui.psel.size;
 const bar=n?`<div class="psbar" role="region" aria-label="Seçili ürün işlemleri"><span class="psn"><b>${n}</b> ürün seçildi</span><button class="btn sm ghost" data-act="pupdo" data-v="zam">Fiyat yükselt</button><button class="btn sm ghost" data-act="pupdo" data-v="ind">Fiyat indir</button><button class="btn sm danger" data-act="pbulkdel">${IC.trash} Seçilenleri sil</button><button class="ib" data-act="pselclr" aria-label="Seçimi kaldır">${IC.x}</button></div>`:'';
 return h+bar}}
A.pupd=(v,el)=>{ui.pupdOpen=!ui.pupdOpen;render()};
document.addEventListener('click',e=>{if(ui.pupdOpen&&!e.target.closest('.pupd')){ui.pupdOpen=false;const m=document.querySelector('.pupd-m');if(m)m.remove();document.querySelector('.pupd>button')?.setAttribute('aria-expanded','false')}});
function pupdBtn(t){return `<div class="pupd"><button class="btn ghost" data-act="pupd" aria-haspopup="menu" aria-expanded="${!!ui.pupdOpen}">${IC.edit} Güncelle <i class="car">▾</i></button>${ui.pupdOpen?`<div class="pupd-m" role="menu"><button role="menuitem" data-act="pupdo" data-v="zam"><b>Fiyat yükselt</b><small>% veya ₺ olarak zam yap</small></button><button role="menuitem" data-act="pupdo" data-v="ind"><b>Fiyat indir</b><small>% veya ₺ olarak indirim yap</small></button></div>`:''}</div>`}
{const tu=tUrun;tUrun=function(t){let h=tu.apply(this,arguments);if(!t.products.length)return h;const m=h.match(/<button class="btn pri" data-act="pnew">/);if(m)return h.replace(m[0],pupdBtn(t)+m[0]);return h}}
A.pupdo=v=>{ui.pupdOpen=false;const t=T(),n=ui.psel.size,N=t.products.length,up=v==='zam';const ex=t.products.find(p=>!n||ui.psel.has(p.id))||t.products[0];
 openModal(`<div class="mh"><h3>${up?'Fiyat yükselt':'Fiyat indir'}</h3><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div>
<form data-form="pupd" class="pupf" data-op="${up?'zam':'ind'}"><fieldset class="pupt"><legend>Uygulanacak ürünler</legend>${n?`<label class="opt"><input type="radio" name="sc" value="sel" checked><span>Seçili ürünler <b>(${n})</b></span></label>`:''}<label class="opt"><input type="radio" name="sc" value="all" ${n?'':'checked'}><span>Tüm ürünler <b>(${N})</b></span></label></fieldset>
<div class="pupv"><label class="f"><span>${up?'Artış':'İndirim'} miktarı</span><input name="val" inputmode="decimal" placeholder="ör. 10" required autofocus data-in="pupv"></label><div class="f"><span>Birim</span><div class="segu" role="radiogroup" aria-label="Birim"><label><input type="radio" name="unit" value="pct" checked data-ch="pupu"><span>%</span></label><label><input type="radio" name="unit" value="tl" data-ch="pupu"><span>₺</span></label></div></div></div>
${up?'':`<label class="opt"><input type="checkbox" name="old" value="1" checked><span>Eski fiyatı vitrinde üstü çizili göster</span></label>`}
<div class="pupx" id="pupx" data-p="${ex?ex.price:0}" data-n="${esc(ex?ex.name:'')}">Örnek: ${ex?`${esc(ex.name)} · ${tl(ex.price)} → <b>${tl(ex.price)}</b>`:''}</div>
<div class="row" style="justify-content:flex-end;gap:8px"><button type="button" class="btn ghost" data-act="close">Vazgeç</button><button class="btn pri">${up?'Fiyatları yükselt':'Fiyatları indir'}</button></div></form>`)};
function pupPrev(){const f=document.querySelector('form[data-form=pupd]'),x=$('#pupx');if(!f||!x)return;const v=parseFloat(String(f.val.value).replace(',','.'))||0,u=f.querySelector('[name=unit]:checked').value,up=f.dataset.op==='zam',p=+x.dataset.p;let np=u==='pct'?p*(up?1+v/100:1-v/100):p+(up?v:-v);np=Math.max(0,Math.round(np*100)/100);x.innerHTML=`Örnek: ${esc(x.dataset.n)} · ${tl(p)} → <b>${tl(np)}</b>`}
I.pupv=()=>pupPrev();C.pupu=()=>pupPrev();
F.pupd=f=>{const t=T(),fd=new FormData(f);const v=parseFloat(String(fd.get('val')||'').replace(',','.'));if(!(v>0)){toast('Geçerli bir değer girin.','err');return}const op=f.dataset.op,u=fd.get('unit');if(u==='pct'&&op==='ind'&&v>=100){toast('İndirim %100 veya üzeri olamaz.','err');return}
 const L=fd.get('sc')==='sel'?t.products.filter(p=>ui.psel.has(p.id)):t.products.slice();let skip=0;for(const p of L){let np=u==='pct'?p.price*(op==='zam'?1+v/100:1-v/100):p.price+(op==='zam'?v:-v);np=Math.round(np*100)/100;if(np<=0){skip++;continue}
  if(op==='ind'){if(fd.get('old')){if(!(p.old>p.price))p.old=p.price}else delete p.old}if(op==='zam'&&p.old&&np>=p.old)delete p.old;p.price=np}
 closeModal();save();render();toast(`${L.length-skip} ürünün fiyatı ${op==='zam'?'yükseltildi':'indirildi'}${skip?`; ${skip} ürün fiyatı sıfırın altına düşeceği için atlandı`:''}.`)};
/* ================= Kampanya bannerları: arka plan görseli düzenleyici ================= */
const BNPOS=[['center','Orta'],['top','Üst'],['bottom','Alt'],['left','Sol'],['right','Sağ']];
function bnBg(b,p){const img=safeImg(b.img);if(!img)return BGP[b.bg||0](p);const o=(b.ov==null?45:+b.ov)/100;return `linear-gradient(90deg,rgba(0,0,0,${Math.min(.9,o+.1)}),rgba(0,0,0,${Math.max(0,o-.35)})),url('${img}') ${b.pos||'center'}/cover`}
bannersHTML=function(t,cls=''){const B=t.theme.banners||[];if(!B.length)return '';const p=prim(t.theme);
 return `<div class="bns ${cls}">${B.map(b=>{const img=safeImg(b.img);const ink=!img&&b.bg===2?'#16181d':!img&&b.bg===3?onColor(p):'#fff';return `<button class="bn1 ${img?'hasimg':''}" style="background:${bnBg(b,p)};color:${ink}" data-act="scat" data-v="${esc(b.cat||'')}"><b>${esc(b.title)}</b>${b.sub?`<span>${esc(b.sub)}</span>`:''}<em>Alışverişe git →</em></button>`}).join('')}</div>`};
bannerEditor=function(t){const B=t.theme.banners||[],p=prim(t.theme);
 return `<section class="card bned"><div class="row between"><div><h3 style="margin:0">Kampanya bannerları</h3><p class="mute sm" style="margin:4px 0 0">Ana sayfadaki kampanya kutuları. En fazla 4 banner.</p></div><button class="btn sm ghost" data-act="bnadd" ${B.length>=4?'disabled':''}>${IC.plus} Banner ekle</button></div>
${B.map((b,i)=>{const img=safeImg(b.img);return `<div class="bnrow"><div class="bnprev" style="background:${bnBg(b,p)};color:${!img&&b.bg===2?'#16181d':'#fff'}"><b>${esc(b.title)}</b>${b.sub?`<span>${esc(b.sub)}</span>`:''}<em>Alışverişe git →</em></div>
<div class="bnf"><div class="row between"><b>${i+1}. banner</b><button class="ib" data-act="bndel" data-v="${i}" aria-label="Banner ${i+1} sil">${IC.trash}</button></div>
<div class="g2"><label class="f"><span>Başlık</span><input data-in="bn" data-i="${i}" data-k="title" value="${esc(b.title)}" maxlength="60"></label><label class="f"><span>Alt metin</span><input data-in="bn" data-i="${i}" data-k="sub" value="${esc(b.sub||'')}" maxlength="70"></label>
<label class="f span2"><span>Tıklanınca açılacak sayfa</span><select data-ch="bncat" data-i="${i}"><option value="">Tüm ürünler</option><option value="@kampanya" ${b.cat==='@kampanya'?'selected':''}>Kampanyalı ürünler</option><option value="@yeni" ${b.cat==='@yeni'?'selected':''}>Yeni ürünler</option>${catOpts(t,b.cat)}</select></label></div>
<div class="bnbg"><span class="bnl">Arka plan</span><div class="bnopts"><label class="btn sm ${img?'ghost':'pri'} bnup">${IC.plus} ${img?'Görseli değiştir':'Arka plan görseli yükle'}<input type="file" accept="image/jpeg,image/png,image/webp" data-ch="bnimg" data-i="${i}" hidden></label>${img?`<button class="btn sm ghost" data-act="bnimgrm" data-v="${i}">Görseli kaldır</button>`:''}<span class="bnor">${img?'':'veya renk seçin:'}</span>${img?'':BGP.map((f,k)=>`<button class="bgb ${(b.bg||0)===k?'on':''}" style="background:${f(p)}" data-act="bnbg" data-v="${i}|${k}" aria-label="Renk ${k+1}"></button>`).join('')}</div>
${img?`<div class="g2 bnimgset"><label class="f"><span>Görselin odak noktası</span><select data-ch="bnpos" data-i="${i}">${BNPOS.map(([v,n])=>`<option value="${v}" ${(b.pos||'center')===v?'selected':''}>${n}</option>`).join('')}</select></label><label class="f"><span>Yazı okunurluğu için karartma: <b id="bnov${i}">%${b.ov==null?45:b.ov}</b></span><input type="range" min="0" max="80" step="5" value="${b.ov==null?45:b.ov}" data-in="bnov" data-i="${i}"></label></div>`:''}
<small class="mute bnnote">Önerilen boyut 1200×720 px (5:3), JPG / PNG / WebP. Görsel kutuyu doldurur; kenarlar ekran boyutuna göre kırpılabilir, bu yüzden önemli kısmı ortada tutun.</small></div></div></div>`}).join('')}</section>`};
C.bnimg=async el=>{const f=el.files[0];if(!f)return;try{const b=BN()[+el.dataset.i];b.img=await readImg(f,1400);if(b.ov==null)b.ov=45;thSave();render();toast('Banner arka plan görseli eklendi.')}catch(e){toast(String(e),'err')}};
C.bnpos=el=>{BN()[+el.dataset.i].pos=el.value;thSave();render()};
I.bnov=el=>{const b=BN()[+el.dataset.i];b.ov=+el.value;const o=$('#bnov'+el.dataset.i);if(o)o.textContent='%'+el.value;const pv=el.closest('.bnrow')?.querySelector('.bnprev');if(pv)pv.style.background=bnBg(b,prim(T().theme));thSave();refreshPrev()};
