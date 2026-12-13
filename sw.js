'use strict';
// Each release precaches just the game. The new worker takes over once all required assets are cached.
const CACHE='belegbande-app-20261213-v3-5';
const ASSETS=[
  './simba-himmel.webp', './simba-icon.png', './simba-lied.webp', './simba-mini.webp', './simba-nah.webp', './simba-reise.webp', './simba-sprung.webp', './simba-traum.webp', './simba.css', './simba.html', './simba.jpg', './simba.js', './sternenlied.mp3',
  './spiel.html','./belegbande.webmanifest','./nacht.css','./nacht.js','./nacht.webp','./tatort.webp','./zeugen.webp','./morgen.webp','./nacht.png','./tatort.png','./archiv.png','./tonband.mp3','./nachtmusik.mp3','./spiel.js','./faelle.js','./app.js','./app.css',
  './manifest.webmanifest','./cover.webp','./plakat.webp',
  './BebasNeue_400Regular.ttf','./DMMono_400Regular.ttf','./Caveat_400Regular.ttf',
  './DMSans_400Regular.ttf','./DMSans_700Bold.ttf',
  './icon-64.png','./icon-180.png','./icon-192.png','./icon-512.png',
  './fall-1.png','./fall-2.png','./fall-3.png'
];
const pathFor=file=>new URL(file,self.registration.scope);
const pages=['./','./index.html','./spiel.html'].map(route=>pathFor(route).pathname);
const entry=pathFor('./spiel.html').href;

self.addEventListener('install', e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Cache a complete game before replacing the previous offline version.
  await cache.addAll(ASSETS.map(file=>new Request(pathFor(file),{cache:'reload'})));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  const migrate=keys.includes('belegbande-app-20261213-v2-1');
  await self.clients.claim();
  await Promise.all(keys.filter(k=>/^belegbande-app-20261213-v\d+-\d+$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)));
  // V2 had no update event handler. Only migrate the original unqualified home URL once.
  if(migrate){
    const windows=await self.clients.matchAll({type:'window'});
    for(const w of windows){
      if(w.url===self.registration.scope && w.visibilityState==='visible' && w.navigate)
        w.navigate(entry).catch(()=>{});
    }
  }
})()));

async function currentPage(target=entry){
  const cache=await caches.open(CACHE);
  const local=await cache.match(target);
  const abort=new AbortController();
  const timer=local ? setTimeout(()=>abort.abort(),3500) : null;
  try{
    const response=await fetch(target,{cache:'no-store',signal:abort.signal});
    if(response.ok && !response.redirected && response.headers.get('content-type')?.includes('text/html')){
      const body=await response.clone().text();
      if(body.includes('data-version=') && body.includes('</html>')){
        await cache.put(target,response.clone()).catch(()=>{});
        return response;
      }
    }
    return local||response;
  }catch(err){
    if(local)return local;
    throw err;
  }finally{if(timer)clearTimeout(timer)}
}
self.addEventListener('fetch', e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  if(e.request.mode==='navigate' && pages.includes(url.pathname)){
    e.respondWith(currentPage());return;
  }
  if(e.request.mode==='navigate' && url.pathname===pathFor('./simba.html').pathname){
    e.respondWith(currentPage(pathFor('./simba.html').href));return;
  }
  const asset=ASSETS.find(path=>pathFor(path).pathname===url.pathname);
  if(!asset)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(pathFor(asset).href);
    if(!cached)return fetch(e.request);
    const range=e.request.headers.get('range');
    if(range&&url.pathname.endsWith('.mp3')){
      const m=/^bytes=(\d+)-(\d*)$/.exec(range);
      if(!m)return fetch(e.request);
      const data=await cached.arrayBuffer(),start=+m[1],end=m[2]?Math.min(+m[2],data.byteLength-1):data.byteLength-1;
      if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+data.byteLength}});
      return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+data.byteLength}});
    }
    return cached;
  })());
});
