/* Newest version when there is internet, last saved version when there is none or it is slow. */
const C='sienna-1',F=['./','open.js','keys.json','trip.bin','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sienna-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(registration.scope))return;
 const key=r.mode==='navigate'?registration.scope:u.origin+u.pathname;
 e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(key);
  const net=fetch(r.mode==='navigate'?new Request(key,{cache:'no-cache'}):new Request(r,{cache:'no-cache'})).then(async n=>{if(n.ok)await c.put(key,n.clone());return n});
  e.waitUntil(net.catch(()=>{}));
  if(!old||r.cache==='reload')return net; /* pull to refresh waits for the network */
  if(!u.pathname.endsWith('trip.bin')&&!u.pathname.endsWith('keys.json'))return old; /* the shell opens at once and refreshes behind */
  return Promise.race([net.then(n=>n.ok?n:old).catch(()=>old),new Promise(ok=>setTimeout(ok,2500,old))])})())});
