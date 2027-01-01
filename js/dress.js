// 용사 꾸미기 그림: 망토의 빨간 점 색을 바꾸고 칼을 덧그린 그림 한 장을 만든다. 칸 64×48, 원래 40×40 그림은 (12, 8)에 놓임
export const CELL = [64, 48, 12, 8];
// 망토 색: 밝은 곳, 어두운 곳
export const CAPES = [null, ['#ff9a3c', '#8a3a08'], ['#7fd8ff', '#1d5f9c'], ['#4a4f5e', '#14161f'], ['#ffdb4d', '#a06a08'], ['#b58cff', '#47247e'], ['#ff6fa8', '#8e1a50'], ['#49d6b4', '#0d6657'], ['#9ade4a', '#3a6b12'], ['#f4f8ff', '#8b9cc0'], ['#8b2be0', '#22063f']];
// 칼: 길이, 폭, 밝은 색, 가운데 색, 어두운 색, 손잡이, 특징(잎 w 넓은 날, j 톱니, c 수정, f 불꽃), 휘두른 자국
export const BLADES = [
  { len: 9, wid: 1, c: ['#d9a866', '#a9743a', '#6b4320'], grip: '#5a3a1e', slash: '255,255,255' }, { len: 10, wid: 1, c: ['#c3c8cf', '#8d949e', '#565c66'], grip: '#6b4320', slash: '255,255,255' },
  { len: 11, wid: 1.4, c: ['#ffffff', '#c9d8ea', '#7f93ad'], grip: '#2d4a8a', slash: '225,240,255' }, { len: 11, wid: 1.8, c: ['#fff3a8', '#ffcf3d', '#c98a14'], grip: '#9c2b22', slash: '255,232,130' },
  { len: 12, wid: 1.8, c: ['#ffffff', '#8fe6ff', '#3a9fd8'], grip: '#27508f', kind: 'c', slash: '150,232,255' }, { len: 12, wid: 2, c: ['#ffe66b', '#ff8a2b', '#d13a14'], grip: '#3a1a14', kind: 'f', slash: '255,160,70' },
  { len: 13, wid: 2.2, c: ['#d6ffb0', '#4fd06a', '#1a7a45'], grip: '#5a2a7a', kind: 'j', slash: '150,255,150' }, { len: 14, wid: 2.4, c: ['#ffffff', '#ffc9ff', '#b57cff'], grip: '#ffcf3d', kind: 'c', slash: '230,180,255' },
];
// 칸마다 손과 원래 칼끝 자리
const AT = [[22.7, 24.5, 28.7, 29.7], [24, 26, 27.7, 29.7], [24.5, 26.5, 27.7, 29.7], [23.7, 25, 28.7, 29.7], [23.3, 23.3, 29.7, 29.7], [24.5, 23.5, 30.7, 28.7], [24.5, 23, 30.7, 28.7], [23.7, 23.5, 30.7, 26.2], [23.7, 22.2, 29.5, 17.5], [20, 11.2, 12.2, 7.5], [16, 11.9, 7.2, 12.7], [18.7, 11, 10.2, 9.7], [24.7, 25.2, 33.7, 27.2]];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const cache = new Map();
/** 꾸민 그림(칸 13개). c 망토 0~10, w 칼 모양 -1(처음 칼)~7. 못 만들면 null */
export function dress(hero, c, w) {
  const key = c + '/' + w; if (cache.has(key)) { const o = cache.get(key); cache.delete(key); cache.set(key, o); return o; }   // 쓴 것은 뒤로: 오래 안 쓴 것부터 버림
  let out = null;
  try {
    const [W, H, ox, oy] = CELL, cv = document.createElement('canvas'); cv.width = W * 13; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
    for (let f = 0; f < 13; f++) g.drawImage(hero, f * 40, 0, 40, 40, f * W + ox, oy, 40, 40);
    const im = g.getImageData(0, 0, cv.width, H), p = im.data;
    if (CAPES[c]) { const [hi, lo] = CAPES[c].map(rgb);
      for (let i = 0; i < p.length; i += 4) { const [r, gg, b] = [p[i], p[i + 1], p[i + 2]]; if (p[i + 3] && r >= 64 && gg <= b + 4 && r > 2.2 * b) { const k = Math.min(1, Math.max(0, (r - 70) / 150)); for (let j = 0; j < 3; j++) p[i + j] = lo[j] + (hi[j] - lo[j]) * k; } } }
    const B = BLADES[w];
    if (B) for (let f = 0; f < 13; f++) {
      const [x0, y0, x1, y1] = AT[f], d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d, uy = (y1 - y0) / d;
      const put = (x, y, col) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * cv.width + f * W + x) * 4; p[i] = col[0]; p[i + 1] = col[1]; p[i + 2] = col[2]; p[i + 3] = 255; };
      const C = B.c.map(rgb), grip = rgb(B.grip), ink = [12, 8, 10], half = (t) => { const e = B.len - t; let h = B.wid; if (B.kind === 'f') h += Math.sin(t * 1.9) * .7; if (B.kind === 'j') h += t % 3 < 1.2 ? .8 : -.2; if (B.kind === 'c') h += t > B.len * .55 ? .5 : 0; return Math.min(h, e * .75); };
      for (const line of [1, 0]) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = x + .5 - ox - x0, dy = y + .5 - oy - y0, t = dx * ux + dy * uy, n = dx * -uy + dy * ux, a = Math.abs(n);
        if (t > 1 && t < B.len + line && a < half(Math.min(t, B.len - .2)) + line * 1.05) put(x, y, line ? ink : n < -B.wid * .25 ? C[0] : n < B.wid * .4 ? C[1] : C[2]);
        else if (!line && t > .1 && t <= 1.2 && a < B.wid + 1.3) put(x, y, grip);
      }
    }
    g.putImageData(im, 0, 0); out = cv;
  } catch { out = null; }
  if (cache.size > 40) cache.delete(cache.keys().next().value);
  cache.set(key, out); return out;
}
