const C='qard-v5';
const ASSETS=['./','index.html','app.css','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','drive-backup.gs',
 'vendor/cairo/cairo.css','vendor/cairo/cairo-arabic-400-normal.woff2','vendor/cairo/cairo-arabic-600-normal.woff2','vendor/cairo/cairo-arabic-700-normal.woff2','vendor/cairo/cairo-arabic-900-normal.woff2',
 'vendor/cairo/cairo-latin-400-normal.woff2','vendor/cairo/cairo-latin-600-normal.woff2','vendor/cairo/cairo-latin-700-normal.woff2','vendor/cairo/cairo-latin-900-normal.woff2',
 'vendor/fontawesome/css/all.min.css','vendor/fontawesome/webfonts/fa-solid-900.woff2','vendor/fontawesome/webfonts/fa-regular-400.woff2','vendor/fontawesome/webfonts/fa-brands-400.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(ASSETS.map(a=>c.add(a).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 // الخطوط والمكتبات: من الكاش أولاً — باقي الملفات: من الشبكة أولاً مع الرجوع للكاش بدون إنترنت
 if(u.pathname.includes('/vendor/')){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res})));return}
 e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html')||caches.match('./'))))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>cs.length?cs[0].focus():self.clients.openWindow('./')))});
