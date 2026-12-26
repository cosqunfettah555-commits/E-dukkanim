/* ================= AŞAMA 6 · MİNİMUM SİPARİŞ (bayi/grup özelliği v39 ile kaldırıldı) ================= */
const grps28=t=>{t.settings.groups=Array.isArray(t.settings.groups)?t.settings.groups:[];t.settings.gmem=t.settings.gmem||{};return t.settings.groups};
/* ödeme: yalnızca kart (eski yöntemler listeden çıkarılır) */
{const po=payOpts;payOpts=function(t){const L=po.apply(this,arguments).filter(x=>!['havale','kapida','cari'].includes(x[0]));return L}}
{const fc=F.co;F.co=function(f){const t=T();const tot=calcTotals(cartItems(t),t.settings);const g=custGroup28(t);const min=Math.max(+(t.settings||{}).minOrder||0,g?+g.min||0:0);const net=r2((tot.sub||0)-(tot.disc||0));
 if(min>0&&net<min){const b=$('#coerr');if(b){b.innerHTML=`<div>Minimum sipariş tutarı ${esc(tl(min))}. Sepetinize ${esc(tl(min-net))} tutarında daha ürün ekleyin.</div>`;b.scrollIntoView({behavior:'smooth',block:'center'})}return}return fc.apply(this,arguments)}}


payMethodsCard=function(){return ''};
