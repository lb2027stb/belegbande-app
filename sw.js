'use strict';
// Each release precaches just the game. The new worker takes over once all required assets are cached.
const CACHE='belegbande-app-20261213-v3-1';
const ASSETS=[
  './','./index.html','./nacht.css','./nacht.js','./nacht.webp','./tatort.webp','./zeugen.webp','./morgen.webp','./nacht.png','./tatort.png','./archiv.png','./tonband.mp3','./nachtmusik.mp3','./spiel.js','./faelle.js','./app.js','./app.css',
  './manifest.webmanifest','./cover.webp','./plakat.webp',
  './BebasNeue_400Regular.ttf','./DMMono_400Regular.ttf','./Caveat_400Regular.ttf',
  './DMSans_400Regular.ttf','./DMSans_700Bold.ttf',
  './icon-64.png','./icon-180.png','./icon-192.png','./icon-512.png',
  './fall-1.png','./fall-2.png','./fall-3.png'
];
self.addEventListener('install', e => e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(ASSETS.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('belegbande-app-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  const asset=ASSETS.find(path=>new URL(path,self.registration.scope).pathname===url.pathname);
  if(!asset)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(new URL(asset,self.registration.scope).href);
    // Keep each offline resource inside the current version.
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
