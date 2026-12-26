/* ================= v10: mobil düzen – ana site hamburger + sağ çekmece, tema görselleri kaldırıldı ================= */
heroPic=function(){const S=[[IC.shield,'Faal mükellef doğrulaması','GİB / MERSİS, vergi levhası, ticari IBAN'],[IC.card||IC.bank,'Kendi sanal POS\'unuz','Tahsilat doğrudan hesabınıza'],[IC.globe,'Alan adınız + SSL','magazaniz.edukkanim.com veya www.firmaniz.com.tr'],[IC.doc,'e-Fatura / e-Arşiv','Sipariş formu ve yasal metinler otomatik']];
 return `<div class="hsteps" aria-label="Mağaza açılış adımları"><div class="hs-h"><b>Mağazanız 4 adımda yayında</b><small>Ortalama kurulum süresi: 3 dakika</small></div><ol>${S.map(([i,a,b],k)=>`<li><span class="hs-n">${k+1}</span><span class="hs-i">${i}</span><div><b>${esc(a)}</b><small>${esc(b)}</small></div></li>`).join('')}</ol></div>`};
{const vh=vHome;vHome=function(){let h=vh();
 h=h.replace(/<section class="band" id="temalar">[\s\S]*?<\/section>\n?/,'');
 h=h.replace('<a class="lnk" href="#temalar">Temalar</a>','<a class="lnk" href="#nasil">Nasıl çalışır</a>');
 h=h.replace('</nav></header>',`</nav><button class="phm" data-act="pmenu" aria-label="Menüyü aç" aria-haspopup="dialog">${IC.menu}</button></header>`);
 return h}}
A.pmenu=()=>{const L=[['#ozellikler','Özellikler',IC.spark],['#nasil','Nasıl çalışır',IC.check],['#fiyat','Paketler',IC.ticket],['#sss','Sık sorulan sorular',IC.chat],['#demo','Ücretsiz demo',IC.sparkle]];
 openModal(`<div class="pmd"><div class="pmd-h">${brand('light')}<button class="ib" data-act="close" aria-label="Menüyü kapat">${IC.x}</button></div>
<nav class="pmd-n">${L.map(([h,n,i])=>`<a href="${h}" data-act="pmgo" data-v="${h.slice(1)}">${i}<span>${n}</span><em>›</em></a>`).join('')}</nav>
<div class="pmd-a"><a class="btn pink lg full" href="#kayit">Mağazanı aç</a><a class="btn ghost lg full" href="#giris">${IC.user} Mağaza girişi</a></div>
<p class="mute sm" style="margin:auto 0 0">Yalnızca vergi mükellefi işletmeler · © ${new Date().getFullYear()} ${esc(SN())}</p></div>`,{side:true,cls:'pmdlg'})};
A.pmgo=(v,a,e)=>{e&&e.preventDefault&&e.preventDefault();closeModal();if(view()!=='home')location.hash='home';setTimeout(()=>{const el=document.getElementById(v);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},view()==='home'?60:260)};
/* vitrin: sağ üstte hamburger, sağdan açılan menü */
{const sh=sfHeader;sfHeader=function(t,prev){const h=sh(t,prev);return h.replace('<div class="hacts">',`<div class="hacts"><button class="ib sfhm" ${prev?'type="button"':'data-act="mcats"'} aria-label="Menü">${IC.menu}</button>`)}}
/* ödeme sonrası alan adı ekranı: mobil uyumlu üst bar + ilerleme */
{const dw=vDomWiz;vDomWiz=function(t){const h=dw(t);return h.replace(/<header class="dwz-h">[\s\S]*?<\/header>/,`<header class="dwz-h"><div class="dwz-t">${brand('dark')}<span class="dwz-c">${esc(t.theme.logoText)}</span></div><ol class="dwz-p"><li class="done"><span>${IC.check}</span><b>Ödeme</b></li><li class="cur"><span>2</span><b>Alan adı</b></li><li><span>3</span><b>Yayın</b></li></ol></header>`)}}
