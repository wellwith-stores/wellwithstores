/* Wellwith portal: keeps the page (and the login video) on the device so it opens fast and even with no internet.
   Never touches the Google Sheet requests; your data is not stored here. */
const C='wellwith-page-v1',V='wellwith-media-v1';
const home=()=>new URL('./',self.registration.scope).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>fetch(home(),{cache:'no-store'}).then(r=>{if(r.ok)return c.put(home(),r)})).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{const k=await caches.keys();await Promise.all(k.filter(x=>x!==C&&x!==V).map(x=>caches.delete(x)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  const p=u.pathname,sc=new URL(self.registration.scope).pathname;
  if(r.mode==='navigate'||p===sc||p===sc+'index.html'){e.respondWith(page());return}
  if(p.endsWith('.mp4')){e.respondWith(media(r));return}});
async function page(){const c=await caches.open(C);
  const net=fetch(home(),{cache:'no-store'}).then(r=>{if(r.ok)c.put(home(),r.clone());return r});
  const old=await c.match(home());
  if(!old)return net.catch(()=>new Response('<h3 style="font-family:sans-serif">No internet. Open the portal once with internet first.</h3>',{headers:{'Content-Type':'text/html'}}));
  // newest page if GitHub answers within 2.5 s, otherwise the copy on this device (instant, works offline)
  return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),2500))])}
async function media(r){const c=await caches.open(V),key=new URL(r.url).pathname;let m=await c.match(key);
  if(!m){try{const f=await fetch(r.url,{cache:'no-store'});if(!f.ok)return f;await c.put(key,f.clone());m=f}catch(e){return new Response('',{status:404})}}
  const rg=r.headers.get('range');if(!rg)return m;
  const b=await m.clone().blob(),x=/bytes=(\d*)-(\d*)/.exec(rg)||[],st=+x[1]||0,en=x[2]?Math.min(+x[2],b.size-1):b.size-1;
  return new Response(b.slice(st,en+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':`bytes ${st}-${en}/${b.size}`,'Content-Length':String(en-st+1),'Accept-Ranges':'bytes'}})}
