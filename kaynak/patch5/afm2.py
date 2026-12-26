import re,json
from fontTools.agl import UV2AGL
D='/usr/local/lib/python3.13/site-packages/matplotlib/mpl-data/fonts/pdfcorefonts/'
TR={'Ğ':0xD0,'İ':0xDD,'Ş':0xDE,'ğ':0xF0,'ı':0xFD,'ş':0xFE}
def load(f):
    w={}
    for l in open(D+f,encoding='latin-1'):
        m=re.match(r'C (-?\d+) ; WX (\d+) ; N (\S+)',l)
        if m:w[m.group(3)]=int(m.group(2))
    return w
# char for each code
chars={}
for c in range(32,256):
    if c==127 or 128<=c<160:
        try: ch=bytes([c]).decode('cp1252')
        except: continue
    else: ch=bytes([c]).decode('latin-1')
    chars[c]=ch
inv={v:k for k,v in TR.items()}
for c,ch in inv.items(): chars[c]=ch
res={}
for f,k in [('Helvetica.afm','r'),('Helvetica-Bold.afm','b')]:
    w=load(f);arr=[]
    for c in range(32,256):
        ch=chars.get(c)
        nm=None
        if ch: nm={'Ğ':'Gbreve','İ':'Idotaccent','Ş':'Scedilla','ğ':'gbreve','ı':'dotlessi','ş':'scedilla'}.get(ch) or UV2AGL.get(ord(ch))
        arr.append(w.get(nm,0) if nm else 0)
    res[k]=arr
mp=''.join(chars.get(c,'\0') for c in range(32,256))
js='const PW={r:'+json.dumps(res['r'],separators=(',',':'))+',b:'+json.dumps(res['b'],separators=(',',':'))+'};const PCH='+json.dumps(mp)+';'
open('/home/claude/patch5/pw.js','w').write(js)
print(len(js), [c for c in range(128,160) if res['r'][c-32]==0])
