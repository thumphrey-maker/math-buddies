const C='math-buddies-v26',F=['images/beach.webp','images/sea.webp','images/autumn.webp','images/jungle.webp','images/snow.webp','images/space.webp','images/candy.webp','images/numland.webp','images/map-meadow.webp','images/map-beach.webp','images/map-snow.webp','images/map-space.webp','images/faces.webp','images/pets.webp','images/friends.webp','images/homes.webp','story.css','images/meadow.webp','images/icons.webp','./','index.html','math.js','read.js','teach.js','art.js','game.js','manifest.json','icon-180.png','icon-512.png','fonts/baloo2-latin.woff2','fonts/baloo2-latin-ext.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});

self.addEventListener('message', e => {
 if (e.data === 'version') e.source.postMessage({appVersion:Number(C.split('-v').pop())});
});
