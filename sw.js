/* マップ配置ツール：オフラインでも開けるように、ページと部品をこの端末にとっておく */
const V='tkool-map-v2';
const FB='10.12.2';
const CORE=['./',`https://www.gstatic.com/firebasejs/${FB}/firebase-app-compat.js`,`https://www.gstatic.com/firebasejs/${FB}/firebase-database-compat.js`,`https://www.gstatic.com/firebasejs/${FB}/firebase-auth-compat.js`];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(/firebasedatabase\.app$|firebaseio\.com$/.test(u.hostname))return;           // データの通信はそのまま
 if(r.mode==='navigate'||u.href===new URL('./',self.registration.scope).href){e.respondWith(page(r));return}
 if(/(^|\.)gstatic\.com$|(^|\.)jsdelivr\.net$|^fonts\.googleapis\.com$/.test(u.hostname))e.respondWith(lib(r));
});
async function page(r){                     // ページ：新しい版を優先。つながらなければとっておいた版
 const c=await caches.open(V);
 try{const res=await Promise.race([fetch(r),new Promise((_,ng)=>setTimeout(()=>ng(new Error('timeout')),6000))]);
  if(res.ok)await c.put('./',res.clone());return res}
 catch(e){return(await c.match('./'))||Response.error()}}
async function lib(r){                      // ライブラリ・フォント：とっておいた物を優先
 const c=await caches.open(V),m=await c.match(r);if(m)return m;
 const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone()).catch(()=>{});return res}
