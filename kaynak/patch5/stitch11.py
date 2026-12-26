P='/home/claude/tezgah.html';s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
rep("const netOn=t=>!!ui.sf.net&&themeOf(t.theme).lay==='table';","const netOn=t=>false;")
rep("const b2bBar=t=>","const b2bBar=t=>'',b2bBarOld=t=>")
rep("const sfVars=th=>","let sfVars=th=>")
rep("const sfCls=th=>","let sfCls=th=>")
rep("${sfFooter(t)}${open?waBtn(t):''}</div>`}","${sfFooter(t)}</div>${open?waBtn(t):''}`}")
rep(":v==='list'?sfListPage(t):homeHTML(t);",":v==='list'?sfListPage(t):v==='kamp'?sfKamp(t):homeHTML(t);")
rep("['tema','Tema ve Tasarım',IC.brush]","['tema','Tema ve Tasarım',IC.brush],['metin','Yazı ve Metinler',IC.doc]")
import re
m=re.search(r"const V=\{genel:tGenel,",s);assert m
s=s.replace("const V={genel:tGenel,","const V={genel:tGenel,metin:tMetin,",1)
# fonts: platform Inter + extra families
rep("family=Barlow:wght@400;600;700&","family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Barlow:wght@400;600;700&")
rep("font:16px/1.55 'Hanken Grotesk',system-ui,sans-serif;","font:16px/1.55 'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;")
v=open('/home/claude/patch5/v11.js',encoding='utf-8').read()
rep("/* ---------- events ---------- */",v+"/* ---------- events ---------- */")
css="""
/* v11 */
.wa{display:none!important}
.waf{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:10px;padding:8px 18px 8px 8px;border-radius:999px;background:#25D366;color:#fff;text-decoration:none;box-shadow:0 10px 28px rgba(18,140,126,.35),0 2px 6px rgba(0,0,0,.12);font-family:'Inter',system-ui,sans-serif;transition:transform .2s,box-shadow .2s;max-width:calc(100vw - 32px)}
.waf:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(18,140,126,.42)}.waf:focus-visible{outline:3px solid #0b4f9c;outline-offset:3px}
.waf-i{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.18);display:grid;place-items:center;flex:none}.waf .wai{width:28px;height:28px;color:#fff}
.waf-t{display:grid;line-height:1.15;min-width:0}.waf-t b{font-size:15px;font-weight:700;white-space:nowrap}.waf-t small{font-size:11.5px;opacity:.9;white-space:nowrap}
.waf.prev{position:absolute;right:14px;bottom:14px}
@media(max-width:760px){.waf{padding:0;width:56px;height:56px;justify-content:center;bottom:calc(78px + env(safe-area-inset-bottom));right:14px}.waf-i{width:56px;height:56px;background:none}.waf .wai{width:32px;height:32px}.waf-t{display:none}}
.kvkkn{display:flex;gap:8px;align-items:flex-start;margin:4px 0 0;font-size:12.5px;line-height:1.45;color:var(--mut,#6b7280);background:color-mix(in srgb,var(--l2,#e5e7eb) 45%,transparent);border-radius:8px;padding:8px 10px}.kvkkn .ic{width:16px;height:16px;flex:none;margin-top:1px;color:#1f9d55}.kvkkn .lk{font-size:12.5px}
.kh{margin:8px 0 18px}.kh h1{margin:0 0 4px;font-size:clamp(26px,3.4vw,38px);letter-spacing:-.02em}.kh p{margin:0}
.kgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:18px}
.kc{background:var(--cb);border:1px solid var(--l2);border-radius:calc(var(--r,8px) + 6px);overflow:hidden;display:flex;flex-direction:column;transition:transform .2s,box-shadow .2s}.kc:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(0,0,0,.08)}
.kc-v{position:relative;aspect-ratio:16/9;display:grid;place-items:center;color:#fff}.kc-big{font-size:clamp(34px,4.5vw,48px);font-weight:800;letter-spacing:-.03em;text-shadow:0 2px 12px rgba(0,0,0,.18);text-align:center;padding:0 12px}
.kc-tag{position:absolute;top:12px;left:12px;background:rgba(255,255,255,.92);color:#111;font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px}.kc-left{position:absolute;top:12px;right:12px;background:#111;color:#fff;font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px}
.kc-b{padding:16px 18px 18px;display:grid;gap:8px;flex:1;align-content:start}.kc-b h3{margin:0;font-size:18px}.kc-b>p{margin:0;color:var(--mut);font-size:14px;line-height:1.5}
.kc-m{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}.kc-m li{font-size:12px;background:var(--l2);color:var(--tx);border-radius:99px;padding:3px 9px}
.kc-code{display:grid;grid-template-columns:1fr auto auto;gap:6px;align-items:center;margin-top:4px}.kc-code code{border:2px dashed var(--p);border-radius:8px;padding:9px 10px;font-weight:800;letter-spacing:.06em;text-align:center;color:var(--p);background:color-mix(in srgb,var(--p) 7%,transparent)}.kc-code .pbtn{min-height:42px;padding:0 12px;font-size:13px}
.kc-auto{display:flex;align-items:center;gap:6px;color:#0a7a3e;font-weight:600;font-size:13px}.kc-auto .ic{width:16px}.kc-go{justify-self:start;margin-top:auto;font-weight:700;color:var(--p)}
.krow{margin-top:32px}
@container (max-width:480px){.kc-code{grid-template-columns:1fr 1fr}.kc-code code{grid-column:1/-1}}
.kfs{border:1px solid #e6e8ec;border-radius:12px;padding:12px 14px;margin:0}.kfs legend{font-weight:700;padding:0 6px;font-size:14px}
.sf .ssr{position:relative}
.lsr{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:70;background:var(--cb);color:var(--tx);border:1px solid var(--l2);border-radius:14px;box-shadow:0 18px 40px rgba(0,0,0,.16);padding:6px;display:grid;gap:2px;max-height:min(70vh,460px);overflow:auto;animation:afade .15s ease}
.lsi{display:grid;grid-template-columns:52px 1fr auto;gap:12px;align-items:center;padding:6px 8px;border:0;background:none;border-radius:10px;cursor:pointer;text-align:left;font:inherit;color:inherit;min-height:60px}.lsi:hover,.lsi.on{background:var(--l2)}
.lsimg{width:52px;height:52px;border-radius:8px;overflow:hidden;background:var(--l2);display:block}.lsimg .pimg,.lsimg svg,.lsimg img{width:100%;height:100%;object-fit:cover;display:block}
.lst{display:grid;min-width:0}.lst b{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lst small{color:var(--mut);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lst mark{background:color-mix(in srgb,var(--p) 22%,transparent);color:inherit;border-radius:3px;padding:0 1px}
.lsp{display:grid;justify-items:end;font-weight:700;font-size:14px;white-space:nowrap}.lsp s{font-weight:400;font-size:12px;color:var(--mut)}
.lsall{border:0;border-top:1px solid var(--l2);background:none;padding:12px 10px;font:inherit;font-weight:700;color:var(--p);cursor:pointer;text-align:left;display:flex;justify-content:space-between;align-items:center;gap:8px;border-radius:0 0 10px 10px}.lsall kbd{font:600 11px var(--sff);border:1px solid var(--l2);border-radius:5px;padding:2px 6px;color:var(--mut)}
.lsno{padding:16px;color:var(--mut);font-size:14px}
@container (max-width:560px){.lsall kbd{display:none}.lsi{grid-template-columns:44px 1fr auto}.lsimg{width:44px;height:44px}}
.sres{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
/* tipografi */
.sf.tyc,.dlg.tyc{font-family:var(--sff)}
.sf.ty-body{font-size:var(--fsb)}.sf.ty-body p,.sf.ty-body .pdesc,.sf.ty-body li,.dlg.ty-body p{font-size:var(--fsb)}
.sf.ty-pname .pn{font-size:var(--fsn)!important}.sf.ty-price .pr{font-size:var(--fsp)!important}.sf.ty-price .pr.big{font-size:calc(var(--fsp) * 1.75)!important}
.sf.ty-head .rh h2,.sf.ty-head .lhd h2,.sf.ty-head .kh h1,.sf.ty-head h2{font-size:var(--fsh)!important}
.sf.ty-nav .cats button,.sf.ty-nav .cats a,.sf.ty-nav .pbtn,.sf.ty-nav .hbtn{font-size:var(--fsm)!important}
.sf.ty-hc h1,.sf.ty-hc h2,.sf.ty-hc h3,.sf.ty-hc .pn{color:var(--hc)}.sf.ty-prc .pr{color:var(--prc)}
.tygrid{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:18px;align-items:start}.typrev{position:sticky;top:16px;display:grid;gap:10px}.tyst{display:grid}
.fsamp{margin-top:10px;padding:12px 14px;border:1px dashed #d3d8df;border-radius:10px;font-size:18px}.tyv{font-weight:700;color:#0b4f9c;margin-left:4px}
.tyc-c input[type=color]{width:52px;height:40px;padding:2px;border:1px solid #d3d8df;border-radius:8px;background:#fff;cursor:pointer}
@media(max-width:1000px){.tygrid{grid-template-columns:1fr}.typrev{position:static}}
"""
rep("</style><script>new MutationObserver",css+"</style><script>new MutationObserver")
open(P,'w',encoding='utf-8').write(s);print('ok')
