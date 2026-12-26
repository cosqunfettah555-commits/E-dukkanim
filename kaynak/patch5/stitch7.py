import re
P='/home/claude/tezgah.html';s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
v7=open('/home/claude/patch5/v7.js',encoding='utf-8').read().replace('@@PLOGO@@\n','')
plogo=open('/home/claude/patch5/plogo.js').read()
# PLOGO before PFAV
m=re.search(r"const PFAV='data:image/svg\+xml,'\+encodeURIComponent\('.*?'\);",s);assert m
s=s[:m.start()]+plogo+"const PFAV=PLOGO.icon;"+s[m.end():]
m=re.search(r"const brand=\(\)=>`.*?`;",s);assert m
s=s[:m.start()]+"const brand=v=>brandImg(v);"+s[m.end():]
rep("const live=t=>t.products.filter(p=>p.on!==false);","let live=t=>t.products.filter(p=>p.on!==false);")
rep('<aside class="side"><div class="sbrand">${brand()}</div>','<aside class="side ${ui.navOpen?\'open\':\'\'}"><div class="sbrand">${brand()}<button class="hmb" data-act="hmb" aria-label="Menüyü aç/kapat" aria-expanded="${!!ui.navOpen}">${IC.menu}</button></div>',2)
rep('<button class="btn ghost" data-act="ordpdf" data-v="${o.id}" style="margin-right:auto">${IC.doc} Sipariş formu (PDF)</button>','<button class="btn ghost" data-act="ordpdf" data-v="${o.id}">${IC.doc} Sipariş formu (PDF)</button><button class="btn ghost" data-act="mail" data-v="${o.id}|onay" style="margin-right:auto">${IC.mail} E-posta</button>')
rep('<button class="pbtn alt" data-act="shome">Alışverişe devam</button></div></div>`}','<button class="pbtn alt" data-act="mail" data-v="${o.id}|onay">Onay e-postasını görüntüle</button><button class="pbtn alt" data-act="shome">Alışverişe devam</button></div></div>`}')
# PDF platform logo
rep("tx(fit(`${t.theme.logoText} · Bu form ${SN()} altyapısıyla oluşturulmuştur.`,7.5,0,W-2*M-80),M,H-30,7.5,0,'#6b7280');",
"const pw=60,ph=pw*PLOGO.h/PLOGO.w,bx=M+pW('Bu form ',7.5,0);tx('Bu form',M,H-30,7.5,0,'#6b7280');ops.push({k:'i',id:'Im2',x:bx,y:H-30-ph+3.4,w:pw,h:ph});tx(fit(`altyapısıyla oluşturulmuştur · ${t.theme.logoText}`,7.5,0,250),bx+pw+4,H-30,7.5,0,'#6b7280');")
rep("cm /Im1 Do Q\\n`;","cm /${o.id||'Im1'} Do Q\\n`;")
rep("${logo?' /XObject << /Im1 6 0 R >>':''}","${' /XObject << '+(logo?'/Im1 6 0 R ':'')+'/Im2 7 0 R >>'}")
rep("const n=streams.length,first=7,","const n=streams.length,first=8,")
rep("else obj(6,'<< >>');","else obj(6,'<< >>');obj(7,[`<< /Type /XObject /Subtype /Image /Width ${PLOGO.w} /Height ${PLOGO.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${PJB.length} >>\\nstream\\n`,PJB,'\\nendstream']);")
rep('<image href="${logo.url}"','<image href="${o.id===\'Im2\'?PLOGO.light:logo.url}"')
css="""
/* v7 */
.plb img{height:36px;width:auto;display:block}.ph .plb img{height:40px}.side .plb img{height:34px}.lf2 .plb img{height:42px}
.sbrand{display:flex;align-items:center;gap:8px}.hmb{display:none;margin-left:auto;background:rgba(255,255,255,.12);border:0;color:#fff;width:44px;height:44px;border-radius:10px;place-items:center;cursor:pointer;flex:none}.hmb .ic{width:24px;height:24px}
@media(max-width:860px){.hmb{display:grid}.side{flex-wrap:wrap;position:sticky;top:0;max-height:100vh;overflow:auto}.side .sbrand{flex:1 1 100%}.side .plb img{height:28px}.side .navs{display:none!important}.side.open .navs{display:grid!important;flex:1 1 100%;gap:2px;overflow:visible}.side.open .nav{width:100%;white-space:normal}.side.open .store-chip,.side.open .sfoot{display:grid!important;flex:1 1 100%}}
.bnav{display:none}
@media(max-width:760px){.bnav{display:grid;grid-template-columns:repeat(5,1fr);position:fixed;left:0;right:0;bottom:0;z-index:45;background:var(--cb);border-top:1px solid var(--l2);padding:4px 2px calc(4px + env(safe-area-inset-bottom));box-shadow:0 -6px 20px rgba(0,0,0,.1)}
.bnav button{background:none;border:0;color:var(--mut);display:grid;justify-items:center;align-content:center;gap:2px;font:600 11px/1.2 var(--sff);min-height:52px;position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent}.bnav button:active{transform:scale(.94)}.bnav button.on{color:var(--p)}.bnav .ic{width:23px;height:23px}
.bnav i{position:absolute;top:3px;left:calc(50% + 5px);background:var(--p);color:var(--on);font-style:normal;font-size:10px;font-weight:800;border-radius:99px;padding:1px 5px;min-width:17px;text-align:center}
body:has(.bnav){padding-bottom:64px}.ov.right .dlg{max-width:none;width:100%}.sf .wa{bottom:78px}.sf .pbtn,.sf .qty button{min-height:44px}}
.mlogo img{max-height:40px;max-width:180px;display:block}.mcl{display:grid;overflow:auto;margin:6px -4px}.mcg{display:grid}
.mci{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:48px;padding:10px 6px;border:0;border-bottom:1px solid var(--l2);background:none;color:inherit;font:inherit;font-size:15px;text-align:left;cursor:pointer}.mci .ic{width:20px;margin-right:6px}.mci.sub{padding-left:22px;font-size:14px;color:var(--mut);min-height:42px}
.fitbar{background:#1c1d20;color:#fff;padding:14px max(4vw,16px);display:grid;gap:10px;border-bottom:3px solid var(--p)}.fitin{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.fitin .ic{color:var(--p);width:28px;height:28px}
.fitf{display:grid;grid-template-columns:1fr 1fr 110px auto;gap:8px}.fitf select,.fitf input{height:46px;border-radius:3px;border:1px solid #3a3c41;background:#fff;color:#111;padding:0 10px;font:inherit;min-width:0}
.fitchip{display:inline-flex;align-items:center;gap:4px;background:var(--p);color:var(--on);border-radius:99px;padding:2px 4px 2px 12px;font-size:13px;font-weight:700}.fitchip button{background:none;border:0;color:inherit;font-size:18px;cursor:pointer;width:28px;height:28px}
@container (max-width:700px){.fitf{grid-template-columns:1fr 1fr}.fitf .pbtn{grid-column:1/-1}}
.lay-hscroll .pbtn{padding:13px 24px;text-transform:uppercase;letter-spacing:.05em;font-weight:800}.lay-hscroll .rh h3{text-transform:uppercase;font-style:italic;letter-spacing:.02em}.lay-hscroll .pc{transition:transform .15s}.lay-hscroll .pc:hover{transform:translateY(-4px)}
.lay-discover .bdg i{font-size:14px;padding:4px 12px}.lay-sidebar .rh h3,.lay-sidebar h2{text-transform:uppercase;letter-spacing:.04em}.lay-sidebar .pc{border-top:3px solid var(--p)}
.lay-showcase .pc{outline:1px solid color-mix(in srgb,var(--p) 70%,transparent);outline-offset:-7px}.pmeta{font-style:italic;font-size:12px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lay-lookbook .pn{font-family:'Lora',Georgia,serif}
.sf .sig{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 16px;align-items:center}.sig .cpy img{height:20px;max-width:90px;object-fit:contain;vertical-align:middle;margin-right:8px}.sig .pby img{height:18px;vertical-align:-4px}
.mailprev{max-height:66vh;overflow:auto;border-radius:10px;margin-top:12px}
"""
rep("</style><script>new MutationObserver",css+"</style><script>new MutationObserver")
rep("/* ---------- events ---------- */",v7+"/* ---------- events ---------- */")
open(P,'w',encoding='utf-8').write(s);print('ok',len(s))
