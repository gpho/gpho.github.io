// Cache only the app shell here. Encrypted book files are cached by the app on demand.
const SHELL='story-reader-shell-v4';
const FILES=['./','index.html','config.js','app.js?v=4','icon.png','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('story-reader-shell-')&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;const rel=u.href.slice(self.registration.scope.length);if(!FILES.includes(rel)&&e.request.mode!=='navigate')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(SHELL).then(c=>c.put(e.request,copy)).catch(()=>{});}return r;}).catch(async()=>{const c=await caches.open(SHELL);return await c.match(e.request)||await c.match('./')||Response.error();}));});
