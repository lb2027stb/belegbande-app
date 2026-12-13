'use strict';
// Each release precaches just the game. A new release takes over after the old windows close.
const CACHE='belegbande-app-20261213-v2-1';
const ASSETS=[
  './','./index.html','./spiel.js','./faelle.js','./app.js','./app.css',
  './manifest.webmanifest','./cover.webp','./plakat.webp',
  './BebasNeue_400Regular.ttf','./DMMono_400Regular.ttf','./Caveat_400Regular.ttf',
  './DMSans_400Regular.ttf','./DMSans_700Bold.ttf',
  './icon-64.png','./icon-180.png','./icon-192.png','./icon-512.png',
  './fall-1.png','./fall-2.png','./fall-3.png'
];
self.addEventListener('install', e => e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(ASSETS.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})));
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
    // Keep HTML, rules and UI on the same release until all game tabs close.
    return cached || fetch(e.request);
  })());
});
