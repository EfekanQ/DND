/* Harita çizimi (haritaciz.js) — çizileni düzeltme (DM): seçip taşıma ve boyutlandırma, üst üste gelen odalar,
   sürükleyerek kapı/pencere dizme, yalnız duvarı ya da yalnız zemini silme.
   YP.sec = { t: 'e' kareli oda (x, y: içinden bir kare) | 'c' yuvarlak oda (i: Y.d sırası) | 's' serbest çizim (i: Y.s sırası), ust: 'bir' | 'ayri' } */
'use strict';

Object.assign(YP, { ust: 'bir', sn: 'hep', ara: 1, sec: null });
const ypUst = () => (YP.arac === 'sec' && YP.sec ? YP.sec.ust : YP.ust);

/* ---------- üst üste gelen odalar */
/* karelerin dış çevresi: köşe noktaları (birden çok parçaysa en büyüğü) */
function ypCevre(L) {
  const S = new Set(L.map(c => c.join())), var_ = (x, y) => S.has(x + ',' + y), K = new Map(), ekle = (a, b, c, d) => { const k = a + ',' + b; if (!K.has(k)) K.set(k, []); K.get(k).push([c, d]); };
  L.forEach(([x, y]) => { if (!var_(x, y - 1)) ekle(x, y, x + 1, y); if (!var_(x + 1, y)) ekle(x + 1, y, x + 1, y + 1); if (!var_(x, y + 1)) ekle(x + 1, y + 1, x, y + 1); if (!var_(x - 1, y)) ekle(x, y + 1, x, y); });
  let en = [], ea = 0; while (K.size) { const bas = K.keys().next().value, P = []; let k = bas; do { const q = K.get(k); if (!q) break; P.push(k.split(',').map(Number)); const n = q.pop(); if (!q.length) K.delete(k); k = n.join(); } while (k !== bas);
    let a = 0; P.forEach((q, i) => { const n = P[(i + 1) % P.length]; a += q[0] * n[1] - n[0] * q[1]; }); if (Math.abs(a) > ea) { ea = Math.abs(a); en = P; } }
  return en.filter((q, i) => { const a = en[(i + en.length - 1) % en.length], b = en[(i + 1) % en.length]; return (q[0] - a[0]) * (b[1] - q[1]) !== (q[1] - a[1]) * (b[0] - q[0]); });
}
const ypHalka = (c, o, n = 24) => Array.from({ length: n }, (_, i) => [c.x + c.r * o * Math.cos(i * Math.PI * 2 / n), c.y + c.r * o * Math.sin(i * Math.PI * 2 / n)]).concat([[c.x, c.y]]);
/* çevrenin hemen içindeki noktalar */
const ypIcNokta = s => { const [x, y] = ypOrta(s), R = []; s.p.forEach((q, i) => { const n = s.p[(i + 1) % s.p.length]; for (const t of [0.02, 0.25, 0.5, 0.75]) R.push([q[0] + (n[0] - q[0]) * t, q[1] + (n[1] - q[1]) * t]); }); return R.map(([a, b]) => { const u = Math.hypot(x - a, y - b) || 1; return [a + (x - a) / u * 0.12, b + (y - b) / u * 0.12]; }).filter(q => ypIcte(s, ...q)); };
/* yeni oda bunların üstüne geldi: birleşiyorsa duvarları açılır */
function ypUstune(Y, ic, bir) {
  if (bir) Y.d.forEach(c => { if (ypHalka(c, 0.97).some(q => ic(...q))) c.bir = 1; });
  Y.s.forEach(s => { if (s.ay && s.t === 'o' && ypIcNokta(s).concat([ypOrta(s)]).some(q => ic(...q))) delete s.ay; });
}
/* dörtte üçü bir odanın içindeyse "oda içinde oda"dır: ucu dış duvardan taşsa da birleşmez */
const ypCogu = (N, f) => N.filter(f).length >= N.length * 0.75;
/* eski çizimlerde bir odanın içine elle çizilen odanın duvarı gizli kalıyordu */
function ypEskiIc(Y) { if (Y.v === 2) return; Y.v = 2; Y.s.forEach((s, i) => { if (s.t !== 'o') return; const N = ypIcNokta(s); if (N.length && ypCogu(N, ([x, y]) => (Y.o[Math.floor(y)] || [])[Math.floor(x)] > '0' || ypDaire(Y, x, y) || Y.s.some((q, n) => n < i && q.t === 'o' && ypIcte(q, x, y)))) s.ay = 1; }); }
/* oda ekler: 'e' kareli { L, z } · 'c' yuvarlak · 'o' serbest. Büyük bölümü bir odanın içindeyse kendi duvarı olur. */
function ypOdaEkle(Y, tur, v) {
  const N = tur === 'e' ? v.L.map(([x, y]) => [x + 0.5, y + 0.5]) : tur === 'c' ? ypHalka(v, 0.95) : ypIcNokta(v), ay = ypUst() === 'ayri' || (N.length > 1 && ypCogu(N, q => ypOdada(Y, ...q)));
  if (tur === 'c') { delete v.bir; ypUstune(Y, (x, y) => Math.hypot(x - v.x, y - v.y) < v.r - 0.05, !ay); if (!ay) v.bir = 1; Y.d.push(v); return; }
  if (tur === 'o') { delete v.ay; if (ay) v.ay = 1; else ypUstune(Y, (x, y) => ypIcte(v, x, y), true); Y.s.push(v); return; }
  if (ay && N.some(q => ypDaire(Y, ...q) || ypBolge(Y, ...q, 'o'))) { Y.s.push({ t: 'o', z: v.z, p: ypCevre(v.L), dv: v.dv || YP.dv, ay: 1 }); return; }
  ypOdaYap(Y, v.L, v.z, '1', ay); if (!ay) { const S = new Set(v.L.map(c => c.join())); ypUstune(Y, (x, y) => S.has(Math.floor(x) + ',' + Math.floor(y)), true); }
}

/* ---------- kareli odayı yerinden almak ve koymak: P = { x, y, w, h, c: Map 'i,j' → [zemin, tür], e: { kenar: değer } } */
const ypOdaKare = (Y, x, y) => [...ypOdaKenar(Y, x, y).S].map(n => [n % 1000, Math.floor(n / 1000)]);
const ypTasi1 = (a, dx, dy) => { const [x, y, t] = a.split(','); return `${+x + dx},${+y + dy},${t}`; };
function ypDolu(Y, L) { /* odanın içinde kalan odaları da katar */
  const S = new Set(L.map(c => c.join())), X = L.map(c => c[0]), Z = L.map(c => c[1]), a = Math.min(...X) - 1, b = Math.min(...Z) - 1, p = Math.max(...X) + 1, q = Math.max(...Z) + 1, D = new Set([a + ',' + b]), K = [[a, b]];
  while (K.length) { const [x, y] = K.pop(); ypKenar(x, y).forEach(([, m, n]) => { const k = m + ',' + n; if (m < a || n < b || m > p || n > q || S.has(k) || D.has(k)) return; D.add(k); K.push([m, n]); }); }
  const R = L.slice(); for (let y = b; y <= q; y++) for (let x = a; x <= p; x++) { const k = x + ',' + y; if (!S.has(k) && !D.has(k) && Y.o[y][x] !== '0') R.push([x, y]); } return R;
}
function ypOdaAl(Y, x, y, dolu) {
  const L = dolu ? ypDolu(Y, ypOdaKare(Y, x, y)) : ypOdaKare(Y, x, y), X = L.map(c => c[0]), Z = L.map(c => c[1]), P = { x: Math.min(...X), y: Math.min(...Z), c: new Map(), e: {} }; P.w = Math.max(...X) - P.x + 1; P.h = Math.max(...Z) - P.y + 1;
  L.forEach(([a, b]) => { P.c.set((a - P.x) + ',' + (b - P.y), [Y.z[b][a], Y.o[b][a]]); ypKenar(a, b).forEach(([k]) => { if (Y.e[k]) P.e[ypTasi1(k, -P.x, -P.y)] = Y.e[k]; }); }); return P;
}
/* odayı kaldırır; komşu odayla ortak duvar komşuda kalır */
function ypOdaCikar(Y, P) {
  const ic = (a, b) => P.c.has((a - P.x) + ',' + (b - P.y)), L = [...P.c.keys()].map(k => k.split(',').map(Number)).map(([a, b]) => [a + P.x, b + P.y]);
  L.forEach(([a, b]) => ypKenar(a, b).forEach(([k, p, q]) => { if (ic(p, q) || !ypIc(Y, p, q) || Y.o[q][p] === '0') delete Y.e[k]; })); L.forEach(([a, b]) => { Y.o[b][a] = '0'; Y.z[b][a] = '.'; });
}
function ypOdaKoy(Y, P, x, y) {
  const L = [...P.c].map(([k, [z, o]]) => { const [i, j] = k.split(',').map(Number); return [i + x, j + y, z, o]; }), dv = ypStilAd(Y, Object.values(P.e)[0] || 0), n = Y.s.length, E = Object.entries(P.e), say = {}; L.forEach(c => { say[c[2]] = (say[c[2]] || 0) + 1; }); const z = Object.keys(say).sort((a, b) => say[b] - say[a])[0];
  ypOdaEkle(Y, 'e', { L: L.map(c => [c[0], c[1]]), z: z === '.' ? Y.t : z, dv });
  if (Y.s.length > n) { E.forEach(([k, v]) => { if (v % 10 !== 1) { const [x1, y1, x2, y2] = ypUc(ypTasi1(k, x, y)); Y.g.push({ x1, y1, x2, y2, t: v % 10 }); } }); return { t: 's', i: n }; }
  L.forEach(([a, b, q, o]) => { Y.z[b][a] = q; Y.o[b][a] = o; });
  const S = new Set(L.map(c => c[0] + ',' + c[1])); E.forEach(([k, v]) => { const a = ypTasi1(k, x, y), [p, q, t] = a.split(','), ic = S.has(p + ',' + q) && S.has(t === 'h' ? p + ',' + (q - 1) : (p - 1) + ',' + q); if (ic) Y.e[a] = v; else if (Y.e[a]) Y.e[a] = v % 10 === 1 ? v - 1 + Y.e[a] % 10 : v; });
  return { t: 'e', x: L[0][0], y: L[0][1] };
}
/* oranı koruyarak büyütür, küçültür: ara duvarlar kalır, kapılar çoğalmaz */
function ypOdaBoyut(P, w, h) {
  const N = { x: P.x, y: P.y, w, h, c: new Map(), e: {} }, kay = (i, j) => [Math.floor((i + 0.5) * P.w / w), Math.floor((j + 0.5) * P.h / h)];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = P.c.get(kay(i, j).join()); if (q) N.c.set(i + ',' + j, q); }
  const YON = [[0, -1], [0, 1], [-1, 0], [1, 0]], kenar = (a, b, s) => ypKenar(a, b)[s][0], st = Math.floor((Object.values(P.e)[0] || 11) % 100 / 10) * 10;
  for (const ad of N.c.keys()) { const [i, j] = ad.split(',').map(Number); YON.forEach(([dx, dy], s) => { let [a, b] = kay(i, j), v = 0; const k = N.c.has((i + dx) + ',' + (j + dy)), [p, q] = k ? kay(i + dx, j + dy) : [-9, -9]; if (k && a === p && b === q) return;
    for (let n = 0; n < 60 && P.c.has(a + ',' + b) && !(a === p && b === q); n++) { v = P.e[kenar(a, b, s)] || 0; if (v) break; a += dx; b += dy; } if (v || !k) N.e[kenar(i, j, s)] = 1 + (v ? v - v % 10 : st); }); }
  Object.entries(P.e).forEach(([k, v]) => { if (v % 10 === 1) return; const u = ypUc(k), t = k.slice(-1), mx = (u[0] + u[2]) / 2 * w / P.w, my = (u[1] + u[3]) / 2 * h / P.h; let en = '', eu = 9; Object.keys(N.e).forEach(q => { if (q.slice(-1) !== t || N.e[q] % 10 !== 1) return; const z = ypUc(q), f = Math.hypot((z[0] + z[2]) / 2 - mx, (z[1] + z[3]) / 2 - my); if (f < eu) { eu = f; en = q; } }); if (en) N.e[en] += v % 10 - 1; });
  return N;
}

/* ---------- seçim */
const ypSecNe = Y => { const s = YP.sec; if (!s || !Y) return null; if (s.t === 'e') return ypIc(Y, s.x, s.y) && Y.o[s.y][s.x] !== '0' ? s : null; return s.t === 'c' ? Y.d[s.i] : Y.s[s.i]; };
function ypSecBul(Y, u, v) {
  const x = Math.floor(u), y = Math.floor(v); if (!ypIc(Y, x, y)) return null; const S = f => { for (let i = Y.s.length - 1; i >= 0; i--) if (f(Y.s[i])) return { t: 's', i, ust: Y.s[i].ay ? 'ayri' : 'bir' }; return null; };
  const c = Y.d.indexOf(ypDaire(Y, u, v)), r = S(s => s.t === 'd' && ypIz(s.p, u, v) < 0.3) || S(s => s.ay && ypIcte(s, u, v)); if (r) return r; if (c >= 0) return { t: 'c', i: c, ust: Y.d[c].bir ? 'bir' : 'ayri' };
  return S(s => s.t === 'o' && ypIcte(s, u, v)) || (Y.o[y][x] !== '0' ? { t: 'e', x, y, ust: 'bir' } : null) || S(s => s.t === 'k' && ypIcte(s, u, v)) || S(s => /[zh]/.test(s.t) && ypIcte(s, u, v));
}
/* seçilenin sınırı: [x1, y1, x2, y2] */
function ypSecKutu(Y) {
  const s = YP.sec, o = ypSecNe(Y); if (!o) return null; if (s.t === 'e') { const P = ypOdaAl(Y, s.x, s.y); return [P.x, P.y, P.x + P.w, P.y + P.h]; } if (s.t === 'c') return [o.x - o.r, o.y - o.r, o.x + o.r, o.y + o.r];
  const p = o.c || o.p, X = p.map(q => q[0]), Z = p.map(q => q[1]), n = o.t === 'h' ? 1 : 0; return [Math.min(...X), Math.min(...Z), Math.max(...X) + n, Math.max(...Z) + n];
}
/* boyutlandırma tutamakları: [x, y, yatay yön, dikey yön] */
function ypTutamak(Y, B) {
  const s = YP.sec, o = ypSecNe(Y), [a, b, c, d] = B, mx = (a + c) / 2, my = (b + d) / 2, K = [[a, b, -1, -1], [c, b, 1, -1], [c, d, 1, 1], [a, d, -1, 1]]; if (s.t === 'c') return K; if (s.t === 's' && (o.t === 'h' || o.p.length < 2)) return [];
  const yat = c - a > 0.4, dik = d - b > 0.4; return (yat && dik ? K : []).concat(dik ? [[mx, b, 0, -1], [mx, d, 0, 1]] : [], yat ? [[a, my, -1, 0], [c, my, 1, 0]] : []);
}
function ypSecCiz(k) {
  if (!k) return; k.querySelectorAll('.yp-secim').forEach(q => q.remove()); k.classList.toggle('yp-secer', k._mod === 'yp' && YP.arac === 'sec'); if (k._mod !== 'yp' || YP.arac !== 'sec' || !YP.sec || !k._d || !k._g || !k.querySelector('.hr-odano')) return;
  const Y = ypAl(), o = ypSecNe(Y); if (!o) { YP.sec = null; return; } const d = k._d, h = Math.max(10, +d.hucre || 50), ox = +d.ox || 0, oy = +d.oy || 0, [W, Hh] = hrSahneBoyut(d), n = ([x, y]) => `${ypYuv(ox + x * h)} ${ypYuv(oy + y * h)}`, B = ypSecKutu(Y), u = 1 / (k._g.z * (hrRect(k).o || 1)); k._ypZ = k._g.z;
  const cz = p => 'M' + p.map(n).join('L'), kare = L => L.map(([x, y]) => `M${n([x, y])}h${h}v${h}h${-h}z`).join('');
  const sekil = YP.sec.t === 'e' ? `<path d="${kare(ypOdaKare(Y, YP.sec.x, YP.sec.y))}" style="stroke:none"/>` : YP.sec.t === 'c' ? `<circle cx="${ox + o.x * h}" cy="${oy + o.y * h}" r="${o.r * h}"/>` : o.t === 'o' ? `<path d="${cz(o.p)}z"/>` : o.t === 'h' ? `<path d="${kare(o.c)}" style="stroke:none"/>` : `<path class="cizgi" style="stroke-width:${o.t === 'd' ? 9 * u : o.w * h}px" d="${cz(o.p)}${o.p.length === 1 ? 'h.1' : ''}"/>`;
  const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'yp-on iz yp-secim'); sv.setAttribute('width', W); sv.setAttribute('height', Hh); sv.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
  sv.innerHTML = `<g>${sekil}<rect x="${ox + B[0] * h}" y="${oy + B[1] * h}" width="${(B[2] - B[0]) * h}" height="${(B[3] - B[1]) * h}"/></g>` + ypTutamak(Y, B).map(([x, y]) => `<circle class="tut" cx="${ox + x * h}" cy="${oy + y * h}" r="${7 * u}"/>`).join(''); k.querySelector('.hr-odano').insertAdjacentElement('afterend', sv);
}
function ypSecBirak() { if (!YP.sec) return; YP.sec = null; ypPanelYenile(); ypSecCiz(HR.dmKok); }
/* çizimin parçasını (serbest ya da yuvarlak) taşır, ölçekler */
function ypCevir(o, f) { ['p', 'c'].forEach(q => { if (o[q]) o[q] = o[q].map(z => f(z[0], z[1]).map(ypYuv)); }); if (o.b) o.b = o.b.map(z => [...f(z[0], z[1]).map(ypYuv), z[2]]); return o; }
/* B → [x, y, w, h] kutusuna taşır; yer değiştirmede içindeki eşya, iğne, boya ve kapılar da gelir */
function ypSecUygula(Y, B, x, y, w, h) {
  const s = YP.sec, o = ypSecNe(Y), dx = x - B[0], dy = y - B[1], tasi = w === B[2] - B[0] && h === B[3] - B[1], sx = B[2] > B[0] ? w / (B[2] - B[0]) : 1, sy = B[3] > B[1] ? h / (B[3] - B[1]) : 1, f = (a, b) => [x + (a - B[0]) * sx, y + (b - B[1]) * sy], ust = s.ust; let yeni = null;
  const kare = s.t === 'e' ? new Set(ypDolu(Y, ypOdaKare(Y, s.x, s.y)).map(c => c.join())) : null, oda = s.t !== 's' || /[ok]/.test(o.t), ic = (a, b) => (kare ? kare.has(Math.floor(a) + ',' + Math.floor(b)) : s.t === 'c' ? Math.hypot(a - o.x, b - o.y) < o.r : ypIcte(o, a, b));
  const P = kare ? ypOdaAl(Y, s.x, s.y, true) : null, ici = tasi && oda ? Y.d.filter(q => q !== o && ypHalka(q, 0.95).every(z => ic(...z))).concat(Y.s.filter(q => q !== o && q.t === 'o' && q.ay && ypIcNokta(q).every(z => ic(...z)))) : [], DV = kare ? Object.keys(P.e).map(q => ypUc(ypTasi1(q, P.x, P.y))) : s.t === 's' ? ypParca(Object.assign({}, Y, { g: [] })).duvar.filter(q => q[7] === o || ici.includes(q[7])) : [];
  const kapi = Y.g.filter(g => DV.some(q => dvUzaklik((g.x1 + g.x2) / 2, (g.y1 + g.y2) / 2, { x1: q[0], y1: q[1], x2: q[2], y2: q[3] }) < 0.15)), esk = oda ? Y.s.filter(q => q !== o && ((q.ic && /[zh]/.test(q.t)) || q.t === 'd') && ic(...ypOrta(q))) : [];
  if (tasi && oda) { const H = hrDm(), tam = dx === Math.round(dx) && dy === Math.round(dy); (H.esyalar || []).forEach(q => { if (ic(q.x + (+q.w || 1) / 2, q.y + (+q.h || 1) / 2)) { q.x = Math.max(0, tam ? q.x + dx : ypYuv(q.x + dx)); q.y = Math.max(0, tam ? q.y + dy : ypYuv(q.y + dy)); } }); (H.igneler || []).forEach(q => { if (ic(q.x, q.y)) { q.x = ypYuv(q.x + dx); q.y = ypYuv(q.y + dy); } }); }
  if (tasi) esk.forEach(q => { if (q.t === 'h') q.c = q.c.map(z => [Math.round(z[0] + dx), Math.round(z[1] + dy)]); else ypCevir(q, f); YP_BB.delete(q); });
  if (tasi && oda && !kare) { /* içine kareli çizilen duvarlar da gelir */
    const hc = (p, q) => (Y.o[q] || [])[p] || '0', L = Object.entries(Y.e).filter(([k]) => { const u = ypUc(k), t = k.slice(-1); return ic((u[0] + u[2]) / 2, (u[1] + u[3]) / 2) && hc(u[0], u[1]) === '0' && (t === 'h' ? hc(u[0], u[1] - 1) : hc(u[0] - 1, u[1])) === '0'; }), tam = dx === Math.round(dx) && dy === Math.round(dy);
    L.forEach(([k]) => delete Y.e[k]); L.forEach(([k, v]) => { if (tam) { Y.e[ypTasi1(k, dx, dy)] = v; return; } const u = ypUc(k), p = [f(u[0], u[1]).map(ypYuv), f(u[2], u[3]).map(ypYuv)]; if (v % 10 === 1) Y.s.push({ t: 'd', p, dv: ypStilAd(Y, v) }); else Y.g.push({ x1: p[0][0], y1: p[0][1], x2: p[1][0], y2: p[1][1], t: v % 10 }); });
  }
  ici.forEach(q => { if (q.r) { ypCevir(q, f); q.x = ypYuv(q.x + dx); q.y = ypYuv(q.y + dy); } else { ypCevir(q, f); YP_BB.delete(q); } }); Y.d = Y.d.filter(q => !ici.includes(q)); Y.s = Y.s.filter(q => !ici.includes(q)); if (s.t === 'c') s.i = Y.d.indexOf(o); else if (s.t === 's') s.i = Y.s.indexOf(o);
  if (kare) { ypOdaCikar(Y, P); yeni = ypOdaKoy(Y, tasi ? P : ypOdaBoyut(P, w, h), x, y); }
  else if (s.t === 'c') { Y.d.splice(s.i, 1); ypCevir(o, f); Object.assign(o, { x: x + w / 2, y: y + w / 2, r: w / 2 }); ypOdaEkle(Y, 'c', o); yeni = { t: 'c', i: Y.d.length - 1 }; }
  else { ypCevir(o, f); YP_BB.delete(o); if (o.t === 'o') { Y.s.splice(s.i, 1); ypOdaEkle(Y, 'o', o); yeni = { t: 's', i: Y.s.length - 1 }; } else yeni = { t: 's', i: s.i }; }
  const son = yeni.t === 's' ? Y.s[yeni.i] : null; Y.d = Y.d.concat(ici.filter(q => q.r)); if (oda) { const E = esk.concat(ici.filter(q => !q.r)); Y.s = Y.s.filter(q => !E.includes(q)).concat(ici.filter(q => !q.r), esk); } if (son) yeni.i = Y.s.indexOf(son);
  kapi.forEach(g => { const [a, b] = f((g.x1 + g.x2) / 2, (g.y1 + g.y2) / 2); if (Y.g.includes(g)) Object.assign(g, ypKapiYap(a, b, (g.x2 - g.x1) * sx, (g.y2 - g.y1) * sy, g.t)); });
  YP.sec = Object.assign(yeni, { ust: yeni.t === 's' && Y.s[yeni.i].ay ? 'ayri' : ust });
}
/* Seç aracıyla basma: seçer, sürükleyince taşır, tutamaktan boyutlandırır. Boş yerdeyse null */
function ypSecBas(k, e, Y, nk, h) {
  const [u0, v0] = nk(e), sq = h * k._g.z * (hrRect(k).o || 1), pay = (e.pointerType === 'mouse' ? 11 : 22) / sq; let T = null, B = YP.sec && ypSecKutu(Y);
  if (B) { const kisa = Math.min(...[B[2] - B[0], B[3] - B[1]].filter(q => q > 0.4)); let en = u0 > B[0] && u0 < B[2] && v0 > B[1] && v0 < B[3] ? Math.min(pay, kisa * 0.2) : pay; /* içeriden tutunca taşımak kolay olsun */ ypTutamak(Y, B).forEach(t => { const f = Math.hypot(t[0] - u0, t[1] - v0); if (f < en) { en = f; T = t; } }); }
  if (!T) { const s = ypSecBul(Y, u0, v0), ayni = s && YP.sec && (s.t === 'e' && YP.sec.t === 'e' ? ypOdaKare(Y, s.x, s.y).some(c => c[0] === YP.sec.x && c[1] === YP.sec.y) : s.t === YP.sec.t && s.i === YP.sec.i); if (!s) { ypSecBirak(); return null; } if (!ayni) { YP.sec = s; ypPanelYenile(); ypSecCiz(k); } B = ypSecKutu(Y); }
  const s = YP.sec, kareli = s.t === 'e' || !YP.ser || ypSecNe(Y).t === 'h', yv = n => (kareli ? Math.round(n) : ypYuv(n)), sinir = (n, a, b) => Math.max(a, Math.min(b, n)), en = kareli ? 1 : 0.6; let N = [B[0], B[1], B[2] - B[0], B[3] - B[1]], oynadi = false; const ilk = N.join(); YP.bas = true;
  const hesap = (u, v) => { const du = u - u0, dv = v - v0, [a, b, c, d] = B; if (!T) { return [a + sinir(yv(du), Math.min(0, -a), Math.max(0, Y.W - c)), b + sinir(yv(dv), Math.min(0, -b), Math.max(0, Y.H - d)), c - a, d - b]; }
    const [, , sx, sy] = T; if (s.t === 'c') { const r = Math.max(kareli ? 2 : 1.2, yv(c - a + Math.max(du * sx, dv * sy))), g = Math.min(r, sx > 0 ? Y.W - a : c, sy > 0 ? Y.H - b : d); return [sx > 0 ? a : c - g, sy > 0 ? b : d - g, g, g]; }
    const x1 = sx < 0 ? sinir(yv(a + du), 0, c - en) : a, x2 = sx > 0 ? sinir(yv(c + du), a + en, Y.W) : c, y1 = sy < 0 ? sinir(yv(b + dv), 0, d - en) : b, y2 = sy > 0 ? sinir(yv(d + dv), b + en, Y.H) : d; return [x1, y1, x2 - x1, y2 - y1]; };
  const d0 = k._d, ox = +d0.ox || 0, oy = +d0.oy || 0, goster = () => { const g = k.querySelector('.yp-secim g'); if (!g) return; const sx = B[2] > B[0] ? N[2] / (B[2] - B[0]) : 1, sy = B[3] > B[1] ? N[3] / (B[3] - B[1]) : 1; g.setAttribute('transform', `translate(${ox + N[0] * h} ${oy + N[1] * h}) scale(${sx} ${sy}) translate(${-(ox + B[0] * h)} ${-(oy + B[1] * h)})`); k.querySelectorAll('.yp-secim .tut').forEach(q => { q.style.display = 'none'; }); };
  const hareket = ev => { if (ev.pointerId !== e.pointerId) return; if (!oynadi && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 6) return; oynadi = true; N = hesap(...nk(ev)); goster(); }, bit = ev => {
    if (ev.pointerId !== e.pointerId) return; removeEventListener('pointermove', hareket); removeEventListener('pointerup', bit); removeEventListener('pointercancel', bit); YP.bas = false;
    if (ev.type === 'pointercancel' || !oynadi || N.join() === ilk) { ypSecCiz(k); return; }
    ypSecUygula(Y, B, ...N); ypYaz(Y); hrDmYenile(); ypPanelYenile(); ypSecCiz(HR.dmKok);
  };
  addEventListener('pointermove', hareket); addEventListener('pointerup', bit); addEventListener('pointercancel', bit); return true;
}
function ypSecSil() { const Y = ypAl(), o = ypSecNe(Y), s = YP.sec; if (!o) return; if (s.t === 'e') ypOdaCikar(Y, ypOdaAl(Y, s.x, s.y)); else if (s.t === 'c') Y.d.splice(s.i, 1); else Y.s.splice(s.i, 1); YP.sec = null; ypYaz(Y); }
/* paneldeki zemin, duvar ve birleşme seçimi seçilene uygulanır */
function ypSecAyar(a, v) {
  const Y = ypAl(), o = ypSecNe(Y), s = YP.sec; if (!o) return; if (a === 'ust') { s.ust = v; if (s.t === 'c') { if (v === 'bir') { o.bir = 1; ypUstune(Y, (x, y) => Math.hypot(x - o.x, y - o.y) < o.r, true); } else delete o.bir; } else if (s.t === 's' && o.t === 'o') { if (v === 'bir') { delete o.ay; ypUstune(Y, (x, y) => ypIcte(o, x, y), true); } else { o.ay = 1; Y.s.splice(s.i, 1); Y.s.push(o); s.i = Y.s.length - 1; } } ypYaz(Y); return; }
  if (s.t === 'e') { const K = ypOdaKenar(Y, s.x, s.y); if (a === 'renk') ypOdaKare(Y, s.x, s.y).forEach(([x, y]) => { Y.z[y][x] = v; }); else K.K.forEach(q => { Y.e[q] = ypDvKoy(Y.e[q], 10 * (YP_DVK.indexOf(v) + 1)); }); } else o[a === 'renk' ? 'z' : 'dv'] = v;
  ypYaz(Y);
}
const ypSecBilgi = Y => { const s = YP.sec, o = ypSecNe(Y); if (!o) return null; const B = ypSecKutu(Y), n = q => String(ypYuv(q)).replace('.', ','), T = s.t === 's' ? o.t : s.t; return { ad: { e: '⬜ Oda', c: '⚪ Yuvarlak oda', o: '⬜ Serbest oda', k: '🛤 Koridor', d: '🧱 Duvar', z: '🖌 Zemin', h: '🖌 Zemin' }[T], boy: `${n(B[2] - B[0])} × ${n(B[3] - B[1])} kare`, z: s.t === 'e' ? (Y.z[s.y][s.x] === '.' ? Y.t : Y.z[s.y][s.x]) : o.z, dv: s.t === 'e' ? ypStilAd(Y, Y.e[ypOdaKenar(Y, s.x, s.y).K[0]] || 0) : /[zh]/.test(T) ? '' : o.dv || Y.dv, ust: /[co]/.test(T) }; };
{ const _u = hrUygula; hrUygula = function (k) { const r = _u.apply(this, arguments); if (YP.sec && !YP.bas && k && k === HR.dmKok && k._g && k._ypZ !== k._g.z) ypSecCiz(k); return r; }; } // eslint-disable-line no-func-assign
{ const _x = hxCiz; hxCiz = function (k) { const r = _x.apply(this, arguments); if (hxDmMi(k) && !YP.bas) ypSecCiz(k); return r; }; } // eslint-disable-line no-func-assign
{ const _g = gaGeriAl; gaGeriAl = function () { YP.sec = null; const r = _g.apply(this, arguments); ypPanelYenile(); return r; }; } // eslint-disable-line no-func-assign
{ const _y = shYukle; shYukle = function () { YP.sec = null; return _y.apply(this, arguments); }; } // eslint-disable-line no-func-assign
document.addEventListener('keydown', e => {
  if (!YP.sec || YP.arac !== 'sec' || !HR.dmKok || HR.dmKok._mod !== 'yp' || (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]'))) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); ypSecSil(); ypPanelYenile(); ypSecCiz(HR.dmKok); } else if (e.key === 'Escape') ypSecBirak();
});

/* ---------- sürükleyerek kapı ve pencere: yolun geçtiği duvar boyunca dizer */
function ypDiz(Y, P, n) {
  const ara = n === 3 ? YP.ara : 1;
  const D = ypParca(Y).duvar.filter(d => d[6] !== 'c' && (YP.ser || d[6] !== 'e')), Q = [P[0]], gor = [], kon = []; let koyulan = 0; for (let i = 1; i < P.length; i++) { const s = Q[Q.length - 1], u = Math.hypot(P[i][0] - s[0], P[i][1] - s[1]), m = Math.floor(u / 0.2); for (let j = 1; j <= m; j++) Q.push([s[0] + (P[i][0] - s[0]) * j * 0.2 / u, s[1] + (P[i][1] - s[1]) * j * 0.2 / u]); }
  Q.forEach(([u, v], i) => {
    const a = Q[Math.max(0, i - 4)], b = Q[Math.min(Q.length - 1, i + 4)], yon = Math.atan2(b[1] - a[1], b[0] - a[0]), uy = t => Math.abs(Math.cos(t - yon)) > 0.7; let en = null, eu = 0.5; const x = Math.floor(u), y = Math.floor(v);
    if (!YP.ser) for (let q = y - 1; q <= y + 1; q++) for (let p = x - 1; p <= x + 1; p++) ypKenar(p, q).forEach(([k]) => { if (!Y.e[k] || !uy(k.slice(-1) === 'h' ? 0 : Math.PI / 2)) return; const [x1, y1, x2, y2] = ypUc(k), f = dvUzaklik(u, v, { x1, y1, x2, y2 }); if (f < eu - 1e-6) { eu = f; en = { e: k }; } });
    D.forEach(d => { if (!uy(Math.atan2(d[3] - d[1], d[2] - d[0]))) return; const f = dvUzaklik(u, v, { x1: d[0], y1: d[1], x2: d[2], y2: d[3] }); if (f < eu - 1e-6) { eu = f; en = { f: d }; } });
    Y.d.forEach(c => { const f = Math.abs(Math.hypot(u - c.x, v - c.y) - c.r), t = Math.atan2(v - c.y, u - c.x); if (f < eu && uy(t + Math.PI / 2)) { eu = f; en = { c, t }; } }); if (!en) return;
    if (en.e) { if (gor.includes(en.e)) return; gor.push(en.e); if ((gor.length - 1) % ara || Y.e[en.e] % 10 === n) return; Y.e[en.e] += n - Y.e[en.e] % 10; koyulan++; return; }
    if (en.c) { const c = en.c; if ((c.k || []).some(q => ypAciFark(q[0], en.t) < ypYari(c) * 2 * ara * 0.98)) return; (c.k = c.k || []).push([en.t, n]); koyulan++; return; }
    const g = ypDuvardaKapi(en.f, u, v, n), m = [(g.x1 + g.x2) / 2, (g.y1 + g.y2) / 2]; if (kon.some(q => Math.hypot(q[0] - m[0], q[1] - m[1]) < ara - 0.04) || Y.g.some(q => Math.hypot((q.x1 + q.x2) / 2 - m[0], (q.y1 + q.y2) / 2 - m[1]) < 0.96)) return; kon.push(m); Y.g.push(g); koyulan++;
  }); return koyulan;
}
/* duvar parçasının (u, v)'ye en yakın yerine kapı; duvar yeterince uzunsa ucundan taşmaz */
function ypDuvardaKapi([x1, y1, x2, y2], u, v, n) { const dx = x2 - x1, dy = y2 - y1, uz = Math.hypot(dx, dy) || 1, p = uz > 1.01 ? 0.5 / uz : 0, t = Math.max(p, Math.min(1 - p, ((u - x1) * dx + (v - y1) * dy) / (uz * uz))); return ypKapiYap(x1 + t * dx, y1 + t * dy, dx, dy, n); }

/* ---------- yalnız duvar ya da yalnız zemin silme; sil(x, y, pay) */
function ypDuvarSil(Y, sil) {
  Object.keys(Y.e).forEach(a => { const u = ypUc(a); if (sil((u[0] + u[2]) / 2, (u[1] + u[3]) / 2, 0.2)) delete Y.e[a]; }); Y.d.forEach(c => { if (c.k) c.k = c.k.filter(q => !sil(c.x + c.r * Math.cos(q[0]), c.y + c.r * Math.sin(q[0]), 0)); });
  ypParca(Y).duvar.forEach(d => { if (!/[cok]/.test(d[6])) return; const n = Math.max(1, Math.ceil(Math.hypot(d[2] - d[0], d[3] - d[1]) / 0.3)), o = d[7]; for (let i = 0; i <= n; i++) { const x = ypYuv(d[0] + (d[2] - d[0]) * i / n), y = ypYuv(d[1] + (d[3] - d[1]) * i / n); if (sil(x, y, 0) && !(o.b || []).some(q => Math.hypot(q[0] - x, q[1] - y) < 0.1)) (o.b = o.b || []).push([x, y, 0.22]); } });
  ypIzSil(Y, sil, 'duvar');
}
function ypZeminSil(Y, sil) { ypIzSil(Y, sil, 'zemin'); Y.z.forEach((s, y) => s.forEach((c, x) => { if (Y.o[y][x] === '0' && sil(x + 0.5, y + 0.5, 0)) s[x] = '.'; })); }
function ypTikSilSec(Y, u, v) {
  if (YP.sn === 'zemin') { for (let i = Y.s.length - 1; i >= 0; i--) if (/[zh]/.test(Y.s[i].t) && ypIcte(Y.s[i], u, v)) { Y.s.splice(i, 1); return true; } const x = Math.floor(u), y = Math.floor(v); if (Y.o[y][x] !== '0' || Y.z[y][x] === '.') { gaBilgi('Burada silinecek boya yok; odanın zeminini 👆 Seç ile değiştirebilirsiniz.'); return false; } Y.z[y][x] = '.'; return true; }
  const D = ypYakinDuvar(Y, u, v, 0.45); if (!D) { gaBilgi('Duvarın üstüne tıklayın.'); return false; } if (D.g) Y.g = Y.g.filter(g => g !== D.g); else if (D.e) delete Y.e[D.e]; else if (D.f && D.f[6] === 'd') Y.s = Y.s.filter(s => s !== D.f[7]); else ypDuvarSil(Y, (x, y) => Math.hypot(x - u, y - v) < 0.55); return true;
}
