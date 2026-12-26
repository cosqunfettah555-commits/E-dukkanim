/* ================= v20: e-Fatura entegratörleri ve kargo firmaları (genişletilmiş entegrasyon merkezi) ================= */
const U_P=[['user','Kullanıcı adı (web servis)'],['pass','Şifre',1]];
const XINV=[
 {id:'nilvera',n:'Nilvera',c:'#2f5bea',s:'NV',f:[['apiKey','API anahtarı',1]],how:['Nilvera portalına girin › Ayarlar › API Anahtarları','“Yeni anahtar oluştur” deyin, anahtarı kopyalayın','Önce test ortamında deneyin, sonra canlıya geçin']},
 {id:'uyumsoft',n:'Uyumsoft',c:'#e30613',s:'UY',f:U_P,how:['Uyumsoft müşteri temsilcinizden e-Fatura web servis kullanıcısı isteyin','Gelen kullanıcı adı ve şifreyi girin']},
 {id:'izibiz',n:'İzibiz',c:'#00a0df',s:'İZ',f:U_P,how:['İzibiz portalı › Kullanıcı İşlemleri › Web servis kullanıcısı oluşturun']},
 {id:'qnbefinans',n:'QNB eFinans',c:'#5c068c',s:'QNB',f:[...U_P,['vkn','Firma VKN']],how:['QNB eFinans’tan entegrasyon (web servis) kullanıcısı talep edin','VKN alanına şirketinizin vergi numarasını yazın']},
 {id:'edm',n:'EDM Bilişim',c:'#0a7c3e',s:'EDM',f:U_P,how:['EDM portalı › Entegrasyon ayarları › Web servis kullanıcısı']},
 {id:'elogo',n:'Logo eLogo',c:'#ff6600',s:'LG',f:U_P,how:['eLogo portalı › Kullanıcılar › Entegrasyon kullanıcısı oluşturun']},
 {id:'sovos',n:'Sovos (Foriba)',c:'#00205b',s:'SV',f:U_P,how:['Sovos müşteri hizmetlerinden API/web servis bilgilerinizi isteyin']},
 {id:'mysoft',n:'Mysoft',c:'#1d71b8',s:'MY',f:U_P,how:['Mysoft portalı › Ayarlar › Entegrasyon kullanıcısı']},
 {id:'veriban',n:'Veriban',c:'#0099cc',s:'VB',f:U_P,how:['Veriban portalı › Entegrasyon › Web servis kullanıcı bilgileri']},
 {id:'birfatura',n:'BirFatura',c:'#ff4f00',s:'BF',f:[['apiKey','API anahtarı',1]],how:['BirFatura paneli › Entegrasyonlar › API anahtarı oluşturun']},
 {id:'esirket',n:'Turkcell e-Şirket',c:'#ffc900',s:'TC',f:U_P,how:['e-Şirket portalı › Entegrasyon kullanıcısı tanımlayın']},
 {id:'digitalplanet',n:'Digital Planet',c:'#6a1b9a',s:'DP',f:[...U_P,['corp','Firma kodu']],how:['Digital Planet’ten web servis kullanıcı ve firma kodunuzu isteyin']},
 {id:'kolaysoft',n:'Kolaysoft',c:'#00897b',s:'KS',f:U_P,how:['Kolaysoft portalı › Entegrasyon kullanıcı bilgileri']}];
const XCARGO=[
 {id:'surat',n:'Sürat Kargo',c:'#e2001a',s:'SÜ',f:[['customer','Müşteri kodu'],...U_P],how:['Sürat Kargo şubenizle sözleşme yapın','Bölge müdürlüğünden API kullanıcı bilgilerini isteyin']},
 {id:'ptt',n:'PTT Kargo',c:'#f2b600',s:'PTT',f:[['customer','Müşteri ID'],['pass','Şifre',1]],how:['PTT kurumsal kargo sözleşmesi yapın','Entegrasyon için müşteri ID ve şifrenizi PTT’den alın']},
 {id:'ups',n:'UPS Kargo',c:'#351c15',s:'UPS',f:[['customer','Müşteri no'],...U_P],how:['UPS Türkiye ile kurumsal sözleşme yapın','Entegrasyon kullanıcı bilgilerinizi satış temsilcinizden isteyin']},
 {id:'hepsijet',n:'HepsiJet',c:'#ff6000',s:'HJ',f:[['company','Firma kodu'],...U_P],how:['hepsiJET kurumsal başvurusu yapın','Firma kodu ve API kullanıcı bilgilerinizi alın']},
 {id:'sendeo',n:'Sendeo',c:'#00b2a9',s:'SD',f:[['customer','Müşteri kodu'],['pass','Şifre',1]],how:['Sendeo ile sözleşme yapın, entegrasyon bilgilerini isteyin']},
 {id:'kolaygelsin',n:'Kolay Gelsin',c:'#7b2cbf',s:'KG',f:[['apiKey','API anahtarı',1]],how:['Kolay Gelsin kurumsal panel › Entegrasyon › API anahtarı']},
 {id:'dhl',n:'DHL Express',c:'#d40511',s:'DHL',f:[['account','Hesap no'],['apiKey','API Key'],['apiSecret','API Secret',1]],how:['DHL Express hesabınız için developer.dhl.com’da uygulama oluşturun','API Key ve Secret değerlerini girin']},
 {id:'geliver',n:'Geliver (çoklu kargo)',c:'#1a73e8',s:'GV',f:[['apiKey','API token',1]],how:['Geliver’e üye olun › Ayarlar › API token oluşturun','Tek token ile birden fazla kargo firmasının indirimli fiyatlarını kullanırsınız']},
 {id:'basitkargo',n:'Basit Kargo (çoklu kargo)',c:'#ff3d57',s:'BK',f:[['apiKey','API token',1]],how:['Basit Kargo paneli › Entegrasyon › API token','Kargo sözleşmesi gerekmeden anlaşmalı fiyatlarla gönderim']}];
const XHOW={paytr:['PayTR Mağaza Paneli › Destek & Kurulum › Entegrasyon Bilgileri','Mağaza no, Merchant Key ve Merchant Salt değerlerini girin'],iyzico:['iyzico Üye İşyeri Paneli › Ayarlar › Firma Ayarları','API ve Güvenlik anahtarını kopyalayın'],sipay:['Sipay Üye İşyeri Paneli › Entegrasyon bilgileri'],
 yurtici:['Yurtiçi Kargo bölge müdürlüğüyle sözleşme yapın','Web servis kullanıcı adı ve şifresini bölge müdürlüğünden isteyin'],aras:['Aras Kargo şubenizden “entegrasyon kullanıcısı” talep edin'],mng:['MNG Kargo (DHL eCommerce) kurumsal sözleşme › API kullanıcı bilgilerini isteyin'],
 parasut:['Paraşüt › Ayarlar › API erişimi için destek ekibinden Client ID/Secret isteyin','Firma ID adres çubuğundaki numaradır'],bizimhesap:['Bizim Hesap › Ayarlar › Entegrasyon › API anahtarı'],
 trendyol:['Trendyol Satıcı Paneli › Hesap Bilgileri › Entegrasyon Bilgileri'],hepsiburada:['Hepsiburada Satıcı Paneli › Entegrasyonlar']};
{const add=(g,L)=>{for(const it of L)if(!g.items.find(x=>x.id===it.id)){g.items.push(it);IDEF[it.id]={...it,grp:g}}};add(INTEG[1],XCARGO);add(INTEG[3],XINV);
 INTEG[1].d='Anlaşmalı olduğunuz kargo firmasının API bilgilerini girin; sipariş ekranında tek tıkla gönderi ve barkod oluşur, takip numarası müşterinize iletilir.';
 INTEG[3].d='GİB lisanslı özel entegratörünüzün bilgilerini girin; sipariş ekranındaki “Faturayı kes” düğmesi faturayı entegratörünüz üzerinden düzenler. Kurumsal alıcıya e-Fatura, bireysel alıcıya e-Arşiv kesilir.';
 for(const[k,v]of Object.entries(XHOW))if(IDEF[k])IDEF[k].how=v}
function ensureInteg(t){t.integ=t.integ||{};for(const id of Object.keys(IDEF))if(!t.integ[id]||!t.integ[id].f)t.integ[id]={on:false,f:{},...(t.integ[id]||{}),f:(t.integ[id]||{}).f||{}}}
{const ic=icard;icard=function(t,g,it,lock){ensureInteg(t);let h=ic(t,g,it,lock);const d=IDEF[it.id]||it;if(!d.how)return h;const how=`<details class="ihow"><summary>${IC.help||'?'} Bilgileri nereden alırım?</summary><ol>${d.how.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></details>`;const i=h.lastIndexOf('</div>');return i<0?h+how:h.slice(0,i)+how+h.slice(i)}}
{const te=tEnteg;tEnteg=function(t){ensureInteg(t);const q=trLow(ui.iq||'');let h=te(t);
 h=h.replace(/<p class="mute">Kendi hesaplarınızı bağlayın\.[^<]*<\/p>/,`<p class="mute">${sbOn()?'Bilgileriniz yalnızca sizin erişebildiğiniz alanda saklanır; müşterilerinize ve diğer mağazalara gösterilmez.':'Prototip modunda bilgiler bu tarayıcıda saklanır ve bağlantı testi biçim kontrolüdür.'} ${Object.keys(IDEF).length} sağlayıcı · bağlı olanlar en üstte.</p><div class="isearch"><input data-in="iq" value="${esc(ui.iq||'')}" placeholder="Sağlayıcı ara: Nilvera, Yurtiçi, PTT…" aria-label="Sağlayıcı ara"></div>`);
 return h}}
I.iq=el=>{const v=typeof el==='string'?el:el.value;ui.iq=v;const q=trLow(v);for(const c of document.querySelectorAll('.igrid>*')){const n=trLow(c.textContent);c.style.display=!q||n.includes(q)?'':'none'}};
/* bağlı sağlayıcılar kartların başında */
{const r0=render;render=function(){const x=r0.apply(this,arguments);if(ui.tab==='entegrasyon')for(const g of document.querySelectorAll('.igrid')){const on=[...g.children].filter(c=>/Bağlı|Etkin|bağlı/.test((c.querySelector('.pill')||{}).textContent||''));on.reverse().forEach(c=>g.prepend(c))};if(ui.iq)I.iq(ui.iq);return x}}
{const oi=A.oinv;A.oinv=async(v,a)=>{const t=T(),iv=activeInv(t);if(!iv){closeModal();ui.tab='entegrasyon';render();toast('Fatura için önce e-Fatura entegratörünüzü bağlayın.','err');return}
 if(sbOn()){openModal(`<div class="mh"><h3>${IC.doc} Faturayı kes · ${esc(iv.n)}</h3><button class="ib" data-act="close" aria-label="Kapat">${IC.x}</button></div><p>${esc(iv.n)} hesabınız bağlı. Otomatik fatura kesimi için ${esc(iv.n)} sunucu bağlantısının (adaptörünün) platformda etkinleştirilmesi gerekiyor; bu yapılana kadar faturayı ${esc(iv.n)} portalınızda kesip PDF olarak yükleyin. Müşteriniz faturayı “Siparişlerim” sayfasından görür.</p><div class="mf"><button class="btn ghost" data-act="close">Kapat</button><button class="btn pri" data-act="invman" data-v="${v}">Fatura yükle (PDF)</button></div>`);return}
 return oi(v,a)}}
