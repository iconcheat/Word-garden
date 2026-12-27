// Cache only app shell and assets, never user vocabulary or scores.
const CACHE='word-garden-v10';
const SHELL=['./','./index.html','./style.css','./app.js','./style.css?v=5.1','./app.js?v=5.1','./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png','./assets/nunito.ttf','./assets/garden-music.mp3','./assets/correct.mp3','./assets/wrong.mp3','./assets/rush.mp3','./assets/abc.mp3','./assets/lesson.mp3'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('word-garden-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 if(request.mode==='navigate'){
  event.respondWith((async()=>{try{const res=await fetch(request,{cache:'no-store'});if(res.ok){const cache=await caches.open(CACHE);await cache.put('./index.html',res.clone())}return res}catch{return await caches.match('./index.html')||Response.error()}})());return;
 }
 const code=/\/(app\.js|style\.css)$/.test(url.pathname);
 if(code){event.respondWith((async()=>{try{const res=await fetch(request,{cache:'no-store'});if(res.ok){const cache=await caches.open(CACHE);await cache.put(request,res.clone())}return res}catch{return await caches.match(request)||Response.error()}})());return}
 event.respondWith(caches.match(request).then(hit=>hit||fetch(request)));
});
