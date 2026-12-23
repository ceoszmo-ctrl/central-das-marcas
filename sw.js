// Deixa o painel abrir sem internet. Os dados ficam no aparelho (index.html); aqui só os arquivos do app.
const V='ceos-app-v4';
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
