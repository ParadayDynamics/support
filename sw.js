// 예전 서비스 워커 정리용 — 연결 작업 중 이 주소(support.)가 잠깐 MES 에 붙어 있어서, 그때 접속한 브라우저엔 MES 서비스 워커가 남아
// MES 로그인 화면이 뜬다. 브라우저가 서비스 워커를 새로 확인할 때 이 파일을 받아 스스로 해제 · 캐시 삭제 · 새로고침한다.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url);
  })());
});
