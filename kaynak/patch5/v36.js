/* ================= v36 · AŞAMA 5: SATICI DOĞRULAMA · AŞAMA 6: RAPORLAMA VE YAPAY ZEKÂ ASİSTANI ================= */
async function fn36(name,body,ctx='o'){const s=await sbFresh(ctx);if(!s)throw new Error('Oturumunuzun süresi doldu; tekrar giriş yapın.');let r;
 try{r=await fetch(SBC.url+'/functions/v1/'+name,{method:'POST',headers:{apikey:SBC.key,Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'},body:JSON.stringify(body)})}catch(e){const er=new Error('Sunucu fonksiyonuna ulaşılamadı ('+name+').');er.missing=true;throw er}
 if(r.status===404){const er=new Error(`“${name}” sunucu fonksiyonu kurulmamış.`);er.missing=true;throw er}
 const j=await r.json().catch(()=>({}));if(!r.ok){const er=new Error(j.error||('Hata '+r.status));er.status=r.status;throw er}return j}
const kb36=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(0)+' KB':(n/1048576).toFixed(1)+' MB';
/* ---------- Aşama 6: raporlar sekmesine sunucu özeti ---------- */
const rmU=()=>ui.rm36||(ui.rm36={d:{},days:30,loading:false});
async function rmLoad(t){const U=rmU();if(U.loading||U.d[U.days])return;U.loading=true;try{U.d[U.days]=await SB.rpc('my_store_metrics',{p_store:auSid(t),p_days:U.days},{ctx:'o'})}catch(e){U.d[U.days]={err:e.message}}U.loading=false;render()}
{const tr=tRapor;tRapor=function(t){const h=tr.apply(this,arguments);if(!auLive(t)||!PF(t,'reports'))return h;const U=rmU(),m=U.d[U.days];if(!m&&!U.loading)setTimeout(()=>rmLoad(t),0);
 const ch=m&&!m.err&&+m.prev_revenue?Math.round((m.revenue-m.prev_revenue)/m.prev_revenue*100):null;
 const card=`<section class="card rm36"><div class="row between"><h3 style="margin:0">Sunucu özeti <small class="mute">ödenmiş siparişlere göre</small></h3><div class="tc34-f" style="margin:0">${[7,30,90].map(d=>`<button class="${U.days===d?'on':''}" data-act="rmdays" data-v="${d}">${d} gün</button>`).join('')}</div></div>
  ${!m?'<p class="mute">Yükleniyor…</p>':m.err?`<p class="errs">${esc(m.err)}</p>`:`<div class="rm36-g"><div><small>Ciro</small><b>${tl(m.revenue)}</b>${ch!==null?`<span class="ds-badge ${ch>=0?'ok':'err'}">${ch>=0?'▲':'▼'} %${Math.abs(ch)} önceki döneme göre</span>`:''}</div><div><small>Ödenmiş sipariş</small><b>${m.paid_orders}</b></div><div><small>Ortalama sepet</small><b>${tl(m.avg_basket)}</b></div><div><small>Yeni üye</small><b>${m.new_customers}</b></div><div><small>Ödemesi tamamlanmayan</small><b>${m.unpaid}</b></div><div><small>İptal</small><b>${m.cancelled}</b></div></div>
  ${(m.top_products||[]).length?`<p class="sm" style="margin:10px 0 0"><b>En çok kazandıranlar:</b> ${m.top_products.map(p=>`${esc(p.name)} (${tl(p.revenue)})`).join(' · ')}</p>`:''}
  <p class="sm mute" style="margin:6px 0 0">Haftalık özet e-postası için Otomasyonlar › “Haftalık satış özeti” şablonunu kullanabilirsiniz.</p>`}</section>`;
 const k=h.indexOf('<section');return k<0?h+card:h.slice(0,k)+card+h.slice(k)}}
A.rmdays=v=>{rmU().days=+v;render()};
/* otomasyona haftalık özet tetikleyicisi ve şablonu */
AU_TRIG.weekly_summary='Haftalık özet (pazartesi 09:00)';
AU_TPL.push({id:'haftalik',n:'Haftalık satış özeti',d:'Her pazartesi sabahı son 7 günün ciro, sipariş, ortalama sepet ve kritik stok özetini size e-postayla gönderir.',r:{trigger:'weekly_summary',actions:[{type:'email_owner',subject:'{{magaza}} · haftalık özet ({{siparis_no}})',body:'Son 7 gün:\nCiro: {{tutar}}\nÖdenmiş sipariş: {{siparis_sayisi}}\nOrtalama sepet: {{ortalama_sepet}}\nYeni üye: {{yeni_musteri}}\nEn çok satan: {{urun}}\nKritik stokta: {{stok}} ürün'}]}});

/* ---------- Süper admin: denetim kayıtları (doğrulama ve yapay zekâ v39 ile kaldırıldı) ---------- */
const alU=()=>ui.al36||(ui.al36={rows:null,f:'',loading:false,err:''});
async function alLoad(force){const U=alU();if(U.loading||(U.rows&&!force))return;U.loading=true;try{U.rows=await SB.rest(`audit_logs?select=id,at,actor,actor_role,store_id,action,target,meta&order=at.desc&limit=200${U.f?`&action=like.${encodeURIComponent(U.f)}*`:''}`,{ctx:'a'})}catch(e){U.err=e.message;U.rows=[]}U.loading=false;render()}
function saAudit(){const U=alU();if(!sbOn())return `<div class="hd2"><h2>Denetim kayıtları</h2></div><div class="note">Denetim kayıtları yalnızca canlı kurulumda tutulur.</div>`;if(!U.rows&&!U.loading)setTimeout(()=>alLoad(),0);
 const AL={'verification.submit':'Doğrulama bilgisi gönderildi','document.upload':'Belge yüklendi','document.view':'Belge görüntülendi','pii.reveal':'Tam değer görüntülendi','pii.search':'Numara ile arama','verification.decide':'Doğrulama kararı','verification.migrate':'Düz metin kayıtlar şifrelendi','ai.request':'Asistan kullanıldı','ai.apply':'Asistan önerisi uygulandı'};
 return `<div class="row between"><div class="hd2"><h2>Denetim kayıtları</h2><p class="mute">Değiştirilemez ve silinemez kayıtlar. Hassas değerlerin kendisi yazılmaz.</p></div><button class="btn" data-act="alrld">Yenile</button></div>
 <div class="tc34-f">${[['','Tümü'],['pii.','Hassas veri erişimi'],['document.','Belgeler'],['verification.','Doğrulama'],['ai.','Asistan']].map(([k,n])=>`<button class="${U.f===k?'on':''}" data-act="alf" data-v="${k}">${n}</button>`).join('')}</div>
 ${U.err?`<div class="errs">${esc(U.err)}</div>`:''}<section class="card"><div class="tw"><table class="tb"><thead><tr><th>Zaman</th><th>İşlem</th><th>Kim</th><th>Mağaza</th><th>Ayrıntı</th></tr></thead><tbody>${(U.rows||[]).map(r=>{const s=Object.values(DB.tenants).find(t=>t._sb&&t._sb.id===r.store_id);return `<tr><td>${fdate(Date.parse(r.at))} ${new Date(r.at).toLocaleTimeString('tr-TR')}</td><td>${esc(AL[r.action]||r.action)}</td><td>${esc(r.actor_role)}<small class="d mono">${esc(String(r.actor||'').slice(0,8))}</small></td><td>${esc(s?s.slug:(r.store_id||'—').slice(0,8))}</td><td><small class="mono">${esc(JSON.stringify(r.meta||{}).slice(0,160))}</small></td></tr>`}).join('')||'<tr><td class="mute">Kayıt yok.</td></tr>'}</tbody></table></div></section>`}
A.alf=v=>{const U=alU();U.f=v;U.rows=null;render()};A.alrld=()=>alLoad(true);
