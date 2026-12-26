import re,json
D='/usr/local/lib/python3.13/site-packages/matplotlib/mpl-data/fonts/pdfcorefonts/'
# cp1252/latin1 glyph names for 32..255 with turkish diffs
import codecs
std={}
names={}
def load(f):
    w={}
    for l in open(D+f,encoding='latin-1'):
        m=re.match(r'C (-?\d+) ; WX (\d+) ; N (\S+)',l)
        if m:w[m.group(3)]=int(m.group(2))
    return w
# map unicode char -> glyph name via adobe glyph list subset
import unicodedata
gl={}
for l in open(D+'Helvetica.afm',encoding='latin-1'):
    pass
out={}
for f,k in [('Helvetica.afm','r'),('Helvetica-Bold.afm','b')]:
    w=load(f)
    arr=[]
    for c in range(32,256):
        ch=bytes([c]).decode('iso-8859-9')
        nm={'Ğ':'Gbreve','İ':'Idotaccent','Ş':'Scedilla','ğ':'gbreve','ı':'dotlessi','ş':'scedilla'}.get(ch)
        if not nm:
            # use cp1252 encoding standard names via AFM lookup by unicode name heuristics
            nm=None
        arr.append(nm)
    out[k]=w
# build width per byte code using WinAnsi names: get them from a fixed table via fontTools? fallback: use AFM default encoding codes for ascii, names for others
win={}
try:
    from fontTools.agl import UV2AGL
except Exception: UV2AGL=None
res={}
for f,k in [('Helvetica.afm','r'),('Helvetica-Bold.afm','b')]:
    w=load(f);arr=[]
    for c in range(32,256):
        ch=bytes([c]).decode('iso-8859-9')
        nm={'Ğ':'Gbreve','İ':'Idotaccent','Ş':'Scedilla','ğ':'gbreve','ı':'dotlessi','ş':'scedilla'}.get(ch) or (UV2AGL.get(ord(ch)) if UV2AGL else None)
        arr.append(w.get(nm,556) if nm else 556)
    res[k]=arr
print(UV2AGL is not None)
json.dump(res,open('/home/claude/patch5/w.json','w'))
print(res['r'][:20],res['r'][208-32],res['b'][253-32])
