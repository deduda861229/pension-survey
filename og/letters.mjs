/* 이름을 그림 속 물건으로: 글자 모양에서 가장자리까지의 거리를 재서 높낮이를 만들고, 그 장면의 빛으로 밝기를 계산함.
   carve 파낸 홈(자연·호텔) · puff 볼록한 장난감(귀여움) · slab 세워 둔 두꺼운 글자(심플·감성). 브라우저 안에서 돎 */
export function letters(g, S) {
  const M = S.m, Z = 2, L = S.L, mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c.getContext("2d", { willReadFrequently: true }); };
  const fat = s => Math.max((M.fat || 0) * s, M.thin || 0);   // 작은 글자는 획을 조금 두껍게
  const t = mk(8, 8), set = (c, s) => { c.font = `${S.w} ${s}px "${S.f}"`; c.letterSpacing = S.ls * s + "px"; }, ink = (x, s) => { const m = t.measureText(x), f = fat(s); return { l: m.actualBoundingBoxLeft + f, r: m.actualBoundingBoxRight + f, u: m.actualBoundingBoxAscent + f, d: m.actualBoundingBoxDescent + f }; };
  /* 들어가는 가장 큰 글자 */
  const lh = S.lh + (L.length > 2 && S.lh < 1 ? .1 : 0); let s = S.oval ? (L.length > 1 ? 56 : 64) : L.length > 1 ? S.max : S.max * 1.4 | 0, I, y;
  for (; s > 14; s--) {
    set(t, s); I = L.map(x => ink(x, s)); y = [0]; for (let i = 1; i < L.length; i++) y.push(y[i - 1] + (M.stack ? I[i - 1].d + I[i].u + M.stack * s : lh * s));
    if (S.oval) { if (L.every((x, i) => { const w = (I[i].l + I[i].r) / 2, v = Math.abs(i - (L.length - 1) / 2) * s * lh + s * .42; return v < S.oval[1] && w <= S.oval[0] * Math.sqrt(1 - (v / S.oval[1]) ** 2); })) break; }
    else if (Math.max(...I.map(a => a.l + a.r)) <= S.box[2] && I[0].u + y.at(-1) + I.at(-1).d <= S.box[3]) break;
  }
  const H = I[0].u + y.at(-1) + I.at(-1).d, base = S.oval ? -H / 2 + I[0].u : M.floor ? M.floor - y.at(-1) - I.at(-1).d : S.box[1] + (S.box[3] - H) / 2 + I[0].u;
  const at = L.map((x, i) => [S.oval ? (I[i].l - I[i].r) / 2 : S.box[0] + I[i].l, base + y[i]]);
  /* 글자 모양 (두 배로 크게) */
  const pad = 30, X = S.oval ? S.at[0] - 110 : S.box[0] - pad, Y = S.oval ? S.at[1] - 150 : Math.max(0, base - I[0].u - pad | 0), W = S.oval ? 220 : S.box[2] + pad * 2, V = Math.min(630 - Y, S.oval ? 300 : H + pad * 2 | 0), w = W * Z, h = V * Z, N = w * h;
  const shape = (fill) => { const c = mk(w, h); c.scale(Z, Z); c.translate(-X, -Y); if (S.oval) { c.translate(...S.at); c.rotate(S.rot); } set(c, s); c.lineJoin = c.lineCap = "round"; c.lineWidth = fat(s) * 2;
    let n = 0; L.forEach((x, i) => { const go = (z, px) => { c.fillStyle = c.strokeStyle = fill(n); if (M.fat) c.strokeText(z, px, at[i][1]); c.fillText(z, px, at[i][1]); }; if (!S.each) return go(x, at[i][0]); [...x].forEach((z, j) => { if (z !== " ") { go(z, at[i][0] + t.measureText(x.slice(0, j)).width); n++; } }); }); return c; };
  const hex = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), C = S.colors, A = shape(n => C[n % C.length]), a = A.getImageData(0, 0, w, h).data, under = g.getImageData(X, Y, W, V).data;
  /* 가장자리까지의 거리 */
  const D = new Float32Array(N), INF = 1e9, line = (f, n) => { const v = new Int32Array(n), z = new Float32Array(n + 1), o = new Float32Array(n); let k = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < n; q++) { let p; do { const r = v[k]; p = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (p <= z[k] && --k > -1); k++; v[k] = q; z[k] = p; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; o[q] = (q - v[k]) ** 2 + f[v[k]]; } return o; };
  for (let i = 0; i < N; i++) D[i] = a[i * 4 + 3] > 127 ? 1e7 : 0;
  for (let x = 0; x < w; x++) { const f = new Float32Array(h); for (let j = 0; j < h; j++) f[j] = D[j * w + x]; const o = line(f, h); for (let j = 0; j < h; j++) D[j * w + x] = o[j]; }
  for (let j = 0; j < h; j++) { const o = line(D.slice(j * w, j * w + w), w); for (let x = 0; x < w; x++) D[j * w + x] = Math.sqrt(o[x]) / Z; }
  /* 높낮이 → 부드럽게 → 기울기 */
  const R = Math.max(M.min || 0, M.deep * s); let E = new Float32Array(N); for (let i = 0; i < N; i++) { const q = Math.min(D[i] / R, 1); E[i] = M.kind === "carve" ? -q * R * M.z : M.kind === "puff" ? R * M.z * Math.sqrt(1 - (1 - q) ** 2) : q * R * M.z; }
  const soft = Math.max(1, Math.round((M.soft || .5) * Z)); for (let p = 0; p < 2; p++) for (const [st, n, m] of [[1, w, h], [w, h, w]]) { const O = new Float32Array(N); for (let q = 0; q < m; q++) { const b = st === 1 ? q * w : q; let u = 0; for (let i = -soft; i < n; i++) { if (i + soft < n) u += E[b + (i + soft) * st]; if (i - soft - 1 >= 0) u -= E[b + (i - soft - 1) * st]; if (i >= 0) O[b + i * st] = u / (2 * soft + 1); } } E = O; }
  let wall = [0, 0, 0], cnt = 0; for (let i = 0; i < N; i += 7) if (a[i * 4 + 3] > 127) { const u = ((i / w / Z | 0) * W + (i % w / Z | 0)) * 4; for (let c = 0; c < 3; c++) wall[c] += under[u + c]; cnt++; } wall = wall.map(v => v / Math.max(1, cnt)); const lum = (p, i) => .3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2], wl = lum(wall, 0);
  const amb = M.amb + (M.thin ? Math.max(0, Math.min(.2, (120 - s) / 200)) : 0), G = M.light, half = (() => { const v = [G[0], G[1], G[2] + 1], n = Math.hypot(...v); return v.map(q => q / n); })(), out = A.createImageData(w, h), o = out.data;
  for (let x = 0; x < w; x++) { let run = 0; for (let j = 0; j < h; j++) { const i = j * w + x, p = i * 4; if (!a[p + 3]) { run = 0; continue; } run += 1 / Z;
    const gx = (E[i + (x < w - 1 ? 1 : 0)] - E[i - (x ? 1 : 0)]) * Z / 2, gy = (E[i + (j < h - 1 ? w : 0)] - E[i - (j ? w : 0)]) * Z / 2, n = 1 / Math.hypot(gx, gy, 1), nx = -gx * n, ny = -gy * n, dl = Math.max(0, nx * G[0] + ny * G[1] + n * G[2]), sp = Math.max(0, nx * half[0] + ny * half[1] + n * half[2]) ** M.gloss * M.spec;
    const u = ((j / Z | 0) * W + (x / Z | 0)) * 4, b = [under[u], under[u + 1], under[u + 2]], q = a[p + 3] === 255 ? [a[p], a[p + 1], a[p + 2]] : hex(C[0]); let k = amb + M.dif * dl;
    if (M.cast) k *= 1 - M.cast * Math.exp(-run / (R * .9));
    for (let c = 0; c < 3; c++) { let v; if (M.mat === "wood") v = q[c] * (.5 + .5 * lum(b, 0) / wl) * k; else if (M.mat === "brass") v = b[c] * q[c] / 255 * k; else if (M.mat === "wall") v = q[c] * (b[c] / wall[c]) ** 1.25 * k; else if (M.mat === "toy") { const e = 1 - n; v = q[c] * k * (1 - e * (1 - q[c] / 255) * .55); } else v = q[c] * k; o[p + c] = v + 255 * sp; } o[p + 3] = S.each || M.fat ? Math.min(255, a[p + 3]) : a[p + 3]; } }
  A.putImageData(out, 0, 0);
  /* 그림자·테두리 빛·비침 → 글자 */
  const tint = col => { const c = mk(w, h); c.drawImage(A.canvas, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = col; c.fillRect(0, 0, w, h); return c.canvas; };
  for (const [col, dx, dy, bl, al, mode] of M.rim || []) { g.save(); g.globalAlpha = al; g.globalCompositeOperation = mode || "source-over"; g.filter = `blur(${bl}px)`; g.drawImage(tint(col), X + dx, Y + dy, W, V); g.restore(); }
  if (M.floor) { const F = M.floor, sh = tint(M.shade || "#000");
    if (M.lean) { g.save(); g.filter = "blur(7px)"; g.globalAlpha = M.lean[2]; g.transform(1, 0, M.lean[0], M.lean[1], -M.lean[0] * F, F - M.lean[1] * F); g.drawImage(sh, X, Y, W, V); g.restore(); }
    if (M.mirror) { const c = mk(1200, 630); c.translate(0, F * 2); c.scale(1, -1); c.drawImage(A.canvas, X, Y, W, V); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "destination-in"; const r = c.createLinearGradient(0, F, 0, 630); r.addColorStop(0, "#000"); r.addColorStop(1, M.fade || "#0000"); c.fillStyle = r; c.fillRect(0, 0, 1200, 630); g.save(); g.beginPath(); g.rect(0, F - 1, 1200, 640); g.clip(); g.globalAlpha = M.mirror; g.globalCompositeOperation = M.wave ? "multiply" : "source-over"; g.filter = M.wave ? "url(#wave)" : "blur(1.2px)"; g.drawImage(c.canvas, 0, 0); g.restore(); }
    if (M.contact) for (const [q, bl, al] of [[.035, 3, .55], [.09, 11, .4]]) { g.save(); g.filter = `blur(${bl}px)`; g.globalAlpha = al * M.contact; g.transform(1, 0, 0, q, 0, F - q * F + 2); g.drawImage(sh, X, Y, W, V); g.restore(); } }
  g.imageSmoothingQuality = "high"; g.drawImage(A.canvas, X, Y, W, V); return s;
}
