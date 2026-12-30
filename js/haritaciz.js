/* Boş haritayı elle doldurma (DM): zemin fırçası, oda, koridor, duvar, kapı, pencere.
   H.yap = { W, H, t: genel zemin, dv: duvar görünümü, z: satır satır zemin ('.' = genel), o: satır satır oda (0 dışarı, 1 oda, 2 koridor),
             e: { 'x,y,h' | 'x,y,v': 1 duvar, 2 kapı, 3 pencere, + 10 × duvar görünümü, + 100 elle çizildi (hiçbir oda gizlemez) } (h: karenin üst kenarı, v: sol kenarı),
             d: [{ x, y, r, z, k: [[açı, 2|3]], dv, b, bir: öteki odalarla birleşir }] yuvarlak odalar,
             s: serbest çizimler, sırayla: { t: 'z' zemin izi (z, w, p) | 'h' boyanan kareler (z, c) | 'o' oda (z, p, dv) | 'k' koridor (z, w, p, dv) | 'd' duvar (p, dv) };
                ic: odanın içine boyandı, ay: üstüne geldiği odadan ayrı durur, b: [[x, y, r]] silgiyle açılan yer,
             g: [{ x1, y1, x2, y2, t: 2|3 }] duvarın herhangi bir yerine konan kapı ve pencere }
   Resim ve görüşü kesen duvarlar (d.yp) hep bundan üretilir. H.yapR: çizilen son resmin kimliği, H.yapK: resim eskidi. */
'use strict';

const YP_Z = {
  c: ['Çim', '#5f7a3f'], t: ['Toprak', '#7d6343'], u: ['Kum', '#c9ae78'], k: ['Kar', '#dfe6ec'], b: ['Bataklık', '#4c5636'], s: ['Su', '#2f6480'], l: ['Lav', '#b8390e'], y: ['Mağara', '#6b6056'], n: ['Karanlık kaya', '#1f1a16'],
  d: ['Taş döşeme', '#8f8676'], a: ['Ahşap', '#8e653e'], o: ['Koyu ahşap', '#57381f'], m: ['Mermer', '#a39a8b'], p: ['Kaldırım', '#77726a']
};
const YP_DOGA = 'nytuckbsl', YP_KIYI = { s: 'rgba(196,174,124,.75)', l: 'rgba(38,16,8,.8)', b: 'rgba(58,52,30,.6)' };
const YP_DV = { tas: ['🪨 Taş', '#17140f', '#5f594f', '#8f877a'], acik: ['🏛 Açık taş', '#1c1814', '#8d8371', '#c4b9a2'], ahsap: ['🪵 Ahşap', '#1b100a', '#5b3b22', '#83593a'], kaya: ['⛰ Kaya', '#15110e', '#3b342c', '#5a5045'] };
const YP_ARAC = { sec: ['👆', 'Seç', 'Odaya, koridora, serbest duvara ya da boyaya tıklayın. Sürükleyince taşınır, içindeki eşyalar da gelir; kenarındaki noktalardan boyutlanır.'], zemin: ['🖌', 'Zemin', 'Bir zemin seçin, haritada sürükleyerek boyayın.'], oda: ['⬜', 'Oda', 'Köşeden köşeye sürükleyin. Var olan odanın üstüne taşarsa ikisi birleşir.'], koridor: ['🛤', 'Koridor', 'Bir odadan ötekine sürükleyin; odalara değdiği yere kapı konur.'], duvar: ['🧱', 'Duvar', 'Sürükleyerek duvar çizin. Var olan duvara ya da odanın içine tıklarsanız görünümü seçtiğinize döner.'], kapi: ['🚪', 'Kapı', 'Duvara tıklayın ya da duvar boyunca sürükleyip dizin. Bir daha tıklarsanız yine duvar olur.'], pencere: ['🪟', 'Pencere', 'Duvara tıklayın ya da duvar boyunca sürükleyip dizin. Bir daha tıklarsanız yine duvar olur.'], sil: ['🧽', 'Sil', 'Duvara, kapıya ya da kareye tıklayın; sürükleyince o alan silinir.'] };
const YP_SEKIL = { kutu: ['⬜', 'Kutu'], daire: ['⚪', 'Yuvarlak'], L: ['📐', 'L'], arti: ['✚', 'Artı'], elle: ['✏', 'Elle'], serbest: ['▦', 'Kare kare'] };
const YP_DVK = Object.keys(YP_DV);
const YP = { arac: 'zemin', z: 't', oz: 'd', sekil: 'kutu', boy: 1, ser: false, dv: 'tas', duz: false, bekle: 0, sahne: '', cv: null, tam: false, rev: 0, bas: false, kart: '', ip: null, doku: new Map(), kucuk: {} };

/* ---------- veri */
const ypBos = (W, H, t) => ({ v: 2, W, H, t: t || 'c', dv: 'tas', z: Array.from({ length: H }, () => Array(W).fill('.')), o: Array.from({ length: H }, () => Array(W).fill('0')), e: {}, d: [], s: [], g: [] });
function ypAl() { const Y = hrDm().yap; if (!Y) return null; const S = JSON.parse(JSON.stringify(Y)); S.z = S.z.map(s => [...s]); S.o = S.o.map(s => [...s]); S.s = S.s || []; S.g = S.g || []; ypEskiIc(S); return S; }
const ypPaket = Y => Object.assign({}, Y, { z: Y.z.map(s => s.join('')), o: Y.o.map(s => s.join('')) });
const ypDaire = (Y, x, y, pay) => Y.d.find(c => Math.hypot(x - c.x, y - c.y) < c.r - (pay || 0));
const ypIc = (Y, x, y) => x >= 0 && y >= 0 && x < Y.W && y < Y.H;
const ypOdaMi = (Y, x, y) => (!ypIc(Y, x, y) ? '0' : ypDaire(Y, x + 0.5, y + 0.5) || ypBolge(Y, x + 0.5, y + 0.5, 'o') ? '1' : Y.o[y][x]);
/* serbest çizimler: sınır kutusu, içinde mi, duvarın yakını */
const YP_BB = new WeakMap(), ypYuv = n => Math.round(n * 100) / 100;
function ypKutu(s) { const p = s.c || s.p, e = YP_BB.get(s); if (e && e[4] === p.length) return e; const u = s.t === 'h' ? 1 : (s.w || 0) / 2, X = p.map(c => c[0]), Z = p.map(c => c[1]), b = [Math.min(...X) - (s.t === 'h' ? 0.2 : u), Math.min(...Z) - (s.t === 'h' ? 0.2 : u), Math.max(...X) + u + 0.2, Math.max(...Z) + u + 0.2, p.length]; YP_BB.set(s, b); return b; }
const ypIz = (p, x, y) => { let e = p.length === 1 ? Math.hypot(x - p[0][0], y - p[0][1]) : 1e9; for (let i = 1; i < p.length; i++) { const f = dvUzaklik(x, y, { x1: p[i - 1][0], y1: p[i - 1][1], x2: p[i][0], y2: p[i][1] }); if (f < e) e = f; } return e; };
function ypIcte(s, x, y, pay) {
  const b = ypKutu(s); if (x < b[0] || y < b[1] || x > b[2] || y > b[3]) return false; if (s.t === 'h') return s.c.some(c => c[0] === Math.floor(x) && c[1] === Math.floor(y)); if (s.t !== 'o') return s.t !== 'd' && ypIz(s.p, x, y) < s.w / 2 - (pay || 0);
  let ic = false; const p = s.p; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) ic = !ic; return ic;
}
function ypBolge(Y, x, y, tip, haric) { for (let i = Y.s.length - 1; i >= 0; i--) { const s = Y.s[i]; if (s !== haric && tip.includes(s.t) && ypIcte(s, x, y)) return s; } return null; }
const ypOdada = (Y, u, v) => { const x = Math.floor(u), y = Math.floor(v); return !!(ypDaire(Y, u, v) || ypBolge(Y, u, v, 'ok') || (ypIc(Y, x, y) && Y.o[y][x] !== '0')); };
const ypDvKoy = (v, st) => v - v % 100 + v % 10 + st; // duvarın yalnızca görünümünü değiştirir
const ypStil = () => 10 * (YP_DVK.indexOf(YP.dv) + 1), ypStilAd = (Y, v) => YP_DVK[Math.floor(v % 100 / 10) - 1] || Y.dv;
/* karenin dört kenarı: [anahtar, komşu x, komşu y] */
const ypKenar = (x, y) => [[`${x},${y},h`, x, y - 1], [`${x},${y + 1},h`, x, y + 1], [`${x},${y},v`, x - 1, y], [`${x + 1},${y},v`, x + 1, y]];
const ypUc = a => { const [x, y, t] = a.split(','); return t === 'h' ? [+x, +y, +x + 1, +y] : [+x, +y, +x, +y + 1]; };
const ypSayi = (a, b) => { let n = Math.imul(a * 73856093 ^ b * 19349663, 0x5bd1e995); n ^= n >>> 15; n = Math.imul(n, 0x2c1b3c6d); return ((n ^ n >>> 13) >>> 0) / 4294967296; };

function ypOdaYap(Y, L, z, tur, ay) {
  L = L.filter(([x, y]) => ypIc(Y, x, y)); const S = new Set(L.map(c => c.join())), eski = new Set(L.filter(([x, y]) => Y.o[y][x] !== '0').map(c => c.join())), icte = tur !== '2' && !!ay; // ayrı duran oda: bütün çevresine duvar gelir
  L.forEach(([x, y]) => { ypKenar(x, y).forEach(([a, p, q]) => { if (S.has(p + ',' + q)) delete Y.e[a]; else if (!Y.e[a] && !(!icte && eski.has(x + ',' + y) && ypIc(Y, p, q) && Y.o[q][p] !== '0')) Y.e[a] = 1 + ypStil(); else if (Y.e[a] && tur !== '2') Y.e[a] = ypDvKoy(Y.e[a], ypStil()); }); }); // yeni oda ortak duvara da kendi görünümünü verir
  L.forEach(([x, y]) => { Y.o[y][x] = tur || '1'; Y.z[y][x] = z; });
}
function ypKoridor(Y, P, z) {
  const once = P.map(([x, y]) => ypOdaMi(Y, x, y)), yeni = P.filter((c, i) => once[i] === '0'); ypOdaYap(Y, yeni, z, '2');
  for (let i = 1; i < P.length; i++) { if (once[i] === '0' && once[i - 1] === '0') continue; const [x, y] = P[i - 1], [p, q] = P[i], K = ypKenar(x, y).find(k => k[1] === p && k[2] === q); if (!K) continue;
    const a = K[0], mx = (x + p + 1) / 2, my = (y + q + 1) / 2, c1 = ypDaire(Y, x + 0.5, y + 0.5), c2 = ypDaire(Y, p + 0.5, q + 0.5);
    if (c1 !== c2) { const c = c1 || c2; delete Y.e[a]; if (ypBolge(Y, mx, my, 'o')) continue; const ac = Math.atan2(my - c.y, mx - c.x); if (!ypDaireKapi(c, ac)) (c.k = c.k || []).push([ac, 2]); continue; }
    if (Y.e[a] % 10 === 1) { if (ypBolge(Y, x + 0.5, y + 0.5, 'o') || ypBolge(Y, p + 0.5, q + 0.5, 'o')) delete Y.e[a]; else if (once[i] === '1' || once[i - 1] === '1') Y.e[a] += 1; else delete Y.e[a]; } }
  if (Y.s.some(s => s.t === 'o')) ypGecis(Y, P.map(([x, y]) => [x + 0.5, y + 0.5]), 'o');
}
/* yolun kestiği oda duvarlarına kapı koyar */
function ypGecis(Y, P, tur) {
  const D = ypParca(Y).duvar.filter(d => tur.includes(d[6])); for (let i = 1; i < P.length; i++) D.forEach(([x1, y1, x2, y2, , , t, c]) => {
    const [a, b] = P[i - 1], [p, q] = P[i], n = (p - a) * (y2 - y1) - (q - b) * (x2 - x1); if (Math.abs(n) < 1e-9) return; const k = ((x1 - a) * (y2 - y1) - (y1 - b) * (x2 - x1)) / n, m = ((x1 - a) * (q - b) - (y1 - b) * (p - a)) / n; if (k < 0 || k > 1 || m < 0 || m > 1) return;
    const X = a + (p - a) * k, Z = b + (q - b) * k; if (t === 'c') { const ac = Math.atan2(Z - c.y, X - c.x); if (!ypDaireKapi(c, ac)) (c.k = c.k || []).push([ac, 2]); return; }
    if (!Y.g.some(g => Math.hypot((g.x1 + g.x2) / 2 - X, (g.y1 + g.y2) / 2 - Z) < 0.8)) Y.g.push(ypKapiYap(X, Z, x2 - x1, y2 - y1, 2)); });
}
function ypKapiYap(x, y, dx, dy, t) { const u = Math.hypot(dx, dy) || 1, a = dx / u / 2, b = dy / u / 2; return { x1: ypYuv(x - a), y1: ypYuv(y - b), x2: ypYuv(x + a), y2: ypYuv(y + b), t }; }
const ypAciFark = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const ypYari = c => Math.asin(Math.min(1, 0.5 / c.r));
const ypDaireKapi = (c, a) => (c.k || []).find(k => ypAciFark(k[0], a) < ypYari(c) * 1.9);
/* birbirine açık kareler (tek oda) ve kenarları */
function ypOdaKenar(Y, x, y) { const S = new Set([mkNo(x, y)]), Q = [[x, y]], K = []; while (Q.length) { const [a, b] = Q.pop(); ypKenar(a, b).forEach(([k, p, q]) => { if (Y.e[k]) { K.push(k); return; } if (ypIc(Y, p, q) && Y.o[q][p] !== '0' && !S.has(mkNo(p, q))) { S.add(mkNo(p, q)); Q.push([p, q]); } }); } return { S, K }; }
function ypKareSil(Y, L) {
  L = L.filter(([x, y]) => ypIc(Y, x, y)); const S = new Set(L.map(c => mkNo(...c))), st = new Map(), stil = (x, y) => { const n = mkNo(x, y); if (!st.has(n)) { const o = ypOdaKenar(Y, x, y), v = o.K.length ? Math.floor(Y.e[o.K[0]] % 100 / 10) * 10 : ypStil(); o.S.forEach(m => st.set(m, v)); } return st.get(n); };
  const kom = []; L.forEach(([a, b]) => { if (Y.o[b][a] !== '0') ypKenar(a, b).forEach(([k, p, q]) => { if (!S.has(mkNo(p, q)) && ypIc(Y, p, q) && Y.o[q][p] !== '0' && !Y.e[k]) kom.push([k, stil(p, q)]); }); });
  L.forEach(([a, b]) => { Y.o[b][a] = '0'; Y.z[b][a] = '.'; });
  L.forEach(([a, b]) => ypKenar(a, b).forEach(([k, p, q]) => { if (S.has(mkNo(p, q)) || !ypIc(Y, p, q) || Y.o[q][p] === '0') delete Y.e[k]; })); kom.forEach(([k, v]) => { Y.e[k] = 1 + v; });
}
/* çizgiden silinen noktaları çıkarır, kalan parçaları verir */
function ypBudama(p, sil) { const D = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 0.15)); for (let j = 1; j <= n; j++) D.push([a + (c - a) * j / n, b + (d - b) * j / n]); } const R = []; let u = []; D.forEach(q => { if (sil(q[0], q[1])) { if (u.length) R.push(u); u = []; } else u.push(q); }); if (u.length) R.push(u); if (R.length === 1 && R[0].length === D.length) return null; return R.filter(q => q.length > 2).map(q => dvSadelestir(q, 0.03).map(c => c.map(ypYuv))); }
const ypOrta = s => { const b = ypKutu(s); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; };
function ypIzSil(Y, sil, ne) { Y.s = Y.s.flatMap(s => { if ((ne === 'duvar' && s.t !== 'd') || (ne === 'zemin' && s.t === 'd')) return [s]; if (s.t === 'h') { const c = s.c.filter(q => !sil(q[0] + 0.5, q[1] + 0.5, 0)); return c.length ? [Object.assign({}, s, { c })] : []; } if (s.t !== 'z' && s.t !== 'd') return [s]; const R = ypBudama(s.p, (x, y) => sil(x, y, (s.w || 0) * 0.35)); return R ? R.map(p => Object.assign({}, s, { p })) : [s]; }); if (ne !== 'zemin') Y.g = Y.g.filter(g => !sil((g.x1 + g.x2) / 2, (g.y1 + g.y2) / 2, 0)); }
/* alan silme */
function ypSil(Y, x, y, w, h) {
  const ic = (a, b) => a > x && b > y && a < x + w && b < y + h; Y.d = Y.d.filter(c => !ic(c.x, c.y)); Y.s = Y.s.filter(s => !/[ok]/.test(s.t) || !ic(...ypOrta(s))); ypIzSil(Y, ic);
  const L = []; for (let b = Math.round(y); b < Math.round(y + h); b++) for (let a = Math.round(x); a < Math.round(x + w); a++) L.push([a, b]); ypKareSil(Y, L);
}
/* silgi: geçtiği yer */
function ypSilgi(Y, P, r) {
  const sil = (x, y, w) => ypIz(P, x, y) < r + (w || 0); ypIzSil(Y, sil); const L = []; for (let y = 0; y < Y.H; y++) for (let x = 0; x < Y.W; x++) if (sil(x + 0.5, y + 0.5) && (Y.o[y][x] !== '0' || Y.z[y][x] !== '.')) L.push([x, y]); ypKareSil(Y, L);
  Object.keys(Y.e).forEach(a => { const u = ypUc(a), x = Math.min(u[0], Y.W - 1), y = Math.min(u[1], Y.H - 1), yan = u[1] === u[3] ? [u[0], u[1] - 1] : [u[0] - 1, u[1]]; if (sil((u[0] + u[2]) / 2, (u[1] + u[3]) / 2) && Y.o[y][x] === '0' && !(ypIc(Y, ...yan) && Y.o[yan[1]][yan[0]] !== '0')) delete Y.e[a]; });
  const N = ypBudama([...P, P[P.length - 1]], () => false) || P, sik = [N[0]]; P.forEach(q => { const s = sik[sik.length - 1], u = Math.hypot(q[0] - s[0], q[1] - s[1]), n = Math.ceil(u / (r * 0.7)); for (let i = 1; i <= n; i++) sik.push([ypYuv(s[0] + (q[0] - s[0]) * i / n), ypYuv(s[1] + (q[1] - s[1]) * i / n)]); });
  const D = ypParca(Y).duvar.filter(d => d[7]); D.forEach(d => { const o = d[7]; sik.forEach(q => { if (dvUzaklik(q[0], q[1], { x1: d[0], y1: d[1], x2: d[2], y2: d[3] }) < r && !(o.b || []).some(z => z[0] === q[0] && z[1] === q[1])) (o.b = o.b || []).push([q[0], q[1], r]); }); });
}
/* tıklanan tek şeyi siler */
function ypTikSil(Y, u, v) {
  if (YP.sn !== 'hep') { ypTikSilSec(Y, u, v); return; }
  const D = ypYakinDuvar(Y, u, v, 0.22); if (D) { if (D.g) { Y.g = Y.g.filter(g => g !== D.g); return; } if (D.e) { delete Y.e[D.e]; return; } if (D.f && D.f[6] === 'd') { Y.s = Y.s.filter(s => s !== D.f[7]); return; } if (D.c && ypDaireKapi(D.c, D.a)) { const q = ypDaireKapi(D.c, D.a); D.c.k = D.c.k.filter(z => z !== q); return; } }
  const x = Math.floor(u), y = Math.floor(v), at = s => { Y.s = Y.s.filter(z => z !== s); }; let s = null; for (let i = Y.s.length - 1; i >= 0 && !s; i--) if (Y.s[i].ic && ypIcte(Y.s[i], u, v)) s = Y.s[i]; if (s) { at(s); return; }
  const c = ypDaire(Y, u, v); if (c) { Y.d = Y.d.filter(q => q !== c); return; } s = ypBolge(Y, u, v, 'o'); if (s) { at(s); return; } if (Y.o[y][x] !== '0') { ypKareSil(Y, [[x, y]]); return; } s = ypBolge(Y, u, v, 'k') || ypBolge(Y, u, v, 'zh'); if (s) at(s); else ypKareSil(Y, [[x, y]]);
}
/* tıklanan duvarın ya da odanın duvar görünümü */
function ypStilVer(Y, u, v) {
  const st = ypStil(), D = ypYakinDuvar(Y, u, v, 0.25), e = a => { Y.e[a] = ypDvKoy(Y.e[a], st); }; if (D && D.e) { e(D.e); return true; } if (D && D.f && D.f[7]) { D.f[7].dv = YP.dv; return true; } if (D && D.c) { D.c.dv = YP.dv; return true; }
  const x = Math.floor(u), y = Math.floor(v), o = ypDaire(Y, u, v) || ypBolge(Y, u, v, 'o') || (Y.o[y][x] === '0' && ypBolge(Y, u, v, 'k')); if (o) { o.dv = YP.dv; return true; } if (Y.o[y][x] === '0') return false; ypOdaKenar(Y, x, y).K.forEach(e); return true;
}

/* ---------- duvar parçaları: { duvar, kapi, cam } = [x1, y1, x2, y2, kimlik, görünüm, tür (e kare · c yuvarlak · o oda · k koridor · d duvar), sahibi] */
function ypKirp(L, at) {
  return L.flatMap(d => { const [a, b, p, q] = d, uz = Math.hypot(p - a, q - b); if (uz < 1e-6) return []; const n = Math.max(1, Math.ceil(uz / 0.1)), nx = -(q - b) / uz * 0.04, ny = (p - a) / uz * 0.04, R = []; let bas = -1; const N = i => [a + (p - a) * i / n, b + (q - b) * i / n]; for (let i = 0; i <= n; i++) { const [x, y] = N(i + 0.5), at_ = i === n || at(x, y, nx, ny, d); if (!at_ && bas < 0) bas = i; if (at_ && bas >= 0) { R.push([bas, i]); bas = -1; } } if (R.length === 1 && R[0][0] === 0 && R[0][1] === n) return [d]; return R.map(([i, j], m) => [...N(i).map(z => Math.round(z * 1000) / 1000), ...N(j).map(z => Math.round(z * 1000) / 1000), d[4] + '_' + m, ...d.slice(5)]); });
}
function ypKoridorDuvar(s) {
  const p = s.p, r = s.w / 2, R = [], ekle = (a, b) => R.push([a[0], a[1], b[0], b[1]]), yay = (c, a0, a1) => { const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 0.4)); for (let i = 0; i < n; i++) { const f = a0 + (a1 - a0) * i / n, g = a0 + (a1 - a0) * (i + 1) / n; ekle([c[0] + r * Math.cos(f), c[1] + r * Math.sin(f)], [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)]); } }, A = []; for (let i = 1; i < p.length; i++) A.push(Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]));
  A.forEach((a, i) => { const n = [-Math.sin(a) * r, Math.cos(a) * r], u = p[i], v = p[i + 1]; [1, -1].forEach(k => ekle([u[0] + n[0] * k, u[1] + n[1] * k], [v[0] + n[0] * k, v[1] + n[1] * k])); if (i) { const f = Math.atan2(Math.sin(a - A[i - 1]), Math.cos(a - A[i - 1])), t = f > 0 ? -Math.PI / 2 : Math.PI / 2; if (Math.abs(f) > 0.02) yay(u, A[i - 1] + t, A[i - 1] + t + f); } });
  if (A.length) { yay(p[0], A[0] + Math.PI / 2, A[0] + Math.PI * 1.5); yay(p[p.length - 1], A[A.length - 1] - Math.PI / 2, A[A.length - 1] + Math.PI / 2); } return R;
}
function ypParca(Y) {
  const R = { duvar: [], kapi: [], cam: [] }, H = new Map(), V = new Map(), ser = Y.s.some(s => /[ok]/.test(s.t)), kes = (x, y) => Y.g.some(g => dvUzaklik(x, y, g) < 0.13), cift = (f, x, y, nx, ny) => f(x + nx, y + ny) && f(x - nx, y - ny), hucre = (x, y) => (Y.o[Math.floor(y)] || [])[Math.floor(x)] || '0';
  /* iki yanında da kareli oda olmayan kenar elle çizilmiş duvardır: yuvarlak ve serbest odanın içinde de kalır */
  const elle = (x, y, nx, ny) => hucre(x + nx, y + ny) === '0' && hucre(x - nx, y - ny) === '0';
  Object.keys(Y.e).forEach(a => { const u = ypUc(a), t = Y.e[a] % 10, dv = ypStilAd(Y, Y.e[a]), mx = (u[0] + u[2]) / 2, my = (u[1] + u[3]) / 2; if (u[2] > Y.W || u[3] > Y.H || (Y.e[a] < 100 && ypDaire(Y, mx, my, 0.12) && !elle(mx, my, u[0] === u[2] ? 0.1 : 0, u[0] === u[2] ? 0 : 0.1))) return; if (t !== 1) { if (Y.e[a] > 99 || !(ser && ypBolge(Y, mx, my, 'o')) || elle(mx, my, u[0] === u[2] ? 0.1 : 0, u[0] === u[2] ? 0 : 0.1)) R[t === 2 ? 'kapi' : 'cam'].push([...u, a, dv, 'e']); return; } const yat = u[1] === u[3], M = yat ? H : V, k = (yat ? u[1] : u[0]) + '|' + dv + (Y.e[a] > 99 ? '|e' : ''); if (!M.has(k)) M.set(k, []); M.get(k).push(yat ? u[0] : u[1]); });
  let E = []; [[H, 1], [V, 0]].forEach(([M, yat]) => M.forEach((L, kk) => { const [ks, dv, el] = kk.split('|'), k = +ks; L.sort((a, b) => a - b); for (let i = 0; i < L.length;) { let j = i; while (j + 1 < L.length && L[j + 1] === L[j] + 1) j++; const a = L[i], b = L[j] + 1; E.push(yat ? [a, k, b, k, 'h' + a + '-' + k, dv, 'e', null, el] : [k, a, k, b, 'v' + k + '-' + a, dv, 'e', null, el]); i = j + 1; } }));
  if (ser || Y.g.length) E = ypKirp(E, (x, y, nx, ny, d) => kes(x, y) || (ser && !d[8] && ((!elle(x, y, nx, ny) && cift((a, b) => !!ypBolge(Y, a, b, 'o'), x, y, nx, ny)) || (hucre(x + nx, y + ny) !== '1' && hucre(x - nx, y - ny) !== '1' && (hucre(x + nx, y + ny) === '2' || hucre(x - nx, y - ny) === '2') && !!ypBolge(Y, x, y, 'k')))));
  R.duvar = E; const ayVar = Y.s.some(s => s.ay), ayda = (x, y, n) => ayVar && Y.s.some((q, i) => i > n && q.ay && ypIcte(q, x, y)), delik = (o, x, y) => (o.b || []).some(q => Math.hypot(x - q[0], y - q[1]) < q[2]);
  Y.d.forEach(c => {
    const y = ypYari(c), dv = c.dv || Y.dv, K = (c.k || []).slice().sort((a, b) => a[0] - b[0]), N = a => [Math.round((c.x + c.r * Math.cos(a)) * 1000) / 1000, Math.round((c.y + c.r * Math.sin(a)) * 1000) / 1000], ad = `d${c.x}-${c.y}-`, L = [], yay = (a, b) => { const s = Math.max(1, Math.ceil((b - a) / Math.min(0.42, 0.9 / c.r))); for (let i = 0; i < s; i++) L.push([...N(a + (b - a) * i / s), ...N(a + (b - a) * (i + 1) / s), ad + Math.round(a * 100) + '-' + i, dv, 'c', c]); };
    if (!K.length) yay(0, Math.PI * 2); else K.forEach((k, i) => { const s = K[(i + 1) % K.length], b = i + 1 < K.length ? s[0] : s[0] + Math.PI * 2; R[k[1] === 3 ? 'cam' : 'kapi'].push([...N(k[0] - y), ...N(k[0] + y), ad + 'k' + Math.round(k[0] * 100), dv, 'c', c]); if (b - y > k[0] + y + 0.01) yay(k[0] + y, b - y); });
    const ac = (a, b) => ayda(a, b, -1) || (c.bir && (hucre(a, b) === '1' || !!ypBolge(Y, a, b, 'o') || Y.d.some(q => q !== c && Math.hypot(a - q.x, b - q.y) < q.r)));
    R.duvar.push(...(c.b || c.bir || ayVar ? ypKirp(L, (x, q, nx, ny) => delik(c, x, q) || cift(ac, x, q, nx, ny)) : L));
  });
  Y.s.forEach((s, n) => {
    const dv = s.dv || Y.dv, ad = (i) => 's' + n + '-' + i; if (s.t === 'd') R.duvar.push(...ypKirp(s.p.slice(1).map((q, i) => [...s.p[i], ...q, ad(i), dv, 'd', s]), (x, y) => kes(x, y)));
    else if (s.t === 'o') R.duvar.push(...ypKirp(s.p.map((q, i) => [...q, ...s.p[(i + 1) % s.p.length], ad(i), dv, 'o', s]), (x, y, nx, ny) => kes(x, y) || delik(s, x, y) || cift((a, b) => (s.ay ? ayda(a, b, n) : !!ypBolge(Y, a, b, 'o', s) || hucre(a, b) === '1' || !!ypDaire(Y, a, b)), x, y, nx, ny)));
    else if (s.t === 'k') R.duvar.push(...ypKirp(ypKoridorDuvar(s).map((q, i) => [...q, ad(i), dv, 'k', s]), (x, y) => ypIz(s.p, x, y) < s.w / 2 - 0.05 || kes(x, y) || delik(s, x, y) || !!ypBolge(Y, x, y, 'ok', s) || hucre(x, y) !== '0' || !!ypDaire(Y, x, y)));
  });
  Y.g.forEach(g => R[g.t === 3 ? 'cam' : 'kapi'].push([g.x1, g.y1, g.x2, g.y2, `g${g.x1}-${g.y1}-${g.x2}`, Y.dv, 'g', g])); return R;
}
/* duvarı kalmayan kapılar gider */
function ypTemiz(Y) { if (!Y.g.length) return; const D = ypParca(Object.assign({}, Y, { g: [] })).duvar; Y.g = Y.g.filter(g => { const x = (g.x1 + g.x2) / 2, y = (g.y1 + g.y2) / 2; return D.some(d => dvUzaklik(x, y, { x1: d[0], y1: d[1], x2: d[2], y2: d[3] }) < 0.2); }); }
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
  const lekeYol = (L, var_) => { const p = new Path2D(); L.forEach(([x, y]) => { const u = P * (0.5 + ypSayi(x, y) * 0.07); p.moveTo((x + 0.5) * P + u, (y + 0.5) * P); p.arc((x + 0.5) * P, (y + 0.5) * P, u, 0, Math.PI * 2); if (var_(x + 1, y)) p.rect((x + 0.5) * P, y * P, P, P); if (var_(x, y + 1)) p.rect(x * P, (y + 0.5) * P, P, P); }); return p; };
  const kenar = (p, c) => { g.strokeStyle = YP_KIYI[c] || YP_Z[c][1]; g.globalAlpha = YP_KIYI[c] ? 1 : 0.45; g.lineWidth = P * (YP_KIYI[c] ? 0.24 : 0.14); g.lineJoin = 'round'; g.stroke(p); g.globalAlpha = 1; }, ici = (p, c) => { g.fillStyle = desen(c); g.fill(p); }, baz = {};
  for (const c of YP_DOGA) { const L = []; hep((x, y) => { if (dis(x, y, c)) L.push([x, y]); }); if (L.length) { const p = baz[c] = lekeYol(L, (x, y) => dis(x, y, c)); kenar(p, c); ici(p, c); } }
  const yakin = s => { const b = ypKutu(s); return b[2] >= X1 && b[3] >= Y1 && b[0] <= X2 && b[1] <= Y2; };
  const kalin = p => { const Q = p.length === 1 ? [p[0], p[0]] : p, y = new Path2D(); Q.forEach((q, i) => (i ? y.lineTo(q[0] * P + (p.length === 1 ? 0.01 : 0), q[1] * P) : y.moveTo(q[0] * P, q[1] * P))); return y; };
  /* aynı zeminle boyananlar, araya üstlerinden geçen başka zemin girmediyse birleşir: önce hepsinin kıyısı, sonra hepsinin içi */
  const zeminCiz = (L, altla) => { const G = []; L.forEach(s => { const b = ypKutu(s); for (let i = G.length - 1; i >= 0; i--) { if (G[i][0].z === s.z) { G[i].push(s); return; } if (G[i].some(q => { const c = ypKutu(q); return c[0] < b[2] && b[0] < c[2] && c[1] < b[3] && b[1] < c[3]; })) break; } G.push([s]); });
    G.forEach((T, i) => { const z = T[0].z, dg = YP_DOGA.includes(z), M = T.map(s => { if (s.t !== 'h') return [s, kalin(s.p)]; const S = new Set(s.c.map(c => mkNo(...c))); return [s, lekeYol(s.c, (x, y) => S.has(mkNo(x, y)))]; });
    M.forEach(([s, y]) => { if (s.t === 'h') { if (dg) kenar(y, z); return; } g.lineCap = g.lineJoin = 'round'; g.strokeStyle = YP_KIYI[z] || YP_Z[z][1]; g.globalAlpha = YP_KIYI[z] ? 1 : 0.45; g.lineWidth = (s.w + (YP_KIYI[z] ? 0.24 : dg ? 0.14 : 0.06)) * P; g.stroke(y); g.globalAlpha = 1; });
    if (altla && !i && baz[z]) ici(baz[z], z);
    M.forEach(([s, y]) => { if (s.t !== 'h') { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = desen(z); g.lineWidth = s.w * P; g.stroke(y); } else if (dg) ici(y, z); else { g.fillStyle = desen(z); s.c.forEach(([a, b]) => g.fillRect(a * P, b * P, P + 0.5, P + 0.5)); } }); }); };
  zeminCiz(Y.s.filter(s => (s.t === 'z' || s.t === 'h') && !s.ic), true);
  /* büyük lekeler: tekrar eden doku göze batmasın */
  for (let y = Math.floor(Y1 / 3) - 1; y <= Y2 / 3 + 1; y++) for (let x = Math.floor(X1 / 3) - 1; x <= X2 / 3 + 1; x++) { const a = ypSayi(x + 50, y + 90), b = ypSayi(x + 7, y + 300); g.fillStyle = a < 0.5 ? 'rgba(0,0,0,.055)' : 'rgba(255,250,225,.045)'; g.beginPath(); g.ellipse((x * 3 + b * 3) * P, (y * 3 + a * 3) * P, P * (1.2 + a * 1.4), P * (1 + b * 1.4), a * 3, 0, 7); g.fill(); }
  /* döşemeler ve odalar: tam kare */
  const kare = new Map(), oda = new Path2D(); let odaVar = false;
  hep((x, y) => { const c = Y.z[y][x] === '.' ? Y.t : Y.z[y][x], o = Y.o[y][x] !== '0'; if (!o && (Y.z[y][x] === '.' || YP_DOGA.includes(c))) return; if (!kare.has(c)) kare.set(c, new Path2D()); kare.get(c).rect(x * P, y * P, P + 0.5, P + 0.5); if (o) { odaVar = true; oda.rect(x * P, y * P, P, P); } });
  Y.d.forEach(c => { odaVar = true; oda.moveTo((c.x + c.r) * P, c.y * P); oda.arc(c.x * P, c.y * P, c.r * P, 0, Math.PI * 2); });
  /* serbest odalar ve koridorlar: yolları hep aynı yönde döner ki üst üste gelince birbirini silmesin */
  const yolEk = (p, L) => { let a = 0; L.forEach((q, i) => { const n = L[(i + 1) % L.length]; a += q[0] * n[1] - n[0] * q[1]; }); (a < 0 ? L.slice().reverse() : L).forEach((q, i) => (i ? p.lineTo(q[0] * P, q[1] * P) : p.moveTo(q[0] * P, q[1] * P))); p.closePath(); };
  const SB = Y.s.filter(s => /[ok]/.test(s.t) && yakin(s)).map(s => { const p = new Path2D(), r = s.w / 2; [p, oda].forEach(z => { if (s.t === 'o') { yolEk(z, s.p); return; } s.p.forEach(([x, y], i) => { z.moveTo((x + r) * P, y * P); z.arc(x * P, y * P, r * P, 0, Math.PI * 2); if (!i) return; const [a, b] = s.p[i - 1], u = Math.hypot(x - a, y - b) || 1, nx = -(y - b) / u * r, ny = (x - a) / u * r; yolEk(z, [[a + nx, b + ny], [x + nx, y + ny], [x - nx, y - ny], [a - nx, b - ny]]); }); }); odaVar = true; return [s, p]; });
  if (odaVar) { g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = P * 0.6; g.shadowOffsetX = P * 0.12; g.shadowOffsetY = P * 0.18; g.fillStyle = '#2a2018'; g.fill(oda); g.restore(); }
  SB.filter(q => q[0].t === 'k').forEach(([s, p]) => { g.fillStyle = desen(s.z); g.fill(p); });
  kare.forEach((p, c) => { g.fillStyle = desen(c); g.fill(p); });
  SB.filter(q => q[0].t === 'o').forEach(([s, p]) => { g.fillStyle = desen(s.z); g.fill(p); });
  Y.d.forEach(c => { g.fillStyle = desen(c.z); g.beginPath(); g.arc(c.x * P, c.y * P, c.r * P, 0, 7); g.fill(); });
  SB.filter(q => q[0].ay).forEach(([s, p]) => { g.fillStyle = desen(s.z); g.fill(p); });
  { const I = Y.s.filter(s => s.ic); if (I.length && odaVar) { g.save(); g.clip(oda); zeminCiz(I); g.restore(); } }
  /* duvarlar */
  const D = ypParca(Y), hepsi = D.duvar.concat(D.cam), cz = (L, w, r, k = 0, uc = 'square') => { g.strokeStyle = r; g.lineWidth = P * w; g.lineCap = uc; g.beginPath(); L.forEach(([a, b, d, e]) => { g.moveTo(a * P, b * P + k); g.lineTo(d * P, e * P + k); }); g.stroke(); };
  if (odaVar) { g.save(); g.clip(oda); cz(hepsi, 1.0, 'rgba(10,6,3,.1)', P * 0.08); cz(hepsi, 0.72, 'rgba(10,6,3,.14)', P * 0.06); cz(hepsi, 0.5, 'rgba(10,6,3,.18)', P * 0.04); g.restore(); }
  cz(D.kapi, 0.2, '#2c1a0c', 0, 'butt');
  YP_DVK.forEach(dv => { const T = YP_DV[dv], L = hepsi.filter(d => d[5] === dv); if (!L.length) return;
    if (dv === 'kaya') {
      const top = (w, r, kay) => { g.fillStyle = r; g.beginPath(); L.forEach(([a, b, d, e]) => { const n = Math.max(1, Math.round(Math.hypot(d - a, e - b) / 0.25)); for (let i = 0; i <= n; i++) { const x = a + (d - a) * i / n, y = b + (e - b) * i / n, s = ypSayi(Math.round(x * 40), Math.round(y * 40)), q = ypSayi(Math.round(y * 40) + 9, Math.round(x * 40)), u = P * (w + s * 0.12), X = (x + (q - 0.5) * 0.14) * P, Z = (y + (s - 0.5) * 0.14 + kay) * P; g.moveTo(X + u, Z); g.arc(X, Z, u, 0, 7); } }); g.fill(); };
      g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = P * 0.2; g.shadowOffsetY = P * 0.08; top(0.24, T[1], 0); g.restore(); top(0.17, T[2], -0.02); top(0.06, T[3], -0.08); return;
    }
    const egri = L.filter(d => d[6] !== 'e'), duz = L.filter(d => d[6] === 'e'), cift = (w, r, k) => { cz(duz, w, r, k); cz(egri, w, r, k, 'round'); };
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = P * 0.18; g.shadowOffsetY = P * 0.07; cift(0.34, T[1]); g.restore(); cift(0.24, T[2]); cift(0.055, T[3], -P * 0.05);
    g.strokeStyle = dv === 'ahsap' ? 'rgba(24,12,5,.4)' : 'rgba(20,16,12,.55)'; g.lineWidth = Math.max(1, P * 0.03); g.beginPath(); L.forEach(([a, b, d, e]) => { const uz = Math.hypot(d - a, e - b); if (uz < 0.2) return; const ux = (d - a) / uz, uy = (e - b) / uz, ar = dv === 'ahsap' ? 1 : 0.5; for (let q = Math.min(0.25, uz / 2); q < uz; q += ar) { const s = q + (ypSayi(Math.round((a + q) * 9), Math.round((b + q) * 9)) - 0.5) * 0.14, x = a + ux * s, y = b + uy * s; g.moveTo((x - uy * 0.12) * P, (y + ux * 0.12) * P); g.lineTo((x + uy * 0.12) * P, (y - ux * 0.12) * P); } }); g.stroke();
  });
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
  ypTemiz(Y); const H = hrDm(); H.yap = ypPaket(Y); H.yapK = true; ypDuvarYaz(H, Y); ypCanli(Y, B); dvDegisti(H); ypSirala(hemen);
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
/* çizim çubuğu: altta araçlar, üstünde seçili aracın ayarları, onun üstünde açılan kart (zemin, duvar, harita) */
function ypPanel() {
  const H = hrDm(), Y = H.yap, A = YP.arac, bos = (y, d) => `<div class="yp-bar yp-bos"><div class="hx-p-bas"><b>🖌 Zemin ve oda çiz</b><button type="button" data-hx="kapat" title="Kapat" aria-label="Kapat">×</button></div><p class="hx-p-not">${y}</p>${d || ''}</div>`;
  if (agT(H)) return bos('Bu araç kare ızgarada çalışır. 🗺 Harita penceresindeki ızgara ayarından <b>Kare</b> seçin.');
  if (!Y && !H.resimId) return bos('Bu harita boş.', '<button type="button" class="dugme ana" data-yp="ac">🖌 Çizmeye başla</button>');
  if (!Y) return bos('Bu haritada zaten bir resim var, üstüne çizilmez. Yeni boş bir haritada çizin; bu harita sahnelerinizde kalır.', '<button type="button" class="dugme ana" data-yp="yeni">📄 Yeni boş haritada çiz</button>');
  const oda = A === 'oda' || A === 'koridor', sb = A === 'sec' ? ypSecBilgi(ypAl()) : null, z = sb ? sb.z : oda ? YP.oz : A === 'zemin' ? YP.z : '', dv = sb ? sb.dv : oda || A === 'duvar' ? YP.dv : '', dvAd = v => YP_DV[v][0].replace(/^\S+\s/, ''), dvRes = v => { const [, a, b, c] = YP_DV[v]; return `<i class="yp-dvr" style="border-color:${a};background:repeating-linear-gradient(90deg,${c} 0 8px,${a} 8px 9px,${b} 9px 17px,${a} 17px 18px)"></i>`; }, zRes = c => `<i class="yp-zr" style="background-image:url(${ypKucuk(c)})"></i>`;
  const d = (ad, v, sec, ic, t) => `<button type="button" class="yp-s${sec ? ' secili' : ''}" data-yp="${ad}" data-v="${v}" aria-pressed="${!!sec}"${t ? ` title="${esc(t)}" aria-label="${esc(t)}"` : ''}>${ic}</button>`, grup = (ad, ...L) => `<div class="yp-gr" role="group" aria-label="${ad}">${L.join('')}</div>`;
  const kartD = (v, res, ad, y) => `<button type="button" class="yp-kd${YP.kart === v ? ' acik' : ''}" data-yp="kart" data-v="${v}" aria-expanded="${YP.kart === v}" title="${y}: ${esc(ad)}">${res}<span>${esc(ad)}</span><em>▴</em></button>`;
  const boy = ad => grup(ad, `<small>${ad}</small>`, ...(YP.ser ? [0.5, 1, 2, 3] : [1, 2, 3]).map(n => d('boy', n, YP.boy === n, n === 0.5 ? '½' : n, `${ad}: ${n === 0.5 ? 'yarım' : n} kare`)));
  const ust = grup('Üst üste gelince', d('ust', 'bir', ypUst() === 'bir', '🔗 Birleşsin', 'Üst üste gelince birleşsin: aradaki duvar açılır'), d('ust', 'ayri', ypUst() === 'ayri', '🧱 Ayrı', 'Ayrı kalsın: odanın duvarı bütün çevresinde kalır'));
  const ic = []; if (sb) ic.push(`<div class="yp-ne"><b>${sb.ad}</b><small>${sb.boy}</small></div>`); else if (A === 'sec') ic.push('<div class="yp-ne"><small>Taşımak ya da değiştirmek için haritada bir odaya tıklayın</small></div>');
  if (!sb) ic.push(grup('Çizim', d('ser', '', !YP.ser, '▦ Kare', 'Kareye oturur: kenarlar kare çizgilerine yapışır'), d('ser', '1', YP.ser, '✏ Serbest', 'Kareye bağlı kalmadan, istediğiniz yere')));
  if (A === 'oda') ic.push(grup('Şekil', ...Object.entries(YP_SEKIL).filter(([v]) => !(YP.ser && v === 'serbest')).map(([v, [i, ad]]) => d('sekil', v, YP.sekil === v, i, ad))));
  if (A === 'sil') ic.push(grup('Silinecek', d('sn', 'hep', YP.sn === 'hep', 'Hepsi'), d('sn', 'duvar', YP.sn === 'duvar', '🧱 Yalnız duvar'), d('sn', 'zemin', YP.sn === 'zemin', '🖌 Yalnız zemin')));
  if (A === 'pencere') ic.push(grup('Sürükleyince', d('ara', 1, YP.ara === 1, 'Yan yana', 'Sürükleyince yan yana dizilir'), d('ara', 2, YP.ara === 2, 'Bir atlayarak', 'Sürükleyince bir kare atlayarak dizilir')));
  if (A === 'duvar' && YP.ser) ic.push(grup('Çizgi', d('duz', '', !YP.duz, '✏ Elle'), d('duz', '1', YP.duz, '📏 Düz')));
  if (z) ic.push(kartD('renk', zRes(z), YP_Z[z][0], 'Zemin')); if (dv) ic.push(kartD('dv', dvRes(dv), dvAd(dv) + (A === 'duvar' ? '' : ' duvar'), 'Duvar'));
  if (A === 'zemin' || (A === 'oda' && YP.sekil === 'serbest')) ic.push(boy('Fırça')); if (YP.ser && (A === 'koridor' || A === 'sil')) ic.push(boy(A === 'sil' ? 'Silgi' : 'Genişlik'));
  if (A === 'oda' || (sb && sb.ust)) ic.push(ust); if (sb) ic.push(grup('Seçili', d('secSil', '', false, '🗑 Sil', 'Seçileni siler (Delete)')));
  const bosMu = !Y.d.length && !Y.s.length && !Y.g.length && !Object.keys(Y.e).length && !Y.z.some(q => /[^.]/.test([...q].join(''))), ip = YP.ip === null ? bosMu : YP.ip;
  const ipucu = A === 'sil' && YP.sn === 'duvar' ? 'Yalnız duvar, kapı ve pencere silinir; zemin kalır.' : A === 'sil' && YP.sn === 'zemin' ? 'Yalnız boyadığınız zemin silinir; duvarlar ve odalar kalır.' : A === 'sil' && YP.ser ? 'Silgi gibi sürükleyin: geçtiği yer silinir, serbest odanın duvarında açıklık olur. Tıklayınca o şey bütün olarak silinir.' : YP_ARAC[A][2];
  let kart = ''; const sec = (ad, L, secili, res, adi) => L.map(c => `<button type="button" class="yp-kr${secili === c ? ' secili' : ''}" data-yp="${ad}" data-v="${c}" aria-pressed="${secili === c}">${res(c)}<small>${esc(adi(c))}</small></button>`).join('');
  if (YP.kart === 'renk' && z) kart = `<div class="yp-kart yp-k7" role="group" aria-label="Zemin">${sec('renk', Object.keys(YP_Z), z, zRes, c => YP_Z[c][0])}</div>`; else if (YP.kart === 'dv' && dv) kart = `<div class="yp-kart yp-k4" role="group" aria-label="Duvar">${sec('dv', YP_DVK, dv, dvRes, dvAd)}</div>`;
  else if (YP.kart === 'ayar') kart = `<div class="yp-kart yp-har"><div class="yp-boyut"><label>En <input type="number" min="6" max="60" data-yp-boyut="W" value="${Y.W}"></label><label>Boy <input type="number" min="6" max="60" data-yp-boyut="H" value="${Y.H}"></label><small>kare</small><button type="button" class="yp-s" data-yp="boyut">Uygula</button></div><button type="button" class="yp-s" data-yp="kapla">${zRes(YP.z)} Bütün haritayı ${esc(YP_Z[YP.z][0].toLocaleLowerCase('tr'))} yap</button><button type="button" class="yp-s" data-yp="hepDv">${dvRes(YP.dv)} Bütün duvarlar ${esc(dvAd(YP.dv).toLocaleLowerCase('tr'))} olsun</button><button type="button" class="yp-s" data-yp="temizle">🗑 Çizimi temizle</button></div>`;
  const ek = (yp, i, ad, t, ac) => `<button type="button" class="yp-a${ac ? ' acik' : ''}" data-yp="${yp}"${yp === 'kart' ? ' data-v="ayar"' : ''} title="${t}"${yp === 'kart' || yp === 'ip' ? ` aria-expanded="${!!ac}"` : ''}><span>${i}</span><small>${ad}</small></button>`;
  return `${ip && !kart ? `<p class="yp-ip">${ipucu}</p>` : ''}${kart}<div class="yp-bar yp-ayr">${ic.join('')}</div><div class="yp-bar yp-ana"><div class="hx-p-bas yp-tut" title="Tutup taşıyın"><b></b></div><div class="yp-arac" role="group" aria-label="Araç">${Object.entries(YP_ARAC).map(([v, [i, ad]]) => `<button type="button" class="yp-a${A === v ? ' secili' : ''}" data-yp="arac" data-v="${v}" title="${ad}" aria-label="${ad}" aria-pressed="${A === v}"><span>${i}</span><small>${ad}</small></button>`).join('')}</div><div class="yp-ek">${ek('geri', '↶', 'Geri al', 'Son çizileni geri al')}${ek('esya', '📦', 'Eşya', 'Haritaya eşya koy')}${ek('kart', '⚙', 'Harita', 'Harita boyutu, toplu değişiklik, temizleme', YP.kart === 'ayar')}${ek('ip', '?', 'Yardım', 'Bu araç nasıl kullanılır?', ip)}</div><button type="button" class="yp-kapat" data-hx="kapat" title="Çizimi bitir" aria-label="Çizimi bitir">×</button></div>`;
}
function ypAc() {
  if (dm.sekme !== 'masa') { dm.sekme = 'masa'; } if (dm.masaPop) { dm.masaPop = ''; } ciz(); const k = HR.dmKok; if (!k) return; const H = hrDm();
  if (!H.yap && !agT(H) && !H.resimId) { ypYaz(ypBos(30, 20, 'c'), null, true); }
  if (H.yap && H.yap.v !== 2) ypYaz(ypAl());
  k._alt = ''; k._mod = 'yp'; HR.arac = null; HX.secEsya = null; YP.kart = ''; hxPanelYaz(k, 'yp', ypPanel()); hxCiz(k); ypSigdir(k);
}
function ypYerlestir(k) { const p = k.querySelector('.hx-panel'), r = hrRect(k); if (!p || !r.height) return [0, 0, 0]; const P = hrMasaPay(k, r), m = k.closest('.masa'), s = m && m.querySelector('.sh-sekmeler'), q = s && getComputedStyle(s).position === 'absolute' && s.getBoundingClientRect(), a = q && q.height ? r.height - (q.bottom - r.top) / r.o : 10; /* sahne şeridinin yerine oturur (araç açıkken şerit gizli), savaş çubuğunun üstünde kalır */ p.style.setProperty('--yp-alt', Math.round(Math.max(10, a)) + 'px'); return P; }
/* açılınca harita çubuğun üstünde kalan yere sığar; kapanınca (elle oynatılmadıysa) eski yerine döner */
function ypSigdir(k) {
  const [s0, ust] = ypYerlestir(k), p = k.querySelector('.hx-panel'), r = hrRect(k), d = k._d, c = p.querySelector('.yp-ayr') || p.querySelector('.yp-bar'); if (!d || !r.width || !r.height || !c) return; const [W, H] = hrSahneBoyut(d), tel = matchMedia('(max-width: 820px)').matches, y = k.querySelector('.hx-arac'), yr = y && y.getBoundingClientRect();
  const sol = tel ? 4 : Math.max(s0, yr && yr.width ? (yr.right - r.left) / r.o + 8 : 0), cr = c.getBoundingClientRect(), alt = cr.top < r.top + r.height * r.o * .4 ? 10 : r.height - (cr.top - r.top) / r.o + 10, w = r.width - sol - 8, h = r.height - (tel ? 4 : ust) - alt; if (w < 160 || h < 90) return;
  const z = Math.min(w / W, h / H, 1.5); k._g = { z, x: sol + (w - W * z) / 2, y: (tel ? 4 : ust) + (h - H * z) / 2 }; k._elle = true; k._ypG = JSON.stringify(k._g); hrUygula(k);
}
function ypPanelYenile() { const k = HR.dmKok, p = k && k.querySelector('.hx-panel'); if (p && !p.hidden && p.dataset.tur === 'yp') { const o = q => { const e = p.querySelector(q); return e ? e.scrollLeft : 0; }, x = o('.yp-ayr'); p.innerHTML = ypPanel(); const e = p.querySelector('.yp-ayr'); if (e) e.scrollLeft = x; ypYerlestir(k); } }
document.addEventListener('click', e => {
  if (!e.target.closest) return; const k = HR.dmKok; if (k && k._mod === 'yp' && e.target.closest('.hx-panel [data-hx="kapat"]')) { k._mod = ''; if (k._ypG === JSON.stringify(k._g)) { k._g = null; hrUygula(k); } setTimeout(() => hxCiz(k), 0); return; }
  const b = e.target.closest('[data-yp]'); if (!b) return; const a = b.dataset.yp, v = b.dataset.v;
  if (a === 'ac') { if (v) YP.arac = v; ypAc(); return; } if (a === 'yeni') { SH.hedef = undefined; shYeniBos(); ypAc(); return; } if (!k) return;
  if (a === 'geri') { gaGeriAl(); ypPanelYenile(); return; } if (a === 'esya') { if (!HX.esyaTur) HX.esyaTur = 'kutu'; k._mod = 'esya'; hxPanelYaz(k, 'esya', hxEsyaPanel(k)); hxCiz(k); return; }
  if (YP.arac === 'sec' && YP.sec && /^(renk|dv|ust)$/.test(a)) ypSecAyar(a, v); else if (a === 'secSil') ypSecSil(); else if (a === 'ust' || a === 'sn') YP[a] = v; else if (a === 'ara') YP.ara = +v; else if (a === 'ip') YP.ip = b.getAttribute('aria-expanded') !== 'true'; else if (a === 'kart') YP.kart = YP.kart === v ? '' : v;
  else if (a === 'arac') { YP.kart = v === 'zemin' && YP.arac !== 'zemin' ? 'renk' : ''; YP.arac = v; YP.sec = null; } else if (a === 'renk') YP[YP.arac === 'zemin' ? 'z' : 'oz'] = v; else if (a === 'sekil') YP.sekil = v; else if (a === 'boy') YP.boy = +v; else if (a === 'dv') YP.dv = v; else if (a === 'duz') YP.duz = !!v; else if (a === 'ser') { YP.ser = !!v; if (v && YP.sekil === 'serbest') YP.sekil = 'elle'; if (!v && YP.boy < 1) YP.boy = 1; }
  else { const Y = ypAl(); if (!Y) return;
    if (a === 'hepDv') { Y.dv = YP.dv; Object.keys(Y.e).forEach(q => { Y.e[q] = ypDvKoy(Y.e[q], 0); }); Y.d.concat(Y.s).forEach(q => { if (q.dv) q.dv = YP.dv; }); ypYaz(Y); }
    else if (a === 'kapla') { Y.t = YP.z; Y.z.forEach((s, y) => s.forEach((c, x) => { if (Y.o[y][x] === '0') s[x] = '.'; })); Y.s = Y.s.filter(q => q.ic || !/[zh]/.test(q.t)); ypYaz(Y); }
    else if (a === 'temizle') { if (!confirm('Çizdiğiniz zemin, oda ve duvarlar silinsin mi? (Jetonlar ve eşyalar kalır.)')) return; const N = ypBos(Y.W, Y.H, Y.t); N.dv = Y.dv; ypYaz(N); }
    else if (a === 'boyut') { const [W, Hh] = ['W', 'H'].map(q => Math.max(6, Math.min(60, Math.round(+k.querySelector(`[data-yp-boyut="${q}"]`).value) || Y[q]))); if (W === Y.W && Hh === Y.H) return; const N = ypBos(W, Hh, Y.t); N.dv = Y.dv; for (let y = 0; y < Math.min(Hh, Y.H); y++) for (let x = 0; x < Math.min(W, Y.W); x++) { N.z[y][x] = Y.z[y][x]; N.o[y][x] = Y.o[y][x]; } Object.keys(Y.e).forEach(q => { const u = ypUc(q); if (u[2] <= W && u[3] <= Hh) N.e[q] = Y.e[q]; }); N.d = Y.d.filter(c => c.x + c.r <= W && c.y + c.r <= Hh); N.s = Y.s.filter(q => { const b = ypKutu(q); return b[0] < W && b[1] < Hh; }); N.g = Y.g.filter(q => q.x1 < W && q.y1 < Hh); N.o.forEach((s, y) => s.forEach((o, x) => { if (o !== '0') ypKenar(x, y).forEach(([q, p, r]) => { if (!ypIc(N, p, r) && !N.e[q]) N.e[q] = 1 + ypStil(); }); })); ypYaz(N, null, true); }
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
  let en = null, eu = pay; for (const g of Y.g) if (dvUzaklik(u, v, g) < 0.35) return { g };
  ypParca(Y).duvar.forEach(d => { if (!/[okd]/.test(d[6])) return; const s = { x1: d[0], y1: d[1], x2: d[2], y2: d[3] }, f = dvUzaklik(u, v, s); if (f < eu) { eu = f; en = { f: d }; } }); Y.d.forEach(c => { const f = Math.abs(Math.hypot(u - c.x, v - c.y) - c.r); if (f < eu) { eu = f; en = { c, a: Math.atan2(v - c.y, u - c.x) }; } }); if (en && en.c) return en;
  const x = Math.floor(u), y = Math.floor(v); for (let q = y - 1; q <= y + 1; q++) for (let p = x - 1; p <= x + 1; p++) ypKenar(p, q).forEach(([a]) => { if (!Y.e[a]) return; const [x1, y1, x2, y2] = ypUc(a), f = dvUzaklik(u, v, { x1, y1, x2, y2 }); if (f < eu - 1e-6) { eu = f; en = { e: a }; } }); return en;
}
/* basıp bırakınca f(ev), duvar boyunca sürükleyince f(ev, yol) */
function ypYolda(k, e, nk, h, f) {
  const d = k._d, ox = +d.ox || 0, oy = +d.oy || 0, P = [nk(e)], sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), [W, Hh] = hrSahneBoyut(d); let uz = 0; YP.bas = true; sv.setAttribute('class', 'yp-on iz'); sv.setAttribute('width', W); sv.setAttribute('height', Hh); sv.setAttribute('viewBox', `0 0 ${W} ${Hh}`); k.querySelector('.hr-odano').insertAdjacentElement('afterend', sv);
  const hareket = ev => { if (ev.pointerId !== e.pointerId) return; const q = nk(ev), s = P[P.length - 1]; if (Math.hypot(q[0] - s[0], q[1] - s[1]) < 0.1) return; P.push(q); uz = Math.max(uz, Math.hypot(q[0] - P[0][0], q[1] - P[0][1])); if (uz > 0.7) sv.innerHTML = `<path class="cizgi" style="stroke-width:${h * 0.35}px" d="M${P.map(p => `${ox + p[0] * h} ${oy + p[1] * h}`).join('L')}"/>`; };
  const bit = ev => { if (ev.pointerId !== e.pointerId) return; removeEventListener('pointermove', hareket); removeEventListener('pointerup', bit); removeEventListener('pointercancel', bit); sv.remove(); YP.bas = false; if (ev.type === 'pointerup') f(ev, uz > 0.7 ? P : null); };
  addEventListener('pointermove', hareket); addEventListener('pointerup', bit); addEventListener('pointercancel', bit);
}
/* serbest: kareye bağlı kalmadan zemin izi, oda, koridor, duvar ve silgi */
function ypSerbest(k, e, Y, nk, h) {
  const A = YP.arac, pt = ev => { const [u, v] = nk(ev); return [ypYuv(Math.max(0, Math.min(Y.W, u))), ypYuv(Math.max(0, Math.min(Y.H, v)))]; }, b0 = pt(e), d = k._d, ox = +d.ox || 0, oy = +d.oy || 0, el = A !== 'oda' && !(A === 'duvar' && YP.duz) || YP.sekil === 'elle' && A === 'oda'; let P = [b0], uz = 0, iz = null; YP.bas = true;
  const D = A === 'duvar' ? (p => p.duvar.concat(p.cam, p.kapi))(ypParca(Y)) : [], yapis = q => { let en = q, eu = 0.3; D.forEach(([x1, y1, x2, y2]) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((q[0] - x1) * dx + (q[1] - y1) * dy) / (dx * dx + dy * dy || 1))), X = x1 + t * dx, Z = y1 + t * dy, f = Math.hypot(X - q[0], Z - q[1]); if (f < eu) { eu = f; en = [ypYuv(X), ypYuv(Z)]; } }); return en; };
  if (A === 'zemin') { iz = Object.assign({ t: 'z', z: YP.z, w: YP.boy, p: P }, ypOdada(Y, Math.min(Y.W - 0.01, b0[0]), Math.min(Y.H - 0.01, b0[1])) ? { ic: 1 } : {}); Y.s.push(iz); }
  const canli = L => { const p = YP.boy / 2 + 0.3, X = L.map(q => q[0]), Z = L.map(q => q[1]); ypCanli(Y, [Math.floor(Math.min(...X) - p), Math.floor(Math.min(...Z) - p), Math.ceil(Math.max(...X) + p), Math.ceil(Math.max(...Z) + p)]); };
  const sekil = ([x1, y1]) => {
    const [x0, y0] = b0, x = Math.min(x0, x1), y = Math.min(y0, y1), w = Math.abs(x1 - x0), q = Math.abs(y1 - y0), X = [x, x + w], Z = [y, y + q]; if (w < 0.6 || q < 0.6) return [b0];
    if (YP.sekil === 'daire') return Array.from({ length: 36 }, (_, i) => [x + w / 2 + w / 2 * Math.cos(i * Math.PI / 18), y + q / 2 + q / 2 * Math.sin(i * Math.PI / 18)].map(ypYuv));
    if (YP.sekil === 'L') { const kx = x1 >= x0 ? 0 : 1, ky = y1 >= y0 ? 1 : 0, a = X[kx], b = X[1 - kx], c = Z[1 - ky], f = Z[ky], mx = (a + b) / 2, my = (c + f) / 2; return [[a, c], [mx, c], [mx, my], [b, my], [b, f], [a, f]].map(p => p.map(ypYuv)); }
    if (YP.sekil === 'arti') { const a = w / 3, b = q / 3; return [[x + a, y], [x + 2 * a, y], [x + 2 * a, y + b], [x + w, y + b], [x + w, y + 2 * b], [x + 2 * a, y + 2 * b], [x + 2 * a, y + q], [x + a, y + q], [x + a, y + 2 * b], [x, y + 2 * b], [x, y + b], [x + a, y + b]].map(p => p.map(ypYuv)); }
    return [[x, y], [x + w, y], [x + w, y + q], [x, y + q]].map(p => p.map(ypYuv));
  };
  const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), [W, Hh] = hrSahneBoyut(d); sv.setAttribute('class', 'yp-on iz' + (A === 'sil' ? ' sil' : '')); sv.setAttribute('width', W); sv.setAttribute('height', Hh); sv.setAttribute('viewBox', `0 0 ${W} ${Hh}`); k.querySelector('.hr-odano').insertAdjacentElement('afterend', sv);
  const goster = () => { if (A === 'zemin') return; const yol = 'M' + P.map(q => `${ox + q[0] * h} ${oy + q[1] * h}`).join('L'); sv.innerHTML = A === 'oda' ? `<path d="${yol}z"/>` : `<path class="cizgi" style="stroke-width:${A === 'duvar' ? 7 : YP.boy * h}px" d="${yol}${P.length === 1 ? 'h.1' : ''}"/>`; };
  const ekle = ev => { const q = pt(ev), s = P[P.length - 1]; uz = Math.max(uz, Math.hypot(q[0] - b0[0], q[1] - b0[1])); if (!el) { P = A === 'duvar' ? [b0, q] : sekil(q); goster(); return; } if (P.length > 3000 || Math.hypot(q[0] - s[0], q[1] - s[1]) < 0.08) return; P.push(q); if (iz) canli([s, q]); else goster(); };
  if (iz) canli([b0]); else goster();
  const hareket = ev => { if (ev.pointerId === e.pointerId) ekle(ev); }, bit = ev => {
    if (ev.pointerId !== e.pointerId) return; removeEventListener('pointermove', hareket); removeEventListener('pointerup', bit); removeEventListener('pointercancel', bit); sv.remove(); YP.bas = false;
    if (ev.type === 'pointercancel') { if (iz) { YP.tam = false; ypCanli(ypAl()); ypSirala(); } return; }
    const sade = pay => dvSadelestir(P, pay);
    if (iz) { iz.p = P.length > 2 ? sade(0.03) : P; }
    else if (A === 'koridor') { if (uz < 0.6) { gaBilgi('Koridoru sürükleyerek çizin.'); return; } const p = P.length > 2 ? sade(0.08) : P; Y.s.push({ t: 'k', z: YP.oz, w: Math.max(1, YP.boy), p, dv: YP.dv }); ypGecis(Y, p, 'eoc'); }
    else if (A === 'oda') { const p = el && P.length > 3 ? dvSadelestir([...P, b0], 0.05).slice(0, -1) : P; let al = 0; p.forEach((q, i) => { const n = p[(i + 1) % p.length]; al += q[0] * n[1] - n[0] * q[1]; }); if (p.length < 3 || Math.abs(al) < 1) { gaBilgi(el ? 'Odanın çevresini elle dolanın; çizgi kendiliğinden kapanır.' : 'Odayı köşeden köşeye sürükleyin.'); return; } ypOdaEkle(Y, 'o', { t: 'o', z: YP.oz, p, dv: YP.dv }); }
    else if (A === 'duvar') { if (uz < 0.25) { if (!ypStilVer(Y, Math.min(Y.W - 0.01, b0[0]), Math.min(Y.H - 0.01, b0[1]))) { gaBilgi('Duvar için sürükleyin; görünüm değiştirmek için duvara ya da odanın içine tıklayın.'); return; } } else { let p = P.length > 2 ? sade(0.05) : P.slice(); const n = p.length - 1; if (n > 3 && Math.hypot(p[0][0] - p[n][0], p[0][1] - p[n][1]) < 0.4) p[n] = p[0].slice(); else { p[0] = yapis(p[0]); p[n] = yapis(p[n]); } Y.s.push({ t: 'd', p, dv: YP.dv }); } }
    else if (uz < 0.2) ypTikSil(Y, Math.min(Y.W - 0.01, b0[0]), Math.min(Y.H - 0.01, b0[1])); else if (YP.sn !== 'hep') { const p = sade(0.03); (YP.sn === 'duvar' ? ypDuvarSil : ypZeminSil)(Y, (x, y, w) => ypIz(p, x, y) < YP.boy / 2 + (w || 0)); } else ypSilgi(Y, sade(0.03), YP.boy / 2);
    ypYaz(Y);
  };
  addEventListener('pointermove', hareket); addEventListener('pointerup', bit); addEventListener('pointercancel', bit); return true;
}
{ const _hb = hxBas; hxBas = function (k, e) { // eslint-disable-line no-func-assign
  if (k._mod !== 'yp' || !hxDmMi(k) || !k._g || !k._d || (e.target.closest && e.target.closest('.hx-arac, .hx-panel, .hv-rozet, .hr-zoom, .hr-esya-arac, .kt-katlar, .kt-serit'))) return _hb.apply(this, arguments);
  if (e.pointerType === 'mouse' && e.button !== 0) return false; let Y = ypAl(); if (!Y) return false; e.preventDefault();
  const d = k._d, h = Math.max(10, +d.hucre || 50), nk = ev => { const [px, py] = hrSahneNokta(k, ev); return [(px - (+d.ox || 0)) / h, (py - (+d.oy || 0)) / h]; }, sin = (n, u) => Math.max(0, Math.min(u - 1, Math.floor(n))), hc = ev => { const [u, v] = nk(ev); return [sin(u, Y.W), sin(v, Y.H)]; }, A = YP.arac; if (YP.kart) { YP.kart = ''; ypPanelYenile(); }
  if (A === 'sec') { const s = ypSecBas(k, e, Y, nk, h); return s === null ? (e.target.closest('.hr-jeton, .hr-esya') ? true : _hb.apply(this, arguments)) : s; }
  if (A === 'kapi' || A === 'pencere') { ypYolda(k, e, nk, h, (ev, yol) => { const n = A === 'kapi' ? 2 : 3; if (yol) { if (!ypDiz(Y, yol, n)) { gaBilgi('Duvarın üstünden, duvar boyunca sürükleyin.'); return; } ypYaz(Y); return; } const [u, v] = nk(ev), D = ypYakinDuvar(Y, u, v, 0.5); if (!D) { gaBilgi(`Duvarın üstüne tıklayın; önce ⬜ ile oda ya da 🧱 ile duvar çizin.`); return; } const iz = (...q) => { Y.g.push(ypDuvardaKapi(q, u, v, n)); };
      if (D.g) { if (D.g.t === n) Y.g = Y.g.filter(g => g !== D.g); else D.g.t = n; } else if (D.f) iz(...D.f); else if (D.e) { const t = Y.e[D.e] % 10; if (YP.ser && t === 1) iz(...ypUc(D.e)); else Y.e[D.e] += (t === n ? 1 : n) - t; } else { const q = ypDaireKapi(D.c, D.a); if (!q) (D.c.k = D.c.k || []).push([D.a, n]); else if (q[1] === n) D.c.k = D.c.k.filter(z => z !== q); else q[1] = n; } ypYaz(Y); }); return true; }
  if (YP.ser) return ypSerbest(k, e, Y, nk, h);
  const [u0, v0] = nk(e), [x0, y0] = hc(e); let son = [x0, y0], P = [[x0, y0]], L = [], c = null, oynadi = false; YP.bas = true;
  const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), [W, Hh] = hrSahneBoyut(d); sv.setAttribute('class', 'yp-on' + (A === 'sil' ? ' sil' : '')); sv.setAttribute('width', W); sv.setAttribute('height', Hh); sv.setAttribute('viewBox', `0 0 ${W} ${Hh}`); k.querySelector('.hr-odano').insertAdjacentElement('afterend', sv);
  const ox = +d.ox || 0, oy = +d.oy || 0, goster = () => { sv.innerHTML = c ? `<circle cx="${ox + c.x * h}" cy="${oy + c.y * h}" r="${c.r * h}"/>` : A === 'duvar' ? (L.length ? `<line x1="${ox + L[0] * h}" y1="${oy + L[1] * h}" x2="${ox + L[2] * h}" y2="${oy + L[3] * h}"/>` : '') : `<path d="${L.map(([x, y]) => `M${ox + x * h} ${oy + y * h}h${h}v${h}h${-h}z`).join('')}"/>`; };
  const surekli = A === 'zemin' || A === 'koridor' || (A === 'oda' && YP.sekil === 'serbest'), S = new Set(), ekle = C => C.forEach(q => { if (ypIc(Y, q[0], q[1]) && !S.has(q.join())) { S.add(q.join()); L.push(q); } });
  const cur = {}, boya = C => { let b = [99, 99, 0, 0]; const say = (x1, y1, x2, y2) => { b = [Math.min(b[0], x1), Math.min(b[1], y1), Math.max(b[2], x2), Math.max(b[3], y2)]; }; C.forEach(([x, y]) => { if (!ypIc(Y, x, y)) return; const cx = x + 0.5, cy = y + 0.5, q = ypDaire(Y, cx, cy); say(x, y, x + 1, y + 1); if (q) { q.z = YP.z; say(Math.floor(q.x - q.r), Math.floor(q.y - q.r), Math.ceil(q.x + q.r), Math.ceil(q.y + q.r)); return; }
    const B = ypBolge(Y, cx, cy, 'ok'), oda = B || Y.o[y][x] !== '0'; if (!B) Y.z[y][x] = YP.z === Y.t && Y.o[y][x] === '0' ? '.' : YP.z;
    /* serbest çizimin üstüne boyanan kare ayrıca en üste konur */
    Y.s = Y.s.filter(z => { if (z.t !== 'h' || z === cur[1] || z === cur[0]) return true; z.c = z.c.filter(p => p[0] !== x || p[1] !== y); return z.c.length; });
    if (!B && !Y.s.some(z => z.t === 'z' && ypIz(z.p, cx, cy) < z.w / 2 + 0.75)) return; const n = oda ? 1 : 0; if (!cur[n]) { cur[n] = Object.assign({ t: 'h', z: YP.z, c: [] }, n ? { ic: 1 } : {}); Y.s.push(cur[n]); } if (!cur[n].c.some(p => p[0] === x && p[1] === y)) cur[n].c.push([x, y]); }); if (b[2]) ypCanli(Y, b); };
  const adim = (x, y) => { if (A === 'zemin') boya(ypFirca(x, y)); else ekle(A === 'koridor' ? [[x, y]] : ypFirca(x, y)); };
  const ilerle = ([x, y]) => { let [a, b] = son; while (a !== x || b !== y) { if (Math.abs(x - a) >= Math.abs(y - b)) a += Math.sign(x - a); else b += Math.sign(y - b); P.push([a, b]); adim(a, b); } son = [x, y]; };
  const sekil = ev => {
    if (surekli) { ilerle(hc(ev)); if (A !== 'zemin') goster(); return; }
    if (A === 'duvar') { const [u, v] = nk(ev), a = [Math.round(u0), Math.round(v0)], b = [Math.max(0, Math.min(Y.W, Math.round(u))), Math.max(0, Math.min(Y.H, Math.round(v)))], yat = Math.abs(u - u0) >= Math.abs(v - v0), i = yat ? 0 : 1, uz = yat ? u - u0 : v - v0, en = i ? Y.H : Y.W; if (a[i] === b[i] && Math.abs(uz) > 0.3) { if (uz > 0 ? a[i] < en : !a[i]) b[i] = a[i] + 1; else b[i] = a[i] - 1; } L = yat ? (a[0] === b[0] ? [] : [...a, b[0], a[1]]) : a[1] === b[1] ? [] : [...a, a[0], b[1]]; goster(); return; }
    const [x1, y1] = hc(ev); if (x1 !== x0 || y1 !== y0) oynadi = true;
    if (A === 'oda' && YP.sekil === 'daire') { const n = Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) + 1; c = n < 2 ? null : { x: (x1 >= x0 ? x0 : x0 + 1 - n) + n / 2, y: (y1 >= y0 ? y0 : y0 + 1 - n) + n / 2, r: n / 2, z: YP.oz, k: [], dv: YP.dv }; L = c ? [] : [[x0, y0]]; }
    else L = A === 'sil' ? ypHucreler.call(null, x0, y0, x1, y1) : ypHucreler(x0, y0, x1, y1); goster();
  };
  if (A === 'sil') { const s = YP.sekil; YP._s = s; YP.sekil = 'kutu'; } // silme alanı her zaman kutudur
  if (surekli) { adim(x0, y0); if (A !== 'zemin') goster(); } else if (A !== 'duvar') sekil(e);
  const hareket = ev => { if (ev.pointerId === e.pointerId) sekil(ev); }, bit = ev => {
    if (ev.pointerId !== e.pointerId) return; removeEventListener('pointermove', hareket); removeEventListener('pointerup', bit); removeEventListener('pointercancel', bit); sv.remove(); YP.bas = false; if (A === 'sil') YP.sekil = YP._s;
    if (ev.type === 'pointercancel') { if (A === 'zemin') { YP.tam = false; ypCanli(ypAl()); ypSirala(); } return; }
    if (A === 'zemin') { ypYaz(Y, [0, 0, 0, 0]); return; }
    if (A === 'koridor') { if (P.length < 2) { gaBilgi('Koridoru sürükleyerek çizin.'); return; } ypKoridor(Y, P, YP.oz); }
    else if (A === 'oda') { if (c) { Y.d = Y.d.filter(q => !(q.x === c.x && q.y === c.y && q.r <= c.r)); ypOdaEkle(Y, 'c', c); } else if (YP.sekil === 'daire') { gaBilgi('Yuvarlak oda en az 2×2 kare olmalı: köşeden köşeye sürükleyin.'); return; } else ypOdaEkle(Y, 'e', { L, z: YP.oz }); }
    else if (A === 'duvar') { const st = ypStil(), koy = a => { Y.e[a] = 100 + (Y.e[a] % 10 || 1) + st; }; if (!L.length) { if (!ypStilVer(Y, u0, v0)) { gaBilgi('Duvar için sürükleyin; görünüm değiştirmek için duvara ya da odanın içine tıklayın.'); return; } ypYaz(Y); return; } const [a, b, p, q] = L; if (b === q) for (let x = Math.min(a, p); x < Math.max(a, p); x++) koy(`${x},${b},h`); else for (let y = Math.min(b, q); y < Math.max(b, q); y++) koy(`${a},${y},v`); }
    else if (A === 'sil') { if (!oynadi) ypTikSil(Y, Math.min(Y.W - 0.01, Math.max(0, u0)), Math.min(Y.H - 0.01, Math.max(0, v0))); else if (YP.sn !== 'hep') { const [x1, y1] = hc(ev), a = Math.min(x0, x1), b = Math.min(y0, y1), p = Math.max(x0, x1) + 1, q = Math.max(y0, y1) + 1; (YP.sn === 'duvar' ? ypDuvarSil : ypZeminSil)(Y, (u, v) => u > a && v > b && u < p && v < q); } else { const [x1, y1] = hc(ev); ypSil(Y, Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) + 1, Math.abs(y1 - y0) + 1); } }
    ypYaz(Y);
  };
  addEventListener('pointermove', hareket); addEventListener('pointerup', bit); addEventListener('pointercancel', bit); return true;
}; }
{ const _x = hxCiz; hxCiz = function (k) { const r = _x.apply(this, arguments); if (hxDmMi(k)) { k.classList.toggle('yp-boya', k._mod === 'yp'); k.classList.toggle('alt-acik', !!k._alt && !!k.querySelector('.hx-alt')); try { ypDenetle(); } catch (e) { console.error(e); } } return r; }; } // eslint-disable-line no-func-assign
