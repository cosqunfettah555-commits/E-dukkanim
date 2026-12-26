/* ================= v30 · yalnızca kartla ödeme, pazaryeri paket izni ================= */
/* tema satın alma: havale bildirimi yerine kartla güvenli ödeme */
A.thbuy=async v=>{const t=T(),T0=THEMES.find(x=>x.id===v);if(!sbOn()||!t._sb){toast('Tema satın alma için mağazanın canlı olması gerekir.','err');return}
 try{const pend=(typeof pendingPays==='function'?pendingPays(t):[]).find(p=>p.kind==='tema'&&p.theme===v&&p.method==='kart');const pay=pend||await SB.rpc('request_payment',{p_store:t._sb.id,p_kind:'tema',p_theme:v,p_method:'kart',p_sender:(t.company||{}).title});toast(`${T0?T0.n:'Tema'} için güvenli ödeme sayfası açılıyor…`);await startCard(t,pay)}catch(e){toast(e.message,'err')}};
/* müşteri ödeme yöntemleri: yalnızca kart (puanla indirim hariç) */
{const po=payOpts;payOpts=function(t){return po.apply(this,arguments).filter(x=>x[0]==='kart'||x[0]==='puan')}}
/* pazaryeri: paketi izin vermiyorsa entegrasyon ve içe aktarma hiç görünmez */
const MPIDS30=['trendyol','hepsiburada'];
{const ic=icard;icard=function(t,g,it){if(it&&(MPIDS30.includes(it.id)||(g&&g.pro))&&!PF(t,'market'))return '';return ic.apply(this,arguments)}}
{const r0=render;render=function(){const out=r0.apply(this,arguments);try{const t=T();
 if(view()==='panel'&&t){
  if(!PF(t,'market')){document.querySelectorAll('.adm [data-act=mpimp],.adm .pupd-sep').forEach(e=>e.remove());
   document.querySelectorAll('.adm .main section').forEach(s=>{const g=s.querySelector('.igrid,.grid,.ig');if(g&&!g.children.length)s.remove()});
   document.querySelectorAll('.adm .main section,.adm .main .card').forEach(s=>{if(/Trendyol|Hepsiburada/.test((s.querySelector('h3,h4')||{}).textContent||'')&&!s.querySelector('[data-act=icon]'))s.remove()})}
  /* platform ödemelerinde havale seçeneği gösterilmez */
  document.querySelectorAll('.adm input[value=havale],.adm input[name=havale],.adm [data-act=wpaym][data-v=havale]').forEach(e=>{const l=e.closest('label,.opt,button');(l||e).remove()});
 }
 if(view()==='magaza')document.querySelectorAll('.sf input[name=paym][value=havale],.sf input[name=paym][value=kapida],.sf input[name=paym][value=cari]').forEach(e=>{const l=e.closest('label');(l||e).remove()});
}catch(e){}return out}}
/* süper yönetici: marka logosu yükleme (orijinal SVG/PNG) */
{const sa=saApps;saApps=function(){let h=sa.apply(this,arguments);return h.replace(/<label class="sw"><input type="checkbox" ([^>]*)data-ch="sapp28" data-v="([^"]+)"><span><\/span><\/label>/g,(m,a,id)=>`<div class="lgu30"><label class="lk">Logo yükle<input type="file" accept="image/svg+xml,image/png,image/webp,image/jpeg" data-ch="logoup30" data-v="${id}" hidden></label>${((DB.platform||{}).brandLogos||{})[id]?`<button class="lk bad" data-act="logorm30" data-v="${id}">Varsayılan</button>`:''}</div>${m}`)}}
C.logoup30=el=>{const f=el.files&&el.files[0],id=el.dataset.v;el.value='';if(!f)return;if(f.size>300*1024){toast('Logo dosyası en fazla 300 KB olmalı.','err');return}if(!/^image\/(svg\+xml|png|webp|jpeg)$/.test(f.type)){toast('SVG, PNG, WebP veya JPG yükleyin.','err');return}
 const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{DB.platform=DB.platform||{};DB.platform.brandLogos={...(DB.platform.brandLogos||{}),[id]:r.result};DB.platform.brandLogoWm={...(DB.platform.brandLogoWm||{}),[id]:im.naturalWidth>im.naturalHeight*1.6};save();render();toast('Logo güncellendi; tüm panellerde ve ana sitede kullanılıyor.')};im.onerror=()=>toast('Görsel okunamadı.','err');im.src=r.result};r.readAsDataURL(f)};
A.logorm30=id=>{const B={...((DB.platform||{}).brandLogos||{})};delete B[id];DB.platform.brandLogos=B;save();render();toast('Varsayılan logoya dönüldü.')};
