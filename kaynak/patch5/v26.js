/* ================= v26: yayındaki sitede yerel "ilk kurulum" yerine veritabanı bağlantısı ================= */
{const sl=saLogin;saLogin=function(){if(sbOn()||!lpHosted())return sl.apply(this,arguments);
 return `<div class="sal"><form class="card" data-form="sbcfg2" style="display:grid;gap:14px;max-width:460px;margin:10vh auto;padding:28px">${brand('light')}<h2 style="margin:8px 0 0">Süper yönetici girişi</h2>
<div class="note err sm" style="margin:0">Bu sitede veritabanı bağlantısı tanımlı değil. Bu yüzden ziyaretçiler de şu an deneme modunu görüyor.</div>
<p class="mute sm" style="margin:0">Kalıcı çözüm: hostingde <b>public_html/config.js</b> dosyasına Supabase bilgilerinizi yazın. Böylece site tüm ziyaretçiler için veritabanına bağlanır. Aşağıdaki form yalnızca bu tarayıcıda geçici olarak bağlanmanızı sağlar.</p>
<label class="f"><span>Project URL</span><input name="url" placeholder="https://xxxx.supabase.co" autocomplete="off" required></label>
<label class="f"><span>Publishable key</span><input name="key" placeholder="sb_publishable_…" autocomplete="off" required></label>
<button class="btn pri">Bağlan ve giriş ekranına geç</button></form></div>`}}
F.sbcfg2=f=>{const u=String(f.elements.url.value||'').trim().replace(/\/+$/,''),k=String(f.elements.key.value||'').trim();
 if(!/^https:\/\/[^\s]+$/.test(u)||k.length<20){toast('Project URL ve publishable key’i kontrol edin.','err');return}
 if(/^sb_secret_|service_role/.test(k)){toast('Gizli (secret) anahtar tarayıcıda kullanılamaz. Publishable key’i yazın.','err');return}
 localStorage.setItem('edk_sb_cfg',JSON.stringify({url:u,key:k}));location.reload()};
/* platform alan adı: veritabanında eski "edukkanim.com" kayıtlı olsa da e-dukkanim.com ana site sayılır */
const PLATS=['e-dukkanim.com','edukkanim.com'];
{const vt=visitTarget;visitTarget=function(){const r=vt.apply(this,arguments);if(!r||!r.domain)return r;const d=r.domain.toLowerCase();
 if(PLATS.includes(d))return null;for(const p of PLATS)if(d.endsWith('.'+p))return{slug:d.slice(0,-p.length-1)};return r}}
{const r0=render;render=function(){if(DB&&DB.platform&&/^(www\.)?edukkanim\.com$/i.test(String(DB.platform.domain||'')))DB.platform.domain='e-dukkanim.com';if(/^(www\.)?edukkanim\.com$/i.test(DOMAIN))DOMAIN='e-dukkanim.com';return r0.apply(this,arguments)}}
