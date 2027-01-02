// 방치형 용사 키우기 — 순수 계산(화면·저장소 모름). 시간 단위는 초.
export const C = {
  stageMax: 100, kills: 8, areaLen: 10, areas: 10,
  hp0: 20, hpG: 1.36, gold0: 6, goldG: 1.22, atk0: 2.4, atkG: 1.26,
  bossHp: 7, bossAtk: 1.7, bossGold: 12, bossTime: 40,
  walk: 0.7, run: 0.35, heroGap: 0.7, mobGap: 1.4, regen: 0.12, retry: 45,
  offMax: 8 * 3600, offMin: 60, offRate: 0.5, dropP: 0.04, offDrop: 0.25, itemG: 1.4, talG: 1.3, talGold: 1.25, lifeG: 1.2,
  lvMax: 5000, critMax: 90, talMax: 200,
  loopHp: 1.36, loopAtk: 1.23, loopCap: 60, loopMax: 1e9, petUp: 0.1,
};
export const AREAS = ['이슬 숲', '얼음 동굴', '용암 성', '황금 협곡', '달빛 묘지', '버려진 광산', '거울 호수', '버섯 숲', '구름 성', '마왕의 성'];
export const MOBS = [['jelly', 'mouse', 'goblin', 'raccoon', 'capling'], ['frostjelly', 'icesprite', 'frostbeetle', 'frostling', 'icegolem'], ['skull', 'ember', 'lavahound', 'scalelancer', 'lavagiant'],
  ['vine', 'hopfrog', 'warden', 'nightwing', 'tw5a'], ['wisp', 'bonesoldier', 'tw1a', 'gravekeeper', 'tw1b'], ['minecart', 'eye', 'molefiend', 'tw4a', 'tw4b'], ['crab', 'bladefly', 'reedturtle', 'blizzsnake', 'tw2a'],
  ['sporemoth', 'capling', 'stalker', 'tw3a', 'vine'], ['nightwing', 'icesprite', 'hopfrog', 'tw2b', 'tw5b'], ['tw3a', 'tw4a', 'tw1a', 'tw3b', 'tw2b']];
export const BOSSES = [['boss', '큰울림'], ['drake', '서리 용'], ['wyrm', '용암 고룡'], ['tw5g', '황금 방패병'], ['lich', '해골 왕'], ['tw4g', '불심장 거인'], ['tw2g', '물빛 비룡'], ['tw3g', '보라 뿔투사'], ['tw1g', '구름 거인'], ['lord', '마왕']];
/** 보스 방식. f는 큰 버튼이 이길 만한지 어림할 때 곱하는 값 */
export const TRICKS = [
  { f: 1, text: '' }, { freeze: 1, f: .8, text: '느낌표가 뜨면 방패로 막아요' }, { heavy: 1, f: .7, text: '느낌표가 뜨면 방패!' }, { shell: 1, f: .5, text: '껍질은 회오리로 깨요' },
  { revive: 1, f: .75, text: '한 번 되살아나요' }, { fury: 1, f: .75, text: '반쯤 지면 빨라져요' }, { dodge: 1, f: .67, text: '분노 중엔 못 피해요' }, { heal: 1, f: .8, text: '회오리로 회복을 끊어요' },
  { time: 28, f: .8, text: '시간이 짧아요!' }, { shell: 1, heavy: 1, f: .35, text: '껍질은 회오리, 느낌표는 방패' },
];
/** 2굴레부터 보스마다 하나 더 배우는 기술. 얼림과 큰 공격은 같은 시계를 써서 함께 안 나옴 */
export const EXTRA = [{ heavy: 1, f: .7 }, { shell: 1, f: .5 }, { revive: 1, f: .75 }, { fury: 1, f: .75 }, { dodge: 1, f: .67 }, { heal: 1, f: .8 }];
// 기술이 두세 개일 때의 짧은 안내: 작은 폰에서도 한 줄이라 느낌표를 안 가림
const TIP = { shell: '껍질→회오리', heavy: '느낌표→방패', freeze: '느낌표→방패', dodge: '피하면→분노', heal: '회복→회오리', revive: '되살아남', fury: '지치면 빨라짐', time: '시간 짧음' };
const tips = (T) => Object.keys(TIP).filter((k) => T[k]).map((k) => TIP[k]).filter((x, i, a) => a.indexOf(x) === i).join(' · ');
const mixed = new Map();
/** 지역과 굴레로만 정해지는 보스 기술 */
export function trickAt(a, loop) {
  const T = TRICKS[a]; if (loop < 2) return T;
  const pool = EXTRA.filter((x) => Object.keys(x).every((k) => k === 'f' || !T[k]) && !(T.freeze && x.heavy)), i = (a + loop - 2) % pool.length, key = a * 10 + i;
  if (!mixed.has(key)) { const x = pool[i]; mixed.set(key, { ...T, ...x, f: T.f * x.f, text: tips({ ...T, ...x }) }); }
  return mixed.get(key);
}
export const MOODS = ['맑은 날', '노을', '별밤', '눈 오는 날', '비 오는 날', '안개', '꽃바람'];
/** 세상 모습: 1굴레는 맑음, 2굴레부터 여섯 가지가 돌아감 */
export const moodOf = (loop) => (loop < 2 ? 0 : 1 + (loop - 2) % 6);
/** 굴레 규칙: 2굴레부터 하나씩, 9굴레부터 두 개씩 */
export const RULES = [
  { name: '단단한 굴레', text: '몬스터 체력 1.5배, 돈 1.5배', hp: 1.5, gold: 1.5 }, { name: '사나운 굴레', text: '몬스터 공격 1.5배, 장비 2배', atk: 1.5, drop: 2 },
  { name: '빠른 굴레', text: '몬스터가 1.3배 빨리 때림, 돈 1.4배', fast: 1.3, gold: 1.4 }, { name: '금빛 굴레', text: '돈 2배, 몬스터 체력 1.3배', gold: 2, hp: 1.3 },
  { name: '급한 굴레', text: '보스 시간 28초, 보스 체력 0.8배', time: 28, boss: .8 }, { name: '보물 굴레', text: '장비 3배, 몬스터 공격 1.3배', drop: 3, atk: 1.3 },
  { name: '바람 굴레', text: '걷는 시간 절반, 필살기 대기 1.3배', walk: .5, cd: 1.3 },
];
export const rulesOf = (loop) => (loop < 2 ? [] : loop < 9 ? [RULES[(loop - 2) % 7]] : [RULES[(loop - 2) % 7], RULES[(loop - 2 + 1 + Math.floor(loop / 7) % 6) % 7]]);
export const ruleMul = (s, k) => s.ch ? 1 : rulesOf(s.loop).reduce((a, r) => a * (r[k] || 1), 1);
export const BLESS = [
  { name: '힘의 축복', text: '공격 1.5배' }, { name: '몸의 축복', text: '체력 1.5배' }, { name: '돈의 축복', text: '버는 돈 1.8배' }, { name: '손재주 축복', text: '필살기 대기 8% 짧게' }, { name: '사냥꾼 축복', text: '장비가 절반 더 나옴' },
];
/** 이번에 고를 축복 3개. 굴레와 이미 고른 것으로만 정해져 껐다 켜도 같다. 손재주는 5번까지 */
export function blessChoices(s) { const o = []; for (let i = 0; o.length < 3; i++) { const k = (s.loop + i) % 5; if (!(k === 3 && s.bless[3] >= 5)) o.push(k); } return o; }
export const PETS = [['jelly', '젤리', 0], ['icesprite', '얼음 요정', 1], ['ember', '불씨', 0], ['hopfrog', '깡총새', 2], ['wisp', '꼬마 유령', 1], ['eye', '눈알이', 0], ['reedturtle', '거북이', 1], ['sporemoth', '포자 나방', 2], ['nightwing', '붉은 매', 0], ['tw3a', '보라 눈알', 2]];
export const petMul = (s, kind) => 1 + C.petUp * PETS.reduce((a, p, i) => a + (p[2] === kind ? soft(s.pets[i], 60) : 0), 0);
// 데리고 다니는 펫의 기술. every: 몬스터가 앞에 있는 시간으로 몇 초마다, quick: 레벨이 오르면 더 자주, v: 값(레벨 1). 세기는 레벨 10에서 1.9배
export const PET_SKILLS = [
  { name: '박치기', every: 10, v: 3, text: (v) => `10초마다 공격의 ${v.toFixed(1)}배로 들이받아요` }, { name: '꽁꽁', every: 10, v: 1.5, text: (v) => `10초마다 몬스터의 보통 공격을 ${v.toFixed(1)}초 멈춰요` },
  { name: '불똥', every: 10, v: 4.5, text: (v) => `보스와 싸울 때 10초마다 공격의 ${v.toFixed(1)}배로 태워요` }, { name: '돈 줍기', v: .25, text: (v) => `몬스터를 잡으면 ${pct(v)} 확률로 돈이 2배예요` },
  { name: '응원', every: 20, v: .25, text: (v) => `체력이 절반 아래면 ${pct(v)} 채워 줘요(20초마다)` }, { name: '급소 보기', every: 5, quick: 1, v: 1, text: (v) => `${(5 / v).toFixed(1)}초마다 꼭 치명타가 나와요` },
  { name: '등껍질', every: 8, quick: 1, v: 1, text: (v) => `${(8 / v).toFixed(1)}초마다 보통 공격을 한 번 막아요` }, { name: '장비 찾기', v: .4, text: (v) => `장비가 ${pct(v)} 더 나와요` },
  { name: '길잡이', v: .25, text: (v) => `걷는 시간이 ${pct(v)} 짧아요` }, { name: '시간 눈', v: .15, text: (v) => `필살기가 ${pct(v)} 빨리 차요` },
];
const pct = (v) => Math.round(v * 100) + '%';
export const BOND = [0, 100, 400, 1200, 3000, 7000, 15000, 30000, 60000, 120000];
export const petLv = (n) => BOND.reduce((a, x, i) => (n >= x ? i + 1 : a), 1);
/** 데리고 다니는 펫. 안 골랐으면 가장 나중에 만난 펫, 없으면 -1 */
export const buddyOf = (s) => (s.buddy >= 0 && s.pets[s.buddy] > 0 ? s.buddy : s.pets.reduce((a, n, i) => (n ? i : a), -1));
export const petPower = (s, i) => PET_SKILLS[i].v * (1 + .1 * (petLv(s.bond[i]) - 1));
/** 그 펫을 데리고 있으면 값, 아니면 0 */
const withPet = (s, i) => (buddyOf(s) === i ? petPower(s, i) : 0);
/** 펫이 보스에게 더 주는 피해 몫(내 공격 1에 대해). 도전 보스 체력에 더해 펫만으로는 못 이기게 함 */
export function petShare(s, crit) { const c = Math.min(1, crit), eye = withPet(s, 5); return (withPet(s, 0) + withPet(s, 2)) / 10 * C.heroGap / (1 + c) + (eye ? Math.min(1, C.heroGap * eye / 5) * (1 - c) / (1 + c) : 0); }
/** 함께 잡은 수를 더함. 레벨이 오르면 새 레벨, 아니면 0 */
export function addBond(s, n) { const i = buddyOf(s); if (i < 0 || s.ch) return 0; const was = petLv(s.bond[i]); s.bond[i] = Math.min(1e9, s.bond[i] + n); const L = petLv(s.bond[i]); return L > was ? L : 0; }
export const GRADES = ['나무', '무쇠', '강철', '황금', '서리', '용암', '용', '전설'];
export const SLOTS = { w: '칼', a: '갑옷', r: '반지', n: '목걸이' };
export const UPS = [
  { id: 'atk', name: '공격', base: 5, g: 1.09, max: C.lvMax },
  { id: 'hp', name: '체력', base: 5, g: 1.09, max: C.lvMax },
  { id: 'crit', name: '치명타', base: 40, g: 1.16, max: C.critMax },
];
export const TALENTS = [
  { name: '타고난 힘', text: '공격 1.3배', max: C.talMax },
  { name: '타고난 몸', text: '체력 1.3배', max: C.talMax },
  { name: '돈복', text: '버는 돈 1.25배', max: C.talMax },
  { name: '빠른 길', text: '시작 단계 +2', max: 100 },
];
export const SKILLS = [
  { id: 'whirl', name: '회오리', cd: 15, text: '공격의 12배로 벤다' },
  { id: 'guard', name: '방패', cd: 25, dur: 5, text: '5초 동안 안 다친다' },
  { id: 'rage', name: '분노', cd: 40, dur: 8, text: '8초 동안 2배 빨리 친다' },
];

const zeros = (n) => Array(n).fill(0);
export function newState(now = 0) {
  return { v: 1, gold: 0, stage: 1, run: 1, best: 1, kills: 0, hold: 0, up: [0, 0, 0], items: { w: zeros(8), a: zeros(8), r: zeros(8), n: zeros(8) },
    eq: { w: -1, a: -1, t: null }, stones: 0, tal: [0, 0, 0, 0], rebirths: 0, auto: false, last: now, pending: null, bosses: 0, tip: 0, stall: 0, need: 0, loop: 1, gate: 0, bless: [0, 0, 0, 0, 0], pets: zeros(10), lives: 0, day: 0, wins: 0, look: { c: -1, w: -1 }, buddy: -1, bond: zeros(10), cave: { day: 0, n: 0, on: 0, seed: 0, far: 0, picks: [] }, ach: zeros(10), cnt: { k: 0, m: 0, c: 0, s: 0 }, met: 0, kept: 0, set: { snd: true, mus: true } };
}
export const isBoss = (s) => s % C.areaLen === 0;
export const areaOf = (s) => Math.floor((s - 1) / C.areaLen) % C.areas;
export const stageName = (s) => `${AREAS[areaOf(s)]} ${(s - 1) % C.areaLen + 1}`;
/** 처음부터 센 판 번호 */
export const total = (s, stage = s.best) => (s.loop - 1) * C.stageMax + stage;
// 61굴레부터 몬스터 지수는 멈추고 축복 지수도 같은 비율로 줄인다: 숫자가 안 넘친다. 아주 먼 굴레는 조금씩 쉬워진다(펫·장비 몫)
const pw = (b, loop) => b ** Math.min(C.loopCap, loop - 1);
/** 더하기로 쌓이는 것(펫·전설 장비)은 n개를 넘으면 천천히 */
export const soft = (v, n) => (v <= n ? v : n * (1 + Math.log(v / n)));
const bl = (s, i) => s.bless[i] * Math.min(1, C.loopCap / Math.max(1, s.loop - 1));
export function mobStat(n, s) {
  const b = isBoss(n), L = s ? s.loop : 1, r = (k) => (s ? ruleMul(s, k) : 1);
  return { hp: C.hp0 * C.hpG ** (n - 1) * (b ? C.bossHp * r('boss') : 1) * pw(C.loopHp, L) * r('hp'), atk: C.atk0 * C.atkG ** (n - 1) * (b ? C.bossAtk : 1) * pw(C.loopAtk, L) * r('atk'), gold: Math.ceil(C.gold0 * C.goldG ** (n - 1) * (b ? C.bossGold : 1) * r('gold')) };
}
/** 장비 배수: 등급마다 커지고, 마지막 등급은 겹칠 때마다 조금 더 */
export function itemMul(slot, t, count = 1) {
  if (t < 0) return 1;
  const extra = t === 7 ? 1 + 0.1 * soft(Math.max(0, count - 1), 1500) : 1;
  const m = slot === 'w' || slot === 'a' ? C.itemG ** (t + 1) : slot === 'r' ? 1 + 0.35 * (t + 1) : 1 + 0.15 * (t + 1);
  return m * extra;
}
// ---------- 업적 수첩 ----------
// 세는 값은 절대 줄지 않는 것만. 오늘의 도전 사본(ch)에서는 안 셈
const count = (s, k, n) => { if (!s.ch) s.cnt[k] = Math.min(1e12, s.cnt[k] + n); };
export const ACHS = [
  { name: '몬스터 잡기', of: (s) => s.cnt.k, to: [100, 3000, 30000, 300000, 1500000] },
  { name: '보스 이기기', of: (s) => s.bosses, to: [3, 20, 100, 300, 1000] },
  { name: '앞으로 나아가기', of: (s) => total(s), to: [20, 60, 200, 500, 1000], unit: '판' },
  { name: '환생하기', of: (s) => s.lives, to: [1, 5, 20, 60, 150] },
  { name: '굴레 넘기', of: (s) => s.loop - 1, to: [1, 2, 4, 8, 15] },
  { name: '오늘의 도전 이기기', of: (s) => s.wins, to: [1, 5, 15, 40, 100] },
  { name: '동굴 끝까지 가기', of: (s) => s.cnt.c, to: [1, 5, 20, 50, 120] },
  { name: '장비 합치기', of: (s) => s.cnt.m, to: [10, 100, 1000, 10000, 50000] },
  { name: '펫 레벨 올리기', of: (s) => Math.max(...s.bond.map((n, i) => (s.pets[i] ? petLv(n) : 0))), to: [2, 4, 6, 8, 10], unit: '레벨' },
  { name: '필살기 쓰기', of: (s) => s.cnt.s, to: [10, 100, 1000, 5000, 20000] },
];
export const STAR = { up: .01, min: 5 };
export const stars = (s) => s.ach.reduce((a, n) => a + n, 0);
const starMul = (s) => 1 + STAR.up * stars(s);
/** 이 목표에서 지금 받을 수 있는 별 수 */
export const achReady = (s, i) => Math.max(0, ACHS[i].to.filter((n) => ACHS[i].of(s) >= n).length - s.ach[i]);
export const achAll = (s) => ACHS.reduce((a, _, i) => a + achReady(s, i), 0);
/** 목표 하나(또는 전부)의 받을 별을 모두 받는다. 돈은 별을 뺀 힘으로 하나씩 계산: 어떤 차례로 받아도 같은 돈 */
export function achTake(s, only = -1) {
  let n = 0, gold = 0; const bare = { ...s, ach: zeros(10) }, todo = ACHS.map((_, i) => (only < 0 || only === i ? achReady(s, i) : 0));
  todo.forEach((k, i) => { for (let j = 1; j <= k; j++) { n++; gold += goldFor(bare, STAR.min * (s.ach[i] + j)); } });
  if (!n) return null; todo.forEach((k, i) => { s.ach[i] += k; }); s.gold += gold; return { n, gold };
}
export function derive(s) {
  const lv = (L) => 2 ** Math.floor(L / 25);
  const e = s.eq, t = e.t, it = s.items;
  const trinket = (k) => (t && t[0] === k ? itemMul(k, t[1], it[k][t[1]]) : 1);
  return {
    atk: (5 + 2 * s.up[0]) * lv(s.up[0]) * itemMul('w', e.w, it.w[e.w]) * trinket('n') * C.talG ** s.tal[0] * C.lifeG ** Math.min(500, s.rebirths) * 1.5 ** bl(s, 0) * petMul(s, 0) * starMul(s),
    hp: (40 + 12 * s.up[1]) * lv(s.up[1]) * itemMul('a', e.a, it.a[e.a]) * C.talG ** s.tal[1] * C.lifeG ** Math.min(500, s.rebirths) * 1.5 ** bl(s, 1) * petMul(s, 1) * starMul(s),
    crit: 0.05 + 0.005 * s.up[2],
    gold: trinket('r') * C.talGold ** s.tal[2] * 1.8 ** bl(s, 2) * petMul(s, 2) * starMul(s),
    drop: ruleMul(s, 'drop') * (1 + .5 * soft(s.bless[4], 15)) * (1 + withPet(s, 7)), walk: ruleMul(s, 'walk') * (1 - withPet(s, 8)), cd: ruleMul(s, 'cd') * .92 ** s.bless[3] * (1 - withPet(s, 9)),
  };
}
export const upCost = (i, L) => Math.ceil(UPS[i].base * UPS[i].g ** L);
/** n번 올리기(돈이 되는 만큼). 올린 횟수를 돌려줌 */
export function buy(s, i, n = 1) {
  let k = 0;
  while (k < n && s.up[i] < UPS[i].max) { const c = upCost(i, s.up[i]); if (!(s.gold >= c)) break; s.gold -= c; s.up[i]++; k++; }
  return k;
}
/** 큰 버튼: 싼 것부터 골고루 */
export function nextBuy(s) {
  const w = [1, 1.35, 1.6]; let bi = -1, bc = Infinity, can = false;
  for (let i = 0; i < 3; i++) if (s.up[i] < UPS[i].max) {
    const p = upCost(i, s.up[i]), ok = s.gold >= p, c = p * w[i];   // 살 수 있는 것이 있으면 그중에서
    if ((ok && !can) || (ok === can && c < bc)) { bc = c; bi = i; can = ok; }
  }
  return bi;
}
export function buyAll(s) {
  const got = [0, 0, 0];
  for (;;) { const i = nextBuy(s); if (i < 0 || !buy(s, i, 1)) break; got[i]++; }
  return got;
}
export const mergeable = (s) => Object.keys(SLOTS).some((k) => s.items[k].some((c, t) => t < 7 && c >= 3));
/** 같은 것 3개 → 윗등급 1개. 끼고 있는 것이 합쳐지면 더 좋은 것으로 바꿔 낌 */
export function mergeAll(s) {
  const made = [];
  for (const k of Object.keys(SLOTS)) for (let t = 0; t < 7; t++) {
    const n = Math.floor(s.items[k][t] / 3);
    if (n) { s.items[k][t] -= n * 3; s.items[k][t + 1] += n; made.push([k, t + 1, n]); count(s, 'm', n); }
  }
  autoEquip(s); return made;
}
export const topOf = (s, k) => s.items[k].reduce((a, c, t) => (c > 0 ? t : a), -1);
/** 칼·갑옷은 가장 좋은 것. 장신구는 고른 종류를 지키며 가장 좋은 것 */
export function autoEquip(s) {
  s.eq.w = topOf(s, 'w'); s.eq.a = topOf(s, 'a');
  const kind = s.eq.t ? s.eq.t[0] : topOf(s, 'n') >= topOf(s, 'r') ? 'n' : 'r';
  const other = kind === 'n' ? 'r' : 'n';
  s.eq.t = topOf(s, kind) >= 0 ? [kind, topOf(s, kind)] : topOf(s, other) >= 0 ? [other, topOf(s, other)] : null;
}
export function equipTrinket(s, k) { const t = topOf(s, k); if ((k !== 'r' && k !== 'n') || t < 0) return false; s.eq.t = [k, t]; return true; }
export const dropTier = (stage, r) => Math.max(0, Math.min(5, Math.floor((stage - 1) / 9)) - (r < 0.55 ? 0 : r < 0.85 ? 1 : 2));
export function giveItem(s, stage, rng) {
  const k = 'warn'[Math.min(3, Math.floor(rng() * 4))], t = dropTier(stage, rng());
  s.items[k][t]++; autoEquip(s); return [k, t];
}

// ---------- 꾸미기(힘에는 영향 없음) ----------
export const CAPE_NAMES = ['처음 망토', '큰울림 망토', '서리 망토', '검은 용 망토', '황금 망토', '달빛 망토', '불심장 망토', '물빛 망토', '버섯 숲 망토', '구름 망토', '마왕 망토'];
export const hasCape = (s, c) => c === 0 || s.pets[c - 1] > 0;
export const hasBlade = (s, w) => w <= topOf(s, 'w');
/** 지금 보이는 모습. 안 골랐거나 안 가진 것이면 저절로: 가장 나중 보스의 망토, 낀 칼 */
export function lookOf(s) {
  const l = s.look || { c: -1, w: -1 };
  return { c: l.c >= 0 && hasCape(s, l.c) ? l.c : s.pets.reduce((a, n, i) => (n ? i + 1 : a), 0), w: l.w >= 0 && hasBlade(s, l.w) ? l.w : s.eq.w };
}

// ---------- 환생 ----------
export const canRebirth = (s) => s.run > 20;
export const stonesFor = (run) => (run > 20 ? Math.floor((run - 11) ** 1.5 / 8) : 0);
export const talCost = (s, i) => (s.tal[i] < TALENTS[i].max ? s.tal[i] + 1 : Infinity);
export function buyTalent(s, i) { const c = talCost(s, i); if (!(s.stones >= c)) return false; s.stones -= c; s.tal[i]++; return true; }
/** 환생석을 골고루 쓰기 */
export function buyTalents(s) {
  const w = [1, 1.2, 1.4, 2]; let n = 0;
  for (;;) { let bi = -1, bc = Infinity; for (let i = 0; i < 4; i++) { const c = talCost(s, i); if (c <= s.stones && c * w[i] < bc) { bc = c * w[i]; bi = i; } } if (bi < 0 || !buyTalent(s, bi)) return n; n++; }
}
/** 시작 단계: 가 본 곳보다 10단계 뒤까지만, 보스 단계에서는 시작하지 않음 */
export function startStage(s) { let n = Math.max(1, Math.min(1 + 2 * s.tal[3], s.best - 10)); if (isBoss(n)) n--; return n; }
export function rebirth(s) {
  if (!canRebirth(s)) return 0;
  const n = stonesFor(s.run);
  s.stones += n; s.rebirths++; s.lives++; s.gold = 0; s.up = [0, 0, 0]; s.kills = 0; s.hold = 0; s.stall = 0; s.need = 0;
  s.stage = s.run = startStage(s);
  if (s.stage > 1) s.gold = mobStat(s.stage, s).gold * 60;   // 앞 단계를 건너뛴 만큼 밑천
  return n;
}

// ---------- 굴레 ----------
/** 다음 굴레로. 고를 수 있는 축복이 아니면 아무 일도 안 함 */
export function ascend(s, k) {
  if (!s.gate || !blessChoices(s).includes(k)) return false;
  if (s.pending) claim(s);   // 못 받은 장비는 챙기고 돈은 새 굴레에 안 넘어감
  s.bless[k]++; s.loop = Math.min(C.loopMax, s.loop + 1); s.gate = 0;
  s.gold = 10; s.up = [0, 0, 0]; s.stones = 0; s.tal = [0, 0, 0, 0]; s.rebirths = 0; s.kills = 0; s.hold = 0; s.stall = 0; s.need = 0; s.stage = s.run = s.best = 1;
  return true;
}

// ---------- 전투(0.05~0.1초씩) ----------
export function newBattle(s) {
  const b = { hp: derive(s).hp, walk: C.walk, mob: null, ht: 0, mt: 0, cd: [0, 0, 0], guard: 0, rage: 0, boss: 0, down: 0, ice: 0, warn: 0, next: 0, shellT: 0, shell: 0, cut: 0, n: 0, pt: 0, stun: 0, eye: 0 };
  return b;
}
function spawn(s, rng) {
  const m = mobStat(s.stage, s), a = areaOf(s.stage), boss = isBoss(s.stage);
  const pool = MOBS[a], step = (s.stage - 1) % C.areaLen;
  const kind = boss ? BOSSES[a][0] : pool[Math.min(pool.length - 1, Math.floor(rng() * Math.min(pool.length, 2 + Math.floor(step / 2))))];
  return { kind, boss, hp: m.hp, max: m.hp, atk: m.atk, gold: m.gold };
}
export const bossNext = (s) => isBoss(s.stage + 1);
/** 보스 앞에서 [보스 도전]을 기다리는 중인가 */
export const bossReady = (s) => bossNext(s) && s.kills >= C.kills && !s.gate;
export const trickOf = (s, stage = s.stage) => (s.ch ? s.ch.T : isBoss(stage) ? trickAt(areaOf(stage), s.loop) : TRICKS[0]);
export const timeOf = (s, stage = s.stage) => s.ch ? DAILY.time : Math.min(C.bossTime, trickOf(s, stage).time || 99, rulesOf(s.loop).reduce((a, r) => Math.min(a, r.time || 99), 99));
/** 큰 버튼이 쓸 필살기. -1이면 아껴 둠 */
export function pickSkill(s, b) {
  const T = b.mob && b.mob.boss ? trickOf(s) : TRICKS[0], on = (i) => b.cd[i] <= 0, save = T.heavy || T.freeze;
  if (b.warn > 0 && on(1)) return 1;
  if (b.shell && on(0)) return 0;
  if (on(2)) return 2;
  if (on(0) && !T.shell) return 0;
  if (on(1) && !save) return 1;
  return -1;
}
export function startBoss(s, b) { if (!bossReady(s)) return false; go(s, b, s.stage + 1); return true; }
function go(s, b, stage) {
  s.stage = Math.max(1, Math.min(C.stageMax, stage)); s.kills = 0; if (s.stage > s.run) { s.run = s.stage; s.stall = 0; if (!isBoss(s.stage)) s.need = 0; } s.best = Math.max(s.best, s.stage);
  b.hp = derive(s).hp; b.mob = null; b.walk = C.walk; b.boss = 0; b.ht = b.mt = 0; b.whirl = false; b.stun = b.ice = b.warn = b.cut = b.n = b.next = b.shellT = 0; b.shell = trickOf(s).shell ? 1 : 0;
}
export function useSkill(s, b, i) {
  if (b.cd[i] > 0 || b.down > 0 || (i !== 1 && !b.mob)) return false;
  b.cd[i] = SKILLS[i].cd * derive(s).cd;
  if (i === 1) b.guard = SKILLS[1].dur; if (i === 2) b.rage = SKILLS[2].dur;
  if (i === 0) b.whirl = true;
  count(s, 's', 1); return true;
}
function lose(s, b, ev, why) {
  ev.push({ e: 'lose', why, boss: isBoss(s.stage) });
  const wasBoss = isBoss(s.stage), k = wasBoss ? s.stage - 1 : Math.max(1, s.stage - 1);
  if (wasBoss) s.need = Math.min(1e6, bossChance(s, s.stage) * 1.25);   // 진 뒤에는 이만큼 세져야 다시 권함
  go(s, b, k); b.down = 1.6; b.guard = b.rage = 0;
  if (wasBoss) s.kills = C.kills;
  s.hold = wasBoss && s.best <= k + 1 ? 0 : C.retry;   // 처음 만난 보스는 언제든 다시 누를 수 있음
}
function hitMob(s, b, d, mul, rng, ev) {
  const T = b.mob.boss ? trickOf(s) : TRICKS[0];
  if (mul > 1) { if (b.shell) { b.shell = 0; b.shellT = 0; ev.push({ e: 'crack' }); } b.cut = 6; }
  else if (T.dodge && !(b.rage > 0) && ++b.n % 3 === 0) { ev.push({ e: 'miss' }); return; }
  const crit = rng() < d.crit || b.eye > 0, dmg = d.atk * mul * (crit ? 2 : 1) * (b.shell ? 1 / 3 : 1);
  b.eye = 0; b.mob.hp -= dmg; ev.push({ e: 'hit', dmg, crit, big: mul > 1 }); fell(s, b, d, rng, ev);
}
/** 체력이 다했으면 쓰러짐 처리 */
function fell(s, b, d, rng, ev) {
  const T = b.mob.boss ? trickOf(s) : TRICKS[0];
  if (b.mob.hp > 0) return;
  if (T.revive && !b.mob.back) { b.mob.back = 1; b.mob.hp = b.mob.max * .3; ev.push({ e: 'revive' }); return; }
  const pick = withPet(s, 3), lucky = pick > 0 && rng() < pick, m = b.mob, gold = Math.ceil(m.gold * d.gold) * (lucky ? 2 : 1); if (lucky) ev.push({ e: 'petact', i: 3 });
  const easy = m.max <= d.atk;   // 한 방 거리: 달려가고 처치 수도 2배
  s.gold += gold; b.mob = null; b.stun = 0; b.walk = (easy ? C.run : C.walk) * d.walk; b.ht = b.mt = 0;
  b.hp = Math.min(d.hp, b.hp + d.hp * C.regen);
  ev.push({ e: 'kill', gold, boss: m.boss, kind: m.kind }); count(s, 'k', 1); const up = addBond(s, 1); if (up) ev.push({ e: 'bond', i: buddyOf(s), lv: up });
  if (m.boss || rng() < C.dropP * d.drop) ev.push({ e: 'item', item: giveItem(s, s.stage, rng) });
  if (m.boss) {
    const a = areaOf(s.stage), n = s.stage; if (s.best <= n) { s.pets[a]++; ev.push({ e: 'pet', i: a, n: s.pets[a] }); }   // 굴레마다 처음 이길 때 한 번
    s.bosses++; ev.push({ e: 'clear', stage: n });
    if (n >= C.stageMax) { go(s, b, n - 1); s.kills = C.kills; s.gate = 1; s.hold = 0; } else go(s, b, n + 1);
    return;
  }
  s.kills = Math.min(C.kills, s.kills + (easy ? 2 : 1));
  if (s.kills < C.kills || s.hold > 0 || s.gate) return;
  if (bossNext(s)) { if (s.best > s.stage + 1) { go(s, b, s.stage + 1); ev.push({ e: 'stage' }); } return; }   // 이겨 본 보스는 저절로 도전
  go(s, b, s.stage + 1); ev.push({ e: 'stage' });
}
/** 펫 기술: 몬스터가 앞에 있는 동안 시간이 차고, 차면 쓸 수 있을 때 씀 */
function petAct(s, b, d, dt, rng, ev) {
  const i = buddyOf(s), P = PET_SKILLS[i]; if (b.pet !== i) { if (b.pet !== undefined) b.pt = b.stun = b.eye = 0; b.pet = i; }   // 펫이 바뀌면 모은 시간을 안 넘김
  if (!P || !P.every) return;
  const v = petPower(s, i), full = P.quick ? P.every / v : P.every; b.pt = Math.min(full, b.pt + dt); if (b.pt < full) return;
  const done = () => { b.pt = 0; ev.push({ e: 'petact', i }); };
  if (i === 0 || (i === 2 && b.mob.boss)) { done(); const dmg = d.atk * v * (b.shell ? 1 / 3 : 1); b.mob.hp -= dmg; ev.push({ e: 'hit', dmg, pet: 1 }); fell(s, b, d, rng, ev); }
  else if (i === 1) { done(); b.stun = v; } else if (i === 4 && b.hp < d.hp / 2) { done(); b.hp = Math.min(d.hp, b.hp + d.hp * v); } else if (i === 5 && !b.eye) { done(); b.eye = 1; }
}
export function tick(s, b, dt, rng, ev = []) {
  for (let i = 0; i < 3; i++) b.cd[i] = Math.max(0, b.cd[i] - dt);
  if (b.down > 0) { b.down -= dt; return ev; }
  b.guard = Math.max(0, b.guard - dt); b.rage = Math.max(0, b.rage - dt);
  s.stall = Math.min(1e6, s.stall + dt);
  if (s.hold > 0) s.hold = Math.max(0, s.hold - dt);
  if (!b.mob) { b.walk -= dt; if (b.walk <= 0) { b.mob = spawn(s, rng); ev.push({ e: 'spawn' }); } return ev; }
  const d = derive(s); b.hp = Math.min(b.hp, d.hp);
  if (s.auto) { if (b.mob.boss) { const i = pickSkill(s, b); if (i >= 0) useSkill(s, b, i); } else { if (b.mob.hp > d.atk * 4) { useSkill(s, b, 0); useSkill(s, b, 2); } if (b.hp < d.hp * 0.6) useSkill(s, b, 1); } }
  if (b.whirl) { b.whirl = false; ev.push({ e: 'whirl' }); hitMob(s, b, d, 12, rng, ev); if (!b.mob) return ev; }
  petAct(s, b, d, dt, rng, ev); if (!b.mob) return ev;
  let slow = 1;
  if (b.mob.boss) {
    b.boss += dt; if (b.boss >= timeOf(s)) { lose(s, b, ev, 'time'); return ev; }
    const T = trickOf(s); b.cut = Math.max(0, b.cut - dt);
    if (T.shell && !b.shell && (b.shellT = (b.shellT || 0) + dt) >= 14) { b.shell = 1; b.shellT = 0; ev.push({ e: 'shell' }); }
    if (T.heal && b.cut <= 0) b.mob.hp = Math.min(b.mob.max, b.mob.hp + b.mob.max * .01 * dt);
    if (T.fury && b.mob.hp < b.mob.max / 2) slow = 2;
    if (T.heavy || T.freeze) {   // 1.5초 전에 알리고, 그때 방패가 켜져 있으면 막음
      if (!b.warn && b.boss >= (b.next || (b.next = (T.freeze ? 9 : 8) - 1.5))) { b.warn = 1.5; ev.push({ e: 'warn' }); }
      if (b.warn > 0) { b.warn -= dt; if (b.warn <= 0) { b.warn = 0; b.next = b.boss + (T.freeze ? 9 : 8) - 1.5;
        if (b.guard > 0) ev.push({ e: 'block' }); else if (T.freeze) { b.ice = 2; ev.push({ e: 'freeze' }); } else { b.hp -= b.mob.atk * 4; ev.push({ e: 'hurt', dmg: b.mob.atk * 4, big: 1 }); if (b.hp <= 0) { lose(s, b, ev, 'down'); return ev; } } } }
    }
  }
  b.ice = Math.max(0, b.ice - dt);
  if (b.ice <= 0) b.ht += dt * (b.rage > 0 ? 2 : 1);
  if (b.ht >= C.heroGap) { b.ht -= C.heroGap; ev.push({ e: 'swing' }); hitMob(s, b, d, 1, rng, ev); if (!b.mob) return ev; }
  if (b.stun > 0) b.stun -= dt; else b.mt += dt * slow * ruleMul(s, 'fast');
  if (b.mt >= C.mobGap) {
    b.mt -= C.mobGap;
    if (b.guard > 0) ev.push({ e: 'block' });
    else if (buddyOf(s) === 6 && b.pt >= PET_SKILLS[6].every / petPower(s, 6)) { b.pt = 0; ev.push({ e: 'petact', i: 6 }, { e: 'block' }); }
    else { b.hp -= b.mob.atk; ev.push({ e: 'hurt', dmg: b.mob.atk }); if (b.hp <= 0) lose(s, b, ev, 'down'); }
  }
  return ev;
}

// ---------- 오늘의 도전 ----------
// 본 상태를 복사한 사본으로 싸운다(저장 안 함). 보스는 지금 내 힘에 맞춰지므로 언제 해도 솜씨가 승부
export const DAILY = { time: 60, open: 13, kinds: [
  { name: '큰 주먹', T: { heavy: 1 }, k: 1.4 }, { name: '꽁꽁 바람', T: { freeze: 1, fury: 1 }, k: 1.3 }, { name: '단단한 껍질', T: { shell: 1 }, k: 1.4 }, { name: '불사신', T: { revive: 1, heavy: 1 }, k: 1.1 },
  { name: '날쌘돌이', T: { dodge: 1, fury: 1 }, k: 1.35 }, { name: '회복의 샘', T: { heal: 1, shell: 1 }, k: 1.1 }, { name: '껍질 주먹', T: { shell: 1, heavy: 1 }, k: 1.35 },
] };
/** 폰 현지 날짜의 날 번호 */
export const dayOf = (ms) => { const d = new Date(ms); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export const dailyInfo = (day) => { const k = DAILY.kinds[day % 7]; return { boss: day % 10, kind: k, text: tips(k.T) }; };
/** 오늘 도전할 수 있나. 시계를 멀리 앞으로 돌렸다 되돌렸으면 오늘만 쉬고 다시 열림 */
export function dailyOpen(s, day) { if (s.day > day + 1) s.day = day; return isOpen(s, 'daily') && s.day < day; }
export function startDaily(s, day) {
  if (!dailyOpen(s, day)) return null;
  const i = dailyInfo(day), c = JSON.parse(JSON.stringify(s)); c.pending = null; c.gate = 0; c.auto = false; c.stage = (i.boss + 1) * 10; c.best = C.stageMax; c.ch = { day, T: { ...i.kind.T, f: 1, text: i.text } };
  const b = newBattle(c), d = derive(c), hp = Math.min(1e300, d.atk * (1 + d.crit) / C.heroGap * DAILY.time * i.kind.k * (1 + petShare(c, d.crit)));
  b.shell = i.kind.T.shell ? 1 : 0; b.mob = { kind: BOSSES[i.boss][0], boss: true, hp, max: hp, atk: d.hp / 50, gold: 0 };
  return { s: c, b, day };
}
/** 이긴 상: 가 본 판에서 나오는 가장 좋은 등급을 같은 것 3개(합치면 한 등급 위). 하루 한 번 */
export function winDaily(s, day, rng) {
  if (!dailyOpen(s, day)) return null;
  const k = 'warn'[Math.min(3, Math.floor(rng() * 4))], t = dropTier(s.loop > 1 ? C.stageMax : s.best, 0);
  s.items[k][t] += 3; s.day = day; s.wins++; autoEquip(s); return [k, t];
}

// ---------- 보물 동굴 ----------
// 방 내용과 함정은 씨앗과 고른 것으로만 다시 계산한다: 껐다 켜도 같은 방, 같은 결과
export const CAVE = { open: 15, perDay: 3, rooms: 5, hearts: 2, max: 3, deep: .25, endMin: 10, endGear: 1,
  safe: [{ id: 'coin', name: '동전 더미', min: 4, risk: 0 }, { id: 'arms', name: '작은 무기고', gear: 1, risk: .15 }, { id: 'well', name: '맑은 샘', heart: 1, risk: 0 }],
  bold: [{ id: 'chest', name: '보물 상자', min: 9, risk: .35 }, { id: 'armory', name: '큰 무기고', gear: 2, risk: .4 }, { id: 'hoard', name: '용의 금더미', min: 14, risk: .55 }] };
/** 씨앗 섞기: 0 이상 1 미만 */
const mix = (a, b, c) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35) ^ Math.imul(c + 7, 0x27d4eb2f); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
export function caveDoors(seed, room, hearts) {
  const pool = CAVE.safe.filter((d) => d.id !== 'well' || hearts < CAVE.max), deep = 1 + CAVE.deep * room, pick = (p, k) => { const d = p[Math.floor(mix(seed, room, k) * p.length)]; return d.min ? { ...d, min: Math.round(d.min * deep) } : d; };
  const two = [pick(pool, 1), pick(CAVE.bold, 2)]; return mix(seed, room, 3) < .5 ? two : two.reverse();
}
/** 지금 동굴 모습. picks: 0·1은 고른 문, 2는 나가기. over: ''(진행 중) out clear dead */
export function caveAt(c) {
  const v = { room: 0, hearts: CAVE.hearts, min: 0, gear: 0, over: '', last: null, doors: null };
  for (const p of c.picks) {
    if (v.over) break; if (p === 2) { if (v.room) v.over = 'out'; continue; }
    const d = caveDoors(c.seed, v.room, v.hearts)[p], trap = mix(c.seed, v.room, 4) < d.risk; v.last = { d, trap }; v.room++;
    if (trap) v.hearts--; else { v.min += d.min || 0; v.gear += d.gear || 0; v.hearts = Math.min(CAVE.max, v.hearts + (d.heart || 0)); }
    if (v.hearts <= 0) { v.over = 'dead'; v.min = Math.round(v.min / 2); v.gear = Math.ceil(v.gear / 2); } else if (v.room >= CAVE.rooms) { v.over = 'clear'; v.min += CAVE.endMin; v.gear += CAVE.endGear; }
  }
  if (!v.over) v.doors = caveDoors(c.seed, v.room, v.hearts); return v;
}
export const caveOpen = (s) => isOpen(s, 'cave');
/** 오늘 남은 횟수. 시계를 멀리 앞으로 돌렸다 되돌렸으면 오늘만 쉬고 다시 열림 */
export function caveLeft(s, day) { const c = s.cave; if (!caveOpen(s)) return 0; if (c.day > day + 1) { c.day = day; c.n = CAVE.perDay; } return c.day < day ? CAVE.perDay : Math.max(0, CAVE.perDay - c.n); }
export function caveEnter(s, day, rng) { const n = caveLeft(s, day); if (s.cave.on || !n) return false; s.cave = { day: Math.max(day, s.cave.day), n: CAVE.perDay - n + 1, on: 1, seed: Math.floor(rng() * 2 ** 31), far: s.loop > 1 ? C.stageMax : s.best, picks: [] }; return true; }
export function cavePick(s, p) { const v = caveAt(s.cave); if (!s.cave.on || v.over || ![0, 1, 2].includes(p) || (p === 2 && !v.room)) return false; s.cave.picks.push(p); return true; }
/** N분 동안 켜 두고 버는 돈 */
export function goldFor(s, min) { const q = pace(s, farmStage(s)); return Math.floor(min * 60 / q.sec * q.gold); }
/** 가방 받기. 끝난 동굴만, 한 번만 */
export function caveClaim(s) {
  const v = caveAt(s.cave); if (!s.cave.on || !v.over) return null;
  const gold = goldFor(s, v.min), items = Array.from({ length: v.gear }, (_, i) => ['warn'[Math.floor(mix(s.cave.seed, i, 5) * 4)], dropTier(s.cave.far || s.best, mix(s.cave.seed, i, 6))]);
  s.gold += gold; for (const [k, t] of items) s.items[k][t]++; autoEquip(s); s.cave.on = 0; s.cave.picks = []; if (v.over === 'clear') count(s, 'c', 1); return { gold, items, over: v.over };
}

// ---------- 자리 비움 ----------
/** 이 단계에서 1마리 잡는 데 걸리는 평균 시간과 버틸 수 있는지 */
export function pace(s, stage) {
  const d = derive(s), m = mobStat(stage, s), hits = Math.max(1, Math.ceil(m.hp / (d.atk * (1 + d.crit))));
  const fight = hits * C.heroGap, hurt = Math.floor(fight / C.mobGap * ruleMul(s, 'fast')) * m.atk;
  return { sec: (m.hp <= d.atk ? C.run : C.walk) * d.walk + fight, ok: hurt < d.hp && (hurt - d.hp * C.regen) * C.kills < d.hp, gold: Math.ceil(m.gold * d.gold * (1 + withPet(s, 3))) };
}
export function farmStage(s) {
  let n = isBoss(s.stage) ? s.stage - 1 : s.stage;
  while (n > 1 && (isBoss(n) || !pace(s, n).ok)) n--;
  return n;
}
/** 켰을 때 한 번: 비운 시간만큼 보상을 pending에 쌓고 마지막 시각을 지금으로. 저장은 부르는 쪽이 한 번에 */
export function settle(s, now, rng) {
  const gone = Math.floor((now - s.last) / 1000); s.last = now;
  if (!(gone >= C.offMin)) return false;
  const p = s.pending || { sec: 0, gold: 0, items: [] };
  const sec = Math.min(gone, C.offMax - p.sec);
  if (sec <= 0) return !!s.pending;
  const stage = farmStage(s), q = pace(s, stage), kills = sec / q.sec * C.offRate;
  p.sec += sec; p.gold += Math.floor(kills * q.gold);
  const want = Math.min(5000, kills * C.dropP * C.offDrop * derive(s).drop), n = Math.floor(want) + (rng() < want % 1 ? 1 : 0);
  for (let i = 0; i < n; i++) p.items.push(['warn'[Math.min(3, Math.floor(rng() * 4))], dropTier(stage, rng())]);
  count(s, 'k', Math.round(kills)); addBond(s, Math.round(kills)); s.pending = p; return true;
}
export function claim(s) {
  const p = s.pending; if (!p) return null;
  s.pending = null; s.gold += p.gold; for (const [k, t] of p.items) s.items[k][t]++;
  autoEquip(s); return p;
}

// ---------- 지금 할 일(큰 버튼) ----------
/** 보스를 이길 만한지: 피해·버티기를 어림. 1 이상이면 해볼 만함 */
export function bossChance(s, stage = s.stage + 1) {
  const d = derive(s), m = mobStat(stage, s), dps = d.atk * (1 + d.crit) / C.heroGap;
  const need = m.hp / dps, live = d.hp / m.atk * C.mobGap / ruleMul(s, 'fast');
  return Math.min(timeOf(s, stage), live) / need * trickOf(s, stage).f;
}
/** 환생을 권할 때: 이번 삶의 새 기록이 8분(켠 시간) 넘게 없음 */
export const wantRebirth = (s) => canRebirth(s) && s.stall > 480;
export const canTalent = (s) => TALENTS.some((_, i) => s.stones >= talCost(s, i));
export function nextAction(s) {
  if (s.gate) return 'loop';
  if (canTalent(s)) return 'talent';
  if (bossReady(s) && bossChance(s) >= Math.max(0.9, s.need)) return 'boss';
  if (mergeable(s)) return 'merge';
  if (wantRebirth(s)) return 'rebirth';
  const i = nextBuy(s);
  if (i >= 0 && s.gold >= upCost(i, s.up[i])) return 'grow';
  if (bossReady(s) && bossChance(s) >= Math.max(0.7, s.need)) return 'boss';
  return 'wait';
}

// ---------- 하나씩 열기 ----------
// met의 비트 = 소개를 마친 것. 조건을 채웠거나 소개를 마쳤으면 열림.
// of는 한 번 채우면 다시 안 풀리는 것만(best는 굴레에서만 처음으로 가고, 그때는 loop > 1)
export const OPENS = [
  { k: 'gear', name: '장비', how: '몬스터를 잡다 보면 나와요', what: '좋은 것을 저절로 껴요', of: (s) => Object.values(s.items).some((a) => a.some(Boolean)) },
  { k: 'pet', name: '펫과 꾸미기', how: '첫 보스를 이기면 열려요', what: '펫이 따라와요. 망토도 생겼어요', of: (s) => s.pets.some(Boolean) },
  { k: 'daily', name: '오늘의 도전', how: `${DAILY.open}판에 가면 열려요`, what: '하루 한 번, 특별한 보스예요', of: (s) => s.best >= DAILY.open },
  { k: 'book', name: '업적 수첩', how: '몬스터 100마리를 잡으면 열려요', what: '목표를 채우면 더 강해져요', of: (s) => stars(s) + achAll(s) > 0 },
  { k: 'cave', name: '보물 동굴', how: `${CAVE.open}판에 가면 열려요`, what: '문을 골라 보물을 주워요', of: (s) => s.best >= CAVE.open || !!s.cave.on },
  { k: 're', name: '환생', how: '서리 용을 이기면 열려요', what: '다시 시작하고 훨씬 강해져요', of: (s) => canRebirth(s) || s.best > 20 || s.stones > 0 || s.lives > 0 },
];
const bit = (k) => 1 << OPENS.findIndex((o) => o.k === k);
export const metOf = (...ks) => ks.reduce((a, k) => a | bit(k), 0);
export const isOpen = (s, k) => !!(s.met & bit(k)) || s.loop > 1 || OPENS.find((o) => o.k === k).of(s);
/** 열렸는데 아직 소개하지 않은 첫 번째 것 */
export const newOpen = (s) => OPENS.find((o) => !(s.met & bit(o.k)) && isOpen(s, o.k)) || null;
export const nextOpen = (s) => OPENS.find((o) => !isOpen(s, o.k)) || null;
/** 소개를 마침. 바뀌었으면 true */
export function meet(s, k) { if (s.met & bit(k) || !isOpen(s, k)) return false; s.met |= bit(k); return true; }

/** 기록을 내보낼 때가 됐나: 첫 환생 뒤, 내보낸 지 7일. 시계를 앞으로 돌렸다 되돌려도 영영 안 막히게 */
export const keepDue = (s, day) => (s.lives > 0 || s.loop > 1) && (day - s.kept >= 7 || s.kept > day + 1);

// ---------- 숫자 읽기 ----------
const UNIT = ['', '만', '억', '조', '경', '해', '자', '양', '구', '간', '정', '재', '극'];
export function fmt(n) {
  if (!Number.isFinite(n)) return '아주 많음';
  if (n < 10) return String(Math.round(n * 10) / 10).replace(/\.0$/, '');
  if (n < 1e4) return Math.floor(n).toLocaleString('en-US');
  let u = Math.min(UNIT.length - 1, Math.floor(Math.log10(n) / 4)); let x = n / 1e4 ** u;
  if (x < 1) { u--; x = n / 1e4 ** u; }
  if (x >= 1e4) return n.toExponential(2).replace('e+', '×10^');
  return (x >= 1000 ? Math.floor(x).toLocaleString('en-US') : x >= 100 ? Math.floor(x) : Math.floor(x * 10) / 10) + UNIT[u];
}
export function fmtTime(sec) { const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? `${h}시간${m ? ` ${m}분` : ''}` : `${Math.max(1, m)}분`; }
