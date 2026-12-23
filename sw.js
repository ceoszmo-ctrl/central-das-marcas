// Deixa o painel abrir sem internet. Os dados ficam no aparelho (index.html); aqui só os arquivos do app.
const V='ceos-app-v10';
const APP=['./','index.html','config.js','logo-merakis.svg','manifest.webmanifest','icone-192.png','icone-512.png','icone-180.png',
 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(APP.map(u=>/^https?:/.test(u)?fetch(u,{mode:'no-cors'}).then(res=>c.put(u,res)).catch(()=>{}):c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const FIXOS=/^https:\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.origin===location.origin){
  // páginas e arquivos do app: tenta a internet primeiro (pega atualizações) e usa a cópia se estiver offline
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})
   .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
  return}
 if(FIXOS.test(r.url)){
  // bibliotecas e fontes com versão fixa: usa a cópia guardada
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})));
 }
 // o resto (Supabase, rastreio etc.) passa direto, sem cópia
});

// Aviso diário de cobranças (só funciona depois de ligado no Supabase)
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch{d={title:'Central das marcas',body:e.data&&e.data.text()}}
 e.waitUntil(self.registration.showNotification(d.title||'Central das marcas',{body:d.body||'',icon:'icone-192.png',badge:'icone-192.png',tag:'cobrancas',data:{url:d.url||'./index.html#receber'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(e.notification.data?.url||'./index.html#receber',self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.startsWith(self.registration.scope)){c.navigate(u);return c.focus()}}return self.clients.openWindow(u)}))});
