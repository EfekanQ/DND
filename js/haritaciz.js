/* Boş haritayı elle doldurma (DM): zemin fırçası, oda, koridor, duvar, kapı, pencere.
   H.yap = { W, H, t: genel zemin, dv: duvar görünümü, z: satır satır zemin ('.' = genel), o: satır satır oda (0 dışarı, 1 oda, 2 koridor),
             e: { 'x,y,h' | 'x,y,v': 1 duvar, 2 kapı, 3 pencere } (h: karenin üst kenarı, v: sol kenarı), d: [{ x, y, r, z, k: [[açı, 2|3]] }] yuvarlak odalar }
   Resim ve görüşü kesen duvarlar (d.yp) hep bundan üretilir. H.yapR: çizilen son resmin kimliği, H.yapK: resim eskidi. */
'use strict';

const YP_Z = {
  c: ['Çim', '#5f7a3f'], t: ['Toprak', '#7d6343'], u: ['Kum', '#c9ae78'], k: ['Kar', '#dfe6ec'], b: ['Bataklık', '#4c5636'], s: ['Su', '#2f6480'], l: ['Lav', '#b8390e'], y: ['Mağara', '#6b6056'], n: ['Karanlık kaya', '#1f1a16'],
  d: ['Taş döşeme', '#8f8676'], a: ['Ahşap', '#8e653e'], o: ['Koyu ahşap', '#57381f'], m: ['Mermer', '#a39a8b'], p: ['Kaldırım', '#77726a']
};
const YP_DOGA = 'nytuckbsl', YP_KIYI = { s: 'rgba(196,174,124,.75)', l: 'rgba(38,16,8,.8)', b: 'rgba(58,52,30,.6)' };
const YP_DV = { tas: ['🪨 Taş', '#17140f', '#5f594f', '#8f877a'], acik: ['🏛 Açık taş', '#1c1814', '#8d8371', '#c4b9a2'], ahsap: ['🪵 Ahşap', '#1b100a', '#5b3b22', '#83593a'], kaya: ['⛰ Kaya', '#15110e', '#3b342c', '#5a5045'] };
const YP_ARAC = { zemin: ['🖌', 'Zemin', 'Bir zemin seçin, haritada sürükleyerek boyayın.'], oda: ['⬜', 'Oda', 'Köşeden köşeye sürükleyin. Var olan odanın üstüne taşarsa ikisi birleşir.'], koridor: ['🛤', 'Koridor', 'Bir odadan ötekine sürükleyin; odalara değdiği yere kapı konur.'], duvar: ['🧱', 'Duvar', 'Kare çizgisi boyunca sürükleyin.'], kapi: ['🚪', 'Kapı', 'Duvara tıklayın; bir daha tıklarsanız yine duvar olur.'], pencere: ['🪟', 'Pencere', 'Duvara tıklayın; bir daha tıklarsanız yine duvar olur.'], sil: ['🧽', 'Sil', 'Duvara, kapıya ya da kareye tıklayın; sürükleyince o alan silinir.'] };
const YP_SEKIL = { kutu: ['⬜', 'Kutu'], daire: ['⚪', 'Yuvarlak'], L: ['📐', 'L'], arti: ['✚', 'Artı'], serbest: ['✏', 'Serbest'] };
const YP = { arac: 'zemin', z: 't', oz: 'd', sekil: 'kutu', boy: 1, bekle: 0, sahne: '', cv: null, tam: false, rev: 0, bas: false, doku: new Map(), kucuk: {} };

/* ---------- veri */
const ypBos = (W, H, t) => ({ W, H, t: t || 'c', dv: 'tas', z: Array.from({ length: H }, () => Array(W).fill('.')), o: Array.from({ length: H }, () => Array(W).fill('0')), e: {}, d: [] });
function ypAl() { const Y = hrDm().yap; if (!Y) return null; const S = JSON.parse(JSON.stringify(Y)); S.z = S.z.map(s => [...s]); S.o = S.o.map(s => [...s]); return S; }
const ypPaket = Y => Object.assign({}, Y, { z: Y.z.map(s => s.join('')), o: Y.o.map(s => s.join('')) });
const ypDaire = (Y, x, y, pay) => Y.d.find(c => Math.hypot(x - c.x, y - c.y) < c.r - (pay || 0));
const ypIc = (Y, x, y) => x >= 0 && y >= 0 && x < Y.W && y < Y.H;
const ypOdaMi = (Y, x, y) => (!ypIc(Y, x, y) ? '0' : ypDaire(Y, x + 0.5, y + 0.5) ? '1' : Y.o[y][x]);
/* karenin dört kenarı: [anahtar, komşu x, komşu y] */
const ypKenar = (x, y) => [[`${x},${y},h`, x, y - 1], [`${x},${y + 1},h`, x, y + 1], [`${x},${y},v`, x - 1, y], [`${x + 1},${y},v`, x + 1, y]];
const ypUc = a => { const [x, y, t] = a.split(','); return t === 'h' ? [+x, +y, +x + 1, +y] : [+x, +y, +x, +y + 1]; };
const ypSayi = (a, b) => { let n = Math.imul(a * 73856093 ^ b * 19349663, 0x5bd1e995); n ^= n >>> 15; n = Math.imul(n, 0x2c1b3c6d); return ((n ^ n >>> 13) >>> 0) / 4294967296; };

function ypOdaYap(Y, L, z, tur) {
  L = L.filter(([x, y]) => ypIc(Y, x, y)); const S = new Set(L.map(c => c.join())), eski = new Set(L.filter(([x, y]) => Y.o[y][x] !== '0').map(c => c.join()));
  L.forEach(([x, y]) => { ypKenar(x, y).forEach(([a, p, q]) => { if (S.has(p + ',' + q)) delete Y.e[a]; else if (!Y.e[a] && !(eski.has(x + ',' + y) && ypIc(Y, p, q) && Y.o[q][p] !== '0')) Y.e[a] = 1; }); });
  L.forEach(([x, y]) => { Y.o[y][x] = tur || '1'; Y.z[y][x] = z; });
}
function ypKoridor(Y, P, z) {
  const once = P.map(([x, y]) => ypOdaMi(Y, x, y)), yeni = P.filter((c, i) => once[i] === '0'); ypOdaYap(Y, yeni, z, '2');
  for (let i = 1; i < P.length; i++) { if (once[i] === '0' && once[i - 1] === '0') continue; const [x, y] = P[i - 1], [p, q] = P[i], K = ypKenar(x, y).find(k => k[1] === p && k[2] === q); if (!K) continue;
    const a = K[0], mx = (x + p + 1) / 2, my = (y + q + 1) / 2, c1 = ypDaire(Y, x + 0.5, y + 0.5), c2 = ypDaire(Y, p + 0.5, q + 0.5);
    if (c1 !== c2) { const c = c1 || c2; delete Y.e[a]; const ac = Math.atan2(my - c.y, mx - c.x); if (!ypDaireKapi(c, ac)) (c.k = c.k || []).push([ac, 2]); continue; }
    if (Y.e[a] === 1) { if (once[i] === '1' || once[i - 1] === '1') Y.e[a] = 2; else delete Y.e[a]; } }
}
const ypAciFark = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const ypYari = c => Math.asin(Math.min(1, 0.5 / c.r));
const ypDaireKapi = (c, a) => (c.k || []).find(k => ypAciFark(k[0], a) < ypYari(c) * 1.9);
function ypSil(Y, x, y, w, h) {
  Y.d = Y.d.filter(c => !(w === 1 && h === 1 ? Math.hypot(x + 0.5 - c.x, y + 0.5 - c.y) < c.r : c.x > x && c.x < x + w && c.y > y && c.y < y + h));
  for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) if (ypIc(Y, a, b)) { Y.o[b][a] = '0'; Y.z[b][a] = '.'; }
  for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) if (ypIc(Y, a, b)) ypKenar(a, b).forEach(([k, p, q]) => { const ic = p >= x && q >= y && p < x + w && q < y + h; if (ic || !ypIc(Y, p, q) || Y.o[q][p] === '0') delete Y.e[k]; else if (!Y.e[k]) Y.e[k] = 1; });
}

/* ---------- duvar parçaları: { duvar, kapi, cam } = [x1, y1, x2, y2, kimlik] */
function ypParca(Y) {
  const R = { duvar: [], kapi: [], cam: [] }, H = new Map(), V = new Map();
  Object.keys(Y.e).forEach(a => { const u = ypUc(a), t = Y.e[a]; if (u[2] > Y.W || u[3] > Y.H || ypDaire(Y, (u[0] + u[2]) / 2, (u[1] + u[3]) / 2, 0.12)) return; if (t === 2) R.kapi.push([...u, a]); else if (t === 3) R.cam.push([...u, a]); else { const yat = u[1] === u[3], M = yat ? H : V, k = yat ? u[1] : u[0]; if (!M.has(k)) M.set(k, []); M.get(k).push(yat ? u[0] : u[1]); } });
  [[H, 1], [V, 0]].forEach(([M, yat]) => M.forEach((L, k) => { L.sort((a, b) => a - b); for (let i = 0; i < L.length;) { let j = i; while (j + 1 < L.length && L[j + 1] === L[j] + 1) j++; const a = L[i], b = L[j] + 1; R.duvar.push(yat ? [a, k, b, k, 'h' + a + '-' + k] : [k, a, k, b, 'v' + k + '-' + a]); i = j + 1; } }));
  Y.d.forEach((c, n) => {
    const y = ypYari(c), K = (c.k || []).slice().sort((a, b) => a[0] - b[0]), N = a => [Math.round((c.x + c.r * Math.cos(a)) * 1000) / 1000, Math.round((c.y + c.r * Math.sin(a)) * 1000) / 1000], ad = `d${c.x}-${c.y}-`, yay = (a, b) => { const s = Math.max(1, Math.ceil((b - a) / Math.min(0.42, 0.9 / c.r))); for (let i = 0; i < s; i++) R.duvar.push([...N(a + (b - a) * i / s), ...N(a + (b - a) * (i + 1) / s), ad + Math.round(a * 100) + '-' + i]); };
    if (!K.length) { yay(0, Math.PI * 2); return; }
    K.forEach((k, i) => { const s = K[(i + 1) % K.length], b = i + 1 < K.length ? s[0] : s[0] + Math.PI * 2; R[k[1] === 3 ? 'cam' : 'kapi'].push([...N(k[0] - y), ...N(k[0] + y), ad + 'k' + Math.round(k[0] * 100)]); if (b - y > k[0] + y + 0.01) yay(k[0] + y, b - y); });
  });
  return R;
}
function ypDuvarYaz(H, Y) {
  const E = new Map((H.duvarlar || []).filter(d => d.yp).map(d => [d.id, d])), P = ypParca(Y), D = (L, ek) => L.map(([x1, y1, x2, y2, a]) => { const id = 'yp' + a, e = E.get(id), d = Object.assign({ id, x1, y1, x2, y2, k: false, a: false, yp: 1 }, ek); if (d.k && e && e.k) { d.a = !!e.a; ['kl', 'gz'].forEach(q => { if (e[q]) d[q] = e[q]; }); } return d; });
  H.duvarlar = (H.duvarlar || []).filter(d => !d.yp).concat(D(P.duvar), D(P.cam, { t: 'pencere' }), D(P.kapi, { k: true }));
}

/* ---------- dokular: 8×8 karelik, kenarları birbirini tutan parçalar */
function ypDoku(c, P) {
  const ad = c + P; if (YP.doku.has(ad)) return YP.doku.get(ad); if (YP.doku.size > 40) YP.doku.clear();
  const T = 8 * P, cv = document.createElement('canvas'); cv.width = cv.height = T; const g = cv.getContext('2d'), R = znRastgele(c.charCodeAt(0) * 7919), r = (a, b) => a + R() * (b - a), renk = (t, v) => `rgb(${t.map(q => Math.round(q + v)).join()})`;
  const sar = (x, y, u, f) => { for (const a of [-T, 0, T]) for (const b of [-T, 0, T]) if (x + a + u > 0 && x + a - u < T && y + b + u > 0 && y + b - u < T) { g.save(); g.translate(x + a, y + b); f(); g.restore(); } };
  const leke = (n, f, a, b) => { for (let i = 0; i < n; i++) { const s = f(), u = P * r(a, b), w = P * r(a, b), d = R() * 3; sar(R() * T, R() * T, Math.max(u, w), () => { g.fillStyle = s; g.beginPath(); g.ellipse(0, 0, u, w, d, 0, 7); g.fill(); }); } };
  const cizgi = (n, f, ln, kal, yon) => { for (let i = 0; i < n; i++) { const s = f(), u = P * r(ln * 0.5, ln), d = yon == null ? R() * 6.283 : yon + r(-0.35, 0.35); sar(R() * T, R() * T, u, () => { g.strokeStyle = s; g.lineWidth = Math.max(1, P * kal); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(d) * u, Math.sin(d) * u); g.stroke(); }); } };
  const cakil = (n, t, a, b) => { for (let i = 0; i < n; i++) { const s = renk(t, r(-22, 22)), u = P * r(a, b), d = R() * 3; sar(R() * T, R() * T, u * 1.3, () => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(u * 0.15, u * 0.2, u, u * 0.75, d, 0, 7); g.fill(); g.fillStyle = s; g.beginPath(); g.ellipse(0, 0, u, u * 0.75, d, 0, 7); g.fill(); }); } };
  g.fillStyle = YP_Z[c][1]; g.fillRect(0, 0, T, T);
  if (c === 'c') { leke(60, () => `rgba(${R() < 0.5 ? '120,150,75' : '40,62,30'},${r(0.05, 0.14)})`, 0.4, 1.2); cizgi(620, () => `rgba(${R() < 0.5 ? '150,178,95' : '38,58,28'},${r(0.2, 0.5)})`, 0.17, 0.03, -1.57); }
  else if (c === 't') { leke(180, () => `rgba(${R() < 0.5 ? '150,122,82' : '70,50,30'},${r(0.08, 0.22)})`, 0.1, 0.5); cakil(40, [124, 108, 86], 0.03, 0.08); }
  else if (c === 'u') { leke(90, () => `rgba(${R() < 0.5 ? '228,205,150' : '160,128,78'},${r(0.08, 0.2)})`, 0.2, 0.7); for (let i = 0; i < 46; i++) { const u = P * r(0.5, 1.2), a = r(0.05, 0.1) * P; sar(R() * T, R() * T, u, () => { g.strokeStyle = 'rgba(140,108,62,.28)'; g.lineWidth = Math.max(1, P * 0.03); g.beginPath(); g.moveTo(-u, 0); g.quadraticCurveTo(-u / 2, -a, 0, 0); g.quadraticCurveTo(u / 2, a, u, 0); g.stroke(); }); } cakil(12, [170, 146, 104], 0.02, 0.05); }
  else if (c === 'k') { leke(70, () => `rgba(${R() < 0.5 ? '255,255,255' : '150,172,196'},${r(0.12, 0.3)})`, 0.3, 1); cizgi(60, () => 'rgba(255,255,255,.7)', 0.08, 0.03); }
  else if (c === 'b') { leke(90, () => `rgba(${R() < 0.45 ? '34,44,34' : '96,104,58'},${r(0.12, 0.32)})`, 0.2, 0.8); leke(22, () => 'rgba(40,62,60,.55)', 0.2, 0.55); cizgi(240, () => `rgba(${R() < 0.5 ? '128,142,72' : '40,48,26'},.5)`, 0.2, 0.035, -1.57); }
  else if (c === 's') { leke(60, () => `rgba(${R() < 0.5 ? '84,146,172' : '18,52,76'},${r(0.1, 0.24)})`, 0.4, 1.2); for (let i = 0; i < 60; i++) { const u = P * r(0.2, 0.55), a = P * 0.07; sar(R() * T, R() * T, u, () => { g.strokeStyle = `rgba(190,226,236,${r(0.14, 0.4)})`; g.lineWidth = Math.max(1, P * 0.035); g.beginPath(); g.moveTo(-u, 0); g.quadraticCurveTo(-u / 2, -a, 0, 0); g.quadraticCurveTo(u / 2, a, u, 0); g.stroke(); }); } }
  else if (c === 'l') { leke(110, () => `rgba(${R() < 0.5 ? '255,176,40' : '236,92,18'},${r(0.2, 0.5)})`, 0.15, 0.6); leke(60, () => `rgba(44,16,8,${r(0.35, 0.65)})`, 0.12, 0.45); leke(50, () => 'rgba(255,226,110,.55)', 0.04, 0.14); }
  else if (c === 'y') { leke(150, () => `rgba(${R() < 0.5 ? '140,128,114' : '34,28,24'},${r(0.08, 0.24)})`, 0.15, 0.6); cizgi(70, () => 'rgba(24,18,14,.4)', 0.4, 0.03); cakil(60, [116, 106, 95], 0.03, 0.1); }
  else if (c === 'n') leke(170, () => `rgba(${R() < 0.5 ? '74,64,54' : '0,0,0'},${r(0.1, 0.26)})`, 0.2, 0.6);
  else if (c === 'd') { const a = P / 2; for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const v = (ypSayi((i + 8) % 8, j) - 0.5) * 24, x = (i + (j % 2) * 0.5) * P, y = j * a; g.fillStyle = renk([146, 137, 122], v); g.fillRect(x, y, P, a); g.strokeStyle = 'rgba(30,25,20,.42)'; g.lineWidth = Math.max(1, P * 0.035); g.strokeRect(x, y, P, a); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x + 1, y + 1, P - 2, a * 0.18); } leke(36, () => `rgba(20,16,12,${r(0.02, 0.12)})`, 0.2, 0.7); }
  else if (c === 'a' || c === 'o') { const t = c === 'a' ? [142, 101, 62] : [86, 56, 33], kn = P / 3; for (let j = 0; j < 24; j++) { let x = r(0, T); const son = x + T; while (x < son - 1) { let L = P * r(2, 4.4); if (son - x - L < P * 1.2) L = son - x; const s = renk(t, r(-13, 13)), D = [0, 1, 2].map(() => [r(0.2, 0.8), r(0, 0.5), r(-0.2, 0.2), r(0.25, 0.5)]); [x, x - T].forEach(b => { if (b > T || b + L < 0) return; const y = j * kn; g.fillStyle = s; g.fillRect(b, y, L, kn + 0.5); g.strokeStyle = 'rgba(35,18,6,.22)'; g.lineWidth = Math.max(0.6, P * 0.018); D.forEach(q => { g.beginPath(); g.moveTo(b + L * q[1], y + kn * q[0]); g.quadraticCurveTo(b + L * (q[1] + 0.2), y + kn * (q[0] + q[2]), b + L * (q[1] + q[3]), y + kn * q[0]); g.stroke(); }); g.fillStyle = 'rgba(26,12,4,.6)'; g.fillRect(b, y, Math.max(1, P * 0.03), kn); g.beginPath(); g.arc(b + P * 0.09, y + kn / 2, Math.max(0.7, P * 0.02), 0, 7); g.arc(b + L - P * 0.07, y + kn / 2, Math.max(0.7, P * 0.02), 0, 7); g.fill(); }); x += L; } g.fillStyle = 'rgba(26,12,4,.5)'; g.fillRect(0, j * kn, T, Math.max(1, P * 0.028)); } }
  else if (c === 'm') { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = i * P, y = j * P; g.fillStyle = renk((i + j) % 2 ? [214, 206, 190] : [112, 100, 92], r(-5, 5)); g.fillRect(x, y, P, P); g.strokeStyle = (i + j) % 2 ? 'rgba(120,108,92,.35)' : 'rgba(210,200,185,.22)'; g.lineWidth = Math.max(0.6, P * 0.02); for (let q = 0; q < 2; q++) { const a = x + R() * P * 0.65, b = y + r(0.15, 0.85) * P; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + P * 0.15, b + r(-0.15, 0.15) * P, a + P * 0.3, b + r(-0.1, 0.1) * P); g.stroke(); } g.strokeStyle = 'rgba(40,32,24,.35)'; g.strokeRect(x, y, P, P); } }
  else if (c === 'p') { g.fillStyle = '#4c4841'; g.fillRect(0, 0, T, T); const n = 28, a = T / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const s = renk([128, 122, 112], r(-24, 20)), d = r(-0.3, 0.3); sar((i + 0.5 + (j % 2) * 0.5) * a + r(-0.06, 0.06) * a, (j + 0.5) * a, a, () => { g.rotate(d); g.fillStyle = s; g.beginPath(); g.ellipse(0, 0, a * 0.47, a * 0.41, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(-a * 0.08, -a * 0.1, a * 0.26, a * 0.18, 0, 0, 7); g.fill(); }); } }
  YP.doku.set(ad, cv); return cv;
}

/* ---------- haritayı çizer; B = [x1, y1, x2, y2] verilirse yalnızca o kareleri tazeler */
function ypBoya(g, Y, P, B) {
  const [x1, y1, x2, y2] = B ? [Math.max(0, B[0] - 1), Math.max(0, B[1] - 1), Math.min(Y.W, B[2] + 1), Math.min(Y.H, B[3] + 1)] : [0, 0, Y.W, Y.H], ds = {}, desen = c => ds[c] || (ds[c] = g.createPattern(ypDoku(c, P), 'repeat'));
  const X1 = Math.max(0, x1 - 2), Y1 = Math.max(0, y1 - 2), X2 = Math.min(Y.W, x2 + 2), Y2 = Math.min(Y.H, y2 + 2), hep = f => { for (let y = Y1; y < Y2; y++) for (let x = X1; x < X2; x++) f(x, y); };
  g.save(); g.beginPath(); g.rect(x1 * P, y1 * P, (x2 - x1) * P, (y2 - y1) * P); g.clip();
  g.fillStyle = desen(Y.t); g.fillRect(x1 * P, y1 * P, (x2 - x1) * P, (y2 - y1) * P);
  /* doğal zeminler: kenarları kıvrımlı */
  const dis = (x, y, c) => x >= 0 && y >= 0 && x < Y.W && y < Y.H && Y.z[y][x] === c && Y.o[y][x] === '0';
  for (const c of YP_DOGA) {
    const p = new Path2D(); let var_ = false; hep((x, y) => { if (!dis(x, y, c)) return; var_ = true; const u = P * (0.5 + ypSayi(x, y) * 0.07); p.moveTo((x + 0.5) * P + u, (y + 0.5) * P); p.arc((x + 0.5) * P, (y + 0.5) * P, u, 0, Math.PI * 2); if (dis(x + 1, y, c)) p.rect((x + 0.5) * P, y * P, P, P); if (dis(x, y + 1, c)) p.rect(x * P, (y + 0.5) * P, P, P); });
    if (!var_) continue; g.strokeStyle = YP_KIYI[c] || YP_Z[c][1]; g.globalAlpha = YP_KIYI[c] ? 1 : 0.45; g.lineWidth = P * (YP_KIYI[c] ? 0.24 : 0.14); g.lineJoin = 'round'; g.stroke(p); g.globalAlpha = 1; g.fillStyle = desen(c); g.fill(p);
  }
  /* büyük lekeler: tekrar eden doku göze batmasın */
  for (let y = Math.floor(Y1 / 3) - 1; y <= Y2 / 3 + 1; y++) for (let x = Math.floor(X1 / 3) - 1; x <= X2 / 3 + 1; x++) { const a = ypSayi(x + 50, y + 90), b = ypSayi(x + 7, y + 300); g.fillStyle = a < 0.5 ? 'rgba(0,0,0,.055)' : 'rgba(255,250,225,.045)'; g.beginPath(); g.ellipse((x * 3 + b * 3) * P, (y * 3 + a * 3) * P, P * (1.2 + a * 1.4), P * (1 + b * 1.4), a * 3, 0, 7); g.fill(); }
  /* döşemeler ve odalar: tam kare */
  const kare = new Map(), oda = new Path2D(); let odaVar = false;
  hep((x, y) => { const c = Y.z[y][x] === '.' ? Y.t : Y.z[y][x], o = Y.o[y][x] !== '0'; if (!o && (Y.z[y][x] === '.' || YP_DOGA.includes(c))) return; if (!kare.has(c)) kare.set(c, new Path2D()); kare.get(c).rect(x * P, y * P, P + 0.5, P + 0.5); if (o) { odaVar = true; oda.rect(x * P, y * P, P, P); } });
  Y.d.forEach(c => { odaVar = true; oda.moveTo((c.x + c.r) * P, c.y * P); oda.arc(c.x * P, c.y * P, c.r * P, 0, Math.PI * 2); });
  if (odaVar) { g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = P * 0.6; g.shadowOffsetX = P * 0.12; g.shadowOffsetY = P * 0.18; g.fillStyle = '#2a2018'; g.fill(oda); g.restore(); }
  kare.forEach((p, c) => { g.fillStyle = desen(c); g.fill(p); });
  Y.d.forEach(c => { g.fillStyle = desen(c.z); g.beginPath(); g.arc(c.x * P, c.y * P, c.r * P, 0, 7); g.fill(); });
  /* duvarlar */
  const D = ypParca(Y), T = YP_DV[Y.dv] || YP_DV.tas, hepsi = D.duvar.concat(D.cam), cz = (L, w, r, k = 0, uc = 'square') => { g.strokeStyle = r; g.lineWidth = P * w; g.lineCap = uc; g.beginPath(); L.forEach(([a, b, d, e]) => { g.moveTo(a * P, b * P + k); g.lineTo(d * P, e * P + k); }); g.stroke(); };
  if (odaVar) { g.save(); g.clip(oda); cz(hepsi, 1.0, 'rgba(10,6,3,.1)', P * 0.08); cz(hepsi, 0.72, 'rgba(10,6,3,.14)', P * 0.06); cz(hepsi, 0.5, 'rgba(10,6,3,.18)', P * 0.04); g.restore(); }
  cz(D.kapi, 0.2, '#2c1a0c', 0, 'butt');
  if (Y.dv === 'kaya') {
    const top = (w, r, kay) => { g.fillStyle = r; g.beginPath(); hepsi.forEach(([a, b, d, e]) => { const n = Math.max(1, Math.round(Math.hypot(d - a, e - b) / 0.25)); for (let i = 0; i <= n; i++) { const x = a + (d - a) * i / n, y = b + (e - b) * i / n, s = ypSayi(Math.round(x * 40), Math.round(y * 40)), q = ypSayi(Math.round(y * 40) + 9, Math.round(x * 40)), u = P * (w + s * 0.12), X = (x + (q - 0.5) * 0.14) * P, Z = (y + (s - 0.5) * 0.14 + kay) * P; g.moveTo(X + u, Z); g.arc(X, Z, u, 0, 7); } }); g.fill(); };
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = P * 0.2; g.shadowOffsetY = P * 0.08; top(0.24, T[1], 0); g.restore(); top(0.17, T[2], -0.02); top(0.06, T[3], -0.08);
  } else {
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = P * 0.18; g.shadowOffsetY = P * 0.07; cz(hepsi, 0.34, T[1]); g.restore(); cz(hepsi, 0.24, T[2]); cz(hepsi, 0.055, T[3], -P * 0.05);
    g.strokeStyle = Y.dv === 'ahsap' ? 'rgba(24,12,5,.4)' : 'rgba(20,16,12,.55)'; g.lineWidth = Math.max(1, P * 0.03); g.beginPath(); hepsi.forEach(([a, b, d, e]) => { const uz = Math.hypot(d - a, e - b), ux = (d - a) / uz, uy = (e - b) / uz, ar = Y.dv === 'ahsap' ? 1 : 0.5; for (let q = 0.25; q < uz; q += ar) { const s = q + (ypSayi(Math.round((a + q) * 9), Math.round((b + q) * 9)) - 0.5) * 0.14, x = a + ux * s, y = b + uy * s; g.moveTo((x - uy * 0.12) * P, (y + ux * 0.12) * P); g.lineTo((x + uy * 0.12) * P, (y - ux * 0.12) * P); } }); g.stroke();
  }
  D.cam.forEach(([a, b, d, e]) => { const uz = Math.hypot(d - a, e - b) * P; g.save(); g.translate(a * P, b * P); g.rotate(Math.atan2(e - b, d - a)); g.fillStyle = '#2a190c'; g.fillRect(uz * 0.1, -P * 0.15, uz * 0.8, P * 0.3); g.fillStyle = '#9fc6d0'; g.fillRect(uz * 0.15, -P * 0.1, uz * 0.7, P * 0.2); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(uz * 0.15, -P * 0.1, uz * 0.7, P * 0.07); g.fillStyle = '#2a190c'; g.fillRect(uz * 0.5 - P * 0.025, -P * 0.1, P * 0.05, P * 0.2); g.restore(); });
  g.restore();
}
const ypOlcek = Y => Math.max(16, Math.floor(Math.min(matchMedia('(max-width: 820px)').matches ? 56 : 90, 4096 / Math.max(Y.W, Y.H), Math.sqrt(11e6 / (Y.W * Y.H)))));

/* ---------- canlı tuval ve resme çevirme */
function ypCanli(Y, B) {
  const k = HR.dmKok; if (!k) return; let cv = YP.cv; if (!cv || !k.contains(cv)) { cv = YP.cv = document.createElement('canvas'); cv.className = 'yp-cv'; k.querySelector('.hr-resim').insertAdjacentElement('afterend', cv); YP.tam = false; }
  const P = ypOlcek(Y), id = dm.sahneAktif || '-'; if (cv.width !== Y.W * P || cv.height !== Y.H * P || YP.cvS !== id) { cv.width = Y.W * P; cv.height = Y.H * P; YP.cvS = id; YP.tam = false; }
  ypBoya(cv.getContext('2d'), Y, P, YP.tam ? B : null); YP.tam = true; YP.rev++; cv.hidden = false;
}
function ypSakla() { if (YP.cv) YP.cv.hidden = true; YP.tam = false; }
function ypYaz(Y, B, hemen) {
  const H = hrDm(); H.yap = ypPaket(Y); H.yapK = true; ypDuvarYaz(H, Y); ypCanli(Y, B); dvDegisti(H); ypSirala(hemen);
}
function ypSirala(hemen) { clearTimeout(YP.bekle); YP.sahne = dm.sahneAktif || ''; if (hemen) { ypResimle(); return; } YP.bekle = setTimeout(() => { if (YP.bas) ypSirala(); else ypResimle(); }, 1400); }
function ypResimle() {
  clearTimeout(YP.bekle); YP.bekle = 0; const H = hrDm(); if (!H.yap || !H.yapK || (dm.sahneAktif || '') !== YP.sahne) return; const Y = ypAl(); if (!YP.tam || YP.cvS !== (dm.sahneAktif || '-')) ypCanli(Y);
  const cv = YP.cv; if (!cv) return; const P = Math.max(10, Math.min(50, Math.floor(2000 / Math.max(Y.W, Y.H)))), veri = hrNetVeri(cv.width, cv.height, false, (g, w, h) => g.drawImage(cv, 0, 0, w, h)), eski = /^yp[a-z0-9]+x\d+x\d+-/.test(H.resimId || '') ? H.resimId.split('x')[0] : '', id = `${eski || 'yp' + Date.now().toString(36).replace(/x/g, 'w')}x${Y.W}x${Y.H}-${Date.now().toString(36)}`;
  HR.resim = veri; HR.resimId = id; Object.assign(H, { resimId: id, gen: Y.W * P, yuk: Y.H * P, hucre: P, ox: 0, oy: 0 }); H.yapR = id; delete H.yapK; delete H.alfa;
  try { hrResimSakla(id, veri); } catch (e) { gaBilgi('⚠ Harita resmi tarayıcı belleğine sığmadı; sayfa yenilenince baştan çizilir.'); H.yapK = true; }
  dmKaydet(); hrDmYenile(); const rev = YP.rev, im = HR.dmKok && HR.dmKok.querySelector('.hr-resim'); if (im && im.decode) im.decode().catch(() => {}).then(() => { if (YP.rev === rev) ypSakla(); });
}
function ypBosalt() { if (YP.bekle && !SH.icinde && (dm.sahneAktif || '') === YP.sahne) ypResimle(); }
{ const _s = shKaydet; shKaydet = function () { ypBosalt(); return _s.apply(this, arguments); }; } // eslint-disable-line no-func-assign
/* sahnenin resmi bulunamadıysa çizimden yeniden üretilir */
{ const _y = shYukle; shYukle = function () { const r = _y.apply(this, arguments), H = hrDm(); ypSakla(); if (H.yap && !H.resimId) H.yapK = true; return r; }; } // eslint-disable-line no-func-assign
GA_ALAN.push('yap');
{ const _g = gaGeriAl; gaGeriAl = function () { // eslint-disable-line no-func-assign
  const a = JSON.stringify(hrDm().yap || null), r = _g.apply(this, arguments), H = hrDm(), b = JSON.stringify(H.yap || null); if (a === b) return r;
  if (H.yap) { H.yapK = true; const Y = ypAl(); ypCanli(Y); ypSirala(!new RegExp(`x${Y.W}x${Y.H}-`).test(H.resimId)); } else if (H.yapR && H.resimId === H.yapR) { clearTimeout(YP.bekle); YP.bekle = 0; ypSakla(); Object.assign(H, { resimId: '', gen: 0, yuk: 0 }); HR.resim = ''; HR.resimId = ''; try { hrResimSilDepo(); } catch (e) { /* yok */ } dmKaydet(); }
  hrDmYenile(); return r; }; }
/* başka resim ya da üretilen mekân konduysa çizim verisi düşer */
function ypDenetle() {
  const H = dm.harita; if (!H || !H.yap || SH.icinde || (typeof kayitKapali !== 'undefined' && kayitKapali)) return;
  if (H.resimId && H.yapR !== H.resimId) { delete H.yap; delete H.yapR; delete H.yapK; H.duvarlar = (H.duvarlar || []).filter(d => !d.yp); H.duvarSurum = (H.duvarSurum || 0) + 1; clearTimeout(YP.bekle); YP.bekle = 0; ypSakla(); dmKaydet(); }
  else if ((H.yapK || !H.resimId) && !YP.bekle && !YP.bas) { H.yapK = true; ypSirala(); }
}

/* ---------- panel */
const ypKucuk = c => YP.kucuk[c] || (YP.kucuk[c] = ypDoku(c, 22).toDataURL('image/jpeg', 0.8));
function ypPanel() {
  const H = hrDm(), Y = H.yap, bas = '<div class="hx-p-bas"><b>🖌 Zemin ve oda çiz</b><button type="button" data-hx="kapat" title="Kapat">×</button></div>', A = YP.arac;
  if (agT(H)) return bas + '<p class="hx-p-not">Bu araç kare ızgarada çalışır. 🗺 Harita penceresindeki ızgara ayarından <b>Kare</b> seçin.</p>';
  if (!Y) return bas + '<p class="hx-p-not">Bu haritada zaten bir resim var, üstüne çizilmez. Yeni boş bir haritada çizin; bu harita sahnelerinizde kalır.</p><button type="button" class="dugme ana" data-yp="yeni">📄 Yeni boş haritada çiz</button>';
  const d = (ad, v, sec, ic, t) => `<button type="button" class="dugme kucuk${sec ? ' ana' : ''}" data-yp="${ad}" data-v="${v}"${t ? ` title="${esc(t)}"` : ''} aria-pressed="${!!sec}">${ic}</button>`, oda = A === 'oda' || A === 'koridor', secili = oda ? YP.oz : YP.z;
  const renk = `<div class="yp-zemin" role="group" aria-label="${oda ? 'Odanın zemini' : 'Zemin'}">${Object.entries(YP_Z).map(([c, [ad]]) => `<button type="button" class="yp-z${secili === c ? ' secili' : ''}" data-yp="renk" data-v="${c}" aria-pressed="${secili === c}"><i style="background-image:url(${ypKucuk(c)})"></i><small>${ad}</small></button>`).join('')}</div>`;
  const boy = `<div class="hx-p-sat"><small>Fırça:</small>${[1, 2, 3].map(n => d('boy', n, YP.boy === n, `${n}×${n}`)).join('')}</div>`, dv = `<div class="hx-p-sat"><small>Duvar:</small>${Object.entries(YP_DV).map(([v, [ad]]) => d('dv', v, Y.dv === v, ad)).join('')}</div>`;
  return `${bas}<div class="yp-arac" role="group" aria-label="Araç">${Object.entries(YP_ARAC).map(([v, [i, ad]]) => `<button type="button" class="yp-a${A === v ? ' secili' : ''}" data-yp="arac" data-v="${v}" aria-pressed="${A === v}"><span>${i}</span><small>${ad}</small></button>`).join('')}</div><p class="hx-p-not">${YP_ARAC[A][2]}</p>
    ${A === 'zemin' ? renk + boy + `<button type="button" class="dugme kucuk" data-yp="kapla">🪣 Bütün haritayı ${esc(YP_Z[YP.z][0].toLocaleLowerCase('tr'))} yap</button>` : ''}${A === 'oda' ? `<div class="hx-p-sat"><small>Şekil:</small>${Object.entries(YP_SEKIL).map(([v, [i, ad]]) => d('sekil', v, YP.sekil === v, `${i} ${ad}`)).join('')}</div>${YP.sekil === 'serbest' ? boy : ''}` : ''}${oda ? renk : ''}${oda || A === 'duvar' ? dv : ''}
    <div class="hx-p-sat yp-alt"><button type="button" class="dugme kucuk" data-yp="geri">↶ Geri al</button><button type="button" class="dugme kucuk" data-yp="esya">📦 Eşya koy</button></div>
    <details class="hs-gel"><summary>⚙ Boyut ve temizleme</summary><div class="hx-p-sat"><label>En <input type="number" min="6" max="60" data-yp-boyut="W" value="${Y.W}"></label><label>Boy <input type="number" min="6" max="60" data-yp-boyut="H" value="${Y.H}"></label><small>kare</small><button type="button" class="dugme kucuk" data-yp="boyut">Uygula</button></div><button type="button" class="dugme kucuk" data-yp="temizle">🗑 Çizimi temizle</button><p class="hx-p-not">Duvarlar geçişi ve görüşü keser; karanlıkta kalan yerler için 👁 Görüş menüsünden savaş sisini açın.</p></details>`;
}
function ypAc() {
  if (dm.sekme !== 'masa') { dm.sekme = 'masa'; } if (dm.masaPop) { dm.masaPop = ''; } ciz(); const k = HR.dmKok; if (!k) return; const H = hrDm();
  if (!H.yap && !agT(H) && !H.resimId) { ypYaz(ypBos(30, 20, 'c'), null, true); }
  k._alt = ''; k._mod = 'yp'; HR.arac = null; HX.secEsya = null; hxPanelYaz(k, 'yp', ypPanel()); hxCiz(k); ypSigdir(k);
}
/* açılınca harita panelin örtmediği yere sığar; kapanınca (elle oynatılmadıysa) eski yerine döner */
function ypSigdir(k) {
  const p = k.querySelector('.hx-panel'), r = hrRect(k), q = p.getBoundingClientRect(), d = k._d; if (!d || !r.width || !r.height || !q.width) return; const [W, H] = hrSahneBoyut(d), tel = matchMedia('(max-width: 820px)').matches, [, u, a] = hrMasaPay(k, r);
  const sol = tel ? 4 : (q.right - r.left) / r.o + 10, ust = tel ? 4 : u, alt = tel ? r.height - (q.top - r.top) / r.o + 6 : a, w = r.width - sol - 8, h = r.height - ust - alt; if (w < 160 || h < 90) return;
  const z = Math.min(w / W, h / H, 1.5); k._g = { z, x: sol + (w - W * z) / 2, y: ust + (h - H * z) / 2 }; k._elle = true; k._ypG = JSON.stringify(k._g); hrUygula(k);
}
function ypPanelYenile() { const k = HR.dmKok, p = k && k.querySelector('.hx-panel'); if (p && !p.hidden && p.dataset.tur === 'yp') { const st = p.scrollTop, ac = p.querySelector('details'), a = ac && ac.open; p.innerHTML = ypPanel(); if (a) p.querySelector('details').open = true; p.scrollTop = st; } }
document.addEventListener('click', e => {
  if (!e.target.closest) return; const k = HR.dmKok; if (k && k._mod === 'yp' && e.target.closest('.hx-panel [data-hx="kapat"]')) { k._mod = ''; if (k._ypG === JSON.stringify(k._g)) { k._g = null; hrUygula(k); } setTimeout(() => hxCiz(k), 0); return; }
  const b = e.target.closest('[data-yp]'); if (!b) return; const a = b.dataset.yp, v = b.dataset.v;
  if (a === 'ac') { ypAc(); return; } if (a === 'yeni') { SH.hedef = undefined; shYeniBos(); ypAc(); return; } if (!k) return;
  if (a === 'geri') { gaGeriAl(); ypPanelYenile(); return; } if (a === 'esya') { if (!HX.esyaTur) HX.esyaTur = 'kutu'; k._mod = 'esya'; hxPanelYaz(k, 'esya', hxEsyaPanel(k)); hxCiz(k); return; }
  if (a === 'arac') YP.arac = v; else if (a === 'renk') YP[YP.arac === 'zemin' ? 'z' : 'oz'] = v; else if (a === 'sekil') YP.sekil = v; else if (a === 'boy') YP.boy = +v;
  else { const Y = ypAl(); if (!Y) return;
    if (a === 'dv') { Y.dv = v; ypYaz(Y); }
    else if (a === 'kapla') { Y.t = YP.z; Y.z.forEach((s, y) => s.forEach((c, x) => { if (Y.o[y][x] === '0') s[x] = '.'; })); ypYaz(Y); }
    else if (a === 'temizle') { if (!confirm('Çizdiğiniz zemin, oda ve duvarlar silinsin mi? (Jetonlar ve eşyalar kalır.)')) return; const N = ypBos(Y.W, Y.H, Y.t); N.dv = Y.dv; ypYaz(N); }
    else if (a === 'boyut') { const [W, Hh] = ['W', 'H'].map(q => Math.max(6, Math.min(60, Math.round(+k.querySelector(`[data-yp-boyut="${q}"]`).value) || Y[q]))); if (W === Y.W && Hh === Y.H) return; const N = ypBos(W, Hh, Y.t); N.dv = Y.dv; for (let y = 0; y < Math.min(Hh, Y.H); y++) for (let x = 0; x < Math.min(W, Y.W); x++) { N.z[y][x] = Y.z[y][x]; N.o[y][x] = Y.o[y][x]; } Object.keys(Y.e).forEach(q => { const u = ypUc(q); if (u[2] <= W && u[3] <= Hh) N.e[q] = Y.e[q]; }); N.d = Y.d.filter(c => c.x + c.r <= W && c.y + c.r <= Hh); N.o.forEach((s, y) => s.forEach((o, x) => { if (o !== '0') ypKenar(x, y).forEach(([q, p, r]) => { if (!ypIc(N, p, r) && !N.e[q]) N.e[q] = 1; }); })); ypYaz(N, null, true); }
  }
  k._mod = 'yp'; ypPanelYenile(); hxCiz(k);
});

/* ---------- haritada çizim */
function ypHucreler(x0, y0, x1, y1) {
  const x = Math.min(x0, x1), y = Math.min(y0, y1), w = Math.abs(x1 - x0) + 1, h = Math.abs(y1 - y0) + 1, L = []; let ic = () => true;
  if (YP.sekil === 'L') { const a = Math.max(1, Math.ceil(w / 2)), b = Math.max(1, Math.ceil(h / 2)); ic = (p, q) => (x1 >= x0 ? p < x + a : p >= x + w - a) || (y1 >= y0 ? q >= y + h - b : q < y + b); }
  else if (YP.sekil === 'arti') { const a = Math.floor(w / 3), b = Math.floor(h / 3); ic = (p, q) => (p >= x + a && p < x + w - a) || (q >= y + b && q < y + h - b); }
  for (let q = y; q < y + h; q++) for (let p = x; p < x + w; p++) if (ic(p, q)) L.push([p, q]); return L;
}
const ypFirca = (x, y) => { const b = Math.floor((YP.boy - 1) / 2), L = []; for (let q = 0; q < YP.boy; q++) for (let p = 0; p < YP.boy; p++) L.push([x - b + p, y - b + q]); return L; };
/* tıklanan yere en yakın kenar ya da yuvarlak duvar */
function ypYakinDuvar(Y, u, v, pay) {
  let en = null, eu = pay; Y.d.forEach(c => { const f = Math.abs(Math.hypot(u - c.x, v - c.y) - c.r); if (f < eu) { eu = f; en = { c, a: Math.atan2(v - c.y, u - c.x) }; } }); if (en) return en;
  const x = Math.floor(u), y = Math.floor(v); for (let q = y - 1; q <= y + 1; q++) for (let p = x - 1; p <= x + 1; p++) ypKenar(p, q).forEach(([a]) => { if (!Y.e[a]) return; const [x1, y1, x2, y2] = ypUc(a), f = dvUzaklik(u, v, { x1, y1, x2, y2 }); if (f < eu - 1e-6) { eu = f; en = { e: a }; } }); return en;
}
{ const _hb = hxBas; hxBas = function (k, e) { // eslint-disable-line no-func-assign
  if (k._mod !== 'yp' || !hxDmMi(k) || !k._g || !k._d || (e.target.closest && e.target.closest('.hx-arac, .hx-panel, .hv-rozet, .hr-zoom, .hr-esya-arac, .kt-katlar, .kt-serit'))) return _hb.apply(this, arguments);
  if (e.pointerType === 'mouse' && e.button !== 0) return false; let Y = ypAl(); if (!Y) return false; e.preventDefault();
  const d = k._d, h = Math.max(10, +d.hucre || 50), nk = ev => { const [px, py] = hrSahneNokta(k, ev); return [(px - (+d.ox || 0)) / h, (py - (+d.oy || 0)) / h]; }, sin = (n, u) => Math.max(0, Math.min(u - 1, Math.floor(n))), hc = ev => { const [u, v] = nk(ev); return [sin(u, Y.W), sin(v, Y.H)]; }, A = YP.arac;
  if (A === 'kapi' || A === 'pencere') { hrBirakinca(e, ev => { const [u, v] = nk(ev), n = A === 'kapi' ? 2 : 3, D = ypYakinDuvar(Y, u, v, 0.5); if (!D) { gaBilgi(`Duvarın üstüne tıklayın; önce ⬜ ile oda ya da 🧱 ile duvar çizin.`); return; } if (D.e) Y.e[D.e] = Y.e[D.e] === n ? 1 : n; else { const q = ypDaireKapi(D.c, D.a); if (!q) (D.c.k = D.c.k || []).push([D.a, n]); else if (q[1] === n) D.c.k = D.c.k.filter(z => z !== q); else q[1] = n; } ypYaz(Y); }); return true; }
  const [u0, v0] = nk(e), [x0, y0] = hc(e); let son = [x0, y0], P = [[x0, y0]], L = [], c = null, oynadi = false; YP.bas = true;
  const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), [W, Hh] = hrSahneBoyut(d); sv.setAttribute('class', 'yp-on' + (A === 'sil' ? ' sil' : '')); sv.setAttribute('width', W); sv.setAttribute('height', Hh); sv.setAttribute('viewBox', `0 0 ${W} ${Hh}`); k.querySelector('.hr-odano').insertAdjacentElement('afterend', sv);
  const ox = +d.ox || 0, oy = +d.oy || 0, goster = () => { sv.innerHTML = c ? `<circle cx="${ox + c.x * h}" cy="${oy + c.y * h}" r="${c.r * h}"/>` : A === 'duvar' ? (L.length ? `<line x1="${ox + L[0] * h}" y1="${oy + L[1] * h}" x2="${ox + L[2] * h}" y2="${oy + L[3] * h}"/>` : '') : `<path d="${L.map(([x, y]) => `M${ox + x * h} ${oy + y * h}h${h}v${h}h${-h}z`).join('')}"/>`; };
  const surekli = A === 'zemin' || A === 'koridor' || (A === 'oda' && YP.sekil === 'serbest'), S = new Set(), ekle = C => C.forEach(q => { if (ypIc(Y, q[0], q[1]) && !S.has(q.join())) { S.add(q.join()); L.push(q); } });
  const boya = C => { let b = [99, 99, 0, 0]; C.forEach(([x, y]) => { if (!ypIc(Y, x, y)) return; const q = ypDaire(Y, x + 0.5, y + 0.5); if (q) { q.z = YP.z; b = [Math.min(b[0], Math.floor(q.x - q.r)), Math.min(b[1], Math.floor(q.y - q.r)), Math.max(b[2], Math.ceil(q.x + q.r)), Math.max(b[3], Math.ceil(q.y + q.r))]; } else Y.z[y][x] = YP.z === Y.t && Y.o[y][x] === '0' ? '.' : YP.z; b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x + 1), Math.max(b[3], y + 1)]; }); if (b[2]) ypCanli(Y, b); };
  const adim = (x, y) => { if (A === 'zemin') boya(ypFirca(x, y)); else ekle(A === 'koridor' ? [[x, y]] : ypFirca(x, y)); };
  const ilerle = ([x, y]) => { let [a, b] = son; while (a !== x || b !== y) { if (Math.abs(x - a) >= Math.abs(y - b)) a += Math.sign(x - a); else b += Math.sign(y - b); P.push([a, b]); adim(a, b); } son = [x, y]; };
  const sekil = ev => {
    if (surekli) { ilerle(hc(ev)); if (A !== 'zemin') goster(); return; }
    if (A === 'duvar') { const [u, v] = nk(ev), a = [Math.round(u0), Math.round(v0)], b = [Math.max(0, Math.min(Y.W, Math.round(u))), Math.max(0, Math.min(Y.H, Math.round(v)))], yat = Math.abs(u - u0) >= Math.abs(v - v0); L = yat ? (a[0] === b[0] ? [] : [...a, b[0], a[1]]) : a[1] === b[1] ? [] : [...a, a[0], b[1]]; goster(); return; }
    const [x1, y1] = hc(ev); if (x1 !== x0 || y1 !== y0) oynadi = true;
    if (A === 'oda' && YP.sekil === 'daire') { const n = Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) + 1; c = n < 2 ? null : { x: (x1 >= x0 ? x0 : x0 + 1 - n) + n / 2, y: (y1 >= y0 ? y0 : y0 + 1 - n) + n / 2, r: n / 2, z: YP.oz, k: [] }; L = c ? [] : [[x0, y0]]; }
    else L = A === 'sil' ? ypHucreler.call(null, x0, y0, x1, y1) : ypHucreler(x0, y0, x1, y1); goster();
  };
  if (A === 'sil') { const s = YP.sekil; YP._s = s; YP.sekil = 'kutu'; } // silme alanı her zaman kutudur
  if (surekli) { adim(x0, y0); if (A !== 'zemin') goster(); } else if (A !== 'duvar') sekil(e);
  const hareket = ev => { if (ev.pointerId === e.pointerId) sekil(ev); }, bit = ev => {
    if (ev.pointerId !== e.pointerId) return; removeEventListener('pointermove', hareket); removeEventListener('pointerup', bit); removeEventListener('pointercancel', bit); sv.remove(); YP.bas = false; if (A === 'sil') YP.sekil = YP._s;
    if (ev.type === 'pointercancel') { if (A === 'zemin') { YP.tam = false; ypCanli(ypAl()); ypSirala(); } return; }
    if (A === 'zemin') { ypYaz(Y, [0, 0, 0, 0]); return; }
    if (A === 'koridor') { if (P.length < 2) { gaBilgi('Koridoru sürükleyerek çizin.'); return; } ypKoridor(Y, P, YP.oz); }
    else if (A === 'oda') { if (c) { Y.d = Y.d.filter(q => !(q.x === c.x && q.y === c.y && q.r <= c.r)); Y.d.push(c); } else if (YP.sekil === 'daire') { gaBilgi('Yuvarlak oda en az 2×2 kare olmalı: köşeden köşeye sürükleyin.'); return; } else ypOdaYap(Y, L, YP.oz); }
    else if (A === 'duvar') { if (!L.length) return; const [a, b, p, q] = L; if (b === q) for (let x = Math.min(a, p); x < Math.max(a, p); x++) Y.e[`${x},${b},h`] = Y.e[`${x},${b},h`] || 1; else for (let y = Math.min(b, q); y < Math.max(b, q); y++) Y.e[`${a},${y},v`] = Y.e[`${a},${y},v`] || 1; }
    else if (A === 'sil') { const D = !oynadi && ypYakinDuvar(Y, u0, v0, 0.2); if (D && D.e) delete Y.e[D.e]; else if (D && ypDaireKapi(D.c, D.a)) { const q = ypDaireKapi(D.c, D.a); D.c.k = D.c.k.filter(z => z !== q); } else { const [x1, y1] = hc(ev); ypSil(Y, Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) + 1, Math.abs(y1 - y0) + 1); } }
    ypYaz(Y);
  };
  addEventListener('pointermove', hareket); addEventListener('pointerup', bit); addEventListener('pointercancel', bit); return true;
}; }
{ const _x = hxCiz; hxCiz = function (k) { const r = _x.apply(this, arguments); if (hxDmMi(k)) { k.classList.toggle('yp-boya', k._mod === 'yp'); try { ypDenetle(); } catch (e) { console.error(e); } } return r; }; } // eslint-disable-line no-func-assign
