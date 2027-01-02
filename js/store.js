// 저장: 한 번에 통째로 쓰고, 바로 앞 저장을 _bak에 남긴다. 깨진 원문은 _broken에 보관한다.
import { newState, C, UPS, TALENTS, isBoss, BLESS, PETS, ACHS, OPENS, metOf } from './core.js';
export const KEY = 'srhero.v1';
const num = (v, lo, hi, d = lo) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const int = (v, lo, hi, d = lo) => Math.floor(num(v, lo, hi, d));
const MAXN = 1e300;
/** 모든 칸을 범위 안으로. 저장이 아니면 null */
export function clean(o, now) {
  if (!o || typeof o !== 'object' || Array.isArray(o) || o.v !== 1 || !Array.isArray(o.up) || !o.items) return null;
  const s = newState(now);
  s.gold = num(o.gold, 0, MAXN); s.stage = int(o.stage, 1, C.stageMax);
  if (isBoss(s.stage)) s.stage--;                       // 보스전 중에 꺼졌으면 바로 앞 단계에서
  s.run = Math.max(s.stage, int(o.run, 1, C.stageMax)); s.best = Math.max(s.run, int(o.best, 1, C.stageMax));
  s.kills = isBoss(o.stage) ? C.kills : int(o.kills, 0, C.kills); s.hold = num(o.hold, 0, C.retry);
  s.up = UPS.map((u, i) => int(o.up[i], 0, u.max));
  for (const k of 'warn') s.items[k] = s.items[k].map((_, t) => int(o.items?.[k]?.[t], 0, 1e12));
  const has = (k, t) => Number.isInteger(t) && t >= 0 && t < 8 && s.items[k][t] > 0;
  for (const k of 'wa') s.eq[k] = has(k, o.eq?.[k]) ? o.eq[k] : -1;
  const t = o.eq?.t; s.eq.t = Array.isArray(t) && (t[0] === 'r' || t[0] === 'n') && has(t[0], t[1]) ? [t[0], t[1]] : null;
  s.stones = int(o.stones, 0, 1e12); s.tal = TALENTS.map((x, i) => int(o.tal?.[i], 0, x.max));
  s.rebirths = int(o.rebirths, 0, 1e9); s.bosses = int(o.bosses, 0, 1e9); s.auto = !!o.auto && s.rebirths > 0; s.tip = int(o.tip, 0, 15); s.stall = num(o.stall, 0, 1e6); s.need = num(o.need, 0, 1e6);
  s.loop = int(o.loop, 1, C.loopMax); s.gate = o.gate || num(o.best, 1, 1e9) > C.stageMax ? 1 : 0; s.lives = Math.max(s.rebirths, int(o.lives, 0, 1e9));
  s.bless = BLESS.map((_, i) => int(o.bless?.[i], 0, i === 3 ? 5 : 1e9)); s.pets = PETS.map((_, i) => int(o.pets?.[i], 0, 1e9)); if (!Array.isArray(o.pets)) s.pets = s.pets.map((_, i) => (num(o.best, 1, 1e9) > (i + 1) * 10 ? 1 : 0));   // 첫 판 저장: 이긴 보스만큼
  if (!o.auto || !(s.lives > 0)) s.auto = false; else s.auto = true;
  s.look = { c: int(o.look?.c, -1, 10), w: int(o.look?.w, -1, 7) };
  s.buddy = int(o.buddy, -1, 9, -1); s.bond = PETS.map((_, i) => int(o.bond?.[i], 0, 1e9));
  const cv = o.cave && typeof o.cave === 'object' ? o.cave : {}; s.cave = { day: int(cv.day, 0, 1e6), n: int(cv.n, 0, 3), on: cv.on ? 1 : 0, seed: int(cv.seed, 0, 2 ** 31), far: int(cv.far, 0, 100), picks: (Array.isArray(cv.picks) ? cv.picks : []).filter((p) => p === 0 || p === 1 || p === 2).slice(0, 6) };
  s.ach = ACHS.map((_, i) => int(o.ach?.[i], 0, 5)); s.cnt = { k: int(o.cnt?.k, 0, 1e12, s.bond.reduce((a, n) => a + n, 0)), m: int(o.cnt?.m, 0, 1e12), c: int(o.cnt?.c, 0, 1e12), s: int(o.cnt?.s, 0, 1e12) };   // 옛 저장: 펫과 함께 잡은 수부터
  s.day = int(o.day, 0, 1e6); s.wins = int(o.wins, 0, 1e9);
  if (o.met !== undefined) s.met = int(o.met, 0, 2 ** OPENS.length - 1);
  else if (s.tip || s.best > 1 || s.lives || s.loop > 1) s.met = metOf('gear', 'book', 'pet', 're') | (s.best >= 11 || s.loop > 1 || s.cave.on ? metOf('daily', 'cave') : 0);   // 7.0.0까지의 기록: 보이던 것은 그대로, 소개도 안 함
  s.last = num(o.last, 0, 8.64e15, now);
  if (o.pending && typeof o.pending === 'object') s.pending = { sec: num(o.pending.sec, 0, C.offMax), gold: num(o.pending.gold, 0, MAXN),
    items: (Array.isArray(o.pending.items) ? o.pending.items : []).filter((x) => Array.isArray(x) && 'warn'.includes(x[0]) && x[0].length === 1 && Number.isInteger(x[1]) && x[1] >= 0 && x[1] < 8).slice(0, 5000) };
  s.set = { snd: o.set?.snd !== false, mus: o.set?.mus !== false };
  return s;
}
const parse = (raw, now) => { try { return clean(JSON.parse(raw), now); } catch { return null; } };
/** 돌려줌: { s, from: 'new' | 'main' | 'bak' | 'broken' } */
export function load(db, now) {
  let a = null, b = null;
  try { a = db.getItem(KEY); b = db.getItem(KEY + '_bak'); } catch { return { s: newState(now), from: 'blocked' }; }
  const m = a && parse(a, now); if (m) return { s: m, from: 'main' };
  if (a || b) { try { db.setItem(KEY + '_broken', a || b); } catch { /* 자리가 없으면 넘어감 */ } }
  const k = b && parse(b, now); if (k) return { s: k, from: 'bak' };
  return { s: newState(now), from: a || b ? 'broken' : 'new' };
}
let lastBak = 0;
/** 성공하면 true. now는 마지막 시각으로도 적힌다. bak은 1분에 한 번만 갈아 끼움 */
export function save(db, s, now) {
  s.last = now;
  try {   // 백업을 못 남겨도 본 저장은 한다
    const prev = db.getItem(KEY);
    if (prev && Math.abs(now - lastBak) > 60000 && parse(prev, now)) { db.setItem(KEY + '_bak', prev); lastBak = now; }
  } catch { /* 다음에 다시 */ }
  try {
    db.setItem(KEY, JSON.stringify(s)); return true;
  } catch { return false; }
}
export function wipe(db) { for (const k of ['', '_bak', '_broken']) db.removeItem(KEY + k); }
