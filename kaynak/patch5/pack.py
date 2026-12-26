# Canlı paket: config gömülü index.html (8 sayfa) + sayfa bazında SEO başlıkları + önceden çizilmiş (prerender) içerik + sitemap.xml
import asyncio, os, re, subprocess, time, datetime, json, shutil
from playwright.async_api import async_playwright
SRC='/home/claude/tezgah.html'; OUT='/home/claude/out/canli'
PAGES=['','ozellikler','fiyatlar','nasil-calisir','entegrasyonlar','sss','hakkimizda','iletisim']
src=open(SRC,encoding='utf-8').read()
a="window.EDK_SUPABASE=window.EDK_SUPABASE||{url:'',key:''};"
assert src.count(a)==1
baked=src.replace(a,"window.EDK_SUPABASE=window.EDK_SUPABASE&&window.EDK_SUPABASE.url?window.EDK_SUPABASE:{url:'https://mfubobxdbyhbuhgxfvav.supabase.co',key:'sb_publishable_k2ExpTiTsjxlzqm_VfZ2Kg_fJPD_DtJ'};")
assert not re.search(r'sb_secret_[A-Za-z0-9]{8}',baked) and not re.search(r'eyJ[\w-]{20,}\.[\w-]{20,}\.',baked)
# önce çizim için yapılandırmasız kopya (Supabase'e bağlanmadan ana site çizilir)
tmp='/tmp/prer'; shutil.rmtree(tmp,ignore_errors=True)
for p in PAGES:
    os.makedirs(f'{tmp}/{p}',exist_ok=True); open(f'{tmp}/{p}/index.html','w',encoding='utf-8').write(src)
srv=subprocess.Popen(['python3','-m','http.server','8093','--bind','127.0.0.1','-d',tmp],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
GRAB="""()=>{const pick=[];const h=document.head;pick.push(`<title>${document.title.replace(/</g,'&lt;')}</title>`);
 for(const m of h.querySelectorAll('meta[name=description],meta[name=robots],meta[name^="twitter:"],meta[property^="og:"]'))pick.push(m.outerHTML);
 const c=h.querySelector('link[rel=canonical]');if(c)pick.push(c.outerHTML);const ld=document.getElementById('ld28');if(ld)pick.push(`<script type="application/ld+json" id="ld28">${ld.textContent.replace(/</g,'\\\\u003c')}</script>`);
 const app=document.getElementById('app');const clone=app.cloneNode(true);clone.querySelectorAll('script,iframe').forEach(e=>e.remove());return {head:pick.join('\\n'),app:clone.innerHTML}}"""
async def run():
    res={}
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP e-dukkanim.com 127.0.0.1:8093'])
        pg=await b.new_page(viewport={'width':1280,'height':900},device_scale_factor=2)
        for p in PAGES:
            await pg.goto('http://e-dukkanim.com/'+(p+'/' if p else ''));await pg.wait_for_timeout(900)
            res[p]=await pg.evaluate(GRAB)
            if not p:
                lg=pg.locator('.lp-logo').first
                await pg.evaluate("document.querySelectorAll('.lp-logo').forEach(e=>e.style.background='transparent')")
                await lg.screenshot(path=OUT+'/logo.png',omit_background=True)
                logo=open(OUT+'/logo.png','rb').read()
        import base64
        card=await b.new_page(viewport={'width':1200,'height':630},device_scale_factor=1)
        await card.set_content('<html><body style="margin:0;width:1200px;height:630px;display:grid;place-items:center;background:linear-gradient(135deg,#0b1730,#1d3a8a);font-family:Inter,Arial,sans-serif;color:#fff"><div style="text-align:center;padding:60px"><div style="background:#fff;display:inline-block;padding:22px 34px;border-radius:24px"><img src="data:image/png;base64,'+base64.b64encode(logo).decode()+'" style="height:96px;display:block"></div><h1 style="font-size:58px;margin:40px 0 14px;letter-spacing:-1.5px">Vergi mükellefleri için e-ticaret altyapısı</h1><p style="font-size:28px;margin:0;opacity:.85">42 tema · Kendi sanal POS’unuz · e-Fatura · Kargo · Pazaryeri</p></div></body></html>')
        await card.wait_for_timeout(300);await card.screenshot(path=OUT+'/og-image.jpg',type='jpeg',quality=88)
        await b.close()
    return res
try: R=asyncio.run(run())
finally: srv.terminate()
for p in PAGES:
    r=R[p]; h=baked
    h=re.sub(r'<title>[^<]*</title>',lambda m:r['head'],h,count=1)
    h=h.replace('<html lang="tr">','<html lang="tr">',1)
    assert h.count('<div id="app"></div>')==1
    h=h.replace('<div id="app"></div>','<div id="app">'+r['app']+'</div>',1)
    d=f'{OUT}/{p}' if p else OUT; os.makedirs(d,exist_ok=True); open(f'{d}/index.html','w',encoding='utf-8').write(h)
    print(p or '/', len(r['app']), r['head'][:90].replace('\n',' '))
today=datetime.date.today().isoformat()
pri={'':'1.0','fiyatlar':'0.9','ozellikler':'0.9','entegrasyonlar':'0.8','nasil-calisir':'0.8','sss':'0.7','hakkimizda':'0.5','iletisim':'0.6'}
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>https://e-dukkanim.com/{p+"/" if p else ""}</loc><lastmod>{today}</lastmod><changefreq>{"weekly" if p in ("","fiyatlar","ozellikler","entegrasyonlar") else "monthly"}</changefreq><priority>{pri[p]}</priority></url>\n' for p in PAGES)+'</urlset>\n'
sm=sm.replace('</urlset>',f'  <url><loc>https://e-dukkanim.com/blog</loc><lastmod>{today}</lastmod><changefreq>daily</changefreq><priority>0.8</priority></url>\n</urlset>')
open(f'{OUT}/sitemap.xml','w').write(sm); print(sm)
# blog: sunucu tarafı sayfa şablonu (boş #app) + blog.php
open(f'{OUT}/blog-sablon.html','w',encoding='utf-8').write(baked)
shutil.copy('/home/claude/patch5/server/blog.php',f'{OUT}/blog.php')
print('blog-sablon.html + blog.php yazıldı')
