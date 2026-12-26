/* ===== v13 çekirdek: Supabase yapılandırması (betiğin en başında) ===== */
const DEMO=/[?&]demo=1(&|$)/.test(location.search);
const SBC=(()=>{if(DEMO)return {key:'',url:''};let c=Object.assign({},window.EDK_SUPABASE||{});try{const l=JSON.parse(localStorage.getItem('edk_sb_cfg')||'null');if(l&&l.url&&l.key&&!(c.url&&c.key))c=l}catch(e){}c.url=String(c.url||'').trim();{const m=c.url.match(/^(https?:\/\/[^\/?#]+)/i),d=c.url.match(/dashboard\/project\/([a-z0-9]{10,})/i);if(d)c.url='https://'+d[1]+'.supabase.co';else if(/^[a-z0-9]{15,30}$/i.test(c.url))c.url='https://'+c.url+'.supabase.co';else c.url=m?m[1]:''}c.key=String(c.key||'').trim();return c})();
const sbOn=()=>!!(SBC.url&&SBC.key);
const _fh=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(36)};
const ADMIN_H=window.EDK_ADMIN_PATH?_fh(String(window.EDK_ADMIN_PATH).replace(/^[#/]+/,'')):'618yhk';
function yr(p){return p.y||p.m*10}
