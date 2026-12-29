import sys,os
P='/home/claude/tezgah.html';s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: raise SystemExit(f'rep count {c}!={n}: {a[:80]}')
    s=s.replace(a,b)
rep("const inCat=(t,p,cid)=>!cid||p.cat===cid||rootOf(t,p.cat)===cid;","const inCat=(t,p,cid)=>!cid||p.cat===cid||rootOf(t,p.cat)===cid||(Array.isArray(p.cats2)&&p.cats2.some(c=>c===cid||rootOf(t,c)===cid));")
rep("['urunler','Ürün, Stok ve SEO',IC.box,stockAlarms(t)],","['urunler','Ürünler',IC.box,stockAlarms(t)],['stok','Stok ve Depo',IC.truck||IC.box],")
rep("['kampanya','Kampanya ve Kupon',IC.ticket],","['kampanya','Kampanya ve Kupon',IC.ticket],['pazarlama','Pazarlama ve SEO',IC.search||IC.spark||IC.ticket],")
rep("['destek','Destek talepleri',IC.chat,open]","['destek','Destek talepleri',IC.headset||IC.chat,open]")
rep("['destek','Platform Desteği',IC.help,nTk]","['destek','Platform Desteği',IC.headset||IC.help,nTk]")
rep("['musteri','Müşteriler',IC.users],","['musteri','Müşteriler',IC.users],['otomasyon','Otomasyonlar',IC.sparkle||IC.mail],")
rep("['musteri','Müşteriler',IC.users],","['musteri','Müşteriler',IC.users],['mesaj','Mesajlar',IC.mail||IC.chat,msgN52()],")
rep("['tema','Tema ve Tasarım',IC.brush],","['tema','Tema ve Tasarım',IC.brush],['gorsel','Slider ve Görseller',IC.image||IC.brush],")
rep("const V={raporlar:tRapor,genel:tGenel,","const V={mesaj:t=>tMesaj52(t),gorsel:t=>tGorsel51(t),otomasyon:tOto,stok:tStok,pazarlama:tPazar,raporlar:tRapor,genel:tGenel,")
rep("['sirket','Şirket bilgileri ve sözleşmeler',IC.doc]];","['sirket','Şirket bilgileri ve sözleşmeler',IC.doc],['sistem','Sistem ve kayıtlar',IC.shield||IC.doc],['uyg','Uygulama mağazası',IC.plug||IC.grid],['ziyaret','Site ziyaretleri',IC.chart42||IC.spark],['canli','Canlı ziyaretçiler',IC.live42||IC.eye],['blog','Blog yazıları',IC.pen43||IC.doc],['alanadi','Alan adları',IC.globe||IC.link],['denetim','Denetim kayıtları',IC.lock||IC.doc]];")
rep("const V={genel:saGenel,","const V={alanadi:(...a)=>saDomains45(...a),blog:saBlog43,ziyaret:saVisits42,canli:saLive42,denetim:saAudit,sistem:saSystem,uyg:saApps,genel:saGenel,")

for a,b in [("p_buy:W.mode==='buy',p_method:'havale'","p_buy:W.mode==='buy',p_method:'kart'"),
 ("const payCfg=t=>({havale:true,kapida:false,kapidaFee:0,","const payCfg=t=>({kapida:false,kapidaFee:0,"),
 ("const payCfgP=()=>({provider:'',installments:true,maxInst:12,havale:true,...((DB.platform||{}).pay||{})});","const payCfgP=()=>({provider:'',installments:true,maxInst:12,...((DB.platform||{}).pay||{}),havale:false});"),
 ("Havale/EFT ve kapıda ödeme de hazır.","Ödemeler 3D Secure ile kartla alınır."),
 ("'Havale/EFT ve kapıda ödeme'","'Yalnızca kartla güvenli ödeme'"),
 ("Panelinizden kredi/banka kartıyla (taksit seçenekleriyle) veya havale/EFT ile ödeyebilirsiniz.","Panelinizden kredi/banka kartıyla (taksit seçenekleriyle) güvenli ödeme sayfasında ödeyebilirsiniz."),
 ("Ürün ekleme ve gerçek satış (havale / kapıda ödeme)","Ürün ekleme ve gerçek satış (kartla ödeme)"),
 ("const lpHref=p=>p?(lpHosted()?'/'+p:'#/'+p)","const lpHref=p=>p?(lpHosted()?'/'+p+'/':'#/'+p)"),
 ("Kart ödemesi kapalı (yalnızca havale/EFT)","Seçilmedi (ödeme alınamaz)"),
 ("Kart ödemesi kapalıyken havale/EFT açık kalmalı.","Ödeme almak için bir sanal POS sağlayıcısı seçin.")]:
    c=s.count(a)
    if c<1: raise SystemExit('missing: '+a[:60])
    s=s.replace(a,b)
s=s.replace("siparişler ve 12 temanın tamamı açık","siparişler ve ${THEMES.length} temanın tamamı açık")
s=s.replace("t.settings.pay={havale:true,kapida:false,kapidaFee:0}","t.settings.pay={havale:false,kapida:false,kapidaFee:0}")

names=sys.argv[1:] or ['v28a','v28b','v28c','v28d','v28e','v28f','v28g','v29','v30','v32','v33','v34','v35','v36','v37','v38','v39','v40','v42','v43seed','v43','v44','v45','v46','v48','v50','v51','v52','v53']
js=''.join(open(f'/home/claude/patch5/{n}.js',encoding='utf-8').read()+'\n' for n in names if os.path.exists(f'/home/claude/patch5/{n}.js'))
css=''.join(open(f'/home/claude/patch5/{c}.css',encoding='utf-8').read() for c in ['v28','v29','v34','v39','v40','v42','v43seed','v43','v44','v45','v46','v48','v49','v50','v51','v52','v53'] if os.path.exists(f'/home/claude/patch5/{c}.css'))
anchor="Object.values(DB.tenants).forEach(migrate);save();\nrender();"
assert s.count(anchor)==1,s.count(anchor)
s=s.replace(anchor,js+anchor)
h=s.find('</head>');i=s.rfind('</style>',0,h);assert i>0;s=s[:i]+css+s[i:]

# v37: panel bileşenindeki genel .dk kuralları koyu temalı vitrine (.sf.dk) sızmasın
h=s.find('</head>');hd=s[:h]
for a,b in [('\n.dk{display:flex','\n.dk:not(.sf){display:flex'),('\n.dk small{','\n.dk:not(.sf) small{'),('.dk b{display:block;font-size:24px','.dk:not(.sf) b{display:block;font-size:24px'),('{.dk{padding:12px}','{.dk:not(.sf){padding:12px}'),('.dk b{font-size:19px}','.dk:not(.sf) b{font-size:19px}')]:
    assert a in hd, a
    hd=hd.replace(a,b)
s=hd+s[h:]
# Aşama 2: tasarım sistemi - landing mavisi/pembesi marka renklerine bağlanır
h=s.find('</head>');hd=s[:h]
for a,b in [('#1453d4','var(--brand-navy)'),('#0f3fa8','var(--brand-navy-2)'),('#ff4f7b','var(--brand-pink)'),('#5b8cff','var(--brand-sky)'),('#eef3ff','var(--brand-sky-soft)'),('#eaf0ff','var(--brand-sky-soft)'),('--lp-bg:#f6f8fc','--lp-bg:var(--brand-surface)'),('--lp-ink:#0b1b33','--lp-ink:var(--brand-navy)')]:
    hd=hd.replace(a,b)
s=hd+s[h:]
# v50: mağaza adresinde (alt alan adı, özel alan adı veya ?magaza=) tanıtım sayfası bir an bile görünmesin
HEAD50 = """<script>(function(){try{var q=new URLSearchParams(location.search),h=location.hostname.toLowerCase(),p=['e-dukkanim.com','edukkanim.com'];var yerel=!h||/^(localhost|127\\.|10\\.|192\\.168\\.)/.test(h)||/(\\.claude\\.ai|claudeusercontent\\.com|\\.vercel\\.app|\\.netlify\\.app|\\.pages\\.dev|\\.supabase\\.co)$/.test(h);var plat=p.some(function(d){return h===d||h==='www.'+d});if(q.get('magaza')||(!yerel&&!plat))document.documentElement.classList.add('edk-vitrin')}catch(e){}})()</script><style>html.edk-vitrin #app>.lp{display:none!important}</style>"""
i=s.find('<meta charset="utf-8">');assert 0<i<s.find('</head>');i+=len('<meta charset="utf-8">');s=s[:i]+HEAD50+s[i:]
open(P,'w',encoding='utf-8').write(s);print('stitched',len(js),len(css))
