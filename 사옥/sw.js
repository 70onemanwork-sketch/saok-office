// 열정그룹 사옥 앱(홈 화면에 추가)용 서비스워커
// SJ-148 (12-07 회장님 「앱으로 … 들어가는데 맨 앞에 그 로딩 화면 뜨는데 그거 뜨지 않고 그냥 바로 들어가게 해」) (스위치 SW148_ON)
//   앱 첫 화면(index.html)만 기기에 받아 두고, 열 때 받아 둔 것을 바로 보여 줌 → 뒤에서 새 판을 받아 바꿔 둠
//   새 판이 달랐으면 화면에 알림 → 화면은 회장님이 다른 앱으로 가 있을 때(안 보일 때) 조용히 새로 고침(보는 중엔 깜빡이지 않음)
//   받아 둔 것이 없으면 예전처럼 서버에서 바로 · 로그인 화면으로 넘어가면 받아 둔 것을 지움
//   그 밖의 요청(채팅·저장·보내기·사진 등)은 서비스워커를 거치지 않고 예전처럼 서버로 바로 · 되돌리기: SW148_ON = false (예전: 저장 없이 늘 서버에서 바로)
const SW148_ON = true;
const C148 = 'saok-first-148';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if(!SW148_ON){ e.respondWith(fetch(r)); return; }
  let u; try{ u = new URL(r.url); }catch(_){ return; }
  if(r.method === 'GET' && (u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com')){   // 제목 글꼴(구글): 첫 화면을 막고 있어서 기기에 받아 두고 바로 씀
    e.respondWith((async () => {
      const cache = await caches.open(C148 + '-font');
      const hit = await cache.match(r);
      const net = fetch(r).then(res => { if(res && (res.ok || res.type === 'opaque')) cache.put(r, res.clone()).catch(() => {}); return res; });
      if(hit){ e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    })());
    return;
  }
  if(r.method !== 'GET' || r.mode !== 'navigate' || u.origin !== self.location.origin || !(u.pathname === '/' || u.pathname === '/index.html')) return;   // 첫 화면 말고는 그대로
  e.respondWith((async () => {
    const cache = await caches.open(C148);
    const hit = await cache.match('/');
    const net = (async () => {
      const res = await fetch(r, {cache: 'no-store'});
      try{
        if(res.ok && !res.redirected && res.type === 'basic' && (res.headers.get('content-type') || '').indexOf('text/html') >= 0){
          const body = await res.clone().text();
          const old = await cache.match('/');
          const was = old ? await old.text() : null;
          if(was !== body){
            await cache.put('/', new Response(body, {headers: {'Content-Type': 'text/html; charset=utf-8'}}));
            if(was !== null){ const cs = await self.clients.matchAll({type: 'window'}); cs.forEach(c => c.postMessage({sw148: 'new'})); }
          }
        } else if(res.redirected || res.status === 401 || res.status === 403){ await cache.delete('/'); }
      }catch(_){}
      return res;
    })();
    if(hit){ e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});
