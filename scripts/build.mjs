// Node.js 22+, no credentials or dependencies. Only the public API is queried.
import {mkdir,writeFile,copyFile,readdir} from 'node:fs/promises';
const descriptions={
  "termwrap": [
    "termwrap",
    "Windows向け SSH / Telnet 対話セッション操作ラッパー。",
    "Windows wrapper for persistent interactive SSH and Telnet sessions."
  ],
  "esp32_tiny_synth": [
    "ESP32 Tiny MIDI Synthesizer",
    "ESP32でMIDIをPCM合成しBluetooth A2DPへ送信するプレイヤー。",
    "ESP32 MIDI synthesizer and Bluetooth A2DP player."
  ],
  "jev-adblocker": [
    "Jev Ad Blocker",
    "Chrome Manifest V3対応の広告ブロッカー。",
    "Chrome Manifest V3 ad blocker."
  ],
  "fortigate-adguard-filter": [
    "AdGuard DNS filter for FortiGate",
    "AdGuard DNS filterをFortiGateの外部ドメインフィードに変換。",
    "Converts AdGuard DNS filter into a FortiGate external domain feed."
  ],
  "cisco-silicon-architecture": [
    "Cisco Silicon Architecture Reference",
    "Cisco製品のASIC、CPU、開発コード、転送アーキテクチャの非公式技術資料。",
    "Independent reference for Cisco ASICs, CPUs, codenames and forwarding architectures. Not affiliated with Cisco."
  ]
};
function render(repos, descriptions) {
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const origin="https://taruo.github.io/";
 const filtered=repos.filter(r=>r.visibility==="public"&&r.private===false&&r.name!=="taruo.github.io"&&/^[a-zA-Z0-9_.-]+$/.test(r.name)).sort((a,b)=>a.name.localeCompare(b.name));
 const cards=filtered.map(r=>{const d=descriptions[r.name]??[r.name,r.description??"",""];const gh="https://github.com/taruo/"+encodeURIComponent(r.name);const page=origin+encodeURIComponent(r.name)+"/";return `<article><h2>${esc(d[0])}</h2><p>${esc(d[1])}</p>${d[2]?`<p lang="en" class="en">${esc(d[2])}</p>`:""}<div class="links">${r.pagesVerified?`<a class="primary" href="${page}">公開ページ / Website</a>`:""}<a href="${gh}">GitHub / Source</a>${r.archived?'<span>Archived</span>':""}</div></article>`}).join("\n");
 const urls=[origin,...filtered.filter(r=>r.pagesVerified).map(r=>origin+encodeURIComponent(r.name)+"/")];
 return {"index.html":`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>taruo | Public Projects & Technical References</title><meta name="description" content="taruoの公開技術プロジェクト。Cisco ASIC、ネットワーク、ESP32、DNSフィルタ、開発ツール。Public technical projects and references."><link rel="canonical" href="${origin}"><meta property="og:title" content="taruo | Public Projects"><meta property="og:description" content="Public technical projects and references."><meta property="og:url" content="${origin}"><meta property="og:type" content="website"><style>
:root{color-scheme:light dark;--bg:#eef3f7;--card:#fff;--fg:#172c40;--muted:#536579;--line:#d7e0e8;--accent:#12628b}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.65 system-ui,sans-serif}header{background:#142c43;color:#fff;padding:48px 24px 38px}header div,main,footer{max-width:1000px;margin:auto}header p{color:#d0deea}header a{color:#bde6ff}h1{font-size:clamp(30px,5vw,48px);line-height:1.2;margin:10px 0}main{padding:24px 20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px}article{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:20px}h2{font-size:20px;line-height:1.35;margin:0 0 10px;overflow-wrap:anywhere}p{margin:8px 0}.en,footer{color:var(--muted);font-size:14px}.links{display:flex;gap:14px;flex-wrap:wrap;margin-top:18px}a{color:var(--accent)}.primary{font-weight:650}footer{padding:10px 20px 36px}@media(prefers-color-scheme:dark){:root{--bg:#101a24;--card:#192838;--fg:#e4eef7;--muted:#a7b8c9;--line:#33485a;--accent:#85cbf3}}
</style></head><body><header><div><small>PUBLIC PROJECT DIRECTORY</small><h1>taruo — Public Projects</h1><p>公開技術資料・ソフトウェアの一覧 / Public technical references and software.</p><a href="https://github.com/taruo">GitHub profile</a></div></header><main>${cards}</main><footer>Public repositories only. <a href="/sitemap.xml">XML sitemap</a></footer></body></html>\n`,
 "sitemap.xml":`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`  <url><loc>${esc(u)}</loc></url>`).join("\n")}\n</urlset>\n`,
 "robots.txt":`User-agent: *\nAllow: /\nSitemap: ${origin}sitemap.xml\n`};
}
const output=process.argv[2]??'_site';
const repos=[];
for(let n=1;;n++){
 const res=await fetch('https://api.github.com/users/taruo/repos?type=owner&per_page=100&page='+n,{headers:{Accept:'application/vnd.github+json','User-Agent':'taruo-public-project-directory'},signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw Error('Public repository API returned '+res.status);
 const batch=await res.json();if(!Array.isArray(batch))throw Error('Invalid repository API response');
 for(const r of batch)if(r.private===false&&r.visibility==='public'&&r.owner?.login==='taruo'&&r.name!=='taruo.github.io'&&/^[a-zA-Z0-9_.-]+$/.test(r.name))repos.push(r);
 if(batch.length<100)break;
}
for(const r of repos){
 r.pagesVerified=false;
 if(r.has_pages!==true)continue;
 const url='https://taruo.github.io/'+encodeURIComponent(r.name)+'/';
 const res=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(30000)});
 if(res.status>=500||res.status===429||res.status===403)throw Error('Transient Pages check failure: '+res.status);
 r.pagesVerified=res.status===200&&/text\\/html/i.test(res.headers.get('content-type')??'')&&!/noindex/i.test(res.headers.get('x-robots-tag')??'');
 if(r.pagesVerified){const html=await res.text(); if(/<meta\\b[^>]*name\\s*=\\s*["']?(?:robots|googlebot)["']?[^>]*content\\s*=\\s*["'][^"']*noindex/i.test(html)||/<meta\\b[^>]*content\\s*=\\s*["'][^"']*noindex[^"']*["'][^>]*name\\s*=\\s*["']?(?:robots|googlebot)/i.test(html))r.pagesVerified=false;}else await res.body?.cancel();
}
await mkdir(output,{recursive:true});
for(const [name,data] of Object.entries(render(repos,descriptions)))await writeFile(output+'/'+name,data);
for(const name of await readdir('.'))if(/^google[0-9a-f]+\\.html$/.test(name))await copyFile(name,output+'/'+name);
console.log('Generated directory with '+repos.length+' public projects and '+repos.filter(r=>r.pagesVerified).length+' verified Pages roots.');
