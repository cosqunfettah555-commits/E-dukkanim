P='/home/claude/tezgah.html';s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:100]);s=s.replace(a,b)
core=open('/home/claude/patch5/v13_core.js',encoding='utf-8').read()
rep("<script>\n{\nlet DOMAIN='edukkanim.com',LS='tezgah_saas_v1',DAY=864e5;","<script>\n{\n"+core+"let DOMAIN='edukkanim.com',LS=sbOn()?'edk_sb_cache_v1':'tezgah_saas_v1',DAY=864e5;")
rep("const safeImg=s=>","let safeImg=s=>")
rep("const T=()=>DB.tenants[DB.session]||null;","let T=()=>DB.tenants[ui.visit||DB.session]||null;")
rep(' Süper yönetici paneline #yonetici adresinden dönebilirsiniz.',' Süper yönetici paneline gizli yönetici adresinizden dönebilirsiniz.')
rep('<a href="#yonetici" style="display:inline;margin:0">Süper yönetici</a>','')
rep("const rowsHTML=(t,style)=>ROWS.map(([k,n])=>rowHTML(t,k,n,style)).join('');","const rowsHTML=(t,style)=>{const h=ROWS.map(([k,n])=>rowHTML(t,k,n,style)).join('');if(h||!live(t).length)return h;return `<section class=\"row-s\"><div class=\"rh\"><h3>Ürünlerimiz</h3></div><div class=\"grid\">${live(t).slice(0,12).map(p=>pcard(t,p,0,style==='tall'?'tall':'')).join('')}</div></section>`};")
rep("\nseedShowcase();","\nif(!sbOn())seedShowcase();")
v=open('/home/claude/patch5/v13.js',encoding='utf-8').read()
v=v.replace("ui.sbReady=!sbOn();","ui.sbReady=!sbOn();if(sbOn()&&!sbSess('a'))SA.on=false;")
v=v.replace('return h.replace(/<button class="pbtn full"( disabled)?>([^<]*<svg[\\s\\S]*?<\\/svg>)? ?[^<]*<\\/button>/,','return h.replace(/<button class="pbtn full"\\s*(disabled)?>([^<]*<svg[\\s\\S]*?<\\/svg>)? ?[^<]*<\\/button>/,')
rep("/* ---------- events ---------- */",v+"/* ---------- events ---------- */")
# config block for the person (top of body, editable)
rep("<script>\n{\n","<script>\n/* ===== edukkanim.com AYARLAR =====\n   Supabase › Project Settings › API sayfasından Project URL ve anon public anahtarını yazın.\n   Boş bırakılırsa site prototip modunda (tarayıcı hafızası) çalışır. */\nwindow.EDK_SUPABASE=window.EDK_SUPABASE||{url:'',key:''};\nwindow.EDK_ADMIN_PATH=window.EDK_ADMIN_PATH||''; // boş = size verilen gizli yönetici adresi geçerli (adres kaynakta açık yazılmaz)\n</script>\n<script>\n{\n")
css="""
/* v13 */
.sbload{min-height:100vh;display:grid;place-items:center;background:#f4f6f9;padding:24px;text-align:center}.sbload>div,.sbload>form{display:grid;gap:12px;justify-items:center;max-width:520px}.sbload .plb img{height:40px}
.sbspin{width:38px;height:38px;border-radius:50%;border:4px solid #dbe3ee;border-top-color:#0b4f9c;animation:sbr 1s linear infinite}@keyframes sbr{to{transform:rotate(360deg)}}
.wmode{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:6px 0 14px}.wm{display:grid;gap:4px;text-align:left;border:2px solid #e3e6ea;background:#fff;border-radius:14px;padding:16px;cursor:pointer;font:inherit}.wm b{font-size:16px}.wm small{color:#6b7280;line-height:1.45}.wm.on{border-color:#0b4f9c;box-shadow:0 0 0 4px rgba(11,79,156,.12)}
.wtrial ul{margin:6px 0 0;padding-left:18px;display:grid;gap:4px;font-size:14px}@media(max-width:700px){.wmode{grid-template-columns:1fr}}
.expb.trial{background:linear-gradient(90deg,#efe9ff,#e6f0ff);border:1px solid #d6ccff;color:#2b1f66}.expb.trial .ic{width:16px;vertical-align:-3px;color:#6d4bd8}
.buyc .row.between{flex-wrap:wrap;gap:12px}.buyc .seg{display:inline-flex;flex:none;margin:0}.buyc .seg button{white-space:nowrap}
.buyc{border:1px solid #cfdcf0;background:linear-gradient(#fff,#f7faff)}.buyg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}.bp{border:1px solid #e3e6ea;border-radius:14px;padding:14px;display:grid;gap:8px;background:#fff;align-content:start}.bp.pop{border-color:#0b4f9c;box-shadow:0 0 0 3px rgba(11,79,156,.1)}.bpp{font-size:22px;font-weight:800}.bpp small{font-size:12px;font-weight:500;color:#6b7280}.bp ul{margin:0;padding-left:18px;font-size:13px;color:#4b5563;display:grid;gap:3px}
@media(max-width:760px){.buyg{grid-template-columns:1fr}}
.opt.dis{opacity:.55}.havbox{border:2px solid color-mix(in srgb,var(--p) 40%,transparent)!important}.pvlive{margin-left:auto;margin-right:8px}
"""
rep("</style><script>new MutationObserver",css+"</style><script>new MutationObserver")
open(P,'w',encoding='utf-8').write(s);print('ok')
