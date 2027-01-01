// 전투 그림: 가로 200칸짜리 도트 화면을 폰 크기에 맞춰 그대로 키운다.
import { areaOf, derive, BOSSES, MOBS, PETS, PET_SKILLS, buddyOf, lookOf } from './core.js';
import { dress, CELL, BLADES } from './dress.js';
let W = 200; const FOOT = [170, 184, 172], BGS = ['forest', 'ice', 'lava', 'desert', 'grave', 'mine', 'lake', 'fungus', 'sky', 'throne'];
const SKY = ['#a9e3ec', '#2b3468', '#2a1838', '#ffc48c', '#1e3345', '#1d1428', '#b4f4f0', '#10204a', '#0a86ff', '#16302e'];
// 큰 그림: 칸 크기, 발 줄, 한 줄 칸 수, 공격 칸, 쓰러짐 칸
const BIG = { boss: [96, 87, 30], drake: [112, 101, 30], wyrm: [168, 152, 10], lich: [96, 87, 30], lord: [144, 132, 10], tw1g: [72, 67, 22], tw2g: [72, 65, 22], tw3g: [72, 65, 22], tw4g: [72, 67, 22], tw5g: [72, 65, 22] };
const zoom = (k) => (!BIG[k] ? 1.15 : BIG[k][0] === 72 ? 1.4 : 1);
const img = {}, load = (k, u) => new Promise((ok) => { const i = new Image(); i.onload = () => { img[k] = i; ok(); }; let n = 0; i.onerror = () => (++n > 4 ? ok() : setTimeout(() => { i.src = u + '?r=' + n; }, 300 * n)); i.src = u; });   // 못 받으면 네 번까지 다시
const area = (a) => Promise.all([load(BGS[a], `assets/bg_${BGS[a]}.png`), ...[...MOBS[a], BOSSES[a][0]].filter((m) => !img[m]).map((m) => load(m, `assets/mon/${m}.png`))]);
/** 지금 지역 그림만 기다리고 나머지는 뒤에서 받는다 */
export async function loadArt(a) { await Promise.all([load('hero', 'assets/hero.png'), area(a)]); (async () => { for (let i = 1; i < 10; i++) await area((a + i) % 10); for (const [k] of PETS) if (!img[k]) await load(k, `assets/mon/${k}.png`); })(); }
// 세상 모습: 배경에만 곱하는 색. 몬스터와 글자는 그대로라 잘 보인다
const AIR = [null, '#ffb583', '#7f8ccb', '#d3dff6', '#93a3bb', '#dfe6ea', '#ffe0ec'];
let dye = { key: '' };
/** 보스 색 바꾼 그림을 한 장만 만들어 두고 씀 */
function dyed(kind, hue) {
  const im = img[kind]; if (!hue || !im) return im;
  const key = kind + hue; if (dye.key !== key) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.filter = `hue-rotate(${hue}deg)`; x.drawImage(im, 0, 0); dye = { key, c }; }
  return dye.c;
}
/** 꾸민 용사 한 칸을 그림(고르는 창 미리보기) */
export function portrait(cv, look, f = 0) { const g = cv.getContext('2d'), d = img.hero && dress(img.hero, look.c, look.w); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); if (d) g.drawImage(d, f * CELL[0], 0, CELL[0], CELL[1], 0, 0, cv.width, cv.height); else if (img.hero) g.drawImage(img.hero, f * 40, 0, 40, 40, cv.width * .19, cv.height * .17, cv.width * .625, cv.height * .83); }
export function makeView(cv) {
  const g = cv.getContext('2d'); let k = 1, H = 150, scroll = 0, t = 0;
  const fx = [], corpses = []; let swing = 9, mhit = 9, hflash = 9, shake = 0, matk = 9, whirl = 9;
  function size() {
    const r = cv.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d)); k = Math.max(cv.width / 200, cv.height / 192); W = cv.width / k; H = cv.height / k;   // 배경 높이(200)를 넘지 않게 — 위쪽 빈 하늘이 안 생김
  }
  const hx = () => W * .28, mx = () => W * .7;
  const text = (x, y, s, c, big) => { fx.push({ x: x + (Math.random() - .5) * 14, y, s, c, big, t: 0 }); if (fx.length > 14) fx.shift(); };
  function on(e, fmt) {
    if (e.e === 'swing') swing = 0;
    if (e.e === 'whirl') { whirl = 0; swing = 0; shake = 5; }
    if (e.e === 'petact') { pact = 0; text(hx() - 16, H * .72, PET_SKILLS[e.i].name + '!', '#b8ffb0'); }
    if (e.e === 'hit') { mhit = 0; text(mx(), H * .5, fmt(e.dmg), e.pet ? '#b8ffb0' : e.crit ? '#ffe14d' : '#fff', e.crit || e.big); if (e.crit) shake = Math.max(shake, 2); }
    if (e.e === 'hurt') { hflash = 0; matk = 0; text(hx() - 6, H * .56, '-' + fmt(e.dmg), '#ff8f7a'); }
    if (e.e === 'miss') text(mx(), H * .5, '피했다', '#c9d6e8'); if (e.e === 'crack') { text(mx(), H * .42, '껍질 깨짐!', '#ffe14d', 1); shake = 6; } if (e.e === 'shell') text(mx(), H * .42, '껍질!', '#ffd24a', 1); if (e.e === 'revive') { text(mx(), H * .42, '되살아났다!', '#c7a0ff', 1); shake = 6; } if (e.e === 'freeze') { text(hx(), H * .5, '꽁꽁!', '#9fe0ff', 1); matk = 0; }
    if (e.e === 'hurt' && e.big) shake = 8;
    if (e.e === 'block') { matk = 0; text(hx() - 6, H * .56, '막음', '#9fe0ff'); }
    if (e.e === 'kill') { corpses.push({ kind: e.kind, t: 0 }); text(mx() + 8, H * .62, '+' + fmt(e.gold), '#ffd24a'); if (e.boss) shake = 8; if (corpses.length > 3) corpses.shift(); }
  }
  function air(m) {
    if (!m) return; const r = (i, n) => (Math.sin(i * 127.1 + n * 311.7) * 43758.5 % 1 + 1) % 1, wrap = (v, n) => (v % n + n) % n;
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = AIR[m]; g.fillRect(-12, -2, W + 24, H + 4); g.restore();
    const dot = (x, y, n, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), n, n); };
    if (m === 1) for (let i = 0; i < 12; i++) dot(wrap(r(i, 1) * W - scroll * .3 + Math.sin(t + i) * 6, W), wrap(r(i, 2) * H - t * 5, H), 2, 'rgba(255,226,150,.7)');
    if (m === 2) { for (let i = 0; i < 22; i++) dot(r(i, 1) * W, r(i, 2) * H * .45, r(i, 3) > .8 ? 2 : 1, `rgba(255,255,230,${.45 + .35 * Math.sin(t * 1.3 + i)})`); for (let i = 0; i < 9; i++) dot(wrap(r(i, 4) * W - scroll * .6 + Math.sin(t * .8 + i * 2) * 9, W), H * (.55 + r(i, 5) * .3) + Math.cos(t + i) * 5, 2, 'rgba(210,255,120,.85)'); }
    if (m === 3) for (let i = 0; i < 38; i++) dot(wrap(r(i, 1) * W - scroll * .5 + Math.sin(t + i) * 7, W), wrap(r(i, 2) * H + t * (14 + r(i, 3) * 16), H), r(i, 4) > .6 ? 2 : 1, 'rgba(255,255,255,.9)');
    if (m === 4) { g.strokeStyle = 'rgba(205,228,255,.5)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 34; i++) { const x = wrap(r(i, 1) * W - scroll * .5 - t * 30, W), y = wrap(r(i, 2) * H + t * (170 + r(i, 3) * 60), H); g.moveTo(x, y); g.lineTo(x - 2, y + 9); } g.stroke(); }
    if (m === 5) for (let i = 0; i < 4; i++) { const x = wrap(i * 90 - scroll * .2 - t * 4, W + 200) - 100, y = H * (.38 + i * .15); g.fillStyle = 'rgba(240,245,248,.1)'; for (const q of [1, .9, .8, .68, .55, .42, .28]) { g.beginPath(); g.ellipse(x, y, 95 * q, 15 * q, 0, 0, 7); g.fill(); } }
    if (m === 6) for (let i = 0; i < 18; i++) { const x = wrap(r(i, 1) * W - scroll * .6 - t * (9 + r(i, 3) * 8), W), y = wrap(r(i, 2) * H + t * (8 + r(i, 4) * 8) + Math.sin(t * 1.5 + i) * 4, H); g.fillStyle = i % 3 ? 'rgba(255,170,200,.9)' : 'rgba(255,235,242,.95)'; g.fillRect(Math.round(x), Math.round(y), 3, 2); }
  }
  let hue = 0, pact = 9;
  function mob(kind, f, x, y, scale, a = 1, right) {
    const im = BIG[kind] ? dyed(kind, hue) : img[kind], b = BIG[kind], [S, foot, cols] = b || [48, 45, 22]; if (!im) return;
    g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(right ? scale : -scale, scale);
    g.drawImage(im, f % cols * S, Math.floor(f / cols) * S, S, S, -S / 2, -foot, S, S); g.restore();
  }
  function bar(x, y, w, v, c) { g.fillStyle = '#1b1420'; g.fillRect(x - 1, y - 1, w + 2, 6); g.fillStyle = '#4b3b4a'; g.fillRect(x, y, w, 4); g.fillStyle = c; g.fillRect(x, y, Math.max(0, Math.min(1, v)) * w, 4); }
  function draw(s, b, dt, mood = 0, color = 0) {
    hue = color;
    t += dt; for (const n of [0]) { swing += dt; mhit += dt; hflash += dt; matk += dt; whirl += dt; pact += dt; } shake = Math.max(0, shake - dt * 22);
    const moving = !b.mob && b.down <= 0; if (moving) scroll += dt * 46;
    const a = areaOf(s.stage), bg = img[BGS[a]], gy = H - 22;
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = SKY[a]; g.fillRect(0, 0, cv.width, cv.height);
    const q = shake > .2 ? Math.round(Math.sin(t * 70) * shake * .5) : 0; g.setTransform(k, 0, 0, k, Math.round(q * k), 0);
    if (bg) { const top = Math.round(gy - (FOOT[a] || 172)), n = Math.floor(scroll / 320); for (let i = 0; i < 2; i++) { const x = Math.round((n + i) * 320 - scroll); g.save(); if ((n + i) % 2) { g.translate(x + 320, top); g.scale(-1, 1); } else g.translate(x, top); g.drawImage(bg, 0, 0); g.restore(); } }
    air(mood);
    // 쓰러진 몬스터
    for (let i = corpses.length - 1; i >= 0; i--) { const c = corpses[i]; c.t += dt; const big = BIG[c.kind] && BIG[c.kind][0] !== 72, n = 8; if (c.t > 1.1) { corpses.splice(i, 1); continue; }
      mob(c.kind, (big ? 22 : 14) + Math.min(n - 1, Math.floor(c.t * 14)), mx() + 5 - (moving ? c.t * 20 : 0), gy, zoom(c.kind), Math.min(1, (1.1 - c.t) * 3)); }
    // 몬스터
    if (b.mob) { const m = b.mob, big = BIG[m.kind]; const f = matk < .45 ? 8 + Math.min(5, Math.floor(matk / .075)) : Math.floor(t * 5) % 2;
      const inx = Math.max(0, .25 - (b.seen = (b.seen && b.who === m ? b.seen : 0) + dt)) * 160; b.who = m; const x = mx() + (big ? 4 : 0) + inx + (mhit < .1 ? 3 : 0) - (matk < .3 ? 5 : 0);
      if (mhit < .07) g.filter = 'brightness(1.9)'; mob(m.kind, f, x, gy, zoom(m.kind)); g.filter = 'none';
      if (b.shell) { g.strokeStyle = 'rgba(255,214,90,.95)'; g.fillStyle = 'rgba(255,205,80,.22)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, gy - 34, 40, 44, 0, 0, 7); g.fill(); g.stroke(); }
      if (b.warn > 0) { const p = Math.floor(t * 8) % 2; g.fillStyle = p ? '#ff3b2f' : '#ffd24a'; g.strokeStyle = '#251a2b'; g.lineWidth = 4; g.font = '900 34px Pretendard, sans-serif'; g.textAlign = 'center'; g.strokeText('!', hx() + 34, gy - 62); g.fillText('!', hx() + 34, gy - 62); g.fillStyle = 'rgba(255,50,40,.28)'; g.beginPath(); g.ellipse(hx(), gy + 1, 30, 7, 0, 0, 7); g.fill(); }
      if (!m.boss) bar(mx() - 18, gy - 58, 36, m.hp / m.max, '#e8584a'); }
    // 펫: 데리고 다니는 하나. 박치기·불똥은 몬스터까지 뛰어들고, 나머지는 제자리에서 폴짝
    if (b.stun > 0 && b.mob) { g.fillStyle = 'rgba(150,225,255,.4)'; g.beginPath(); g.ellipse(mx(), gy - 18, 24, 26, 0, 0, 7); g.fill(); }
    const pi = buddyOf(s), jump = pact < .45 ? Math.sin(pact / .45 * Math.PI) : 0, rush = pi === 0 || pi === 2 ? jump * (mx() - hx() + 14) : 0; if (pi >= 0) mob(PETS[pi][0], moving ? Math.floor(t * 8) % 2 : Math.floor(t * 4) % 2, hx() - 34 + rush, gy + 2 - jump * 14 - Math.abs(Math.sin(t * (moving ? 9 : 3))) * 3, .62, 1, true);
    // 용사
    const h = img.hero; if (h) { const lk = lookOf(s), suit = dress(h, lk.c, lk.w), arc = BLADES[lk.w] ? BLADES[lk.w].slash : '255,255,255'; let f = 0; if (b.down > 0) f = 0; else if (swing < .33) f = 7 + Math.min(5, Math.floor(swing / .055)); else if (moving) f = 1 + Math.floor(t * 11) % 6; else f = 0;
      const lunge = swing < .25 ? Math.sin(swing / .25 * Math.PI) * 9 : 0, x = hx() + lunge, bob = f === 0 ? Math.round(Math.sin(t * 4) * .6) : 0;
      g.fillStyle = 'rgba(20,16,24,.28)'; g.beginPath(); g.ellipse(x, gy + 1, 14, 3.5, 0, 0, 7); g.fill();
      if (b.rage > 0) { g.strokeStyle = 'rgba(255,150,60,.85)'; g.lineWidth = 1.5; for (let i = 0; i < 5; i++) { const p = (t * 1.6 + i / 5) % 1; g.beginPath(); g.moveTo(x - 14 + i * 7, gy - p * 40); g.lineTo(x - 14 + i * 7, gy - p * 40 - 6); g.stroke(); } }
      g.save(); g.translate(x, gy + bob); if (b.down > 0) { g.rotate(-Math.min(1, (1.6 - b.down) * 5) * 1.45); g.globalAlpha = .8; }
      if (hflash < .1) g.filter = 'brightness(1.8)'; g.scale(1.6, 1.6); if (suit) g.drawImage(suit, f * CELL[0], 0, CELL[0], CELL[1], -20 - CELL[2], -33 - CELL[3], CELL[0], CELL[1]); else g.drawImage(h, f * 40, 0, 40, 40, -20, -33, 40, 40); g.restore(); g.filter = 'none';
      if (swing > .1 && swing < .24) { const p = (swing - .1) / .14; g.strokeStyle = `rgba(${arc},${1 - p})`; g.lineWidth = 4 * (1 - p) + 1; g.beginPath(); g.arc(x + 16, gy - 24, 25, -1.5 + p * .7, .3 + p * .9); g.stroke(); }
      if (whirl < .5) { const p = whirl / .5; for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(${i ? '150,235,255' : '255,255,255'},${1 - p})`; g.lineWidth = 5 - i; g.beginPath(); g.ellipse(x + 44, gy - 26, 30 + p * 46 - i * 8, 13 + p * 12 - i * 3, 0, p * 9 + i * 2, p * 9 + i * 2 + 4); g.stroke(); } }
      if (b.ice > 0) { g.fillStyle = 'rgba(150,225,255,.55)'; g.strokeStyle = '#e8fbff'; g.lineWidth = 2; g.fillRect(x - 17, gy - 48, 34, 50); g.strokeRect(x - 17, gy - 48, 34, 50); }
      if (b.guard > 0) { g.strokeStyle = 'rgba(130,215,255,.95)'; g.fillStyle = 'rgba(120,205,255,.2)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, gy - 22, 25, 30, 0, 0, 7); g.fill(); g.stroke(); }
      if (b.down <= 0) bar(hx() - 20, gy - 58, 40, b.hp / derive(s).hp, '#5fce5b'); }
    // 숫자
    g.textAlign = 'center'; for (let i = fx.length - 1; i >= 0; i--) { const e = fx[i]; e.t += dt; if (e.t > .8) { fx.splice(i, 1); continue; }
      g.font = `900 ${e.big ? 15 : 10.5}px Pretendard, "Noto Sans KR", "Malgun Gothic", sans-serif`; g.globalAlpha = Math.min(1, (.8 - e.t) * 4); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#251a2b'; const y = e.y - e.t * 26; g.strokeText(e.s, e.x, y); g.fillStyle = e.c; g.fillText(e.s, e.x, y); } g.globalAlpha = 1;
  }
  size(); return { draw, on, size, clear: () => { corpses.length = fx.length = 0; }, bossName: (st) => BOSSES[areaOf(st)][1] };
}
