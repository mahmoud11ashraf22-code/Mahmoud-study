const CACHE='ms-v18';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','v3.css','v3.js','tutor.js','extras.js','plus.js'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  e.respondWith(
    fetch(e.request,{cache:'no-cache'}).then(r=>{
      if(r&&r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}
      const ct=(r.headers.get('content-type')||'');
      if(e.request.mode==='navigate'&&ct.indexOf('text/html')>-1){
        return r.clone().text().then(html=>{
          if(html.indexOf('/navguard.js')>-1) return r;
          const inj=html.replace(/<\/body>/i,'<script src="/navguard.js?v=3"></script><script src="/exam-player.js?v=5"></script><script src="/homeclean.js?v=1"></script></body>');
          return new Response(inj,{status:r.status,statusText:r.statusText,headers:r.headers});
        }).catch(()=>r);
      }
      return r;
    }).catch(()=>caches.match(e.request).then(m=>m||caches.match('index.html')))
  );
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if('focus' in c)return c.focus();}
    return clients.openWindow('./');
  }));
});
