'use strict';
// Registered only by an explicit opt-in. Never cache navigation history or user input.
const NAME = 'prisme-@@VERSION@@';
const FILES = @@FILES@@;
const HOME = new URL('./', self.registration.scope).href;
const allow = new Set(FILES.map(path=>new URL(path,HOME).href));
self.addEventListener('install', event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(NAME);
  try{
   await cache.addAll(FILES.map(path=>new Request(new URL(path,HOME),{cache:'reload',redirect:'error'})));
   await self.skipWaiting();
  }catch(e){await caches.delete(NAME);throw e;}
 })());
});
self.addEventListener('activate', event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('prisme-')&&key!==NAME)await caches.delete(key);
  await self.clients.claim();
 })());
});
self.addEventListener('fetch', event=>{
 const r=event.request;
 if(r.method!=='GET')return;
 const key=r.url===HOME?HOME+'index.html':r.url;
 if(!allow.has(key))return;
 event.respondWith(caches.match(key,{cacheName:NAME}).then(cached=>cached||fetch(r)));
});
