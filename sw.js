/* 믿음의 영웅들: 홈 화면 설치용 서비스 워커.
   게임 본문(index.html)은 항상 인터넷에서 새 판을 먼저 받고, 인터넷이 없을 때만 저장해 둔 판을 연다 → 업데이트가 늦게 보이는 일이 없다.
   음성(voice/)과 다른 폴더(예: dreamchurch/)는 건드리지 않는다. */
const CACHE='fh-shell-v1';
const SHELL=['./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('fh-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  const base=new URL('./',self.registration.scope).pathname;const rel=u.pathname.startsWith(base)?u.pathname.slice(base.length):null;
  if(rel===null)return;
  const isGame=rel===''||rel==='index.html';
  const isShell=isGame||rel==='manifest.webmanifest'||rel.startsWith('icons/');
  if(!isShell)return; /* voice/, dreamchurch/ 등은 브라우저가 평소처럼 처리 */
  const key=isGame?'./index.html':r;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(key,cp));}return res;}).catch(()=>caches.open(CACHE).then(c=>c.match(key)).then(m=>m||Response.error())));
});
