/* ===== v52 · iletişim formu mesajları + ETBİS / site doğrulama kodları ===== */

/* ---------- 1) Doğrulama kodu temizleyici ----------
   Yapıştırılan koddan yalnızca güvenli parçalar alınır:
   - <meta name|property="…" content="…">  → sayfanın <head> bölümüne
   - <div>/<span>/<p>/<a href="https://…">/<img src="https://… | data:image/…"> → sayfanın alt bilgisine (footer)
   script, iframe etiketleri, olay öznitelikleri (onclick vb.), stil ve javascript: adresleri ALINMAZ. */
const DOG52_TAGS=['DIV','SPAN','P','A','IMG','B','STRONG','SMALL','BR','CENTER'];
const dogTemizle52=raw=>{const out={meta:[],html:'',atlanan:[]};raw=String(raw||'').slice(0,80000);if(!raw.trim())return out;
 let doc;try{doc=new DOMParser().parseFromString('<!doctype html><html><head></head><body>'+raw+'</body></html>','text/html')}catch(e){return out}
 const okUrl=u=>/^https:\/\/[^\s"'<>\\]+$/i.test(u||''),okImg=u=>okUrl(u)||/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(u||''),okId=v=>/^[\w-]{1,64}$/.test(v||'');
 const notla=n=>{if(!out.atlanan.includes(n))out.atlanan.push(n)};
 const kopya=(src,dst)=>{for(const n of [...src.childNodes]){
  if(n.nodeType===3){dst.appendChild(document.createTextNode(n.textContent.slice(0,500)));continue}
  if(n.nodeType!==1)continue;const tg=n.tagName.toUpperCase();
  if(tg==='META'){const nm=n.getAttribute('name'),pr=n.getAttribute('property'),ct=n.getAttribute('content');
   if(n.hasAttribute('http-equiv')||n.hasAttribute('charset')){notla('http-equiv / charset meta');continue}
   if((okId(nm)||/^[\w.:-]{1,64}$/.test(pr||''))&&ct!=null&&ct.length<=600&&!/[<>]/.test(ct))out.meta.push(nm?{name:nm,content:ct}:{property:pr,content:ct});else notla('geçersiz meta');continue}
  if(!DOG52_TAGS.includes(tg)){notla('<'+tg.toLowerCase()+'>');if(!['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','NOSCRIPT','TEMPLATE','LINK'].includes(tg))kopya(n,dst);continue}
  const e=document.createElement(tg.toLowerCase());
  if(okId(n.id))e.id=n.id;
  if(tg==='A'){const h=n.getAttribute('href');if(okUrl(h)){e.setAttribute('href',h);e.setAttribute('target','_blank');e.setAttribute('rel','noopener')}else if(h)notla('https olmayan bağlantı')}
  if(tg==='IMG'){const s=n.getAttribute('src');if(!okImg(s)){notla('geçersiz görsel adresi');continue}e.setAttribute('src',s.replace(/\s+/g,''));e.setAttribute('alt',String(n.getAttribute('alt')||'ETBİS').slice(0,80));
   const st=n.getAttribute('style')||'',W=(st.match(/width\s*:\s*(\d{1,3})px/i)||[])[1]||n.getAttribute('width'),H=(st.match(/height\s*:\s*(\d{1,3})px/i)||[])[1]||n.getAttribute('height');
   if(/^\d{1,3}$/.test(W||''))e.setAttribute('width',W);if(/^\d{1,3}$/.test(H||''))e.setAttribute('height',H)}
  kopya(n,e);dst.appendChild(e)}};
 const kutu=document.createElement('div');kopya(doc.head,kutu);kopya(doc.body,kutu);
 out.html=kutu.innerHTML.trim().slice(0,70000);out.meta=out.meta.slice(0,12);return out};

/* doğrulama verisi: { kod: "yapıştırılan ham kod", at: zaman } — her gösterimde yeniden temizlenir */
const dogVeri52=()=>{try{if(ui.visit||visitTarget()){const t=DB.tenants[ui.visit]||null;return t&&t.site&&t.site.verify||null}}catch(e){}return (DB.platform||{}).verify||null};
let dogSon52='';
function dogUygula52(){try{const v=dogVeri52(),kod=v&&v.kod||'';const r=kod?dogTemizle52(kod):{meta:[],html:''};
 const imza=JSON.stringify(r.meta);if(imza!==dogSon52){dogSon52=imza;document.querySelectorAll('meta[data-edk52]').forEach(m=>m.remove());
  for(const m of r.meta){const e=document.createElement('meta');if(m.name)e.setAttribute('name',m.name);else e.setAttribute('property',m.property);e.setAttribute('content',m.content);e.setAttribute('data-edk52','1');document.head.appendChild(e)}}
 if(!r.html)return;
 let ziy=false;try{ziy=!!(ui.visit||visitTarget())}catch(e){}if(!ziy&&!['home','giris','kayit'].includes(view()))return;
 const ft=document.querySelector(ziy?'#app .sf:not(.prev) footer.ft, #app .sf:not(.prev) footer':'#app .lp-f43, #app>.lp footer, #app footer');if(!ft||ft.querySelector('.dog52'))return;
 const d=document.createElement('div');d.className='dog52';d.setAttribute('aria-label','ETBİS kaydı');d.innerHTML=r.html;ft.appendChild(d);
 document.querySelectorAll('.dog52-ss').forEach(x=>x.remove())}catch(e){}}
{const r0=render;render=function(){const o=r0.apply(this,arguments);dogUygula52();return o}}

/* panel kartı (satıcı ve süper yönetici aynı kartı kullanır) */
function dogKart52(v,form,kimin){const kod=v&&v.kod||'',r=dogTemizle52(kod);
 return `<section class="card dog52c"><div class="row between" style="align-items:flex-start;gap:12px"><div><h3 style="margin:0">ETBİS kaydı ve site doğrulama kodları</h3>
<p class="mute sm" style="margin:6px 0 0">${kimin} ETBİS (eticaret.gov.tr) veya Google Search Console gibi servislerin verdiği doğrulama kodunu aşağıya olduğu gibi yapıştırın. Kod otomatik olarak doğru yere eklenir: <b>meta etiketleri</b> sayfanın başlık (head) bölümüne, <b>ETBİS karekodu / rozeti</b> sitenin en altına (footer).</p></div>${kod?'<span class="pill st-ok">Ekli</span>':'<span class="pill">Eklenmedi</span>'}</div>
<form data-form="${form}" style="display:grid;gap:10px;margin-top:12px"><label class="f"><span>Doğrulama kodu (HTML)</span><textarea name="kod" rows="6" spellcheck="false" placeholder='Örnek: <meta name="google-site-verification" content="…">  veya ETBİS’in verdiği kod bloğu' style="font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px">${esc(kod)}</textarea></label>
${kod?`<div class="note sm dog52o"><b>Sitenize eklenecekler:</b> ${r.meta.length?r.meta.map(m=>`<code>${esc(m.name||m.property)}</code>`).join(' '):'meta etiketi yok'} · ${r.html?'alt bilgide ETBİS alanı var':'alt bilgi kodu yok'}${r.atlanan.length?`<br><span class="tx-warn">Güvenlik nedeniyle eklenmeyen kısımlar: ${esc(r.atlanan.join(', '))}</span>`:''}</div>${r.html?`<div class="dog52p"><small class="mute">Alt bilgide görünecek alan:</small><div class="dog52">${r.html}</div></div>`:''}`:''}
<p class="mute sm" style="margin:0">Kaydettikten sonra ETBİS ekranında <b>“Sitenizin doğrulamasını başlatın”</b> düğmesine basın. <code>&lt;script&gt;</code> içeren kodlar güvenlik nedeniyle eklenmez.</p>
<div class="row" style="gap:8px"><button class="btn pri">Kaydet ve siteye ekle</button>${kod?`<button type="button" class="btn ghost" data-act="${form}rm">Kodu kaldır</button>`:''}</div></form></section>`}

F.dog52=f=>{const t=T(),kod=String(new FormData(f).get('kod')||'').trim();const r=dogTemizle52(kod);
 if(kod&&!r.meta.length&&!r.html){toast('Kodda eklenebilecek bir meta etiketi veya ETBİS alanı bulunamadı.','err');return}
 t.site=t.site||{};t.site.verify=kod?{kod,at:Date.now()}:null;save();render();toast(kod?'Doğrulama kodu kaydedildi; mağazanıza eklendi.':'Kod kaldırıldı.')};
A.dog52rm=()=>{const t=T();t.site=t.site||{};t.site.verify=null;save();render();toast('Doğrulama kodu kaldırıldı.')};
F.sadog52=f=>{if(!SA.on&&sbOn())return;const kod=String(new FormData(f).get('kod')||'').trim();const r=dogTemizle52(kod);
 if(kod&&!r.meta.length&&!r.html){toast('Kodda eklenebilecek bir meta etiketi veya ETBİS alanı bulunamadı.','err');return}
 DB.platform.verify=kod?{kod,at:Date.now()}:null;save();render();toast(kod?'Doğrulama kodu kaydedildi; e-dukkanim.com sayfalarına eklendi.':'Kod kaldırıldı.')};
A.sadog52rm=()=>{DB.platform.verify=null;save();render();toast('Doğrulama kodu kaldırıldı.')};
{const ts=tSite;tSite=function(t){return ts.apply(this,arguments)+dogKart52(t.site&&t.site.verify,'dog52','Mağazanızın')}}
{const sc=saCompany;saCompany=function(){return sc.apply(this,arguments)+dogKart52((DB.platform||{}).verify,'sadog52','e-dukkanim.com için')}}

/* ---------- 2) İletişim formu: mesaj mağazaya iletilir (panel + e-posta) ---------- */
const MSG52={rows:null,yukleniyor:false,hata:'',eski:false};
const msgN52=()=>{const t=T();const L=sbOn()?(MSG52.rows||[]):(t&&t.messages52||[]);return L.filter(m=>m.status==='yeni').length};
async function msgYukle52(){const t=T();if(!sbOn()||!t||!t._sb||MSG52.yukleniyor)return;MSG52.yukleniyor=true;
 try{MSG52.rows=await SB.rest(`store_messages?select=id,name,email,phone,subject,body,status,created_at&store_id=eq.${t._sb.id}&order=created_at.desc&limit=300`,{ctx:'o'});MSG52.hata='';MSG52.eski=false}
 catch(e){MSG52.rows=MSG52.rows||[];MSG52.eski=/store_messages|does not exist|42P01|404|tabloları bulunamadı|schema/i.test(String(e&&e.message||e));MSG52.hata=MSG52.eski?'':String(e&&e.message||e)}
 finally{MSG52.yukleniyor=false;render()}}
{const r0=render;render=function(){const o=r0.apply(this,arguments);try{if(sbOn()&&view()==='panel'&&MSG52.rows===null&&!MSG52.yukleniyor&&T()&&T()._sb)msgYukle52()}catch(e){}return o}}

function tMesaj52(t){const L=sbOn()?(MSG52.rows||[]):(t.messages52||[]);const f=ui.mf52||'hepsi';const G=L.filter(m=>f==='hepsi'||(f==='yeni'?m.status==='yeni':m.status!=='yeni'));
 const tarih=d=>{try{return new Date(d).toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
 return `<div class="row between hd2w51"><div class="hd2"><h2>Mesajlar</h2><p class="mute">Müşterilerinizin mağazanızın <b>İletişim</b> sayfasından gönderdiği mesajlar. Her yeni mesaj ayrıca ${esc(t.company.email||'hesap e-postanıza')} adresine e-posta olarak gönderilir.</p></div>${sbOn()?`<button class="btn sm ghost" data-act="msgyenile52">${IC.refresh||''} Yenile</button>`:''}</div>
${MSG52.eski?`<div class="note sm">Mesaj kutusu, veritabanı güncellemesi (04_iletisim.sql) uygulandığında çalışmaya başlar. O zamana kadar iletişim formu müşterinin e-posta uygulamasını açar.</div>`:''}
${MSG52.hata?`<div class="note sm tx-err">Mesajlar yüklenemedi: ${esc(MSG52.hata)}</div>`:''}
<section class="card msg52"><div class="seg sm" role="tablist">${[['hepsi','Tümü',L.length],['yeni','Okunmamış',L.filter(m=>m.status==='yeni').length],['okundu','Okunmuş',L.filter(m=>m.status!=='yeni').length]].map(([k,n,c])=>`<button class="${f===k?'on':''}" data-act="mf52" data-v="${k}">${n} <small>${c}</small></button>`).join('')}</div>
${MSG52.yukleniyor&&!L.length?'<p class="mute">Yükleniyor…</p>':G.length?`<ul class="msgl52">${G.map(m=>`<li class="${m.status==='yeni'?'yeni':''}"><details ${ui.mo52===m.id?'open':''}><summary data-act="mo52" data-v="${esc(m.id)}"><span class="mav52">${esc((m.name||'?').trim()[0]||'?').toLocaleUpperCase('tr-TR')}</span><span class="mt52"><b>${esc(m.name)}</b><small>${esc(m.subject||'İletişim formu')} · ${esc(tarih(m.created_at))}</small><em>${esc(String(m.body||'').slice(0,110))}</em></span>${m.status==='yeni'?'<i class="mdot52" aria-label="Okunmamış"></i>':''}</summary>
<div class="mb52"><p>${esc(m.body).replace(/\n/g,'<br>')}</p><dl class="kv"><dt>E-posta</dt><dd><a href="mailto:${esc(m.email)}">${esc(m.email)}</a></dd>${m.phone?`<dt>Telefon</dt><dd><a href="tel:${esc(m.phone)}">${esc(m.phone)}</a></dd>`:''}</dl>
<div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn sm pri" href="mailto:${esc(m.email)}?subject=${encodeURIComponent('Re: '+(m.subject||'Mesajınız')+' · '+t.name)}">E-posta ile yanıtla</a>${m.status==='yeni'?`<button class="btn sm ghost" data-act="mokundu52" data-v="${esc(m.id)}">Okundu işaretle</button>`:`<button class="btn sm ghost" data-act="myeni52" data-v="${esc(m.id)}">Okunmadı yap</button>`}<button class="btn sm ghost" data-act="msil52" data-v="${esc(m.id)}">Sil</button></div></div></details></li>`).join('')}</ul>`:`<div class="empty52"><b>${f==='yeni'?'Okunmamış mesaj yok':'Henüz mesaj yok'}</b><p class="mute sm">Müşterileriniz mağazanızdaki İletişim sayfasından yazdığında mesajlar burada görünür.</p></div>`}</section>`}
A.mf52=v=>{ui.mf52=v;render()};A.msgyenile52=()=>{MSG52.rows=null;msgYukle52()};
const msgGuncelle52=async(id,patch,sil)=>{const t=T();if(!sbOn()){const L=t.messages52||[];const i=L.findIndex(m=>m.id===id);if(i>=0){if(sil)L.splice(i,1);else Object.assign(L[i],patch)}save();render();return}
 try{await SB.rest(`store_messages?id=eq.${encodeURIComponent(id)}`,sil?{ctx:'o',method:'DELETE'}:{ctx:'o',method:'PATCH',body:patch,headers:{Prefer:'return=minimal'}});
  const L=MSG52.rows||[];const i=L.findIndex(m=>m.id===id);if(i>=0){if(sil)L.splice(i,1);else Object.assign(L[i],patch)}render()}catch(e){toast('İşlem yapılamadı: '+(e.message||e),'err')}};
A.mo52=v=>{ui.mo52=ui.mo52===v?null:v;const L=sbOn()?(MSG52.rows||[]):(T().messages52||[]);const m=L.find(x=>x.id===v);if(m&&m.status==='yeni'&&ui.mo52===v)msgGuncelle52(v,{status:'okundu',read_at:new Date().toISOString()});else render()};
A.mokundu52=v=>msgGuncelle52(v,{status:'okundu',read_at:new Date().toISOString()});A.myeni52=v=>msgGuncelle52(v,{status:'yeni',read_at:null});
A.msil52=v=>{if(confirm52('Bu mesaj silinsin mi?'))msgGuncelle52(v,null,true)};
const confirm52=q=>{try{return window.confirm(q)}catch(e){return true}};

/* vitrin formu */
{const f0=F.sfmsg;F.sfmsg=async f=>{const t=T(),d=Object.fromEntries(new FormData(f)),E=[];const s=k=>String(d[k]||'').trim();
 if(s('hp52'))return;/* otomatik doldurulan gizli alan: robot */
 if(s('n').length<3)E.push('Adınızı ve soyadınızı yazın.');if(!EMAIL.test(s('e')))E.push('Geçerli bir e-posta adresi yazın.');if(s('m').length<10)E.push('Mesajınız en az 10 karakter olmalı.');
 const er=$('#ctferr');if(er)er.innerHTML=E.map(e=>`<div>${esc(e)}</div>`).join('');if(E.length)return;
 if(!sbOn()){t.messages52=t.messages52||[];t.messages52.unshift({id:'m'+Date.now(),name:s('n'),email:s('e'),phone:s('p'),subject:s('s'),body:s('m'),status:'yeni',created_at:new Date().toISOString()});save();msgTamam52(f);return}
 const b=f.querySelector('button.ctsend,button:not([type=button])');if(b){b.disabled=true;b.dataset.t=b.innerHTML;b.textContent='Gönderiliyor…'}
 try{await SB.rpc('send_store_message',{p_store:t._sb.id,p_name:s('n'),p_email:s('e'),p_phone:s('p'),p_subject:s('s'),p_body:s('m')},{anon:true});msgTamam52(f)}
 catch(e){const m=String(e&&e.message||e);if(/send_store_message|Could not find|PGRST202|404/i.test(m)){f0(f);return}if(er)er.innerHTML=`<div>${esc(m)}</div>`;toast(m,'err')}
 finally{if(b&&document.body.contains(b)){b.disabled=false;if(b.dataset.t)b.innerHTML=b.dataset.t}}}}
function msgTamam52(f){const k=f.closest('.ctform')||f.parentElement;if(k)k.innerHTML=`<div class="ctok52" role="status"><b>Mesajınız iletildi</b><p>Teşekkür ederiz. Mağaza en kısa sürede verdiğiniz e-posta adresinden size dönüş yapacak.</p></div>`;toast('Mesajınız mağazaya iletildi.')}
/* form metni ve robot tuzağı */
{const r0=render;render=function(){const o=r0.apply(this,arguments);try{const f=document.querySelector('form[data-form=sfmsg]');if(f&&!f.querySelector('[name=hp52]')){
 f.insertAdjacentHTML('afterbegin','<input name="hp52" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">');
 const p=f.parentElement&&f.parentElement.querySelector('p.mute');if(p&&/e-posta uygulamanız/.test(p.textContent))p.textContent='Mesajınız doğrudan mağazaya iletilir; size e-posta adresinizden dönüş yapılır.'}}catch(e){}return o}}

/* vitrin: sayfa kaydırılınca üst çubuğa gölge */
{let kq=0;addEventListener('scroll',()=>{if(kq)return;kq=requestAnimationFrame(()=>{kq=0;const s=document.querySelector('#app .sf.v2:not(.prev)');if(s)s.classList.toggle('kay52',scrollY>8)})},{passive:true})}
