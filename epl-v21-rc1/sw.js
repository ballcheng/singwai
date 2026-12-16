'use strict';
// PROD-only, network-only navigation. Never cache authenticated HTML, API responses or data.
const scopePath=new URL(self.registration.scope).pathname;
function isAppNavigation(r){const u=new URL(r.url);return r.method==='GET'&&r.mode==='navigate'&&u.origin===self.location.origin&&(u.pathname===scopePath||u.pathname===scopePath+'index.html')}
const offlineHtml='<!doctype html><html lang="zh-HK"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>聲威估波王 · 離線</title><style>body{font:16px system-ui,sans-serif;background:#f3f5f6;color:#20313c;text-align:center;padding:48px 24px}h1{font-size:26px}p{line-height:1.6}button{font:inherit;background:#39734e;color:white;padding:12px 24px;border:0;border-radius:10px}@media(prefers-color-scheme:dark){body{background:#101820;color:#edf2f5}}</style><h1>聲威估波王</h1><h2>暫時未能連線</h2><p>請連接網絡後重新開啟。離線期間不會載入或儲存任何心水。</p><button onclick="location.reload()">重新連線</button></html>';
self.addEventListener('install',()=>{self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(self.clients.claim())});
self.addEventListener('fetch',event=>{
 if(!isAppNavigation(event.request))return;
 event.respondWith(fetch(event.request,{cache:'no-store'}).catch(()=>new Response(offlineHtml,{status:503,headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}})));
});
