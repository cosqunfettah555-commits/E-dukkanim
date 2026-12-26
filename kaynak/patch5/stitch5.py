import re
P='/home/claude/tezgah.html'
s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:80])
    s=s.replace(a,b)
v5=open('/home/claude/patch5/v5.js',encoding='utf-8').read().replace('@@PW@@',open('/home/claude/patch5/pw.js',encoding='utf-8').read())
v5=v5.replace("for(const s of Object.keys(DB.tenants||{}))migrate(DB.tenants[s]);\n","")
v5=v5.replace("cust?{...sfOpt(t),cls:sfCls(t.theme)+' wide'}:'wide'","cust?{...sfOpt(t),wide:true}:'wide'")
v5+="""window.addEventListener('storage',e=>{if(e.key!==LS)return;const t=T();if(!t)return;const a=document.querySelector('.sf .ann');const txt=annText(t);if(a&&txt)a.lastChild.textContent=txt});
"""
rep("/* ---------- events ---------- */",v5+"/* ---------- events ---------- */")
rep("Object.values(DB.tenants).forEach(migrate);\nrender();","Object.values(DB.tenants).forEach(migrate);save();\nrender();")
# branding / dns
rep("h:'_tezgah',v:'tezgah-dogrulama='","h:'_edukkanim',v:'edukkanim-dogrulama='")
rep("ann:'750 ₺ ve üzeri siparişlerde kargo ücretsiz'","ann:''")
# ship form
rep("""<form data-form="ship" style="display:grid;gap:10px"><label class="f"><span>Sabit kargo ücreti (₺)</span><input name="fee" inputmode="decimal" value="${String(t.settings.shipFee).replace('.',',')}"></label><label class="f"><span>Ücretsiz kargo alt limiti (₺)</span><input name="free" inputmode="decimal" value="${String(t.settings.freeOver).replace('.',',')}"></label><button class="btn pri sm">Kaydet</button></form>""",
"""<form data-form="ship" style="display:grid;gap:10px"><label class="f"><span>Kargo ücreti (₺, KDV dahil)</span><input name="fee" inputmode="decimal" data-in="shipprev" value="${String(t.settings.shipFee).replace('.',',')}"></label><label class="f"><span>Ücretsiz kargo alt limiti (₺) · 0 = limit yok</span><input name="free" inputmode="decimal" data-in="shipprev" value="${String(t.settings.freeOver).replace('.',',')}"></label><label class="row sm"><input type="checkbox" name="bar" value="1" data-ch="shipprev" ${t.settings.shipBar!==false?'checked':''}> Kargo bilgisini sitenin en üstündeki duyuru çubuğunda göster</label><div class="note sm"><b>Canlı sitede görünecek:</b> <span id="shipprev">${esc(annText(t)||'Duyuru çubuğu gizli')}</span></div><button class="btn pri sm">Kaydet ve siteye yansıt</button></form>""")
rep("""<section class="card"><h3>Duyuru çubuğu</h3><label class="f"><span>Boş bırakılırsa gizlenir</span><input data-in="th" data-k="ann" value="${esc(th.ann)}" maxlength="90"></label></section>""",
"""<section class="card"><h3>Duyuru çubuğu</h3><p class="mute sm" style="margin:0 0 8px">Kargo mesajı <b>Hesap › Kargo ücreti</b> ayarlarından otomatik ve anlık üretilir: <i>${esc(shipLine(t))}</i>. Buraya yalnızca ek duyuru yazın; {limit} ve {ucret} yer tutucuları güncel tutarla değiştirilir.</p><label class="f"><span>Ek duyuru (isteğe bağlı)</span><input data-in="th" data-k="ann" value="${esc(th.ann)}" maxlength="90" placeholder="Örn. Hafta sonuna özel %10 indirim"></label></section>""")
# PDP
rep("""${priceHTML(t,p,1)}${isCamp(p)?`<span class="save">""","""${priceHTML(t,p,1,1)}${isCamp(p)?`<span class="save">""")
rep("""<small class="mute" style="margin-top:-8px">KDV dahil (%${p.vat})${netOn(t)?'':''}</small>""","""<small class="kdv" style="margin-top:-8px">KDV dahildir (%${p.vat})</small>""")
rep("""<li>${IC.truck} ${tl0(t.settings.freeOver)} ve üzeri siparişlerde ücretsiz kargo</li>""","""<li>${IC.truck} ${esc(shipLine(t))}</li>""")
rep("""${tl(t.settings.freeOver)} ve üzeri siparişlerde kargo ücretsizdir; altında ${tl(t.settings.shipFee)} kargo ücreti uygulanır.""","""${esc(shipLine(t))}.""")
# cart
rep("""const rem=t.settings.freeOver-tot.sub;""","""const rem=(+t.settings.freeOver>0&&+t.settings.shipFee>0&&tot.sub>0)?t.settings.freeOver-tot.sub:0;""")
rep("""${rem>0?`<div class="note">Ücretsiz kargo için ${tl(rem)} daha ekleyin.</div>`:''}""","""<div class="note sm">${rem>0?`Ücretsiz kargo için <b>${tl(rem)}</b> daha ekleyin. `:''}${esc(shipLine(t))}.</div>""")
# totals
rep("""<div class="g"><span>Toplam</span><span>${tl(o.total)}</span></div></div>`}""","""<div class="g"><span>Toplam</span><span>${tl(o.total)}</span></div><small class="kdv" style="text-align:right">Tüm fiyatlara KDV dahildir.</small></div>`}""")
# admin order billing
rep("""<div class="box"><h4>${IC.doc} Fatura bilgisi</h4>${b.type==='kurumsal'?`<b>${esc(b.title)}</b><div class="sm">VKN/TCKN ${esc(b.vkn)} · ${esc(b.office)} V.D.</div><div class="sm mute">Kurumsal alıcı → e-Fatura</div>`:`<b>${esc(b.title)}</b><div class="sm mute">Bireysel alıcı → e-Arşiv fatura</div>`}</div>""",
"""<div class="box"><h4>${IC.doc} Fatura bilgileri</h4>${billHTML(o)}</div>""")
rep("""<b>Sayın ${esc(o.billing.title)}</b>${o.billing.type==='kurumsal'?`<div>${esc(o.billing.office)} V.D. · ${esc(o.billing.vkn)}</div>`:''}<div>${esc(o.address.adres)}, ${esc(o.address.ilce)} / ${esc(o.address.il)}</div>""",
"""<b>Sayın ${esc(o.billing.title)}</b>${o.billing.type==='kurumsal'?`<div>${esc(o.billing.office)} V.D. · VKN ${esc(o.billing.vkn)}</div>`:`<div>T.C. Kimlik No ${esc(o.billing.tckn||'11111111111')}</div>`}<div>${esc(billAddr(o))}</div>""")
rep("""${o.billing.vkn?' · '+esc(o.billing.vkn):''}""","""${o.billing.vkn?' · VKN '+esc(o.billing.vkn):o.billing.tckn?' · TCKN '+esc(o.billing.tckn):''}""",2)
# placeOrder
rep("""billing:fd.btype==='kurumsal'?{type:'kurumsal',title:fd.funvan.trim(),vkn:fd.fvkn.replace(/\\D/g,''),office:fd.fvd.trim()}:{type:'bireysel',title:fd.ad.trim()},""","""billing:mkBilling(fd),""")
# seeds
rep("""{type:'bireysel',title:name},""","""{type:'bireysel',title:name,tckn:genTckn()},""")
# customer order card
rep("""${o.invoice||o.status==='yeni'?`<div class="row">${o.invoice?""","""<details class="bdet"><summary class="sm">Fatura bilgileri · ${o.billing.type==='kurumsal'?'Kurumsal':'Bireysel'}</summary>${billHTML(o)}</details><div class="row"><button class="pbtn alt" data-act="ordpdf" data-c="1" data-v="${o.id}">${IC.doc.replace('class="ic"','class="ic" style="width:16px;vertical-align:-3px"')} Sipariş formu (PDF)</button>${o.invoice||o.status==='yeni'?`${o.invoice?""")
rep("""<button class="pbtn alt" data-act="ccancel" data-v="${o.id}">Siparişi iptal et</button>`:''}</div>`:''}</div>`}""","""<button class="pbtn alt" data-act="ccancel" data-v="${o.id}">Siparişi iptal et</button>`:''}`:''}</div></div>`}""")
# cinfo
rep("""<label class="f"><span>E-posta</span><input value="${esc(cu.email)}" disabled></label>${cf('pass',""","""<label class="f"><span>E-posta</span><input value="${esc(cu.email)}" disabled></label>${cf('idno','T.C. Kimlik No / VKN (giriş için)','text','','inputmode="numeric" maxlength="11"',cu.idno||'')}${cf('pass',""")
# CSS
css="""
/* v5 kare kartlar */
.sf .pc.sq{aspect-ratio:1/1;min-width:0}.sf .pc.sq .pim{flex:1 1 auto;min-height:0;display:block;overflow:hidden;background:var(--l2)}.sf .pc.sq .pim .pimg{width:100%;height:100%;aspect-ratio:auto;object-fit:cover;display:block}
.sf .pc.sq .pcb{flex:none;padding:9px 12px 11px;gap:1px}.sf .pc.sq .pn{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.35}.sf .pc.sq .pr{font-size:16px}.sf .pc.sq .old{font-size:12px}
.kdv{display:block;font-size:11px;line-height:1.3;color:#8a8f98;font-weight:500;letter-spacing:.01em}.hdr-center .pc .kdv{text-align:center}
.lay-mega .grid{grid-template-columns:repeat(auto-fill,minmax(185px,1fr))}.pc.tall .pimg{aspect-ratio:auto}.mos>.pc.sq:nth-child(6n+1){aspect-ratio:1/1}.lay-vertical .grid{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
.hs{grid-auto-columns:minmax(190px,calc((100% - 64px)/5))}.card-flat .pc.sq .pim{border-radius:var(--r)}
.b-o{background:#d23b2d;color:#fff}.b-l{background:#fff4e5;color:#a35400}
.pdfprev .pdfpg{width:100%;height:auto;display:block;box-shadow:0 4px 14px rgba(0,0,0,.15);background:#fff}
.kv.bk{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:0;font-size:14px}.kv.bk dt{color:var(--mut,#6b7280)}.kv.bk dd{margin:0;font-weight:600;overflow-wrap:anywhere}
.bdet{margin:4px 0}.bdet summary{cursor:pointer;color:var(--mut)}.bdet .kv{margin-top:8px}
.sec.bill .seg2 .opt{align-items:flex-start}.sf .ann .ic{display:inline-block}
@container (max-width:600px){.sf .pc.sq .pn{font-size:13px}.sf .pc.sq .pr{font-size:15px}.sf .pc.sq .pcb{padding:7px 9px 9px}}
"""
rep("</style><script>new MutationObserver",css+"</style><script>new MutationObserver")
open(P,'w',encoding='utf-8').write(s)
print('ok',len(s))
