// 소리: 짧은 효과음 + 지역별 배경음악. 파일은 우리 게임 「환타지」에서 직접 만든 것.
let ac = null, out = null, mg = null, snd = true, mus = true, cur = '', src = null, tok = 0;
const buf = {}, last = {};
const NAMES = ['hit', 'crit', 'coin', 'item', 'level', 'die', 'hurt', 'skill', 'slam', 'roar'];
const get = async (n) => buf[n] || (buf[n] = await ac.decodeAudioData(await (await fetch(`assets/snd/${n}.ogg`)).arrayBuffer()));
export function init() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ac = new A(); out = ac.createGain(); out.gain.value = snd ? 0.45 : 0; out.connect(ac.destination);
  mg = ac.createGain(); mg.gain.value = mus ? 0.22 : 0; mg.connect(ac.destination);
  NAMES.forEach((n) => get(n).catch(() => {})); if (cur) { const c = cur; cur = ''; music(c); }
}
export function setOn(a, b) { snd = a; mus = b; if (out) { out.gain.value = a ? 0.45 : 0; mg.gain.value = b ? 0.22 : 0; } }
export function sfx(n, vol = 1, gap = 60) {
  const b = buf[n], t = performance.now(); if (!ac || !snd || !b || b.then || t - (last[n] || -1e9) < gap) return; last[n] = t;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = vol; s.playbackRate.value = 0.94 + Math.random() * 0.12; s.connect(g); g.connect(out); s.start();
}
export async function music(n) {
  if (n === cur) return; cur = n; if (!ac) return; const my = ++tok;
  let b; try { b = await ac.decodeAudioData(await (await fetch(`assets/snd/${n}.ogg`)).arrayBuffer()); } catch { return; }   // 큰 곡은 기억해 두지 않음
  if (my !== tok) return; if (src) src.stop(); src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.connect(mg); src.start();
}
export const pause = () => ac && ac.state === 'running' && ac.suspend();
export const resume = () => ac && ac.state === 'suspended' && ac.resume();
