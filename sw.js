const prefix=self.registration.scope+'water-',cache=prefix+'15-teachings'
const files=['./','./still-life.html','./still-life.js','./still-life.css','./boards.js','./mechanisms.js','./miniatures.js','./index.html','./app.js','./today.js','./practice.js','./reflections.js','./history.js','./tend.js','./returning.js','./garden.js','./journal.js','./wisdom.js','./retreat.js','./readings.js','./style.css','./icon.png','./lake.webp','./tea-house.webp','./manifest.webmanifest'].map(p=>new URL(p,self.registration.scope).href)
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(files.includes(e.request.url))e.respondWith(caches.open(cache).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}
