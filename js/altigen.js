/* =====================================================================
   Izgara geometrisi: kare ve altıgen (DM ve oyuncu sayfası ortak)
   Hücre numaraları (x, y) her zaman tam sayıdır; duvar, ışık ve iğneler "birim"le ölçülür (1 birim = komşu iki hücre merkezi arası = 5 ft).
   H.altigen: '' kare · 'r' sivri üstlü, tek satırlar yarım kayık · 'q' düz üstlü, tek sütunlar yarım kayık · 'R' ve 'Q': çift olanlar kayık
   Kare ızgarada bütün işlevler eski hesabın aynısını verir.
   ===================================================================== */
'use strict';
const AG_K = Math.sqrt(3) / 2, AG_D = 1 / Math.sqrt(3); // satır aralığı ve merkezden köşeye uzaklık (birim)
const AG_TUR = { r: 'Altıgen, sivri üstlü', q: 'Altıgen, düz üstlü', R: 'Altıgen, sivri üstlü (çift satır kayık)', Q: 'Altıgen, düz üstlü (çift sütun kayık)' };
function agT(d) { const H = d || (typeof dm !== 'undefined' ? dm.harita : typeof ES !== 'undefined' ? ES.harita : null); return H && AG_TUR[H.altigen] ? H.altigen : ''; }
const agSatir = t => t === 'r' || t === 'R';
const agKayik = (n, t) => ((n & 1) === 1) === (t === 'r' || t === 'q');
const agAd = d => (agT(d) ? 'altıgen' : 'kare');
/* hücre merkezi (birim) */
function agM(x, y, t) { if (!t) return [x + 0.5, y + 0.5]; return agSatir(t) ? [x + (agKayik(y, t) ? 1 : 0.5), y * AG_K + AG_D] : [x * AG_K + AG_D, y + (agKayik(x, t) ? 1 : 0.5)]; }
/* noktanın düştüğü hücre */
function agH(u, v, t) {
  if (!t) return [Math.floor(u), Math.floor(v)]; const s = agSatir(t), a = s ? u : v, b = s ? v : u, n0 = Math.round((b - AG_D) / AG_K); let en = null, eu = 1e9;
  for (let n = n0 - 1; n <= n0 + 1; n++) { const k = agKayik(n, t) ? 1 : 0.5, m = Math.round(a - k), q = (m + k - a) ** 2 + (n * AG_K + AG_D - b) ** 2; if (q < eu - 1e-9) { eu = q; en = [m, n]; } } return s ? en : [en[1], en[0]];
}
const agNo = (u, v, t) => { const [x, y] = agH(u, v, t); return y * 1000 + x; };
const agNM = (n, t) => { const x = n % 1000; return agM(x, (n - x) / 1000, t); };
/* eksen koordinatı: kaydırma ve uzaklık bununla */
function agEk(x, y, t) { const s = agSatir(t), n = s ? y : x, m = s ? x : y, k = n & 1; return [m - (n - (t === 'r' || t === 'q' ? k : -k)) / 2, n]; }
function agEkC(a, n, t) { const k = n & 1, m = a + (n - (t === 'r' || t === 'q' ? k : -k)) / 2; return agSatir(t) ? [m, n] : [n, m]; }
/* iki hücre arası adım sayısı */
function agU(x0, y0, x1, y1, t) { if (!t) return Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); const p = agEk(x0, y0, t), q = agEk(x1, y1, t), a = q[0] - p[0], b = q[1] - p[1]; return (Math.abs(a) + Math.abs(b) + Math.abs(a + b)) / 2; }
/* (x,y) hücresini, p hücresini q'ya götüren kaymayla taşır */
function agOtele(x, y, px, py, qx, qy, t) { if (!t) return [x + qx - px, y + qy - py]; const a = agEk(x, y, t), p = agEk(px, py, t), q = agEk(qx, qy, t); return agEkC(a[0] + q[0] - p[0], a[1] + q[1] - p[1], t); }
/* ok tuşu: sola/sağa düz, yukarı/aşağı zikzak */
function agAdim(x, y, dx, dy, t) { if (!t || !dx || !dy) return [x + dx, y + dy]; if (agSatir(t)) { const k = agKayik(y, t); return [x + (dx > 0 ? (k ? 1 : 0) : (k ? 0 : -1)), y + dy]; } const k = agKayik(x, t); return [x + dx, y + (dy > 0 ? (k ? 1 : 0) : (k ? 0 : -1))]; }
const AG_K8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], AG_KS = new Map();
/* komşular: karede 8 (dort: 4), altıgende 6 */
function agKomsu(x, y, t, dort) {
  if (!t) return (dort ? AG_K8.slice(0, 4) : AG_K8).map(([a, b]) => [x + a, y + b]); const an = t + ((agSatir(t) ? y : x) & 1); let L = AG_KS.get(an);
  if (!L) { const p = agEk(x, y, t); L = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]].map(([a, b]) => { const q = agEkC(p[0] + a, p[1] + b, t); return [q[0] - x, q[1] - y]; }); AG_KS.set(an, L); } return L.map(([a, b]) => [x + a, y + b]);
}
const agKomsuNo = (n, t) => { const x = n % 1000; return agKomsu(x, (n - x) / 1000, t).filter(c => c[0] >= 0 && c[1] >= 0).map(c => c[1] * 1000 + c[0]); };
/* düz çizgi üstündeki hücreler (başlangıç hariç, bitiş dahil) */
function agCizgi(x0, y0, x1, y1, t) {
  const n = agU(x0, y0, x1, y1, t), L = []; if (!t) { for (let i = 1; i <= n; i++) L.push([Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n)]); return L; }
  const p = agM(x0, y0, t), q = agM(x1, y1, t); for (let i = 1; i <= n; i++) L.push(i === n ? [x1, y1] : agH(p[0] + (q[0] - p[0]) * i / n + 1e-4, p[1] + (q[1] - p[1]) * i / n + 1e-4, t)); return L;
}
/* jetonun kapladığı hücreler; altıgende Büyük 3, Devasa 7, Muazzam 12 hücre */
const AG_BK = new Map();
function agOrtaH(x, y, b, t) { if (b <= 1) return agM(x, y, t); if (b % 2) { const k = (b - 1) / 2; return agM(x + k, y + k, t); } const k = b / 2 - 1, p = agM(x + k, y + k, t); return agSatir(t) ? [p[0] + 0.5, p[1] + AG_D / 2] : [p[0] + AG_D / 2, p[1] + 0.5]; }
function agKare(x, y, b, t) {
  b = b || 1; if (!t) { const L = []; for (let i = 0; i < b; i++) for (let j = 0; j < b; j++) L.push([x + i, y + j]); return L; } if (b <= 1) return [[x, y]];
  const an = t + b + (x & 1) + (y & 1); let L = AG_BK.get(an);
  if (!L) { const [u, v] = agOrtaH(x, y, b, t), r = b % 2 ? (b - 1) / 2 + 0.05 : 0.475 * b - 0.35; L = []; for (let i = -2; i <= b + 1; i++) for (let j = -2; j <= b + 2; j++) { const m = agM(x + i, y + j, t); if (Math.hypot(m[0] - u, m[1] - v) <= r) L.push([i, j]); } AG_BK.set(an, L); }
  return L.map(([i, j]) => [x + i, y + j]).filter(c => c[0] >= 0 && c[1] >= 0);
}
/* jetonun ortası ve çizildiği kutunun sol üstü (birim) */
function agOrta(j, t) { const b = j.boy || 1; return t ? agOrtaH(j.x, j.y, b, t) : [j.x + b / 2, j.y + b / 2]; }
function agSol(j, t) { if (!t) return [j.x, j.y]; const b = j.boy || 1, o = agOrta(j, t); return [o[0] - b / 2, o[1] - b / 2]; }
/* sürüklenen jetonun sol üstünden yerleşeceği hücre */
function agYerles(u, v, b, t) {
  b = b || 1; if (!t) return [Math.round(u), Math.round(v)]; const c = u + b / 2, e = v + b / 2, k = b <= 1 ? 0 : b % 2 ? (b - 1) / 2 : b / 2 - 1, h = agH(c, e, t); if (b <= 1) return h; if (b % 2) return [h[0] - k, h[1] - k];
  let en = h, eu = 1e9; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const x = h[0] - k + i, y = h[1] - k + j, o = agOrtaH(x, y, b, t), q = Math.hypot(o[0] - c, o[1] - e); if (q < eu - 1e-9) { eu = q; en = [x, y]; } } return en;
}
/* iki jetonun arası (hücre): 0 üst üste, 1 bitişik */
function agMes(a, b, t) {
  const ab = a.boy || 1, bb = b.boy || 1; if (!t) return Math.max(Math.max(0, a.x - (b.x + bb - 1), b.x - (a.x + ab - 1)), Math.max(0, a.y - (b.y + bb - 1), b.y - (a.y + ab - 1)));
  let en = 1e9; const B = agKare(b.x, b.y, bb, t); agKare(a.x, a.y, ab, t).forEach(p => B.forEach(q => { const u = agU(p[0], p[1], q[0], q[1], t); if (u < en) en = u; })); return en;
}
/* dikdörtgen işaretin (x,y,w,h hücre) hücreleri ve kapladığı kutu (birim) */
function agDik(m) { const L = [], w = m.w || 1, h = m.h || 1; for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) L.push([m.x + a, m.y + b]); return L; }
function agKutu(m, t) { const w = m.w || 1, h = m.h || 1; if (!t) return [m.x, m.y, w, h]; const r = agSatir(t), dx = r ? 0.5 : AG_D, dy = r ? AG_D : 0.5, x2 = m.x + w - 1, y2 = m.y + h - 1; const K = [[m.x, m.y], [x2, y2], [r ? m.x : Math.min(x2, m.x + 1), r ? Math.min(y2, m.y + 1) : m.y], [r ? x2 : Math.max(m.x, x2 - 1), r ? Math.max(m.y, y2 - 1) : y2]].map(c => agM(c[0], c[1], t)), X = K.map(c => c[0]), Y = K.map(c => c[1]), x = Math.min(...X) - dx, y = Math.min(...Y) - dy; return [x, y, Math.max(...X) + dx - x, Math.max(...Y) + dy - y]; }
/* eşyanın kutusu: ilk hücresine oturur, boyu birim */
function agEsya(e, t) { const w = Math.max(1, +e.w || 1), h = Math.max(1, +e.h || 1); if (!t) return [+e.x || 0, +e.y || 0, w, h]; const m = agM(+e.x || 0, +e.y || 0, t); return [m[0] - 0.5, m[1] - 0.5, w, h]; }
/* birimle verilen dikdörtgeni örten hücre aralığı: [x, y, w, h] */
function agAralik(x, y, w, h, t) { if (!t) return [x, y, w, h]; const s = agSatir(t), f = (v, sik) => Math.max(0, Math.floor(sik ? (v - 2 * AG_D) / AG_K : v - 1)), c = (v, sik) => Math.ceil(sik ? v / AG_K : v); const X = f(x, !s), Y = f(y, s); return [X, Y, Math.max(1, c(x + w, !s) - X), Math.max(1, c(y + h, s) - Y)]; }
/* haritaya sığan hücre sayısı; tam: yarım kalanlar sayılmaz */
function agBoyut(d, tam) {
  const h = Math.max(10, +d.hucre || 50), [W, H] = hrSahneBoyut(d), w = (W - (+d.ox || 0)) / h, y = (H - (+d.oy || 0)) / h, t = agT(d), f = tam ? Math.floor : Math.ceil; if (!t) return [f(w), f(y)];
  const sik = v => Math.max(0, tam ? Math.floor((v - 2 * AG_D + 0.02) / AG_K) + 1 : Math.ceil(v / AG_K)); return agSatir(t) ? [f(w + 0.001), sik(y)] : [sik(w), f(y + 0.001)];
}
/* katların birbirine kayması: hücre → birim; altıgende kayık yönde yalnız çift sayı olur */
function agKay(dx, dy, t) { return !t ? [dx, dy] : agSatir(t) ? [dx, dy * AG_K] : [dx * AG_K, dy]; }
function agKayDuz(dx, dy, t) { const c = v => 2 * Math.round(v / 2); return !t ? [Math.round(dx), Math.round(dy)] : agSatir(t) ? [Math.round(dx), c(dy)] : [c(dx), Math.round(dy)]; }
const agKayBirim = (u, v, t) => (!t ? agKayDuz(u, v, t) : agSatir(t) ? agKayDuz(u, v / AG_K, t) : agKayDuz(u / AG_K, v, t));
/* en yakın köşe (duvar ucu, şablon ortası) */
function agKose(u, v, t) { if (!t) return [Math.round(u), Math.round(v)]; const [x, y] = agH(u, v, t), m = agM(x, y, t); let en = null, eu = 1e9; agKoseler(t).forEach(([a, b]) => { const q = Math.hypot(m[0] + a - u, m[1] + b - v); if (q < eu) { eu = q; en = [m[0] + a, m[1] + b]; } }); return [Math.round(en[0] * 1000) / 1000, Math.round(en[1] * 1000) / 1000]; }
const AG_KO = {};
function agKoseler(t) { const s = agSatir(t) ? 1 : 0; return AG_KO[s] || (AG_KO[s] = Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i + (s ? Math.PI / 6 : 0); return [Math.cos(a) * AG_D, Math.sin(a) * AG_D]; })); }
/* SVG yolu: hücrelerin altıgenleri; pay: aralarda çizgi kalmasın diye büyütme */
const agYu = v => Math.round(v * 100) / 100;
function agYol(L, h, ox, oy, t, pay) { const K = agKoseler(t).map(c => [c[0] * h * (pay || 1), c[1] * h * (pay || 1)]); return L.map(([x, y]) => { const m = agM(x, y, t), X = ox + m[0] * h, Y = oy + m[1] * h; return 'M' + K.map(c => agYu(X + c[0]) + ' ' + agYu(Y + c[1])).join('L') + 'z'; }).join(''); }
const agNoL = S => [...S].map(n => { const x = n % 1000; return [x, (n - x) / 1000]; });
/* kümenin dış sınırı */
function agKenar(S, h, ox, oy, t) { let p = ''; S.forEach(n => { const x = n % 1000, y = (n - x) / 1000, m = agM(x, y, t); agKomsu(x, y, t).forEach(([a, b]) => { if (a >= 0 && b >= 0 && S.has(b * 1000 + a)) return; const q = agM(a, b, t), dx = (q[0] - m[0]) / 2, dy = (q[1] - m[1]) / 2, X = ox + (m[0] + dx) * h, Y = oy + (m[1] + dy) * h, ex = -dy * AG_D * h, ey = dx * AG_D * h; p += `M${agYu(X - ex)} ${agYu(Y - ey)}L${agYu(X + ex)} ${agYu(Y + ey)}`; }); }); return p; }
/* seçim ya da işaret kutusunu yerleştirir; altıgende hücrelerin biçimini alır */
function agKutuStil(el, m, h, ox, oy, t) { const [x, y, w, q] = agKutu(m, t), X = ox + x * h, Y = oy + y * h; Object.assign(el.style, { left: X + 'px', top: Y + 'px', width: w * h + 'px', height: q * h + 'px', clipPath: t && (m.w || 1) * (m.h || 1) < 4000 ? `path('${agYol(agDik(m), h, ox - X, oy - Y, t, 1.01)}')` : '' }); }
/* ızgara çizgileri: tekrar eden desen */
const AG_DS = new Map();
function agDesen(t, h, al) {
  const an = [t, h, al].join(); if (AG_DS.has(an)) return AG_DS.get(an); const s = agSatir(t), W = s ? 1 : 2 * AG_K, H = s ? 2 * AG_K : 1, L = []; for (let x = -1; x <= 3; x++) for (let y = -1; y <= 3; y++) L.push([x, y]);
  const v = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W * h}' height='${H * h}' viewBox='0 0 ${W * h} ${H * h}'><path d='${agYol(L, h, 0, 0, t)}' fill='none' stroke='#000' stroke-opacity='${al / 2}' stroke-width='1.2'/></svg>`)}")`; if (AG_DS.size > 60) AG_DS.clear(); AG_DS.set(an, v); return v;
}
function agIzgara(el, t, h, ox, oy, al) { if (!t) { el.style.backgroundImage = ''; el.style.backgroundSize = `${h}px ${h}px`; } else { const s = agSatir(t); el.style.backgroundImage = agDesen(t, h, al); el.style.backgroundSize = s ? `${h}px ${2 * AG_K * h}px` : `${2 * AG_K * h}px ${h}px`; } el.style.backgroundPosition = `${ox}px ${oy}px`; }
/* altıgen görüş hattı (karedekinin aynısı, hücre merkezleriyle) */
function agLOS(x0, y0, R, opak, out, kes, t) {
  const [cx, cy] = agM(x0, y0, t), R2 = R * R + R, N = Math.ceil(R / AG_K) + 1;
  for (let y = Math.max(0, y0 - N); y <= y0 + N; y++) for (let x = Math.max(0, x0 - N); x <= x0 + N; x++) {
    const [ux, uy] = agM(x, y, t), dx = ux - cx, dy = uy - cy; if (dx * dx + dy * dy > R2) continue; const n = Math.ceil(Math.hypot(dx, dy)) * 3; let ok = true;
    if (opak) for (let i = 1; i < n; i++) { const m = agNo(cx + dx * i / n, cy + dy * i / n, t); if (m === y * 1000 + x) break; if (m !== y0 * 1000 + x0 && opak(m)) { ok = false; break; } }
    if (ok && kes && kes(cx, cy, ux, uy)) ok = false; if (ok) out.add(y * 1000 + x);
  } return out;
}
/* sis: s.b hücre dizisi → tuval; hücre dışı kalan yerler kapalıdır */
function agSisCiz(cv, s, t, W, H, h, ox, oy, A, Y) {
  const o = Math.min(1, 1600 / Math.max(W, H)), g = (cv.width = Math.max(1, Math.round(W * o)), cv.height = Math.max(1, Math.round(H * o)), cv.getContext('2d')), D = { 0: [], 1: [], 2: [] };
  for (let y = 0; y < s.r; y++) for (let x = 0; x < s.c; x++) { const v = s.b[y * s.c + x]; if (v === '0') continue; const L = D[v]; if (!L) continue; L.push([x, y]); if (!x) L.push([-1, y]); if (!y) L.push([x, -1]); }
  const boya = (L, i, al) => { if (!L.length) return; const p = new Path2D(agYol(L, h * o, ox * o, oy * o, t, 1.03)); g.globalCompositeOperation = i; g.fillStyle = `rgba(10,9,14,${al})`; g.fill(p); };
  g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(10,9,14,${A / 255})`; g.fillRect(0, 0, cv.width, cv.height); if (s.hat) { boya(D[1], 'destination-out', 1); boya(D[1], 'source-over', Y / 255); boya(D[2], 'destination-out', 1); } else boya(D[1], 'destination-out', 1);
}

/* ======================= DM: ızgara biçimini değiştir ======================= */
/* jeton, eşya, işaret, sis ve boşluk yeni hücrelere taşınır; duvar, ışık ve iğneler zaten birimle durur */
function agCevir(H, yeni) {
  const e = agT(H); yeni = AG_TUR[yeni] ? yeni : ''; if (e === yeni) return; const hu = (x, y) => { const m = agM(x, y, e); return agH(m[0], m[1], yeni).map(v => Math.max(0, v)); };
  const kume = S => { const T = new Set(), [c, r] = agBoyut(Object.assign({}, H, { altigen: yeni })); if (S.size) for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) { const m = agM(x, y, yeni); if (S.has(agNo(m[0], m[1], e))) T.add(y * 1000 + x); } return T; };
  const dolu = new Set(), konum = {}; Object.entries(H.konum || {}).forEach(([ad, p]) => { if (!Array.isArray(p)) return; let q = hu(p[0], p[1]); for (let i = 0; i < 40 && dolu.has(q.join()); i++) q = agKomsu(q[0], q[1], yeni).find(c => c[0] >= 0 && c[1] >= 0 && !dolu.has(c.join())) || [q[0] + 1, q[1]]; dolu.add(q.join()); konum[ad] = q; }); H.konum = konum;
  (H.esyalar || []).forEach(x => { [x.x, x.y] = hu(x.x, x.y); });
  (H.isaretler || []).forEach(m => { if (m.k) { const S = kume(hsCoz(m.k)); if (S.size) m.k = hsSar(S); } const [x, y, w, h] = agKutu(m, e), p = agH(x + 0.5, y + 0.5, yeni).map(v => Math.max(0, v)), s = agSatir(yeni); m.x = p[0]; m.y = p[1]; m.w = Math.max(1, Math.round(yeni && !s ? w / AG_K : w)); m.h = Math.max(1, Math.round(s && yeni ? h / AG_K : h)); });
  (H.alanlar || []).forEach(z => { z.hucreler = agNoL(kume(new Set((z.hucreler || []).map(c => c[1] * 1000 + c[0])))); }); ['bosluk', 'ic'].forEach(a => { if (H[a]) H[a] = hsSar(kume(hsCoz(H[a]))); }); if (H.sisA && H.sisA.length) H.sisA = [...kume(new Set(H.sisA))]; Object.keys(H.sisK || {}).forEach(k => { H.sisK[k] = hsSar(kume(hsCoz(H.sisK[k]))); });
  delete H.saydamOto; if (yeni) H.altigen = yeni; else delete H.altigen; if (H.altKat) [H.altKat.dx, H.altKat.dy] = agKayDuz(H.altKat.dx || 0, H.altKat.dy || 0, yeni); H.duvarSurum = (H.duvarSurum || 0) + 1; if (typeof HS !== 'undefined') Object.assign(HS, { gorA: '', sonKonum: '', arr: null, gs: null });
}
function agSec(yeni) {
  const H = hrDm(); if (H.zindan) { alert('Rastgele zindanın resmi kendi ızgarasıyla çizilir. Altıgen zindan için 🏰 penceresinde Izgara: Altıgen seçip yeniden üretin.'); ciz(); return; }
  const K = dm.sahneAktif && typeof ktKatlar === 'function' ? ktKatlar(dm.sahneAktif).map(k => k.H) : []; if (K.some(h => h.zindan)) { alert('Bağlı katlardan biri rastgele zindan: ızgara biçimi değiştirilemez.'); ciz(); return; }
  [...new Set([H, ...K])].forEach(h => agCevir(h, yeni)); dmKaydet(); ciz(); hrDmYenile();
}
function agSecim(H) { const t = agT(H), s = t.toLowerCase(); return `<label title="Jetonların yürüdüğü ızgaranın biçimi; haritanızın çizgilerine göre seçin">Izgara biçimi <select data-ag-tur><option value="">⬜ Kare</option><option value="r"${s === 'r' ? ' selected' : ''}>⬢ Altıgen (sivri ucu üstte)</option><option value="q"${s === 'q' ? ' selected' : ''}>⬣ Altıgen (düz kenarı üstte)</option></select></label>`; }
if (typeof dm !== 'undefined') document.addEventListener('change', e => { if (e.target.matches && e.target.matches('[data-ag-tur]')) agSec(e.target.value); });
