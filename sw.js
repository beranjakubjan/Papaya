const C='papaya-28f11c43a5';
const FILES=['./', 'index.html', 'manifest.webmanifest', 'fonts.css', 'fonts/figtree-latin-400-normal.woff2', 'fonts/figtree-latin-500-normal.woff2', 'fonts/figtree-latin-600-normal.woff2', 'fonts/figtree-latin-700-normal.woff2', 'fonts/figtree-latin-800-normal.woff2', 'fonts/figtree-latin-ext-400-normal.woff2', 'fonts/figtree-latin-ext-500-normal.woff2', 'fonts/figtree-latin-ext-600-normal.woff2', 'fonts/figtree-latin-ext-700-normal.woff2', 'fonts/figtree-latin-ext-800-normal.woff2', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()).then(()=>self.clients.matchAll()).then(cs=>cs.forEach(c=>c.postMessage('papaya-ready'))))});
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==location.origin)return;
  if(req.mode==='navigate'){
    // stránka: z paměti telefonu hned, na pozadí se stáhne novější verze
    e.respondWith(caches.open(C).then(async c=>{
      const hit=(await c.match('index.html'))||(await c.match('./'));
      const net=fetch(req).then(r=>{if(r&&r.ok)c.put('index.html',r.clone());return r}).catch(()=>null);
      return hit||(await net)||new Response('<h1>Papaya</h1><p>Otevři aplikaci jednou s internetem, pak poběží i offline.</p>',{headers:{'Content-Type':'text/html;charset=utf-8'}});
    }));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>{
    const net=fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
