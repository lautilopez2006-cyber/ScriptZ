import{aP as m,t as o,q as u,O as h,av as f}from"./index-C8JmcvDG.js";import{e as n}from"./xml-Ri-IdqeA.js";const g="https://lautilopez2006-cyber.github.io/ScriptZ/app/",$="#leer=";function x(e){let a="";for(let t=0;t<e.length;t+=32768)a+=String.fromCharCode(...e.subarray(t,t+32768));return btoa(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function b(e){const a=atob(e.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((e.length+3)%4)),t=new Uint8Array(a.length);for(let r=0;r<a.length;r++)t[r]=a.charCodeAt(r);return t}async function d(e,a){const t=new Response(new Blob([e]).stream().pipeThrough(a));return new Uint8Array(await t.arrayBuffer())}function v(e,a,t){const r=m(e),i=r.blocks.filter(s=>s.type!=="note"&&!s.sug&&(!t||t.has(s.id))).map(s=>({id:s.id,type:s.type,text:s.text,...s.marks?.length?{marks:s.marks.filter(c=>["b","i","u","x"].includes(c.k))}:{},...s.dual?{dual:s.dual}:{},...s.num?{num:s.num}:{}})),l=Object.fromEntries(Object.entries(r.characters).map(([s,c])=>[s,{...c,actor:"",castNumber:void 0}]));return{...r,blocks:i,comments:{},research:{},suggestions:{},drafts:{},translation:null,characters:l,logline:a.logline,synopsis:a.synopsis,breakdown:{elements:{}},schedule:{order:[],days:{}},callSheets:{}}}async function k(e){const a=new TextEncoder().encode(JSON.stringify(e));return x(await d(a,new CompressionStream("deflate-raw")))}async function S(e){const a=await d(b(e),new DecompressionStream("deflate-raw")),t=JSON.parse(new TextDecoder().decode(a));if(t.v!==1||!t.project?.blocks)throw new Error("bad-share");return t}function C(){return typeof location<"u"&&/^https?:$/.test(location.protocol)&&!/localhost|127\.0\.0\.1/.test(location.host)?location.origin+location.pathname:g}function P(e,a){const t=u(e.blocks).length,r=h(e.blocks);return{pages:a,scenes:t,characters:r.length,words:f(e),cast:r.slice(0,8)}}function j(e,a,t,r){const i=/<body[^>]*>([\s\S]*)<\/body>/i.exec(t)?.[1]??"",l=/<style[^>]*>([\s\S]*?)<\/style>/i.exec(t)?.[1]??"",s=e.titlePage.authors||e.author,c=r.cast.map(p=>`<li><b>${n(p.name)}</b>${e.characters[p.name]?.bio?`<span>${n(e.characters[p.name].bio)}</span>`:""}</li>`).join("");return`<!doctype html><html lang="${e.locale.slice(0,2)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${n(e.title)}</title>
<style>
:root{--ink:#151b2b;--muted:#6a7389;--accent:#3247c9;--bg:#eceef3}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,'Segoe UI',sans-serif}
.pitch{max-width:860px;margin:0 auto;padding:64px 24px 24px}
.k{font:700 12px system-ui;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}
h1{font:700 clamp(36px,7vw,64px)/1.02 'Courier Prime','Courier New',monospace;letter-spacing:-.03em;margin:10px 0 6px;text-transform:uppercase}
.by{color:var(--muted);margin:0 0 26px}
.logline{font:400 clamp(19px,2.6vw,24px)/1.45 'Courier Prime','Courier New',monospace;border-left:4px solid var(--accent);padding:4px 0 4px 18px;margin:0 0 28px}
.stats{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:28px}.stats span{background:#fff;border-radius:12px;padding:10px 14px;font-size:13px;color:var(--muted)}.stats b{display:block;font:700 22px 'Courier Prime',monospace;color:var(--ink)}
h2{font:700 13px system-ui;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:30px 0 10px}
.syn{white-space:pre-wrap}.cast{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}.cast li{background:#fff;border-radius:12px;padding:12px 14px}.cast b{display:block;font-family:'Courier Prime',monospace}.cast span{font-size:14px;color:var(--muted)}
.contact{white-space:pre-wrap;background:#fff;border-radius:12px;padding:14px 16px}
.script{padding:24px 0 80px}
.made{text-align:center;color:var(--muted);font-size:13px;padding:24px}
${l}
</style></head><body>
<header class="pitch"><span class="k">${n(a.genre||"")}</span><h1>${n(e.title)}</h1>${s?`<p class="by">${n(s)}</p>`:""}
${a.logline?`<p class="logline">${n(a.logline)}</p>`:""}
<div class="stats"><span><b>${r.pages}</b>${n(o("sh.st.pages"))}</span><span><b>${r.scenes}</b>${n(o("sh.st.scenes"))}</span><span><b>${r.characters}</b>${n(o("sh.st.chars"))}</span></div>
${a.synopsis?`<h2>${n(o("sh.synopsis"))}</h2><div class="syn">${n(a.synopsis)}</div>`:""}
${c?`<h2>${n(o("sh.cast"))}</h2><ul class="cast">${c}</ul>`:""}
${a.contact?`<h2>${n(o("sh.contact"))}</h2><div class="contact">${n(a.contact)}</div>`:""}
</header>
<main class="script">${i}</main>
<p class="made">${n(o("sh.madeWith"))}</p>
</body></html>`}export{$ as H,v as a,C as b,j as c,S as d,k as e,P as s};
