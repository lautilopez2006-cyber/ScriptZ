import{aP as s}from"./index-C8JmcvDG.js";const c=r=>!!r.text.trim()&&r.type!=="page"&&!r.sug,d=new Set(["character"]);function f(r){const e=r.translation;let a=0,o=0,n=0;for(const t of r.blocks){if(!c(t)||d.has(t.type))continue;a++;const l=e?.blocks[t.id];l?.text.trim()&&(o++,l.src!==t.text&&n++)}return{total:a,done:o,stale:n}}const p={en:"en",es:"es-LA","es-ES":"es-ES",pt:"pt-BR"};function h(r){const e=s(r),a=e.translation;if(!a)return e;const o=e.blocks.map(n=>{const t=a.blocks[n.id];return t&&t.text.trim()?{...n,text:t.text,marks:void 0,alts:void 0}:n});return{...e,blocks:o,locale:p[a.lang]??e.locale,title:e.title?`${e.title} (${a.lang.toUpperCase()})`:e.title}}const i=r=>r.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");function m(r,e){const a=s(r),o=a.translation,n=a.blocks.filter(t=>t.text.trim()&&t.type!=="page").map(t=>{const l=o?.blocks[t.id]?.text??"";return`<tr class="${"t-"+t.type}"><td>${i(t.text)}</td><td>${i(l||(d.has(t.type)?t.text:""))}</td></tr>`}).join(`
`);return`<!doctype html><html lang="${o?.lang??"en"}"><head><meta charset="utf-8"><title>${i(a.title)}</title><style>
@page { size: ${a.page.paper==="a4"?"A4":"letter"} landscape; margin: 0.7in; }
body { font: 11pt/1.35 'Courier Prime', 'Courier New', monospace; color: #111; margin: 0 auto; max-width: 11in; }
h1 { font-size: 13pt; text-align: center; text-decoration: underline; }
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
th { text-align: left; font-size: 9pt; border-bottom: 1px solid #999; padding: 4px 8px; }
td { vertical-align: top; padding: 3px 8px; white-space: pre-wrap; }
td + td { border-left: 1px solid #ddd; }
tr.t-scene td { font-weight: bold; text-transform: uppercase; padding-top: 14px; }
tr.t-character td { padding-left: 30%; text-transform: uppercase; }
tr.t-parenthetical td { padding-left: 22%; }
tr.t-dialogue td { padding-left: 12%; padding-right: 8%; }
tr.t-transition td { text-align: right; text-transform: uppercase; }
tr { break-inside: avoid; }
</style></head><body><h1>${i(a.title)}</h1><table><thead><tr><th>${i(e.original)}</th><th>${i(e.translation)} (${i((o?.lang??"").toUpperCase())})</th></tr></thead><tbody>
${n}
</tbody></table></body></html>`}export{h as a,m as b,c as i,f as t};
