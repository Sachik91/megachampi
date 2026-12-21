// Service worker : cache d'abord (hors ligne). Change V à chaque mise à jour du jeu.
const V='mc-v1',F=['./','index.html','style.css','manifest.webmanifest','js/config.js','js/gl.js','js/input.js','js/audio.js','js/save.js','js/main.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
