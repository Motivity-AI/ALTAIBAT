/* دليل الطيبات - Service Worker v6 */
const CACHE='taibat-v6';
const ASSETS=['./','./index.html','./manifest.json','./sw.js',
  'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS).catch(()=>{})));
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin&&!url.hostname.includes('cdnjs')&&!url.hostname.includes('loremflickr'))return;
  e.respondWith(
    caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
      if(res.ok){const clone=res.clone();caches.open(CACHE).then(c=>c.put(e.request,clone))}
      return res;
    }).catch(()=>caches.match('./index.html')))
  );
});

self.addEventListener('push',e=>{
  let data={title:'🥗 دليل الطيبات',body:'تذكير اليوم',url:'./'};
  try{
    if(e.data){
      const parsed=e.data.json?e.data.json():null;
      if(parsed){data={...data,...parsed}}else{data.body=e.data.text()}
    }
  }catch{}
  e.waitUntil(self.registration.showNotification(data.title,{
    body:data.body,
    icon:'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 512 512%22%3E%3Crect width=%22512%22 height=%22512%22 rx=%2296%22 fill=%22%232f9e63%22/%3E%3Ctext x=%22256%22 y=%22360%22 font-size=%22300%22 text-anchor=%22middle%22%3E🥗%3C/text%3E%3C/svg%3E',
    vibrate:[100,50,100],
    data:{url:data.url||'./'}
  }));
});

self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
      for(const c of cs){
        if(c.url.includes(location.origin))return c.focus();
      }
      return self.clients.openWindow(e.notification.data?.url||'./');
    })
  );
});