/* ================= AŞAMA 2 · ÜRÜN YÖNETİMİ ================= */
const PTABS28=[['genel','Genel bilgiler'],['fiyat','Fiyat ve stok'],['varyant','Varyantlar'],['gorsel','Görseller'],['kargo','Kargo'],['seo','SEO'],['ilgili','İlgili ürünler'],['gelismis','Gelişmiş']];
function effPrice28(t,p,key){let b=+p.price||0;if(key!=null&&p.vprice&&+p.vprice[key]>0)b=+p.vprice[key];const g=custGroup28(t);return g&&g.disc>0?r2(b*(1-Math.min(90,g.disc)/100)):b}
/* v39: bayi ve müşteri grupları kaldırıldı; grup fiyatı uygulanmaz */
function custGroup28(t){return null}
const pstat28=p=>p.on===false?(p.draft?'taslak':'kapali'):(totalStock(p)<=0?'stokyok':'yayinda');
const PSTL28={yayinda:'Yayında',taslak:'Taslak',kapali:'Satışa kapalı',stokyok:'Stokta yok'};
function vpInject28(f){const p=ui.pedit?T().products.find(x=>x.id===ui.pedit):null;ui.pvx28=ui.pvx28||{};
 for(const st of f.querySelectorAll('input[name^="st:"]')){const key=st.name.slice(3);if(st.parentElement.querySelector('.vpx28'))continue;const v=ui.pvx28[key]||{vp:p&&p.vprice&&p.vprice[key]||'',bc:p&&p.barcodes&&p.barcodes[key]||''};
  const w=document.createElement('span');w.className='vpx28';w.innerHTML=`<input name="vp:${esc(key)}" inputmode="decimal" placeholder="Fiyat (ops.)" value="${esc(v.vp)}" title="Bu seçeneğe özel fiyat; boşsa ürün fiyatı geçerli" data-in="vpk28"><input name="bc:${esc(key)}" placeholder="Barkod" value="${esc(v.bc)}" maxlength="40" data-in="vpk28">`;st.insertAdjacentElement('afterend',w)}}
I.vpk28=el=>{const [k,...r]=el.name.split(':');const key=r.join(':');ui.pvx28=ui.pvx28||{};ui.pvx28[key]=ui.pvx28[key]||{};ui.pvx28[key][k]=el.value};
function relList28(t,p,q){const sel=new Set(ui.prel28||[]);const L=t.products.filter(x=>(!p||x.id!==p.id)&&(!q||trLow(x.name).includes(trLow(q)))).slice(0,60);return L.map(x=>`<label class="rel28"><input type="checkbox" value="${esc(x.id)}" ${sel.has(x.id)?'checked':''} data-ch="prel28">${art(x,'rt')}<span>${esc(x.name)}<small class="mute">${tl0(x.price)}</small></span></label>`).join('')||'<p class="mute sm">Ürün bulunamadı.</p>'}
C.prel28=el=>{const s=new Set(ui.prel28||[]);el.checked?s.add(el.value):s.delete(el.value);ui.prel28=[...s].slice(0,12);const c=$('#relcnt28');if(c)c.textContent=ui.prel28.length};
I.prelq28=el=>{const t=T(),p=ui.pedit?t.products.find(x=>x.id===ui.pedit):null;$('#rellist28').innerHTML=relList28(t,p,el.value)};
I.pcost28=()=>{const f=$('form[data-form=prod]');if(!f||!f.elements.cost)return;const pr=num28(f.elements.price.value),c=num28(f.elements.cost.value),v=+(f.elements.vat||{}).value||20;const o=$('#pprofit28');if(!o)return;
 if(!(pr>0)||!(c>=0)){o.innerHTML='';return}const net=pr/(1+v/100);const k=net-c;o.innerHTML=`KDV hariç satış <b>${tl(net)}</b> · Kâr <b class="${k>=0?'ok':'bad'}">${tl(k)}</b> · Marj <b>%${(net?k/net*100:0).toFixed(1).replace('.',',')}</b>`};
A.ptab28=k=>{ui.ptab28=k;const f=$('form[data-form=prod]');if(!f)return;f.querySelectorAll('.ptb28 button').forEach(b=>b.classList.toggle('on',b.dataset.v===k));f.querySelectorAll('.ptp28').forEach(p=>p.hidden=p.dataset.k!==k)};
{const ep=enhanceProdForm;enhanceProdForm=function(){ep.apply(this,arguments);const f=document.querySelector('form[data-form=prod]');if(!f||f.dataset.v28)return;f.dataset.v28='1';const t=T(),p=ui.pedit?t.products.find(x=>x.id===ui.pedit):null;
 ui.prel28=p&&p.rel?[...p.rel]:[];ui.pvx28={};const mh=f.querySelector('.mh');const lab=n=>{const e=f.querySelector(`[name="${n}"]`);return e?(e.closest('label')||e):null};
 const wrap=document.createElement('div');wrap.className='pf29';mh.insertAdjacentElement('afterend',wrap);
 const sec=(n,title,sub)=>{const d=document.createElement('section');d.className='pfs29';d.innerHTML=`<header><i>${n}</i><div><h4>${title}</h4>${sub?`<small>${sub}</small>`:''}</div></header><div class="pfb29"></div>`;wrap.appendChild(d);return d.querySelector('.pfb29')};
 const S1=sec(1,'Ürün bilgileri','Ad, kategori ve açıklama'),S2=sec(2,'Görseller','İlk görsel vitrin görselidir; sürükleyerek sıralayın'),S3=sec(3,'Fiyat','KDV dahil satış fiyatı ve maliyet'),S4=sec(4,'Stok ve seçenekler','Renk/beden ekleyin; her seçeneğe stok girin');
 const more=document.createElement('details');more.className='pfmore29';more.innerHTML='<summary><b>Diğer ayarlar</b><small>SEO, özellikler, ek kategoriler, etiket, video, ilgili ürünler — isteğe bağlı</small></summary><div class="pfb29"></div>';wrap.appendChild(more);const S5=more.querySelector('.pfb29');
 const row=(box,cls)=>{const d=document.createElement('div');d.className=cls||'g3 p29r';box.appendChild(d);return d};
 /* 1 */ const nl=lab('name');if(nl)S1.appendChild(nl);const r1=row(S1);['cat','brand'].forEach(n=>{const l=lab(n);if(l)r1.appendChild(l)});
 r1.insertAdjacentHTML('beforeend',`<label class="f"><span>Yayın durumu</span><select name="pstat28"><option value="yayinda">Yayında</option><option value="taslak" ${p&&p.on===false&&p.draft?'selected':''}>Taslak</option><option value="kapali" ${p&&p.on===false&&!p.draft?'selected':''}>Satışa kapalı</option></select></label>`);
 const dl=lab('desc');if(dl)S1.appendChild(dl);const onl=lab('on');if(onl){onl.hidden=true;S1.appendChild(onl)}
 /* 2 */ const im=f.querySelector('.pfimg');if(im)S2.appendChild(im);
 /* 3 */ const r3=row(S3,'g4 p29r');const pl=lab('price');if(pl)r3.appendChild(pl);const vm=f.querySelector('[name=vmode]');if(vm){const vl=vm.closest('label')||vm.closest('.row')||vm;if(!r3.contains(vl))S3.insertBefore(vl,r3)}['vat'].forEach(n=>{const l=lab(n);if(l)r3.appendChild(l)});
 r3.insertAdjacentHTML('beforeend',`<label class="f"><span>Maliyet (KDV hariç)</span><input name="cost" inputmode="decimal" value="${esc(p&&p.cost!=null?String(p.cost).replace('.',','):'')}" placeholder="isteğe bağlı" data-in="pcost28"></label>`);const sk=lab('sku');if(sk)r3.appendChild(sk);
 S3.insertAdjacentHTML('beforeend','<div class="sm mute" id="pprofit28"></div>');const flags=f.querySelector('[name=f_yeni]');if(flags)S3.appendChild(flags.closest('.row'));
 f.elements.price&&f.elements.price.setAttribute('data-in','pcost28');
 /* 4 */ const vr=f.querySelector('[name=renk]');const vbox=vr&&vr.closest('.g2')&&vr.closest('.g2').parentElement;if(vbox&&vbox!==f){const h=vbox.querySelector(':scope>h4');if(h)h.remove();S4.appendChild(vbox)}else{const st=f.querySelector('input[name^="st:"]');if(st)S4.appendChild(st.closest('div'))}
 /* diğer */ const cats=t.categories||[];const c2=new Set(p&&p.cats2||[]);
 const meta=f.querySelector('[name=metaTitle]');const mb=meta&&meta.closest('.g2');S5.insertAdjacentHTML('beforeend','<h5>SEO</h5>');if(mb)S5.appendChild(mb);
 S5.insertAdjacentHTML('beforeend',`<div class="g2"><label class="f"><span>SEO uyumlu adres</span><input name="slug28" maxlength="80" value="${esc(p&&p.slug||'')}" placeholder="boşsa ürün adından oluşur" pattern="[a-z0-9-]*"></label><label class="f"><span>Canonical adres</span><input name="canon28" type="url" maxlength="300" value="${esc(p&&p.canonical||'')}" placeholder="https://…"></label></div><h5>Özellikler ve sınıflandırma</h5>`);
 const at=f.querySelector('[name=attrs]');if(at){const ad=at.closest('div');const h=ad&&ad.querySelector(':scope>h4');if(h)h.remove();S5.appendChild(ad||at.closest('label'))}
 S5.insertAdjacentHTML('beforeend',`<div class="g2"><label class="f"><span>Ek kategoriler</span><select name="cats2" multiple size="4">${cats.map(c=>`<option value="${esc(c.id)}" ${c2.has(c.id)?'selected':''}>${c.parent?'— ':''}${esc(c.n)}</option>`).join('')}</select></label><div style="display:grid;gap:12px"><label class="f"><span>Etiketler (virgülle)</span><input name="tags28" maxlength="200" value="${esc((p&&p.tags||[]).join(', '))}" placeholder="yaz, pamuklu"></label><label class="f"><span>Ürün videosu (YouTube / Vimeo / .mp4)</span><input name="video" type="url" maxlength="300" value="${esc(p&&p.video||'')}" placeholder="https://…"></label></div></div>
  <div class="g4"><label class="f"><span>Siparişte en az adet</span><input name="minQty" type="number" min="1" max="99" value="${esc(p&&p.minQty||'')}" placeholder="1"></label><label class="f"><span>En fazla adet</span><input name="maxQty" type="number" min="1" max="99" value="${esc(p&&p.maxQty||'')}" placeholder="sınırsız"></label><label class="f"><span>MPN</span><input name="mpn" maxlength="60" value="${esc(p&&p.mpn||'')}"></label><label class="f"><span>Ürün durumu</span><select name="cond"><option value="new">Yeni</option><option value="refurbished" ${p&&p.cond==='refurbished'?'selected':''}>Yenilenmiş</option><option value="used" ${p&&p.cond==='used'?'selected':''}>İkinci el</option></select></label></div>
  <h5>İlgili ürünler <small class="mute">(seçili: <b id="relcnt28">${ui.prel28.length}</b>; seçilmezse aynı kategoriden önerilir)</small></h5><input class="srch" placeholder="Ürün ara" data-in="prelq28"><div id="rellist28" class="rels28">${relList28(t,p,'')}</div>
  ${p?`<div class="row" style="margin-top:8px"><button type="button" class="btn sm" data-act="pdup28" data-v="${esc(p.id)}">Ürünün kopyasını oluştur</button></div>`:''}`);
 for(const el of [...f.children])if(!el.matches('.mh,.pf29,.mf,[type=hidden]')&&!el.querySelector('[name],button,img')&&!el.matches('#perr,.err'))el.remove();
 const pfg=f.querySelector('.pfg');if(pfg&&!pfg.querySelector('[name]'))pfg.remove();
 vpInject28(f);new MutationObserver(()=>vpInject28(f)).observe(S4,{childList:true,subtree:true});I.pcost28()}}
const more29=()=>{const d=$('.pfmore29');if(d)d.open=true};
A.ptab28=()=>more29();
/* kaydederken ek alanları ürüne yaz */
{const fp=F.prod;F.prod=function(f){const t=T();const before=new Set(t.products.map(p=>p.id));const fd=new FormData(f);const g=k=>String(fd.get(k)??'').trim();
 const x={cost:num28(g('cost')),tags:g('tags28').split(',').map(s=>s.trim()).filter(Boolean).slice(0,20),cats2:fd.getAll('cats2').map(String).slice(0,8),video:g('video'),minQty:+g('minQty')||null,maxQty:+g('maxQty')||null,mpn:g('mpn'),cond:g('cond')||'new',slug:slugify(g('slug28')||'').replace(/\s+/g,'-').slice(0,80),canonical:g('canon28'),rel:[...(ui.prel28||[])],pstat:g('pstat28')||'yayinda'};
 const vp={},bc={};for(const [k,v] of fd.entries()){if(k.startsWith('vp:')){const n=num28(v);if(n>0)vp[k.slice(3)]=r2(n)}if(k.startsWith('bc:')&&String(v).trim())bc[k.slice(3)]=String(v).trim().slice(0,40)}
 if(x.video&&!/^https:\/\//i.test(x.video)){toast('Video adresi https:// ile başlamalı.','err');more29();return}
 if(x.minQty&&x.maxQty&&x.minQty>x.maxQty){toast('En az adet, en fazla adetten büyük olamaz.','err');more29();return}
 const onEl=f.elements.on;if(onEl)onEl.checked=x.pstat==='yayinda';
 const id=ui.pedit;const r=fp.apply(this,arguments);
 const fin=()=>{const p=id?t.products.find(q=>q.id===id):t.products.find(q=>!before.has(q.id));if(!p)return;
 Object.assign(p,{cost:isFinite(x.cost)&&x.cost>=0?r2(x.cost):null,tags:x.tags,cats2:x.cats2.filter(c=>c!==p.cat),video:x.video,minQty:x.minQty,maxQty:x.maxQty,mpn:x.mpn,cond:x.cond,slug:x.slug,canonical:x.canonical,rel:x.rel,vprice:Object.fromEntries(Object.entries(vp).filter(([k])=>k in (p.stock||{}))),barcodes:Object.fromEntries(Object.entries(bc).filter(([k])=>k in (p.stock||{})))});
 p.on=x.pstat==='yayinda';p.draft=x.pstat==='taslak';save();render()};
 if(r&&typeof r.then==='function')return r.then(v=>{fin();return v});fin();return r}}
A.pdup28=id=>{const t=T(),p=t.products.find(x=>x.id===id);if(!p)return;const lim=planOf(t).limit;if(isFinite(lim)&&t.products.length>=lim){toast(`Paketinizin ürün sınırına (${lim}) ulaştınız.`,'err');return}
 const c=JSON.parse(JSON.stringify(p));c.id=uid();c.name=(p.name+' (kopya)').slice(0,120);c.on=false;c.draft=true;c.sku=p.sku?p.sku+'-K':'';c.slug='';c.barcodes={};for(const k of Object.keys(c.stock||{}))c.stock[k]=0;delete c.wh;delete c.revs;
 t.products.unshift(c);save();closeModal();render();toast('Kopya taslak olarak oluşturuldu; stokları sıfırlandı.');setTimeout(()=>openProduct(c.id),50)};
/* ürün listesi: durum rozeti + Excel araçları */
{const tu=tUrun;tUrun=function(t){let h=tu.apply(this,arguments);const tools=`<section class="card xl28"><div class="rowb"><div><h3 style="margin:0">Excel ile toplu işlem</h3><p class="sm mute" style="margin:4px 0 0">Tüm ürünleri indirin, Excel'de fiyat, stok, maliyet, durum ve kategoriyi topluca düzenleyip geri yükleyin. Boş ID'li satırlar yeni ürün olarak eklenir.</p></div>
 <div class="row"><button class="btn sm" data-act="pxlsx28">${IC.doc||''} Excel'e aktar</button><label class="btn sm pri">Excel'den içe aktar<input type="file" accept=".xlsx" data-ch="pxlsxin28" hidden></label><button class="btn sm ghost" data-act="pxtpl28">Boş şablon</button></div></div></section>`;
 return afterHead28(h,tools)}}
const PXH28=['ID','Ürün adı','Seçenek','SKU','Barkod','Fiyat','Seçenek fiyatı','Eski fiyat','Maliyet','KDV','Stok','Kategori','Ek kategoriler','Marka','Durum','Etiketler','Açıklama'];
A.pxlsx28=()=>{const t=T();const cn=id=>(catById(t,id)||{}).n||'';const rows=[PXH28];for(const p of t.products){const ks=Object.keys(p.stock||{});for(const k of (ks.length?ks:[''])) rows.push([p.id,p.name,k,p.sku||'',(p.barcodes||{})[k]||'',+p.price||0,(p.vprice||{})[k]||'',p.oldPrice||'',p.cost??'',+p.vat||20,+((p.stock||{})[k])||0,cn(p.cat),(p.cats2||[]).map(cn).join(', '),p.brand||'',PSTL28[pstat28(p)],(p.tags||[]).join(', '),String(p.desc||'').slice(0,3000)])}
 xlsx28(`urunler-${T().slug}-${dkey(Date.now())}`,[{name:'Ürünler',rows}])};
A.pxtpl28=()=>xlsx28('urun-sablonu',[{name:'Ürünler',rows:[PXH28,['','Örnek Pamuklu Tişört','Siyah / M','TS-001','8690000000011',349.9,'',449.9,120,20,25,'Giyim','','Markam','Yayında','yaz, pamuklu','Ürün açıklaması']]}]);
C.pxlsxin28=async el=>{const file=el.files&&el.files[0];el.value='';if(!file)return;const t=T();let rows;try{rows=await readXlsx28(file)}catch(e){toast(e.message||'Dosya okunamadı.','err');return}
 if(!rows.length){toast('Dosya boş.','err');return}const H=rows[0].map(x=>trLow(String(x).trim()));const ix=n=>H.indexOf(trLow(n));if(ix('Ürün adı')<0||ix('Stok')<0){toast('Başlık satırı tanınmadı. Önce "Boş şablon" ile dosya indirin.','err');return}
 const col=(r,n)=>{const i=ix(n);return i<0?'':r[i]};const catId=n=>{n=String(n||'').trim();if(!n)return '';const c=(t.categories||[]).find(c=>trLow(c.n)===trLow(n));return c?c.id:''};
 const grp=new Map();const errs=[];rows.slice(1).forEach((r,i)=>{if(!r.some(v=>String(v).trim()))return;const id=String(col(r,'ID')).trim(),name=String(col(r,'Ürün adı')).trim();if(!id&&name.length<2){errs.push(`Satır ${i+2}: ürün adı eksik`);return}const k=id||'new:'+name;if(!grp.has(k))grp.set(k,[]);grp.get(k).push({r,line:i+2})});
 let upd=0,add=0;const lim=planOf(t).limit;const stF=s=>{s=trLow(String(s||''));return s.startsWith('taslak')?'taslak':s.includes('kapal')?'kapali':'yayinda'};
 for(const [k,L] of grp){let p=k.startsWith('new:')?null:t.products.find(x=>x.id===k);const f0=L[0].r;
  if(!p){if(isFinite(lim)&&t.products.length>=lim){errs.push(`Satır ${L[0].line}: paket ürün sınırına ulaşıldı`);continue}p={id:uid(),name:'',cat:'',price:0,vat:20,stock:{},hue:Math.floor(Math.random()*360),icon:'box',on:true};t.products.unshift(p);add++}else upd++;
  const price=num28(col(f0,'Fiyat'));p.name=String(col(f0,'Ürün adı')||p.name).trim().slice(0,120);if(price>0)p.price=r2(price);const op=num28(col(f0,'Eski fiyat'));p.oldPrice=op>0?r2(op):(p.oldPrice||null);const cs=num28(col(f0,'Maliyet'));if(isFinite(cs))p.cost=r2(cs);
  const v=+col(f0,'KDV');if([0,1,10,20].includes(v))p.vat=v;const sku=String(col(f0,'SKU')||'').trim();if(sku)p.sku=sku;const c=catId(col(f0,'Kategori'));if(c)p.cat=c;else if(!p.cat&&t.categories[0])p.cat=t.categories[0].id;
  p.cats2=String(col(f0,'Ek kategoriler')||'').split(',').map(catId).filter(x=>x&&x!==p.cat);const br=String(col(f0,'Marka')||'').trim();if(br)p.brand=br;const tg=String(col(f0,'Etiketler')||'').trim();if(tg)p.tags=tg.split(',').map(s=>s.trim()).filter(Boolean);
  const de=String(col(f0,'Açıklama')||'');if(de.trim())p.desc=de.slice(0,5000);const s=stF(col(f0,'Durum'));p.on=s==='yayinda';p.draft=s==='taslak';
  p.vprice=p.vprice||{};p.barcodes=p.barcodes||{};for(const {r} of L){const key=String(col(r,'Seçenek')||'').trim().replace(/^standart$/i,'');const q=Math.max(0,Math.round(+col(r,'Stok')||0));p.stock[key]=q;const vp=num28(col(r,'Seçenek fiyatı'));if(vp>0)p.vprice[key]=r2(vp);else delete p.vprice[key];const b=String(col(r,'Barkod')||'').trim();if(b)p.barcodes[key]=b}
  if(Object.keys(p.stock).length>1&&'' in p.stock&&L.every(x=>String(col(x.r,'Seçenek')||'').trim()))delete p.stock[''];
  if(!p.name){t.products=t.products.filter(x=>x!==p);add--}}
 stkWhy28='Excel içe aktarma';save();render();toast(`${upd} ürün güncellendi, ${add} ürün eklendi.${errs.length?` ${errs.length} satır atlandı.`:''}`,errs.length?'err':'');if(errs.length)openModal(`<div class="mh"><h3>Atlanan satırlar</h3><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div><ul class="sm">${errs.slice(0,50).map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`)};
/* vitrin: ek kategoriler, varyant/grup fiyatı, video, etiket, ilgili ürün, adet sınırları */
{const ch=cartItems;cartItems=function(t){return ch.apply(this,arguments).map(i=>({...i,price:effPrice28(t,i.p,i.key),cats2:i.p.cats2||[]}))}}
{const ph=priceHTML;priceHTML=function(t,p,big){const key=ui.pd&&ui.pd.id===p.id&&view()==='magaza'?vkey(p,ui.pd.sel||{}):null;const e=effPrice28(t,p,key);if(e===+p.price)return ph.apply(this,arguments);const q={...p,price:e};if(custGroup28(t)&&!q.oldPrice)q.oldPrice=+p.price;return ph.call(this,t,q,big)}}
function vidEmbed28(u){u=String(u||'');let m=u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/);if(m)return `<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="Ürün videosu" allow="encrypted-media;picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
 m=u.match(/vimeo\.com\/(\d+)/);if(m)return `<iframe src="https://player.vimeo.com/video/${m[1]}" title="Ürün videosu" allowfullscreen loading="lazy"></iframe>`;if(/^https:\/\/.+\.(mp4|webm)(\?|$)/i.test(u))return `<video src="${esc(u)}" controls preload="metadata"></video>`;return ''}
{const sp=sfPDP;sfPDP=function(t){let h=sp.apply(this,arguments);const p=t.products.find(x=>x.id===ui.sf.pid);if(!p)return h;let add='';
 const v=vidEmbed28(p.video);if(v)add+=`<section class="pvid28"><h3>Ürün videosu</h3><div class="vf28">${v}</div></section>`;
 if((p.tags||[]).length)add+=`<div class="ptags28">${p.tags.map(x=>`<span>#${esc(x)}</span>`).join('')}</div>`;
 const R=(p.rel||[]).map(id=>t.products.find(x=>x.id===id&&x.on!==false)).filter(Boolean);if(R.length)add+=`<section class="row-s rel28s"><div class="rh"><h3>Bunlar da ilginizi çekebilir</h3></div><div class="hs">${R.map(x=>pcard(t,x,0,'hsc')).join('')}</div></section>`;
 const g=custGroup28(t);if(g&&g.disc>0)add=`<div class="okbox sm">${esc(g.name)} hesabınıza özel <b>%${g.disc}</b> indirimli fiyat gösteriliyor.</div>`+add;
 if(p.minQty>1||p.maxQty)add+=`<p class="sm mute">${p.minQty>1?`Bu üründen en az ${p.minQty} adet sipariş verilebilir. `:''}${p.maxQty?`Siparişte en fazla ${p.maxQty} adet.`:''}</p>`;
 return add?h.replace(/(<\/div>\s*)$/,add+'$1'):h}}
{const ac=addCart;addCart=function(t,p,key,q){const cur=inCart(t,p.id,key);if(p.maxQty&&cur+q>p.maxQty){toast(`Bu üründen en fazla ${p.maxQty} adet alınabilir.`,'err');return}if(p.minQty>1&&cur+q<p.minQty)q=p.minQty-cur;return ac.call(this,t,p,key,q)}}
