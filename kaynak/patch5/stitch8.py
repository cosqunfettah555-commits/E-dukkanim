P='/home/claude/tezgah.html';s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
rep("const tl=n=>NF.format(+n||0),tl0=n=>tl(n).replace(/,00$/,'');","let tl=n=>NF.format(+n||0);const tl0=n=>tl(n).replace(/,00$/,'');")
rep("['siparisler','Sipariş ve Fatura',IC.cart,nNew],","['siparisler','Sipariş ve Fatura',IC.cart,nNew],['kampanya','Kampanya ve Kupon',IC.ticket],")
rep("['urunler','Ürün, Stok ve SEO',IC.box],","['urunler','Ürün, Stok ve SEO',IC.box,stockAlarms(t)],")
rep("const V={genel:tGenel,urunler:tUrun,siparisler:tSiparis,","const V={genel:tGenel,urunler:tUrun,siparisler:tSiparis,kampanya:tKampanya,")
rep("const idx=['yeni','hazir','kargo','teslim'].indexOf(o.status);const b=o.billing;","const idx=['yeni','odendi','hazir','kargo','teslim'].indexOf(o.status);const b=o.billing;")
rep("const next={yeni:['hazir','Hazırlanıyor olarak işaretle'],","const next={yeni:['odendi','Ödeme alındı olarak işaretle'],odendi:['hazir','Hazırlanıyor olarak işaretle'],")
rep("${['Yeni','Hazırlanıyor','Kargolandı','Teslim Edildi'].map((n,i)=>`<li class=\"${o.status==='iptal'?'x':","${['Yeni','Ödendi','Hazırlanıyor','Kargolandı','Teslim Edildi'].map((n,i)=>`<li class=\"${['iptal','iade'].includes(o.status)?'x':")
rep("'yeni','hazir','kargo','teslim'];const idx=st.indexOf(o.status);","'yeni','odendi','hazir','kargo','teslim'];const idx=st.indexOf(o.status);")
rep("[['yeni','Sipariş alındı'],['hazir','Hazırlanıyor'],","[['yeni','Sipariş alındı'],['odendi','Ödeme onaylandı'],['hazir','Hazırlanıyor'],")
rep("if(o.status==='yeni'){o.status='hazir';","if(o.status==='yeni'||o.status==='odendi'){o.status='hazir';",2)
rep("${o.status!=='teslim'&&o.status!=='iptal'?`<button class=\"btn ghost\" data-act=\"ocancel\"","${!['teslim','iptal','iade'].includes(o.status)?`<button class=\"btn ghost\" data-act=\"ocancel\"")
rep("low=t.products.filter(x=>totalStock(x)<=5);","low=t.products.filter(x=>totalStock(x)<=critOf(t));")
rep("""<span class="${st<=0?'tx-err':st<=5?'tx-warn':''}">${st}</span>""","""<span class="${st<=0?'tx-err':st<=critOf(t)?'tx-warn':''}">${st}</span>${st<=0?' <span class="pill st-iptal">Tükendi</span>':st<=critOf(t)?' <span class="pill st-hazir">Kritik</span>':''}""")
rep("${esc(primaryDomain(t))}${t.demoTenant?' · örnek':''}</small>","${esc(primaryDomain(t))}${t.demoTenant?' · örnek':''} · ${domType(t)}</small>")
rep("t.settings.freeOver-tot.sub:0;","t.settings.freeOver-(tot.sub-(tot.disc||0)):0;")
v8=open('/home/claude/patch5/v8.js',encoding='utf-8').read()
rep("/* ---------- events ---------- */",v8+"/* ---------- events ---------- */")
css="""
/* v8 */
.st-odendi{background:#e6e4ff;color:#3b2db3}.st-iade{background:#fde8d7;color:#8a3b00}
.tot .dsc{color:#0a7a3e;font-weight:600}.tot .dsc .ic{width:15px;vertical-align:-3px}.dsv{display:block;text-align:right;color:#0a7a3e;font-weight:700;font-size:12px}
.cpn{display:grid;gap:8px;margin:10px 0}.cpnf{display:flex;gap:8px}.cpnf input{flex:1;min-width:0;height:44px;border:1px solid var(--l2);border-radius:var(--r,8px);padding:0 12px;font:inherit;text-transform:uppercase;background:var(--cb);color:var(--tx)}
.cpnok{display:flex;align-items:center;gap:8px;background:#e6f6ec;color:#0a6434;border-radius:8px;padding:9px 12px;font-size:14px}.cpnok .ic{width:18px}.cpnok .lk{margin-left:auto}.cpnerr{color:#c0392b;font-size:13px}
.cpnauto{display:grid;gap:4px;font-size:12.5px;color:var(--mut)}.cpnauto .ic{width:14px;vertical-align:-2px;color:var(--p)}
.pim{position:relative}.pxal{position:absolute;left:8px;bottom:8px;z-index:2;background:#111;color:#fff;font-size:11px;font-weight:800;padding:4px 8px;border-radius:99px;letter-spacing:.02em}
.pk4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px}.pkpi{background:#fff;border:1px solid #e6e8ec;border-radius:14px;padding:14px 16px;display:grid;gap:4px}.pkpi small{color:#6b7280}.pkpi b{font-size:22px}
@media(max-width:760px){.pk4{grid-template-columns:repeat(2,minmax(0,1fr))}}
code.cc{background:#f1f3f6;padding:3px 8px;border-radius:6px;font-weight:700;letter-spacing:.04em}
.ptgl{position:relative;display:inline-block;width:38px;height:22px;vertical-align:middle}.ptgl input{opacity:0;width:0;height:0;position:absolute}.ptgl span{position:absolute;inset:0;background:#cfd4dc;border-radius:99px;transition:.2s;cursor:pointer}.ptgl span::after{content:"";position:absolute;width:16px;height:16px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s}.ptgl input:checked+span{background:#1f9d55}.ptgl input:checked+span::after{transform:translateX(16px)}.ptgl input:focus-visible+span{outline:2px solid #0b4f9c;outline-offset:2px}
[hidden]{display:none!important}
.alarm.on{border-color:#f3c2c2;background:linear-gradient(#fff,#fff8f8)}.alst{display:grid;gap:2px;margin-top:10px}.alarm .ic{width:20px;vertical-align:-4px;color:#d23b2d}
.ntf{margin-top:14px}.ntf .lrow{padding:6px 0;border-bottom:1px solid #eef0f3}
.kdvt tfoot th{border-top:2px solid #16181d;padding-top:10px}
.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}@media(max-width:760px){.g3{grid-template-columns:1fr}}
.cursel{height:40px;border:1px solid var(--l2);border-radius:var(--r,8px);background:var(--cb);color:var(--tx);font:600 13px var(--sff);padding:0 8px;cursor:pointer}
/* auth */
.auth{min-height:100vh;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);background:#f4f6f9}
.aside-b{background:radial-gradient(120% 90% at 10% 0%,#1d5fb8 0%,#0a2540 55%,#06182b 100%);color:#fff;padding:36px 44px;display:flex;flex-direction:column;gap:24px;position:relative;overflow:hidden}
.aside-b::after{content:"";position:absolute;width:420px;height:420px;border-radius:50%;right:-160px;bottom:-160px;background:radial-gradient(circle,rgba(255,140,0,.35),transparent 65%)}
.ab-logo{display:inline-block}.ab-logo .plb img{height:44px}.ab-in{margin:auto 0;max-width:460px;position:relative;z-index:1}.ab-in h2{font-size:clamp(26px,3vw,38px);line-height:1.15;margin:0 0 20px;letter-spacing:-.02em}
.ab-in ul,.ad-l ul{list-style:none;padding:0;margin:0;display:grid;gap:12px}.ab-in li,.ad-l li{display:flex;gap:10px;align-items:flex-start;font-size:15px;opacity:.95}.ab-in li .ic,.ad-l li .ic{flex:none;width:20px;height:20px;background:rgba(255,255,255,.16);border-radius:50%;padding:3px}
.aside-b>small{opacity:.6;position:relative;z-index:1}
.auth-m{display:grid;place-items:center;padding:32px 20px}.auth-c{width:min(440px,100%);background:#fff;border-radius:20px;box-shadow:0 20px 60px rgba(10,37,64,.12);padding:26px 28px 30px}
.aseg{position:relative;display:grid;grid-template-columns:1fr 1fr;background:#f1f3f6;border-radius:12px;padding:4px;margin-bottom:22px}.aseg button{position:relative;z-index:1;border:0;background:none;font:700 14px inherit;padding:11px;border-radius:9px;cursor:pointer;color:#5b6472;transition:color .25s}.aseg button.on{color:#0a2540}
.aseg>i{position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);background:#fff;border-radius:9px;box-shadow:0 2px 8px rgba(0,0,0,.08);transition:transform .3s cubic-bezier(.4,0,.2,1)}.aseg.kayit>i{transform:translateX(100%);animation:segR .3s}.aseg.giris>i{animation:segL .3s}
@keyframes segR{from{transform:translateX(0)}to{transform:translateX(100%)}}@keyframes segL{from{transform:translateX(100%)}to{transform:translateX(0)}}
.authf{display:grid;gap:14px;animation:afade .35s ease}.authf h1{margin:0;font-size:26px;letter-spacing:-.02em}.authf>p.mute{margin:-8px 0 4px}
@keyframes afade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.pw{position:relative;display:block}.pw input{width:100%;padding-right:64px}.pw .lk{position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:13px}
.or{display:flex;align-items:center;gap:10px;color:#8a8f98;font-size:13px;margin:6px 0}.or::before,.or::after{content:"";flex:1;height:1px;background:#e3e6ea}
@media(max-width:860px){.auth{grid-template-columns:1fr}.aside-b{padding:20px;gap:10px}.ab-in{margin:4px 0}.ab-in h2{font-size:20px;margin:0}.ab-in ul,.aside-b>small,.aside-b::after{display:none}.auth-m{padding:16px 12px 32px;place-items:start center}.auth-c{padding:20px}}
.dlg.authdlg{width:min(880px,96vw);max-width:none;padding:0;overflow:hidden}.ad-g{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);min-height:460px}
.ad-l{color:#fff;padding:30px 28px;display:flex;flex-direction:column;gap:18px}.adl-logo{background:#fff;border-radius:12px;padding:10px 14px;align-self:flex-start;max-width:200px}.adl-logo img{max-height:42px;max-width:170px;display:block}.adl-logo b{color:#16181d;font-size:18px}
.ad-l h3{margin:auto 0 0;font-size:24px;line-height:1.2}.ad-l ul{margin-bottom:auto}.ad-l>small{opacity:.75}
.ad-r{padding:20px 24px 24px;display:grid;gap:12px;align-content:start}.ad-r .mh{margin:0}.ad-r .seg{margin:0}
.authdlg .aseg{background:var(--l2)}.authdlg .aseg button.on{color:var(--tx)}.authdlg .aseg>i{background:var(--cb)}
@media(max-width:700px){.ad-g{grid-template-columns:1fr;min-height:0}.ad-l{padding:16px 20px;gap:8px}.ad-l ul,.ad-l>small,.ad-l h3{display:none}}
/* domain sihirbazı */
.dwz{min-height:100vh;background:#f4f6f9}.dwz-h{background:#0a2540;color:#fff;padding:14px clamp(16px,4vw,40px);display:flex;justify-content:space-between;align-items:center;gap:12px}.dwz-h .plb img{height:34px}
.dwz-m{max-width:860px;margin:0 auto;padding:28px 18px 60px;display:grid;gap:16px}.dwz-m h1{margin:6px 0 0;font-size:clamp(24px,3vw,32px);letter-spacing:-.02em}.dwz-m>p.mute{margin:-8px 0 0}
.okbox.big{padding:16px 18px}.dwc{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.dopt{display:grid;gap:6px;text-align:left;background:#fff;border:2px solid #e3e6ea;border-radius:16px;padding:20px;cursor:pointer;font:inherit;color:inherit;transition:border-color .2s,box-shadow .2s,transform .2s}.dopt:hover:not(:disabled){border-color:#9bb8e0;transform:translateY(-2px)}
.dopt.on{border-color:#0b4f9c;box-shadow:0 0 0 4px rgba(11,79,156,.12)}.dopt:disabled{opacity:.55;cursor:not-allowed}.dopt b{font-size:17px}.dopt code{font-size:13px;color:#0b4f9c;background:#eef4fc;padding:4px 8px;border-radius:6px;justify-self:start;word-break:break-all}.dopt small{color:#6b7280}
.dic{width:44px;height:44px;border-radius:12px;background:#eef4fc;color:#0b4f9c;display:grid;place-items:center}.dic .ic{width:24px;height:24px}
.dwbox{display:grid;gap:14px;animation:afade .3s ease}.dsteps{margin:0;padding-left:20px;display:grid;gap:4px;font-size:14px;color:#3f4651}
@media(max-width:700px){.dwc{grid-template-columns:1fr}}
/* AI tema */
.aith{border:1px solid #d9d2ff;background:linear-gradient(135deg,#fff,#f6f3ff)}.aith h3 .ic{color:#6d4bd8;width:20px;vertical-align:-4px}.aires{display:grid;gap:10px;margin-top:14px}
.air{display:grid;grid-template-columns:150px 1fr;gap:14px;align-items:center;background:#fff;border:1px solid #e6e8ec;border-radius:14px;padding:10px}.air.best{border-color:#1f9d55;box-shadow:0 0 0 3px rgba(31,157,85,.12)}.air>:first-child{border-radius:10px;overflow:hidden}
@media(max-width:600px){.air{grid-template-columns:1fr}}
"""
rep("</style><script>new MutationObserver",css+"</style><script>new MutationObserver")
open(P,'w',encoding='utf-8').write(s);print('ok',len(s))
