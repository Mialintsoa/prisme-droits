'use strict';
// Retire legacy offline copies when an older installation next comes online.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('prisme-'))await caches.delete(key);
 await self.clients.claim();
 await self.registration.unregister();
 for(const client of await self.clients.matchAll({type:'window'}))await client.navigate(client.url);
})()));
