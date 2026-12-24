const prefix='bscse-shell-'+self.registration.scope;
const version=prefix+'v14';
const pages=['index.html','offered-courses.html'];
const assets=['manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
const absolute=file=>new URL(file,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version);
  await cache.addAll(pages.map(file=>new Request(absolute(file),{cache:'reload'})));
  await Promise.allSettled(assets.map(file=>cache.add(absolute(file))));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  const url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  url.search='';url.hash='';
  const target=url.href===self.registration.scope?absolute('index.html'):url.href;
  if(![...pages,...assets].some(file=>absolute(file)===target))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    try{
      const res=await fetch(req);
      if(res.ok&&!res.redirected)await cache.put(target,res.clone()).catch(()=>{});
      return res;
    }catch{return (await cache.match(target))||Response.error();}
  })());
});
