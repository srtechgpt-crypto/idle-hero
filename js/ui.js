// 화면·버튼·시간. 계산은 core.js, 저장은 store.js
import * as K from './core.js';
import * as D from './store.js';
import * as A from './audio.js';
import { loadArt, makeView, portrait } from './art.js';
export const VERSION = '9.0.0';
const $ = (q) => document.querySelector(q), F = K.fmt, rng = Math.random;
/** 오늘의 도전 중이면 { s: 사본, b, day }. 사본은 저장하지 않는다 */
let ch = null, warnOn = false, loop = 0, s, b, view, tab = 'up', lastWall = 0, lastPerf = 0, saveAt = 0, uiAt = 0, playing = false, warned = false, modalOn = false, html = '';
const db = { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: (k) => localStorage.removeItem(k) };
const icon = (r, c) => `<i class="it" style="background-position:${-c * 32}px ${-r * 32}px"></i>`;
const ROW = { w: 0, a: 1, r: 2, n: 3 };
const gear = (k, t) => icon(ROW[k], t);

const josa = (w) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '이' : '가');
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1900); }
const today = () => K.dayOf(Date.now()), S = () => (ch ? ch.s : s), B = () => (ch ? ch.b : b);
const ME = Math.random().toString(36).slice(2) + Date.now();
const owner = () => { try { return db.getItem('srhero.owner'); } catch { return ME; } };
function otherWindow() { playing = false; A.pause(); modal('<h2>다른 창에서 하고 있어요</h2><p>한 창에서만 할 수 있어요. 다른 창을 닫고 다시 눌러 주세요.</p><button class="big" data-m="ok">다시 확인</button>', { ok: () => location.reload() }); }
function store() {
  if (owner() !== ME) { otherWindow(); return false; }   // 나중에 연 창이 주인. 잠금이 안 되는 브라우저에서도 덮어쓰지 않게
  const ok = D.save(db, s, lastWall || Date.now()); saveAt = performance.now();
  if (!ok && !warned) { warned = true; toast('저장이 안 돼요. 폰 저장 공간을 확인해 주세요'); } if (ok) warned = false; $('#save').hidden = ok; return ok;
}
/** 비어 있던 시간 처리. 모든 버튼과 화면 그리기가 먼저 부른다 */
function wake() {
  const now = Date.now(), gap = (now - lastWall) / 1000; if (gap < 1 && gap >= 0) { lastWall = now; return; }
  const from = lastWall; lastWall = now; lastPerf = performance.now();
  if (gap >= K.C.offMin) { endDaily(); s.last = from; if (K.settle(s, now, rng)) { b = K.newBattle(s); store(); if (owner() === ME) showReward(); } }
  else if (gap > 0 && playing && !modalOn && !ch) for (let t = 0; t < gap; t += 0.1) K.tick(s, b, 0.1, rng);
}

// ---------- 창 ----------
function modal(inner, acts) {
  modalOn = true; $('#toast').classList.remove('on'); const m = $('#modal'); m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${inner}</div>`; m.hidden = false;
  m.onclick = (e) => { const x = e.target.closest('[data-m]'); if (x) { A.init(); acts[x.dataset.m](); } };
}
let later = null;     // 보상을 받은 뒤 이어서 할 일(파일을 고르는 사이 보상이 생겼을 때)
let inCave = false;   // 동굴 창을 보던 중. 자리 비움 보상을 받으면 그 방으로 돌아감
function closeModal() { modalOn = inCave = false; $('#modal').hidden = true; }
function showReward() {
  const p = s.pending; if (!p) return;
  const c = {}; for (const [k, t] of p.items) { const q = k + t; c[q] = (c[q] || 0) + 1; }
  modal(`<h2>다녀오셨어요!</h2><p>용사가 ${K.fmtTime(p.sec)} 동안 사냥했어요${p.sec >= K.C.offMax ? '<br>(한 번에 8시간까지)' : ''}</p><div class="sum">+${F(p.gold)}</div>
    <div class="items">${Object.keys(c).sort((x, y) => y[1] - x[1]).slice(0, 10).map((q) => `<span>${gear(q[0], +q[1])}×${F(c[q])}</span>`).join('')}</div><button class="big" data-m="ok">받기</button>`,
  { ok: () => {
    const had = p.sec; wake(); if (!s.pending || s.pending.sec !== had || owner() !== ME) return;   // 그사이 더 벌었으면 새 금액을 먼저 보여 줌
    const before = JSON.stringify(s); K.claim(s);
    if (!store()) { s = JSON.parse(before); toast('저장이 안 돼서 아직 못 받았어요. 다시 눌러 주세요'); return; }
    const back = inCave && s.cave.on; A.sfx('coin'); closeModal(); render(true); if (later) { const f = later; later = null; f(); } else if (back) caveRoom();
  } });
}
function askRebirth() {
  const n = K.stonesFor(s.run);
  modal(`<h2>환생할까요?</h2><p>환생석 <b>${n}개</b>를 받아 영원히 강해져요.<br>처음부터 다시 가지만 훨씬 빨리 지나가요.</p><p class="note">처음으로 돌아가는 것: 단계, 돈, 강화<br>그대로 남는 것: 장비, 환생석, 타고난 힘</p><button class="big" data-m="ok">환생하기</button><button class="mini" data-m="no">조금 더 할래요</button>`,
    { no: closeModal, ok: () => { wake(); if (s.pending) return; const got = K.rebirth(s); b = K.newBattle(s); closeModal(); tab = 're'; store(); A.sfx('level'); toast(`환생석 ${got}개! 무엇을 키울지 골라 보세요`); render(true); } });
}
function askLoop() {
  const c = K.blessChoices(s), next = K.rulesOf(s.loop + 1), did = {};
  for (const k of c) did['b' + k] = () => { wake(); if (s.pending) return; const before = JSON.stringify(s); if (!K.ascend(s, k)) return;
    if (!store()) { s = JSON.parse(before); toast('저장이 안 돼서 아직 못 넘어갔어요. 다시 눌러 주세요'); return; }   // 저장된 뒤에만 넘어감
    b = K.newBattle(s); closeModal(); tab = 'up'; A.sfx('level'); toast(`${F(s.loop)}번째 굴레, ${K.MOODS[K.moodOf(s.loop)]}! ${K.BLESS[k].name}을 받았어요`); render(true); };
  did.no = closeModal;
  modal(`<h2>${F(s.loop)}번째 굴레를 깼어요!</h2><p>축복 하나를 고르면 다음 굴레로 가요.<br>${s.loop > 60 ? '이제 축복 힘은 고른 비율대로 나뉘어요. 고른 쪽은 세지고, 다른 쪽은 조금 줄어요.' : '축복은 영원히 남아요.'}</p>${c.map((k) => `<button class="buy wide" data-m="b${k}">${K.BLESS[k].name}<small>${K.BLESS[k].text}${s.bless[k] ? ` · 지금 ${F(s.bless[k])}개` : ''}</small></button>`).join('')}<p class="note">다음 세상: <b>${K.MOODS[K.moodOf(s.loop + 1)]}</b> · 보스가 새 기술을 하나 더 써요<br>${next.map((r) => `<b>${r.name}</b> ${r.text}`).join('<br>')}</p><p class="note">처음으로: 판, 돈, 강화, 환생석, 타고난 힘<br>그대로: 장비, 펫, 축복</p><button class="mini" data-m="no">조금 이따 갈래요</button>`, did);
}
// ---------- 오늘의 도전 ----------
function endDaily() { if (ch) { ch = null; view.clear(); } }
function askDaily() {
  const day = today(), i = K.dailyInfo(day);
  if (!K.dailyOpen(s, day)) { toast(s.day >= day ? '오늘은 이겼어요! 내일 새 도전이 와요' : `${K.DAILY.open}판에 가면 열려요`); return; }
  if (b.mob && b.mob.boss) { toast('지금 보스와 싸운 뒤에 해요'); return; }
  know('daily'); modal(`<h2>오늘의 도전</h2><p><b>${K.BOSSES[i.boss][1]}</b> · ${i.kind.name}</p><p>${i.text}</p><p class="note">1분 안에 이기면 장비 3개를 받아요.<br>져도 잃는 것 없고, 이길 때까지 다시 할 수 있어요.</p><button class="big" data-m="ok">도전!</button><button class="mini" data-m="no">나중에 할래요</button>`,
    { no: closeModal, ok: goDaily });
}
function goDaily() { wake(); if (s.pending) return; closeModal(); ch = K.startDaily(s, today()); if (ch) { view.clear(); A.sfx('roar'); } render('tab'); }
function doneDaily(win) {
  const day = ch.day; endDaily();
  if (!win) { modal('<h2>아깝다!</h2><p>잃은 건 없어요.<br>큰 버튼을 부지런히 누르면 이길 수 있어요.</p><button class="big" data-m="ok">다시 도전</button><button class="mini" data-m="no">나중에 할래요</button>', { no: () => { closeModal(); render('tab'); }, ok: goDaily }); render('tab'); return; }
  const before = JSON.stringify(s), got = K.winDaily(s, day, rng), saved = got && store();
  if (got && !saved) s = JSON.parse(before);
  if (!got) { render('tab'); return; }
  if (!saved) { if (modalOn) return; modal('<h2>이겼어요!</h2><p>저장이 안 돼서 상을 아직 못 받았어요.<br>폰 저장 공간을 확인해 주세요.</p><button class="big" data-m="ok">다시 받기</button>', { ok: () => { closeModal(); ch = { day }; doneDaily(true); } }); render('tab'); return; }
  A.sfx('level'); modal(`<h2>도전 성공!</h2><p>${K.GRADES[got[1]]} ${K.SLOTS[got[0]]} 3개를 받았어요.<br>합치면 한 등급 위가 돼요.</p><div class="items"><span>${gear(got[0], got[1])}×3</span></div><p class="note">지금까지 ${F(s.wins)}번 이겼어요. 내일 새 도전이 와요.</p><button class="big" data-m="ok">좋아요!</button>`, { ok: () => { closeModal(); render('tab'); } }); render('tab');
}
// ---------- 보물 동굴 ----------
const hearts = (n) => `<span class="hearts" aria-label="하트 ${n}개">${Array.from({ length: K.CAVE.max }, (_, i) => `<i class="${i < n ? '' : 'no'}">${icon(4, 4)}</i>`).join('')}</span>`;
const mins = (v) => `돈 ${Math.round(v)}분치`, bag = (v) => [v.min ? mins(v.min) : '', v.gear ? `장비 ${v.gear}개` : ''].filter(Boolean).join(', ') || '비어 있음';
const big = (r, c) => `<i class="it" style="background-position:${-c * 48}px ${-r * 48}px"></i>`;
const doorPic = (d) => (d.heart ? big(4, 4) : d.gear ? big(0, 3) + (d.gear > 1 ? big(1, 3) : '') : big(4, 7).repeat(d.id === 'coin' ? 1 : d.id === 'chest' ? 2 : 3));
/** 저장된 뒤에만 바뀐 것으로 침 */
function caveDo(f) { const before = JSON.stringify(s.cave), ok = f(); if (ok && !store()) { s.cave = JSON.parse(before); if (owner() === ME) toast('저장이 안 돼요. 다시 눌러 주세요'); return false; } return ok; }
function askCave() {
  if (b.mob && b.mob.boss) { toast('지금 보스와 싸운 뒤에 해요'); return; }
  know('cave'); if (s.cave.on) { caveRoom(); return; }
  const left = K.caveLeft(s, today()); if (!left) { toast(K.caveOpen(s) ? '오늘은 다 들어갔어요! 내일 또 열려요' : `${K.CAVE.open}판에 가면 열려요`); return; }
  modal(`<h2>보물 동굴</h2><p>방 5개를 지나며 보물을 주워요.<br>방마다 <b>문 하나</b>를 골라요.</p><p class="note">함정에 걸리면 하트가 하나 줄어요.<br>하트가 다 없어지면 주운 것의 절반만 가져와요.<br>원래 가진 돈과 장비는 잃지 않아요.</p><button class="big" data-m="ok">들어가기<small>오늘 ${left}번 남았어요</small></button><button class="mini" data-m="no">나중에 할래요</button>`,
    { no: closeModal, ok: () => { wake(); if (s.pending) return; if (caveDo(() => K.caveEnter(s, today(), rng))) { A.sfx('roar', .6); caveRoom(); } } });
}
function caveRoom() {
  inCave = true; const v = K.caveAt(s.cave), L = v.last, said = !L ? '어느 문으로 갈까요?' : L.trap ? `<b class="bad">함정이다! 하트를 하나 잃었어요</b>` : `<b class="good">${L.d.name}: ${L.d.heart ? '하트 하나를 채웠어요' : L.d.gear ? `장비 ${L.d.gear}개` : mins(L.d.min)}${L.d.heart ? '' : '를 주웠어요'}</b>`;
  if (v.over) { caveEnd(v, said); return; }
  const go = (p) => () => { wake(); if (s.pending) return; const t = K.caveAt(s.cave); if (!caveDo(() => K.cavePick(s, p))) return; const n = K.caveAt(s.cave); if (p < 2) A.sfx(n.hearts < t.hearts ? 'hurt' : n.last.d.gear ? 'item' : 'coin'); caveRoom(); };
  modal(`<div class="cavetop"><b>${v.room + 1}번째 방 <small>/ ${K.CAVE.rooms}</small></b>${hearts(v.hearts)}</div><p class="say">${said}</p><div class="doors">${v.doors.map((d, i) => `<button data-m="d${i}"><span class="pic">${doorPic(d)}</span><b>${d.name}</b><span>${d.heart ? '하트 하나' : d.gear ? `장비 ${d.gear}개` : mins(d.min)}</span><em class="${d.risk ? 'bad' : 'good'}">${d.risk ? `함정 ${Math.round(d.risk * 100)}%` : '안전해요'}</em></button>`).join('')}</div><p class="note">가방: <b>${bag(v)}</b>${v.hearts === 1 && v.room ? `<br><span class="bad">마지막 하트! 잃으면 ${bag({ min: v.min / 2, gear: Math.ceil(v.gear / 2) }).replace('비어 있음', '빈손')}만 남아요</span>`.replace('빈손만 남아요', '빈손으로 나와요') : ''}</p>${v.room ? '<button class="mini" data-m="out">가방 들고 나가기</button>' : ''}`,
    { d0: go(0), d1: go(1), out: go(2) });
}
function caveEnd(v, said) {
  const got = () => { wake(); if (s.pending) return; const before = JSON.stringify(s), r = K.caveClaim(s); if (!r) { closeModal(); render(true); return; }
    if (!store()) { s = JSON.parse(before); if (owner() === ME) toast('저장이 안 돼서 아직 못 받았어요. 다시 눌러 주세요'); return; }
    A.sfx('coin'); A.sfx('level', .6); const c = {}; for (const [k, t] of r.items) c[k + t] = (c[k + t] || 0) + 1; const left = K.caveLeft(s, today());
    modal(`<h2>보물을 챙겼어요!</h2><div class="sum">+${F(r.gold)}</div><div class="items">${Object.keys(c).map((q) => `<span>${gear(q[0], +q[1])}×${c[q]}</span>`).join('')}</div><p class="note">${left ? `오늘 ${left}번 더 들어갈 수 있어요` : '오늘은 다 들어갔어요. 내일 또 열려요'}</p><button class="big" data-m="ok">좋아요!</button>`, { ok: () => { closeModal(); render('tab'); } }); render('tab'); };
  modal(`<h2>${v.over === 'clear' ? '끝까지 왔어요!' : v.over === 'dead' ? '동굴에서 쫓겨났어요' : '무사히 나왔어요!'}</h2><p class="say">${v.over === 'out' ? '주운 것을 모두 들고 나왔어요' : said}</p><p>${v.over === 'clear' ? `끝 상자도 열었어요: ${mins(K.CAVE.endMin)}, 장비 ${K.CAVE.endGear}개` : v.over === 'dead' ? '주운 것의 절반만 들고 나왔어요' : ''}</p><p class="note">가방: <b>${bag(v)}</b></p><button class="big" data-m="ok">가방 열기</button>`, { ok: got });
}
// ---------- 업적 수첩 ----------
const starUp = () => Math.round(K.stars(s) * K.STAR.up * 100);
function askBook() {
  know('book');
  let say = '별 하나마다 공격·체력·돈이 1%씩 늘어요';
  const open = () => {
    const all = K.achAll(s), did = { ok: () => { closeModal(); render(true); }, all: take(-1) };
    const rows = K.ACHS.map((a, i) => { const r = K.achReady(s, i), got = s.ach[i], v = a.of(s), to = a.to[Math.min(4, got)], u = a.unit || (i === 0 ? '마리' : i === 7 ? '개' : '번'); did['a' + i] = take(i);
      return { r, end: got > 4, h: `<div class="ach ${r ? 'go' : ''}"><div><b>${a.name}</b><span class="st" aria-label="별 ${got}개">${'★'.repeat(got)}<i>${'★'.repeat(5 - got)}</i></span><div class="pbar"><i style="width:${Math.min(100, Math.floor(v / to * 100))}%"></i></div><small>${got > 4 ? `다 했어요! ${F(v)}${u}` : `${F(v)} / ${F(to)}${u}`}</small></div>${r ? `<button class="buy" data-m="a${i}">받기<small>별 ${r}개</small></button>` : ''}</div>` }; });
    rows.sort((x, y) => !!y.r - !!x.r || x.end - y.end);
    modal(`<h2>업적 수첩</h2><p class="stars">★ ${K.stars(s)}<small> / 50</small></p><p>공격·체력·돈 <b>+${starUp()}%</b></p><p class="note" id="say">${say}</p><div class="achs">${rows.map((x) => x.h).join('')}</div><div class="foot">${all ? `<button class="mini" data-m="ok">닫기</button><button class="big" data-m="all">모두 받기<small>별 ${all}개</small></button>` : '<button class="big" data-m="ok">닫기</button>'}</div>`, did);
  };
  const take = (i) => () => { wake(); if (s.pending) return; const before = JSON.stringify(s), r = K.achTake(s, i); if (!r) return;
    if (!store()) { s = JSON.parse(before); if (owner() === ME) $('#say').textContent = '저장이 안 돼서 아직 못 받았어요. 다시 눌러 주세요'; return; }
    A.sfx('coin'); A.sfx('level', .6); say = `<b class="good">별 ${r.n}개와 돈 ${F(r.gold)}을 받았어요!</b>`; const y = $('#modal .box').scrollTop; open(); $('#modal .box').scrollTop = i < 0 ? 0 : y; render(true); };
  open();
}
/** 새로 채운 목표를 모아 한 번 알림. 받기와 상관없이 목표마다 다다른 단계로 비교. 켜자마자는 빨간 점만 */
let reach = null;
function achWatch() {
  if (modalOn || $('#toast').classList.contains('on')) return; const now = K.ACHS.map((_, i) => s.ach[i] + K.achReady(s, i)), up = reach ? now.flatMap((n, i) => (n > reach[i] && K.achReady(s, i) ? [i] : [])) : []; reach = now;
  if (up.length && s.met & K.metOf('book')) toast(`업적 「${K.ACHS[up[0]].name}」${up.length > 1 ? ` 외 ${up.length - 1}개` : ''} 달성! [모음] 수첩에서 별을 받으세요`);
}
// ---------- 하나씩 열기 ----------
/** 가 본 곳은 소개를 마친 것으로. 여기서 저장하지 않음: 그리는 중이나 창을 여는 중에 「다른 창」 안내를 덮지 않게. 5초마다·나갈 때 저장됨 */
function know(k) { if (!ch) K.meet(s, k); }
let newK = '', newAt = 0;
/** 새로 열린 것 한 줄. 게임을 멈추지 않고 아래 칸 맨 위에 둔다 */
function news() {
  const o = ch ? null : K.newOpen(s); if (!o) { newK = ''; return ''; } if (newK !== o.k) { newK = o.k; newAt = performance.now(); }
  return `<div class="row new ${performance.now() - newAt < 600 ? 'soon' : ''}"><div><b><em>새로 열렸어요</em> ${o.name}</b><small>${o.what}</small></div><button class="buy" data-a="new">보러 가기</button></div>`;
}
function goNew() {
  const o = K.newOpen(s); if (!o || performance.now() - newAt < 600) return;   // 막 나타난 줄은 다른 단추를 누르려던 손가락일 수 있음
  if (o.k === 'gear' || o.k === 're') { tab = o.k; render('tab'); } else ({ book: askBook, pet: askPet, daily: askDaily, cave: askCave })[o.k]();
}
// ---------- 용사 꾸미기 ----------
function askLook() {
  know('pet');
  const cap = K.CAPE_NAMES.map((n, i) => i), bl = K.GRADES.map((n, i) => i); let say = '새 보스를 이기거나 좋은 칼을 얻으면 늘어요', turn = 0;
  const open = () => {
    const now = K.lookOf(s), cell = (k, i, has, on, label) => `<button class="${on ? 'on' : ''} ${has ? '' : 'no'}" data-m="${k}${i}" aria-label="${label}"><canvas width="64" height="48"></canvas></button>`;
    modal(`<h2>용사 꾸미기</h2><canvas id="me" width="64" height="48"></canvas><p class="note" id="say">${say}</p>
      <div class="lh"><b>망토</b><button class="mini ${s.look.c < 0 ? 'on' : ''}" data-m="ca">저절로</button></div><div class="looks">${cap.map((i) => cell('c', i, K.hasCape(s, i), s.look.c >= 0 && now.c === i, K.CAPE_NAMES[i])).join('')}</div>
      <div class="lh"><b>칼</b><button class="mini ${s.look.w < 0 ? 'on' : ''}" data-m="wa">저절로</button></div><div class="looks">${bl.map((i) => cell('w', i, K.hasBlade(s, i), s.look.w >= 0 && now.w === i, `${K.GRADES[i]} 칼`)).join('')}</div><button class="big" data-m="ok">다 골랐어요</button>`, did);
    const c = [...document.querySelectorAll('#modal .looks canvas')]; cap.forEach((i) => portrait(c[i], { c: i, w: -1 }, 5)); bl.forEach((i) => portrait(c[cap.length + i], { c: now.c, w: i }, 8)); portrait($('#me'), now, turn);
  };
  const pick = (k, v, t) => () => { wake(); if (s.pending) return; s.look[k] = v; say = t; turn = k === 'w' ? 8 : 5; A.sfx('item'); store(); const y = $('#modal .box').scrollTop; if (!modalOn || !$('#me')) return; open(); $('#modal .box').scrollTop = y; };
  const did = { ok: () => { closeModal(); render(true); }, ca: pick('c', -1, '가진 망토 가운데 가장 나중 보스의 망토를 입어요'), wa: pick('w', -1, '지금 낀 칼 모양으로 보여요') }, tell = (t) => { say = t; $('#say').textContent = t; };
  for (const i of cap) did['c' + i] = () => (K.hasCape(s, i) ? pick('c', i, `${K.CAPE_NAMES[i]}, 바꿀 때까지 계속 입어요`)() : tell(`${K.BOSSES[i - 1][1]}${josa(K.BOSSES[i - 1][1]) === '이' ? '을' : '를'} 이기면 생겨요`));
  for (const i of bl) did['w' + i] = () => (K.hasBlade(s, i) ? pick('w', i, `${K.GRADES[i]} 칼 모양, 힘은 낀 칼 그대로예요`)() : tell(`${K.GRADES[i]} 칼을 얻으면 생겨요`));
  open();
}
// ---------- 펫 고르기 ----------
const petPic = (i) => `<i style="background-image:url(assets/mon/${K.PETS[i][0]}.png)"></i>`, petHint = (i) => `${K.BOSSES[i][1]}${josa(K.BOSSES[i][1]) === '이' ? '을' : '를'} 이기면 만나요`;
function askPet(first) {
  know('pet');
  let say = first === undefined || s.pets[first] ? '누르면 그 펫이 따라와요' : petHint(first);
  const open = () => {
    const i = K.buddyOf(s), did = { ok: () => { closeModal(); render(true); }, auto: pick(-1, '가장 나중에 만난 펫이 따라와요') }; K.PETS.forEach((_, k) => { did['p' + k] = s.pets[k] ? pick(k, '바꿀 때까지 계속 따라와요') : () => { say = petHint(k); $('#say').textContent = say; }; });
    let top = '<p>아직 펫이 없어요.<br>첫 보스를 이기면 만나요.</p>';
    if (i >= 0) { const n = s.bond[i], L = K.petLv(n), from = K.BOND[L - 1], to = K.BOND[L], p = K.PETS[i];
      top = `<div class="mypet">${petPic(i)}</div><p><b>${p[1]} 레벨 ${L}</b> · ${K.PET_SKILLS[i].name}<br><small class="for">${[3, 7, 8].includes(i) ? '모을 때 좋아요' : '보스전에 좋아요'}</small></p><p class="skl">${K.PET_SKILLS[i].text(K.petPower(s, i))}</p><div class="pbar"><i style="width:${to ? Math.floor((n - from) / (to - from) * 100) : 100}%"></i></div><p class="note">${to ? `${F(to - n)}마리 더 잡으면 레벨 ${L + 1}` : '가장 높은 레벨이에요'}</p>`; }
    modal(`<h2>펫 고르기</h2>${top}<div class="lh"><b>데리고 다닐 펫</b><button class="mini ${s.buddy < 0 ? 'on' : ''}" data-m="auto">저절로</button></div><div class="pets big5">${K.PETS.map((p, k) => `<button class="${s.pets[k] ? '' : 'no'} ${k === i ? 'on' : ''}" data-m="p${k}" aria-label="${p[1]}">${petPic(k)}${s.pets[k] ? `<s>Lv${K.petLv(s.bond[k])}</s>` : ''}</button>`).join('')}</div><p class="note" id="say">${say}</p><button class="big" data-m="ok">${i < 0 ? '알겠어요' : '같이 가자!'}</button>`, did);
  };
  const pick = (k, t) => () => { wake(); if (s.pending) return; if (K.buddyOf(s) !== (k < 0 ? K.buddyOf({ ...s, buddy: -1 }) : k)) b.pt = b.stun = b.eye = 0; s.buddy = k; say = t; A.sfx('item'); store(); const y = $('#modal .box').scrollTop; if (!modalOn || !$('#say')) return; open(); $('#modal .box').scrollTop = y; };
  open();
}
// ---------- 기록 지키기 ----------
const when = (ms) => { const d = new Date(ms); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${d.getHours()}시 ${String(d.getMinutes()).padStart(2, '0')}분`; };
const fileOf = () => { const now = Date.now(), d = new Date(now), p = (n) => String(n).padStart(2, '0'); return new File([D.pack({ ...s, kept: today() }, VERSION, now)], `방치용사_기록_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}.txt`, { type: 'text/plain' }); };
const canSend = () => { try { return !!navigator.canShare && navigator.canShare({ files: [new File(['a'], 'a.txt', { type: 'text/plain' })] }); } catch { return false; } };
function askKeep(say = '') {
  const n = s.kept ? today() - s.kept : -1, un = D.undoOf(db, Date.now()), send = canSend(), kept = (t) => { s.kept = today(); store(); if (!modalOn || $('#keep')) { if (owner() === ME) askKeep(t); } else toast('기록을 내보냈어요'); render(true); };
  modal(`<h2 id="keep">기록 지키기</h2><p>기록은 이 폰에만 있어요.<br>파일로 내보내 두면 폰을 바꿔도 이어서 해요.</p><p class="note" id="say">${say || (n < 0 ? '아직 내보낸 적이 없어요' : n < 1 ? '오늘 내보냈어요' : `${n}일 전에 내보냈어요`)}</p>
    <button class="buy wide" data-m="save">파일로 저장<small>폰의 내려받기(다운로드)에 생겨요</small></button>${send ? '<button class="buy wide" data-m="send">카톡 등으로 보내기<small>나에게 보내 두면 편해요</small></button>' : ''}
    <div class="lh"><b>다른 기록으로 바꾸기</b></div><button class="mini wide" data-m="load">파일에서 불러오기</button>${un ? `<button class="mini wide" data-m="undo">바꾸기 전 기록으로 되돌리기<small>${when(un.at)}에 하던 ${lineOf(un.s)}</small></button>` : ''}<button class="big" data-m="ok">닫기</button>`, {
    ok: () => { closeModal(); render('tab'); }, load: () => pickFile(askKeep), undo: () => { const u = D.undoOf(db, Date.now()); if (u) askSwap(u, '바꾸기 전 기록', askKeep); },
    save: () => { wake(); if (s.pending) return; const f = fileOf(), u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); kept('<b class="good">파일을 저장했어요. 내려받기에 있는지 확인해 주세요</b>'); },
    send: () => { wake(); if (s.pending) return; navigator.share({ files: [fileOf()], title: '방치 용사 기록' }).then(() => kept('<b class="good">보냈어요! 파일이 잘 갔는지 확인해 주세요</b>'), (e) => { if (e.name !== 'AbortError' && $('#keep')) $('#say').textContent = '보내지 못했어요. 「파일로 저장」을 눌러 주세요'; }); },
  });
}
const lineOf = (x) => `${F(x.loop)}굴레 ${F(x.best)}판`;
/** 파일을 고르게 함. back: 그만두거나 못 읽었을 때 돌아갈 창 */
let picker = null;
function pickFile(back) {
  if (picker) picker.remove(); const el = picker = document.createElement('input'); el.type = 'file'; el.hidden = true; document.body.append(el);
  el.onchange = async () => {
    const f = el.files[0]; el.remove(); if (!f) return; let r; try { r = f.size > 1e6 ? { err: 'other' } : D.unpack(await f.text(), VERSION, Date.now()); } catch { r = { err: 'broken' }; }
    if (picker !== el) return;   // 그사이 다른 파일을 고르기 시작했음
    const show = () => { if (r.err) modal(`<h2>불러올 수 없어요</h2><p>${{ other: '방치 용사 기록 파일이 아니에요.<br>이름이 「방치용사_기록」으로 시작하는 파일을 골라 주세요.', broken: '파일이 깨졌거나 고쳐졌어요.<br>다시 내보낸 파일을 골라 주세요.', newer: '더 새 판에서 만든 파일이에요.<br>인터넷을 켜고 게임을 두 번 껐다 켠 뒤 다시 해 주세요.' }[r.err]}</p><p class="note">지금 기록은 그대로예요.</p><button class="big" data-m="ok">알겠어요</button>`, { ok: () => back() }); else askSwap(r, '파일에 있는 기록', back); };
    if (owner() !== ME) { otherWindow(); return; } wake(); if (s.pending) { later = show; if (!$('#modal .sum')) showReward(); } else show();
  };
  el.click();
}
function askSwap(r, name, back) {
  const x = r.s, rank = (v) => K.total(v) * 1e6 + v.lives, less = rank(x) < rank(s), cell = (t, v, at) => `<div><b>${t}</b><em>${lineOf(v)}</em><span>환생 ${F(v.lives)}번</span><span>★ ${K.stars(v)}개</span><span>펫 ${v.pets.filter(Boolean).length}마리</span><small>${at}</small></div>`;
  const go = `data-m="go">이 기록으로 바꾸기`, stay = `data-m="no">${less ? '지금 기록 그대로 둘래요' : '그만둘래요'}`;
  modal(`<h2>기록을 바꿀까요?</h2><div class="two">${cell('지금 기록', s, '지금')}<i>→</i>${cell(name, x, when(r.at))}</div><p>${less ? '<b class="bad">지금 기록이 더 앞서 있어요!</b>' : '지금 기록은 따로 남겨 둬요.'}<br>바로 앞 기록 하나는 되돌릴 수 있어요.</p><p class="note" id="say"></p><button class="big" ${less ? stay : go}</button><button class="mini" ${less ? go : stay}</button>`, { no: () => back(), go: () => {
    wake(); if (s.pending) return; if (owner() !== ME) { otherWindow(); return; }
    if (!D.swap(db, s, { ...x, set: s.set }, Date.now())) { $('#say').innerHTML = '<b class="bad">저장이 안 돼서 못 바꿨어요. 지금 기록은 그대로예요</b>'; return; }
    playing = false; try { sessionStorage.setItem('srhero.swap', '1'); } catch { /* 알림만 못 띄움 */ } location.reload();   // 새로 읽어 화면·전투를 모두 새 기록으로
  } });
}
function askWipe() {
  modal('<h2>정말 처음부터 할까요?</h2><p>레벨, 장비, 환생까지 모두 지워지고 「되돌리기」도 안 돼요.<br>내보낸 파일이 있으면 그것으로만 이어서 할 수 있어요.</p><button class="big" data-m="no">안 지울래요</button><button class="mini" data-m="ok">모두 지우기</button>',
    { no: closeModal, ok: () => { const set = s.set; try { D.wipe(db); } catch { toast('지우지 못했어요'); return; } s = K.newState(Date.now()); s.set = set; b = K.newBattle(s); lastWall = Date.now(); store(); closeModal(); tab = 'up'; render(true); } });
}
function intro() {
  modal(`<h2>방치 용사</h2><p>용사는 <b>저절로</b> 싸워요.<br>맨 아래 <b>큰 버튼</b>만 눌러도<br>끝까지 갈 수 있어요.</p><p class="note">꺼 두어도 8시간까지 돈을 벌어 와요.</p><button class="big" data-m="ok">모험 시작</button><button class="mini" data-m="load">하던 기록 불러오기</button>`,
    { load: () => pickFile(intro), ok: () => { s.tip = 1; s.gold += 10; store(); closeModal(); } });
}

// ---------- 칸 ----------
const PANELS = {
  up() {
    const d = K.derive(s), val = [F(d.atk), F(d.hp), (d.crit * 100).toFixed(1) + '%'];
    return K.UPS.map((u, i) => { const L = s.up[i], c = K.upCost(i, L), full = L >= u.max;
      return `<div class="row">${icon(4, i === 0 ? 5 : i === 1 ? 4 : 3)}<div><b>${u.name} ${val[i]}</b><small>Lv ${L}${full ? '' : i < 2 ? ` · 2배까지 ${25 - L % 25}번` : ' · 2배 피해가 날 확률'}</small></div><button class="buy ${full || s.gold < c ? 'off' : ''}" data-a="up${i}">${full ? '최고' : `올리기<small>돈 ${F(c)}</small>`}</button></div>`; }).join('');
  },
  gear() {
    const d = s.eq.t && s.eq.t[0], eq = { w: s.eq.w, a: s.eq.a, r: d === 'r' ? s.eq.t[1] : -1, n: d === 'n' ? s.eq.t[1] : -1 };
    const eff = { w: '공격', a: '체력', r: '돈', n: '공격' };
    return `<span class="note">같은 것 3개가 모이면 한 등급 위 1개로 합쳐져요</span><div class="line tight"><span class="note">하나만 껴요</span><button class="mini ${d === 'n' ? 'on' : ''} ${K.topOf(s, 'n') < 0 ? 'off' : ''}" data-a="eqn">목걸이(공격)</button><button class="mini ${d === 'r' ? 'on' : ''} ${K.topOf(s, 'r') < 0 ? 'off' : ''}" data-a="eqr">반지(돈)</button></div>` + Object.keys(K.SLOTS).map((k) => { const m = eq[k] >= 0 ? K.itemMul(k, eq[k], s.items[k][eq[k]]) : 1;
      return `<div class="gear"><b>${K.SLOTS[k]}<small>${eq[k] >= 0 ? `${eff[k]} ${F(m)}배` : '안 낌'}</small></b>${s.items[k].map((c, t) => `<div data-a="cell${k}${t}" class="cell ${c ? '' : 'no'} ${eq[k] === t ? 'eq' : ''}" title="${K.GRADES[t]} ${K.SLOTS[k]}">${gear(k, t)}${c ? `<s>${F(c)}</s>` : ''}</div>`).join('')}</div>`; }).join('');
  },
  re() {
    const can = K.canRebirth(s), n = K.stonesFor(s.run);
    return `<div class="row">${icon(4, 6)}<div><b>환생석 ${F(s.stones)}개</b><small>${can ? `지금 환생하면 +${n}개` : `서리 용을 ${s.rebirths ? '다시 ' : ''}이기면 ${s.rebirths ? '또 ' : ''}환생해요`}</small></div><button class="buy ${can ? '' : 'off'}" data-a="rebirth">환생</button></div>`
      + `<div class="tals">${K.TALENTS.map((t, i) => { const c = K.talCost(s, i), L = s.tal[i], v = (n) => (i === 3 ? `${1 + 2 * n}단계` : `${(i === 2 ? K.C.talGold : K.C.talG) ** n < 100 ? +((i === 2 ? K.C.talGold : K.C.talG) ** n).toFixed(1) : F((i === 2 ? K.C.talGold : K.C.talG) ** n)}배`), full = !Number.isFinite(c);
        return `<button class="buy ${s.stones >= c ? '' : 'off'}" data-a="tal${i}">${t.name}<small>${['공격', '체력', '돈', '시작'][i]} ${v(L)}${full ? '' : ` → ${v(L + 1)}`}</small><small>${full ? '최고' : `환생석 ${c}개`}</small></button>`; }).join('')}</div>`;
  },
  daily() {
    const i = K.dailyInfo(ch.day);
    return `<div class="row"><div><b>오늘의 도전 · ${i.kind.name}</b><small>${i.text}</small></div><button class="buy" data-a="quit">그만하기</button></div><p class="note">큰 버튼을 부지런히 누르세요. 느낌표가 뜨면 방패예요.<br>져도 잃는 것 없어요.</p>`;
  },
  more() {
    const day = today(), open = K.dailyOpen(s, day), di = K.dailyInfo(day);
    const R = K.rulesOf(s.loop), kind = ['공격', '체력', '돈'];
    const has = (k) => K.isOpen(s, k), cl = K.caveLeft(s, day), con = s.cave.on, cave = `<div class="row"><div><b>보물 동굴</b><small>${con ? '들어가 있는 동굴이 있어요' : cl ? '문을 골라 보물을 주워요' : '오늘은 다 들어갔어요. 내일 또!'}</small></div><button class="buy ${con || cl ? '' : 'off'}" data-a="cave">${con ? '이어 하기' : '들어가기'}<small>${cl}번 남음</small></button></div>`;
    const ar = K.achAll(s), book = `<div class="row"><div><b>업적 수첩</b><small>★ ${K.stars(s)}개 · 공격·체력·돈 +${starUp()}%</small></div><button class="buy ${ar ? '' : 'calm'}" data-a="book">${ar ? '별 받기' : '보기'}<small>${ar ? `${ar}개 있어요` : '목표 10가지'}</small></button></div>`;
    const daily = `<div class="row"><div><b>오늘의 도전</b><small>${s.day >= day ? '오늘은 이겼어요! 내일 또 와요' : `${K.BOSSES[di.boss][1]} · ${di.kind.name}`}</small></div><button class="buy ${open ? '' : 'off'}" data-a="daily">${s.day >= day ? '이김' : '도전'}<small>${F(s.wins)}번 이김</small></button></div>`;
    const due = K.keepDue(s, day), keep = `<div class="row"><div><b>기록 지키기</b><small>${s.kept && s.kept <= day ? `내보낸 지 ${day - s.kept}일 됐어요` : '기록이 이 폰에만 있어요'}</small></div><button class="buy" data-a="keep">내보내기</button></div>`;
    const rows = { book, cave, daily, keep }, todo = { book: ar, cave: con || cl, daily: open, keep: due }; order ||= ['book', 'cave', 'daily', 'keep'].sort((x, y) => !!todo[y] - !!todo[x]);
    const nx = K.nextOpen(s);
    return order.filter((k) => (k === 'keep' ? due : has(k))).map((k) => rows[k]).join('') + (nx ? `<div class="row next"><div><b>다음에 열리는 것: ${nx.name}</b><small>${nx.how}</small></div></div>` : '') + `${has('re') ? `<p class="note"><b>${F(s.loop)}번째 굴레</b> ${K.MOODS[K.moodOf(s.loop)]} · 모두 ${F(K.total(s))}판째${R.length ? '<br>' + R.map((r) => `<b>${r.name}</b> ${r.text}`).join('<br>') : ' · 100판을 깨면 다음 굴레가 열려요'}</p>` : ''}
      ${has('pet') ? `<div class="pets">${K.PETS.map((p, i) => `<button class="${s.pets[i] ? '' : 'no'} ${K.buddyOf(s) === i ? 'on' : ''}" data-a="pet${i}" aria-label="${p[1]}"><i style="background-image:url(assets/mon/${p[0]}.png)"></i>${s.pets[i] ? `<s>${F(s.pets[i])}</s>` : ''}</button>`).join('')}</div>
      <div class="line"><button class="mini" data-a="buddy">펫 고르기</button><button class="mini" data-a="look">용사 꾸미기</button></div><p class="note">펫: ${kind.map((k, i) => `${k} ${+K.petMul(s, i).toFixed(1)}배`).join(' · ')}${s.bless.some(Boolean) ? `<br>축복: ${K.BLESS.map((x, i) => (s.bless[i] ? `${x.name.replace('의 축복', '').replace(' 축복', '')} ${F(s.bless[i])}` : '')).filter(Boolean).join(' · ')}` : ''}</p>` : ''}<div class="line"><button class="mini ${s.set.snd ? 'on' : ''}" data-a="snd">효과음 ${s.set.snd ? '켬' : '끔'}</button><button class="mini ${s.set.mus ? 'on' : ''}" data-a="mus">음악 ${s.set.mus ? '켬' : '끔'}</button>${s.lives ? `<button class="mini ${s.auto ? 'on' : ''}" data-a="auto">필살기 자동 ${s.auto ? '켬' : '끔'}</button>` : ''}</div>
      <div class="line"><button class="mini ${fold ? 'on' : ''}" data-a="fold">${fold ? '설명 접기' : '설명 보기'}</button><button class="mini" data-a="keep">기록 지키기</button><span class="note">버전 ${VERSION}</span></div>${fold ? `${s.lives ? '' : '<p class="note">「필살기 자동」은 첫 환생 뒤에 열려요.</p>'}<p class="note">필살기: ${K.SKILLS.map((k) => `<b>${k.name}</b> ${k.text}`).join(' · ')}</p><p class="note">잡은 보스 ${F(s.bosses)} · 환생 ${F(s.lives)}번</p>
      <p class="note">꺼 둔 동안에는 켜 둘 때의 절반쯤 벌어요(8시간까지).</p><p class="note">기록은 이 폰에만 저장돼요. 인터넷 기록을 지우면 함께 지워져요. 「기록 지키기」로 파일을 남겨 두세요.</p><div class="line"><button class="mini" data-a="wipe">처음부터 다시</button></div>` : ''}`;
  },
};
/** [모음] 줄 차례: 할 것이 있는 줄이 위로. 탭을 누를 때만 다시 정함(누르려는 줄이 움직이지 않게) */
let order = null, fold = false;
const TABS = { up: '강화', gear: '장비', re: '환생', more: '모음' };
function bigInfo() {
  const s = S(), b = B(), a = ch || (b.mob && b.mob.boss) ? 'fight' : K.nextAction(s);
  if (a === 'loop') return [a, '다음 굴레로!', '축복 하나를 골라 더 강해져요', 'boss'];
  if (a === 'fight' && b.warn > 0 && b.cd[1] <= 0) return [a, '지금 방패!', '큰 공격이 와요', 'boss'];
  if (a === 'fight' && K.pickSkill(s, b) < 0 && b.cd[1] <= 0) return [a, '방패 준비…', '느낌표가 뜨면 누르세요', 'wait'];
  if (a === 'fight') return K.pickSkill(s, b) >= 0 ? ['fight', '필살기 쓰기!', '누를 때마다 하나씩 나가요', 'boss'] : ['fight', '필살기 모으는 중…', '용사가 보스와 싸우고 있어요', 'wait'];
  if (tab === 'gear' && K.mergeable(s)) return ['merge', '장비 합치기', '같은 것 3개가 모였어요', ''];
  if (a === 'boss') return [a, `보스 도전! ${view.bossName(s.stage + 1)}`, K.bossChance(s) >= 1.2 ? '이길 수 있을 것 같아요' : '필살기를 쓰면 해볼 만해요', 'boss'];
  if (a === 'merge') return [a, '장비 합치기', '같은 것 3개가 모였어요', ''];
  if (a === 'talent') return tab === 're' ? [a, '골고루 키우기', '직접 고르려면 노란 버튼을 누르세요', ''] : [a, '환생석 쓰기', '무엇을 키울지 골라 보세요', ''];
  if (a === 'rebirth') return [a, '환생할 때가 됐어요', `환생석 ${K.stonesFor(s.run)}개를 받고 더 강해져요`, ''];
  if (a === 'grow') return [a, '강해지기', '가진 돈으로 골고루 올려요', ''];
  const i = K.nextBuy(s); return ['wait', '돈 모으는 중…', i < 0 ? '강화를 모두 마쳤어요' : `${K.UPS[i].name} 올리기까지 ${F(Math.max(0, K.upCost(i, s.up[i]) - s.gold))}`, 'wait'];
}
const put = (el, v) => { if (el._v !== v) { el._v = v; el.innerHTML = v; } };
function render(force) {
  const s = S(), key = ch ? 'daily' : tab; if (force === 'tab') order = null; if (tab === 'gear' || tab === 're') know(tab);
  put($('#stage'), ch ? '오늘의 도전' : K.stageName(s.stage)); put($('#gold'), F(s.gold)); put($('#best'), [s.loop > 1 ? `${F(s.loop)}굴레` : '', s.rebirths ? `환생 ${F(s.rebirths)}` : ''].filter(Boolean).join(' · '));
  const h = news() + PANELS[key](); if (force || h !== html) { const p = $('#panel'), y = p.scrollTop; html = h; p.innerHTML = h; p.scrollTop = force === 'tab' ? 0 : y; }
  $('#tabs').classList.toggle('off', !!ch); $('#dots').hidden = !!ch; $('#daily').hidden = !!ch || !!(b.mob && b.mob.boss) || !(K.dailyOpen(s, today()) || s.cave.on || K.caveLeft(s, today())); { const c = !K.dailyOpen(s, today()), y = $('#daily'); y.dataset.a = c ? 'cave' : 'daily'; put(y, c ? '보물 동굴' : '오늘의 도전'); }
  put($('#tabs'), Object.keys(TABS).filter((k) => k === 'up' || k === 'more' || K.isOpen(s, k)).map((k) => `<button class="${tab === k ? 'on' : ''} ${(k === 'gear' && K.mergeable(s)) || (k === 're' && (K.canTalent(s) || K.wantRebirth(s))) || (k === 'more' && !ch && K.achAll(s)) ? 'dot' : ''}" data-t="${k}">${TABS[k]}</button>`).join(''));
  const [act, t1, t2, cls] = bigInfo(), g = $('#big'); g.dataset.a = act; g.className = cls + (act === 'grow' && s.loop < 2 && !s.lives && !s.up.some(Boolean) ? ' hint' : ''); put(g, `${t1}<small>${t2}</small>`);
  const n = (s.stage - 1) % 10, p = Math.round(s.kills / K.C.kills * 100); put($('#dots'), Array.from({ length: 10 }, (_, i) => `<i class="${i === 9 ? 'b' : ''} ${i < n ? 'on' : ''} ${i === n && i < 9 ? 'now' : ''}" style="--p:${p}%"></i>`).join(''));
}
function live() {
  const s = S(), b = B(), bb = $('#boss'), m = b.mob; bb.hidden = !(m && m.boss);
  if (m && m.boss) { put(bb.children[0], view.bossName(s.stage)); put(bb.children[1], Math.ceil(K.timeOf(s) - b.boss) + '초'); put($('#trick'), K.trickOf(s).text); if (b.warn > 0 !== warnOn) { warnOn = b.warn > 0; uiAt = 0; } bb.querySelector('.bar i').style.width = Math.max(0, m.hp / m.max * 100) + '%'; }
  const h = $('#hold'); h.hidden = !(!ch && s.hold > 0 && !(m && m.boss)); if (!h.hidden) put(h, `힘을 모으는 중 · ${Math.ceil(s.hold)}초 뒤 저절로 다시 도전`);
  $('#try').hidden = !(!ch && K.bossReady(s) && !(m && m.boss) && $('#big').dataset.a !== 'boss');
  document.querySelectorAll('#skills button').forEach((x, i) => { const c = b.cd[i]; x.children[2].style.height = c / K.SKILLS[i].cd * 100 + '%'; put(x.children[3], c > 0 ? Math.ceil(c) : ''); });
}

// ---------- 누르기 ----------
function act(a) {
  const was = ch; A.init(); wake(); if ((modalOn && s.pending) || (was && !ch)) return;
  if (ch && a === 'quit') { endDaily(); render('tab'); return; } if (ch && a !== 'fight') return;
  if (a === 'daily') { askDaily(); return; } if (a === 'cave') { askCave(); return; } if (a === 'book') { askBook(); return; } if (a === 'look') { askLook(); return; } if (a === 'buddy') { askPet(); return; } if (a === 'new') { goNew(); return; } if (a === 'keep') { askKeep(); return; } if (a === 'fold') { fold = !fold; render(true); return; }
  if (a === 'fight') { const s = S(), b = B(), i = K.pickSkill(s, b); if (i >= 0) skill(i); else toast(b.cd[1] <= 0 ? '방패는 느낌표가 뜰 때 써요' : '필살기가 차오르는 중이에요'); return; }
  if (a === 'loop') { askLoop(); return; }
  if (a.startsWith('up')) { if (K.buy(s, +a[2], 1)) { A.sfx('level', .5); store(); } else toast('돈이 조금 모자라요'); }
  else if (a === 'grow') { const g = K.buyAll(s); if (g.some(Boolean)) { A.sfx('level', .8); toast(K.UPS.map((u, i) => (g[i] ? `${u.name} +${g[i]}` : '')).filter(Boolean).join('  ')); store(); } }
  else if (a === 'merge') { const m = K.mergeAll(s); if (m.length) { const t = m.reduce((x, y) => (y[1] > x[1] ? y : x)); A.sfx('item'); toast(`${K.GRADES[t[1]]} ${K.SLOTS[t[0]]} 완성!`); tab = 'gear'; store(); } }
  else if (a === 'boss') { if (K.startBoss(s, b)) { A.sfx('roar'); store(); } else toast('몬스터를 조금 더 잡으면 보스가 나와요'); }
  else if (a === 'talent') { if (tab !== 're') tab = 're'; else if (K.buyTalents(s)) { A.sfx('level'); toast('골고루 키웠어요'); tab = 'up'; store(); } }
  else if (a === 'rebirth') { tab = 're'; if (K.canRebirth(s)) askRebirth(); else toast(`${K.stageName(20)}의 서리 용을 먼저 이겨야 해요`); }
  else if (a.startsWith('tal')) { if (K.buyTalent(s, +a[3])) { A.sfx('level'); store(); } else toast('환생석이 모자라요'); }
  else if (a === 'eqn' || a === 'eqr') { if (K.equipTrinket(s, a[2])) { A.sfx('item'); store(); } else toast('아직 없어요. 몬스터를 잡으면 나와요'); }
  else if (a.startsWith('pet')) { askPet(+a.slice(3)); return; }
  else if (a.startsWith('cell')) { const k = a[4], t = +a[5], n = s.items[k][t], nm = `${K.GRADES[t]} ${K.SLOTS[k]}`; toast(n ? `${nm} ${F(n)}개. 제일 좋은 것을 저절로 껴요` : `${nm}: 아직 없어요`); }
  else if (a === 'snd' || a === 'mus') { s.set[a] = !s.set[a]; A.setOn(s.set.snd, s.set.mus); store(); }
  else if (a === 'auto') { if (s.lives) { s.auto = !s.auto; store(); } else toast('첫 환생 뒤에 열려요'); }
  else if (a === 'wipe') askWipe();
  else if (a === 'wait') toast('조금만 기다리면 올릴 수 있어요');
  render(true);
}
function skill(i) { const was = ch; A.init(); wake(); if (was && !ch) return; const b = B(); if (K.useSkill(S(), b, i)) { A.sfx(i ? 'skill' : 'slam', 1); if (!(S().tip & 2 << i)) { S().tip |= 2 << i; toast(`${K.SKILLS[i].name}: ${['공격의 12배로 세게 베요', '5초 동안 안 다쳐요', '8초 동안 2배 빨리 쳐요'][i]}`); } } else toast(b.down > 0 ? '용사가 일어나는 중이에요' : b.cd[i] > 0 ? `${K.SKILLS[i].name}: ${Math.ceil(b.cd[i])}초 뒤에 쓸 수 있어요` : '몬스터가 앞에 있을 때 눌러 주세요'); live(); }

// ---------- 흐름 ----------
function events(ev) {
  for (const e of ev) {
    if (ch && (e.e === 'clear' || e.e === 'lose')) { doneDaily(e.e === 'clear'); return; }   // 도전이 끝남. 남은 일은 사본 것이라 버림
    if (ch && (e.e === 'item' || e.e === 'pet' || e.e === 'bond')) continue;
    view.on(ch && e.e === 'kill' ? { ...e, gold: 0 } : e, F);
    if (e.e === 'hit') A.sfx(e.crit ? 'crit' : 'hit', .5, 90); if (e.e === 'hurt') A.sfx('hurt', .35, 300); if (e.e === 'kill') { A.sfx('die', .5); A.sfx('coin', .35, 120); }
    if (e.e === 'item') { A.sfx('item', .8); toast(`${K.GRADES[e.item[1]]} ${K.SLOTS[e.item[0]]}을(를) 주웠어요`.replace(/(칼|갑옷)을\(를\)/, '$1을').replace(/(반지|목걸이)을\(를\)/, '$1를')); }
    if (e.e === 'clear') { A.sfx('level'); toast(e.stage >= 100 ? '마왕을 이겼다! 다음 굴레가 열렸어요' : e.stage === 20 && !s.lives ? '이겼다! 이제 「환생」이 열렸어요' : `${K.stageName(s.stage)}(으)로 나아갑니다!`.replace('(으)로', '로')); store(); }
    if (e.e === 'pet') setTimeout(() => toast(e.n > 1 ? `${K.PETS[e.i][1]}이(가) 자랐어요! ${F(e.n)}마리`.replace('이(가)', josa(K.PETS[e.i][1])) : `새 펫 ${K.PETS[e.i][1]}, 새 망토를 얻었어요!`), 2000);
    if (e.e === 'bond') setTimeout(() => toast(`${K.PETS[e.i][1]} 레벨 ${e.lv}! 「${K.PET_SKILLS[e.i].name}」이(가) 세졌어요`.replace('이(가)', josa(K.PET_SKILLS[e.i].name))), 1200);
    if (e.e === 'warn') A.sfx('roar', .7); if (e.e === 'crack') A.sfx('crit'); if (e.e === 'revive' || e.e === 'shell') A.sfx('skill', .7); if (e.e === 'freeze') A.sfx('hurt', .6);
    if (e.e === 'lose') toast(e.boss ? (e.why === 'time' ? '시간이 다 됐어요. 잃은 건 없으니 더 키워 봐요' : '아깝다! 잃은 건 없으니 더 키워 봐요') : '졌어요. 잃은 건 없으니 한 단계 뒤에서 힘을 모아요');
  }
}
function frame(id) {
  if (!playing || id !== loop) return; requestAnimationFrame(() => frame(id)); wake();
  const n = performance.now(); let dt = Math.min(.25, (n - lastPerf) / 1000); lastPerf = n;
  if (!modalOn) { const ev = []; for (let r = dt; r > 0; r -= .05) K.tick(S(), B(), Math.min(r, .05), rng, ev); if (ev.length) events(ev); }
  A.music(ch || (b.mob && b.mob.boss) ? 'mb' : 'm' + (K.areaOf(s.stage) + 1));
  view.draw(S(), B(), dt, ch ? 0 : K.moodOf(s.loop), ch ? 40 + ch.day % 7 * 45 : s.loop < 2 ? 0 : (1 + (s.loop - 2) % 6) * 51); live(); if (n - uiAt > 200) { uiAt = n; if (!ch) achWatch(); render(); } if (n - saveAt > 5000) store();
}
function begin() { if (playing) return; playing = true; lastPerf = performance.now(); const id = ++loop; requestAnimationFrame(() => frame(id)); }
function hidden() { if (document.hidden) { if (playing) { wake(); store(); playing = false; } A.pause(); } else { A.resume(); if (s) { wake(); begin(); } } }
const onlyMe = () => new Promise((ok) => { if (!navigator.locks) return ok(true); navigator.locks.request('srhero', { ifAvailable: true }, (l) => { ok(!!l); return l ? new Promise(() => {}) : null; }).catch(() => ok(true)); });

async function main() {
  let me = false; for (let i = 0; i < 4 && !me; i++) { me = await onlyMe(); if (!me) await new Promise((r) => setTimeout(r, 400)); }
  if (!me) { modal('<h2>다른 창에서 하고 있어요</h2><p>먼저 열어 둔 창을 닫고 다시 눌러 주세요.</p><button class="big" data-m="ok">다시 확인</button>', { ok: () => location.reload() }); return; }
  const now = Date.now(), r = D.load(db, now);
  await loadArt(K.areaOf(r.s.stage));
  if (r.from === 'broken') await new Promise((ok) => modal('<h2>저장을 읽지 못했어요</h2><p>기록이 깨져 있어요. 원래 기록은 따로 보관해 둘게요.</p><button class="big" data-m="re">다시 읽어 보기</button><button class="mini" data-m="ok">새로 시작하기</button>', { re: () => location.reload(), ok: () => { closeModal(); ok(); } }));
  try { db.setItem('srhero.owner', ME); } catch { /* store()가 알려 줌 */ }
  s = r.s; lastWall = now;
  const got = K.settle(s, now, rng); b = K.newBattle(s); view = makeView($('#cv')); A.setOn(s.set.snd, s.set.mus);
  $('#skills').innerHTML = K.SKILLS.map((k, i) => `<button aria-label="${k.name}: ${k.text}">${icon(4, i)}<span>${k.name}</span><u></u><em></em></button>`).join('');
  document.querySelectorAll('#skills button').forEach((x, i) => x.addEventListener('click', () => skill(i)));
  $('#panel').addEventListener('click', (e) => { const x = e.target.closest('[data-a]'); if (x) act(x.dataset.a); });
  $('#tabs').addEventListener('click', (e) => { const x = e.target.closest('[data-t]'); if (x) { A.init(); tab = x.dataset.t; render('tab'); } });
  $('#daily').addEventListener('click', (e) => act(e.currentTarget.dataset.a)); $('#try').addEventListener('click', () => act('boss'));
  $('#big').addEventListener('click', () => act($('#big').dataset.a));
  addEventListener('resize', () => view.size()); document.addEventListener('visibilitychange', hidden); addEventListener('pagehide', () => { if (playing) { wake(); store(); } });
  store(); render(true); begin();
  if (r.from === 'bak') toast('마지막 저장이 깨져서 바로 앞 저장으로 이어 가요'); if (r.from === 'blocked') toast('이 브라우저는 저장을 막고 있어요');
  try { if (sessionStorage.getItem('srhero.swap')) { sessionStorage.removeItem('srhero.swap'); toast('기록을 바꿨어요! 이어서 해요'); } } catch { /* 없어도 됨 */ }
  if (got || s.pending) showReward(); else if (!s.tip) intro();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && !new URLSearchParams(location.search).has('nosw')) {
    const had = !!navigator.serviceWorker.controller; let done = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done) { done = true; wake(); if (store()) location.reload(); } });
    navigator.serviceWorker.register('sw.js').then((g) => { if (g.waiting && had) g.waiting.postMessage('skip'); }).catch(() => {});   // 새 버전은 다음에 켤 때 바뀜
  }
  window.__hero = { get s() { return s; }, set s(v) { s = v; b = K.newBattle(s); }, get b() { return b; }, K, D, render, store, step: (sec) => { for (let t = 0; t < sec; t += .05) events(K.tick(S(), B(), .05, rng)); render(true); }, get ch() { return ch; } };
}
main();
