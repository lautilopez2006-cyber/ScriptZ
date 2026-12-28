import{aQ as p,g as u}from"./index-C8JmcvDG.js";async function d(e){const t=u().settings.ai;if(!t.enabled)throw new Error("AI disabled");if(t.provider==="anthropic"){if(!t.apiKey)throw new Error("API key missing");const i=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":t.apiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:t.model||"claude-haiku-5-5",max_tokens:e.maxTokens??1500,system:e.system,messages:[{role:"user",content:e.user}]})}),h=await i.json().catch(()=>({}));if(!i.ok)throw new Error(h.error?.message??"HTTP "+i.status);return(h.content??[]).filter(c=>c.type==="text").map(c=>c.text??"").join(`
`).trim()}const s=t.baseUrl.replace(/\/+$/,""),n=await fetch(s+"/chat/completions",{method:"POST",headers:{"content-type":"application/json",...t.apiKey?{authorization:"Bearer "+t.apiKey}:{}},body:JSON.stringify({model:t.model,max_tokens:e.maxTokens??1500,messages:[{role:"system",content:e.system},{role:"user",content:e.user}]})}),o=await n.json().catch(()=>({}));if(!n.ok)throw new Error(typeof o.error=="string"?o.error:o.error?.message??"HTTP "+n.status);return(o.choices?.[0]?.message?.content??"").trim()}async function w(){if(!await d({system:"Reply with the single word OK.",user:"ping",maxTokens:10}))throw new Error("empty response")}const m=12e4;function l(e){const t=p(e.blocks.filter(s=>s.type!=="note"));return t.length>m?{text:t.slice(0,m),truncated:!0}:{text:t,truncated:!1}}function r(e){return e.startsWith("en")?"English":e.startsWith("pt")?"Portuguese":"Spanish"}const a="You are a seasoned script editor helping a screenwriter. Be concrete, concise and respectful of the writer's voice. Never invent facts that contradict the script.",g={logline:e=>({system:a,user:`Write 3 alternative loglines (one sentence each, max 35 words) and then a one-paragraph synopsis for this script. Answer in ${r(e.locale)}. Format exactly:
LOGLINES:
1. …
2. …
3. …
SYNOPSIS:
…

SCRIPT:
${l(e).text}`}),summaries:(e,t)=>({system:a,user:`For each scene below write a one-line summary (max 20 words) in ${r(e.locale)}. Reply ONLY with lines in the form "<scene number>: <summary>".

${t.map(s=>`### ${s.label}. ${s.heading}
${s.text}`).join(`

`)}`,maxTokens:3e3}),continuity:e=>({system:a,user:`Review this script for continuity problems: character names spelled differently, timeline contradictions (day/night, ages, dates), objects or wounds that appear/disappear, characters in two places at once, and unanswered setups. List each issue with its scene heading and a short suggestion. Answer in ${r(e.locale)}. If there are none, say so.

SCRIPT:
${l(e).text}`,maxTokens:2500}),rewrite:(e,t,s,n)=>({system:a+" Return only the rewritten text, with no preamble, quotes or explanations, keeping the same screenplay element structure.",user:`Context (surrounding scene):
${n}

Rewrite this passage — ${s||"tighten it and make the dialogue sharper"} — in ${r(e.locale)}:
${t}`,maxTokens:1200}),ask:(e,t)=>({system:a,user:`${t}

Answer in ${r(e.locale)}.

SCRIPT:
${l(e).text}`,maxTokens:2e3})};export{g as PROMPTS,d as askAi,r as langName,l as scriptForAi,w as testAi};
