// 방치 용사 — 오프라인 저장. 배포마다 CACHE 이름(=js/ui.js VERSION)을 꼭 올린다.
// 새 버전은 받아 두고, 다음에 켤 때 바뀜(ui.js). 지우는 캐시는 이 앱 경로의 srhero- 것만.
const PREFIX = 'srhero-' + new URL(self.registration.scope).pathname + '-';   // 앱 경로까지 넣어 다른 앱 캐시와 안 겹침
const CACHE = PREFIX + '7.0.0';
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'assets/bg_desert.png',
  'assets/bg_forest.png',
  'assets/bg_fungus.png',
  'assets/bg_grave.png',
  'assets/bg_ice.png',
  'assets/bg_lake.png',
  'assets/bg_lava.png',
  'assets/bg_mine.png',
  'assets/bg_sky.png',
  'assets/bg_throne.png',
  'assets/hero.png',
  'assets/items.png',
  'assets/mon/bladefly.png',
  'assets/mon/blizzsnake.png',
  'assets/mon/bonesoldier.png',
  'assets/mon/boss.png',
  'assets/mon/capling.png',
  'assets/mon/crab.png',
  'assets/mon/drake.png',
  'assets/mon/ember.png',
  'assets/mon/eye.png',
  'assets/mon/frostbeetle.png',
  'assets/mon/frostjelly.png',
  'assets/mon/frostling.png',
  'assets/mon/goblin.png',
  'assets/mon/gravekeeper.png',
  'assets/mon/hopfrog.png',
  'assets/mon/icegolem.png',
  'assets/mon/icesprite.png',
  'assets/mon/jelly.png',
  'assets/mon/lavagiant.png',
  'assets/mon/lavahound.png',
  'assets/mon/lich.png',
  'assets/mon/lord.png',
  'assets/mon/minecart.png',
  'assets/mon/molefiend.png',
  'assets/mon/mouse.png',
  'assets/mon/nightwing.png',
  'assets/mon/raccoon.png',
  'assets/mon/reedturtle.png',
  'assets/mon/scalelancer.png',
  'assets/mon/skull.png',
  'assets/mon/sporemoth.png',
  'assets/mon/stalker.png',
  'assets/mon/tw1a.png',
  'assets/mon/tw1b.png',
  'assets/mon/tw1g.png',
  'assets/mon/tw2a.png',
  'assets/mon/tw2b.png',
  'assets/mon/tw2g.png',
  'assets/mon/tw3a.png',
  'assets/mon/tw3b.png',
  'assets/mon/tw3g.png',
  'assets/mon/tw4a.png',
  'assets/mon/tw4b.png',
  'assets/mon/tw4g.png',
  'assets/mon/tw5a.png',
  'assets/mon/tw5b.png',
  'assets/mon/tw5g.png',
  'assets/mon/vine.png',
  'assets/mon/warden.png',
  'assets/mon/wisp.png',
  'assets/mon/wyrm.png',
  'assets/snd/coin.ogg',
  'assets/snd/crit.ogg',
  'assets/snd/die.ogg',
  'assets/snd/hit.ogg',
  'assets/snd/hurt.ogg',
  'assets/snd/item.ogg',
  'assets/snd/level.ogg',
  'assets/snd/m1.ogg',
  'assets/snd/m10.ogg',
  'assets/snd/m2.ogg',
  'assets/snd/m3.ogg',
  'assets/snd/m4.ogg',
  'assets/snd/m5.ogg',
  'assets/snd/m6.ogg',
  'assets/snd/m7.ogg',
  'assets/snd/m8.ogg',
  'assets/snd/m9.ogg',
  'assets/snd/mb.ogg',
  'assets/snd/roar.ogg',
  'assets/snd/skill.ogg',
  'assets/snd/slam.ogg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'js/art.js',
  'js/audio.js',
  'js/core.js',
  'js/dress.js',
  'js/store.js',
  'js/ui.js',
];
async function oldAsset(f) {
  for (const k of await caches.keys()) {
    if (!k.startsWith(PREFIX) || k === CACHE) continue;
    const r = await (await caches.open(k)).match(f);
    if (r && r.ok) return r;
  }
  return null;
}
self.addEventListener('install', (e) => {
  // cache:'reload' = 브라우저가 기억해 둔 옛 파일(10분)을 쓰지 않고 서버에서 새로 받음. 없으면 새·옛 파일이 섞여 굳음
  // 하나라도 못 받으면 설치 실패 → 옛 버전 그대로 유지
  // assets/(그림·음악)는 이름이 같으면 내용도 같다는 약속 → 옛 저장분을 옮겨 씀(데이터 아낌). 그림을 바꾸면 파일 이름을 바꿀 것
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await Promise.all(FILES.map(async (f) => {
      const old = f.startsWith('assets/') ? await oldAsset(f) : null;
      if (old) { await c.put(f, old); return; }
      // 주소 끝에 버전을 붙여 중간 서버가 기억한 옛 파일도 피함. 하나라도 못 받으면 설치 실패
      const r = await fetch(f + '?v=' + CACHE.slice(PREFIX.length), { cache: 'reload' });
      if (!r.ok) throw new Error(f + ' ' + r.status);
      await c.put(f, r);
    }));
  }));
});
self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
