/* =====================================================================
   Katlar ve canlı harita (DM ve oyuncu sayfası ortak)
   1) üst üste katlar: H.altKat = { s: alttaki sahne, dx, dy, ft } (üst kare = alt kare + dx,dy), H.bosluk = zemini olmayan kareler
      (sıkıştırılmış, hsSar). Boşluktan alt kat ve oradakiler görünür; aşağıdan da kenardakiler ve uçanlar görülür.
   2) yükseklik: H.yuksek[jeton] = ft (anahtar varsa havada). Mesafe yüksekliği de sayar; uçan katlar arasında geçer, düşen hasar alır.
   3) üst görseller (çatı, ağaç tepesi): H.ustler; altına giren oyuncuya açılır.
   4) iç mekân: H.ic (sıkıştırılmış kareler); yağmur ve kar buraya yağmaz.
   5) tetiklenen işaretler (tuzak, alev, ağ…), jeton halkası, ekran etkileri.
   Oyuncuya yalnızca görebildiği kareler ve jetonlar gider.
   ===================================================================== */
'use strict';

const KT_DM = typeof dm !== 'undefined';
const KT = { coz: new Map(), gor: new Map(), isikli: new Map(), don: null, uyari: [], ne: 'bosluk', hayalet: false, sec: '', ist: null, parca: null, maske: new Map() };
const ktSay = (v, a, b, o) => { v = Math.round(+v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : o; };
const ktCoz = t => { if (!t) return KT_BOS; let S = KT.coz.get(t); if (!S) { S = hsCoz(t); if (KT.coz.size > 60) KT.coz.clear(); KT.coz.set(t, S); } return S; };
const KT_BOS = new Set();
const ktKaplar = (S, x, y, b) => { if (!S.size) return false; return agKare(x, y, Math.max(1, b || 1), agT()).every(c => S.has(c[1] * 1000 + c[0])); };
/* yükseklik sınırı: d.yt = [alt, ust] ft (null: sınırsız) · göz bu aralıktaysa duvar görüşü keser, beden değiyorsa geçişi */
const ktDuvarda = (d, e) => { if (!d.yt) return true; e = e == null ? 5 : e; return (d.yt[0] == null || e >= d.yt[0]) && (d.yt[1] == null || e < d.yt[1]); };
const ktGovde = (d, z, b) => { if (!d.yt) return true; z = +z || 0; return (d.yt[1] == null || z < d.yt[1]) && (d.yt[0] == null || z + 5 * Math.max(1, b || 1) > d.yt[0]); };
const ktYtYaz = y => (y[0] == null ? `${y[1]} ft'e kadar` : y[1] == null ? `${y[0]} ft'ten yukarısı` : `${y[0]}–${y[1]} ft arası`);
const ktFt = z => `${Math.abs(z)} ft`;

/* duvar panelindeki yükseklik bölümü yeniden çizimde açık kalsın */
if (typeof DVC !== 'undefined') document.addEventListener('toggle', e => { const s = e.target.querySelector && e.target.querySelector(':scope > [data-dv-ytac]'); if (s && s.isConnected) DVC.ytAc = e.target.open; }, true);
/* resmin saydam noktaları (küçültülmüş); saydam yer yok denecek kadar azsa null */
function ktAlfa(im) {
  const o = Math.min(1, 320 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * o)); c.height = Math.max(1, Math.round(im.height * o));
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height); const D = g.getImageData(0, 0, c.width, c.height).data, S = new Set(); for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (D[(y * c.width + x) * 4 + 3] < 60) S.add(y * 1000 + x);
  return S.size > c.width * c.height * 0.004 ? { w: c.width, h: c.height, d: hsSar(S) } : null;
}

/* ======================= mesafe: yükseklik de sayılır ======================= */
{
  const dikey = (a, b) => { const za = +a.z || 0, zb = +b.z || 0; if (za === zb) return 0; return Math.max(0, za > zb ? za - zb - (Math.max(1, b.boy || 1) - 1) * 5 : zb - za - (Math.max(1, a.boy || 1) - 1) * 5); };
  const _mz = mzMesafe; mzMesafe = function (a, b) { return Math.max(_mz(a, b), dikey(a, b)); };
  if (typeof tpYakin === 'function') { const _ty = tpYakin; tpYakin = function (a, b, erim) { return dikey(a, b) <= Math.max(5, erim || 5) && _ty(a, b, erim); }; }
}
/* alan şablonu: merkezin yüksekliği; boşluğun üstüne konan alan alt katta patlar */
function ktSablonZ(S, d, kay, hucre) {
  if (kay && (S.kendi || !hucre)) return +kay.z || 0;
  const A = hucre && d.kt && d.kt.altlar; if (!A || !A.length) return 0; const n = hucre[1] * 1000 + hucre[0]; let z = 0;
  A.forEach(a => { if (ktCoz(a.b).has(n)) z = a.z; }); return z;
}
function ktAlanda(j, z, S, uz, h) { const dz = Math.abs((+j.z || 0) - z); if (!dz) return true; const R = +S.ft || 0; return S.sekil === 'daire' ? Math.hypot(uz / h * 5, dz) <= R + 2.5 : dz <= R; }

/* ======================= DM: kat bağları ======================= */
function ktHar(id) { if (id === (dm.sahneAktif || '')) return SH.icinde ? SH.ana.h : dm.harita; const s = shListe().find(x => x.id === id); return (s && s.h) || null; }
const ktAltVar = H => !!(H && H.altKat && H.altKat.s && shListe().some(s => s.id === H.altKat.s) && agT(ktHar(H.altKat.s) || {}) === agT(H));
/* bağlı katlar, yukarıdan aşağıya: { id, x, y, z, H }; bu katın karesi = o katın karesi + (x, y) */
function ktKatlar(bu) {
  const M = new Map(); if (!KT_DM || !bu) return []; const L = shListe(); M.set(bu, { id: bu, x: 0, y: 0, z: 0, H: ktHar(bu) }); const Q = [bu];
  while (Q.length) {
    const a = Q.shift(), A = M.get(a), k = A.H && A.H.altKat;
    if (ktAltVar(A.H) && !M.has(k.s)) { M.set(k.s, { id: k.s, x: A.x + (k.dx || 0), y: A.y + (k.dy || 0), z: A.z - (k.ft || 10), H: ktHar(k.s) }); Q.push(k.s); }
    L.forEach(u => { if (M.has(u.id)) return; const h = ktHar(u.id), q = h && h.altKat; if (q && q.s === a && agT(h) === agT(A.H)) { M.set(u.id, { id: u.id, x: A.x - (q.dx || 0), y: A.y - (q.dy || 0), z: A.z + (q.ft || 10), H: h }); Q.push(u.id); } });
  }
  return [...M.values()].filter(k => k.H).sort((a, b) => b.z - a.z).map(k => { const [ux, uy] = agKay(k.x, k.y, agT(k.H)); return Object.assign(k, { bos: ktCoz(k.H.bosluk), ux, uy }); });
}
/* başka kattaki jetonlar o katın verisiyle okunur; sis ve kayıt durumu bozulmaz */
function ktSahnede(id, f) {
  const s = shListe().find(x => x.id === id); if (!s) return null; if (id === shBu()) return f();
  const sak = { arr: HS.arr, set: HS.set, gorA: HS.gorA, gorM: HS.gorM, don: HS.don, gs: HS.gs, goz: HS.goz, sonKonum: HS.sonKonum }, kay = SH.kaydet, yen = SH.yenile; let r = null;
  shSahneIle(s, () => { HS.don = null; HS.gorM = null; HS.gs = null; try { r = f(); } finally { SH.kaydet = kay; SH.yenile = yen; } });
  Object.assign(HS, sak); return r;
}
function ktEvi(j, id) {
  if (j.bekle || j.npc) return true; if (j.oyuncu || j.yoldas) return (shKisiId(hsKimlik(j)) || dm.sahneYayin || dm.sahneAktif || '') === id;
  const x = dm.ini.liste.find(z => z.ad === j.ad && !z.kid); return ((x && x.kat) || dm.sahneAktif || '') === id;
}
function ktJeton(id) {
  if (KT.don && KT.don.has(id)) return KT.don.get(id);
  const L = ktSahnede(id, () => { const H = hrDm(), K = H.konum; H.konum = Object.assign({}, K); try { return hrDmJetonlar().filter(j => K[j.ad] && ktEvi(j, id)); } finally { H.konum = K; } }) || [];
  if (KT.don) KT.don.set(id, L); return L;
}
function ktDonuk(f) { if (KT.don) return f(); KT.don = new Map(); try { return f(); } finally { KT.don = null; } }

/* ======================= DM: katlar arası görüş ======================= */
function ktEngel(k) {
  if (k._D) return k._D; const H = k.H;
  k._D = (H.duvarlar || []).filter(d => !(d.k && d.a) && !['gorunmez', 'pencere', 'agac'].includes(d.t)); k._o = H.zindan || (H.isaretler || []).some(m => m.t === 'gkapi' && m.gizli) ? hsOpak(H) : null; return k._D;
}
/* (x0,y0)→(x1,y1) o katta duvarsız mı (bu katın koordinatı) */
function ktAcik(k, x0, y0, x1, y1, z0, z1) {
  const D = ktEngel(k), T = agT(k.H), a = x0 - k.ux, b = y0 - k.uy, c = x1 - k.ux, e = y1 - k.uy;
  for (const d of D) if (hsKesisir(a, b, c, e, d.x1, d.y1, d.x2, d.y2) && !(d.t === 'tekyon' && ktTekAcik(d, a, b)) && !(d.yt && z0 != null && !ktDuvarda(d, ktKesim(d, a, b, c, e, z0, z1) - k.z))) return false;
  if (k._o) { const n = Math.ceil(Math.max(Math.abs(c - a), Math.abs(e - b)) * 3); for (let i = 0; i < n; i++) { const [X, Y] = agH(a + (c - a) * i / n, b + (e - b) * i / n, T); if (X >= 0 && Y >= 0 && k._o(Y * 1000 + X)) return false; } }
  return true;
}
/* bakışın duvarı kestiği yerdeki yükseklik */
function ktKesim(d, a, b, c, e, z0, z1) { const ex = d.x2 - d.x1, ey = d.y2 - d.y1, p = (c - a) * ey - (e - b) * ex; return p ? z0 + (z1 - z0) * (((d.x1 - a) * ey - (d.y1 - b) * ex) / p) : z0; }
/* tek yönlü duvar: çizildiği yönün sağından bakana saydam */
function ktTekAcik(d, x, y) { return (d.x2 - d.x1) * (y - d.y1) - (d.y2 - d.y1) * (x - d.x1) > 0; }
/* göz (vx,vy,vz) → hedef (tx,ty,tz): aradaki her zeminde boşluktan mı geçiyor */
function ktHat(K, vx, vy, vz, tx, ty, tz) {
  const asagi = vz > tz, P = K.filter(p => p.z > Math.min(vz, tz) && p.z < Math.max(vz, tz)); if (!asagi) P.reverse();
  let x0 = vx, y0 = vy, z0 = vz, son = null;
  for (const p of P) {
    const t = (vz - p.z) / (vz - tz), x = vx + (tx - vx) * t, y = vy + (ty - vy) * t; if (!p.bos.has(agNo(x - p.ux, y - p.uy, agT(p.H)))) return false;
    if (!ktAcik(asagi ? p : K[K.indexOf(p) + 1], x0, y0, x, y, z0, p.z)) return false; x0 = x; y0 = y; z0 = p.z; son = p;
  }
  return !son || ktAcik(asagi ? K[K.indexOf(son) + 1] : son, x0, y0, x0 + (tx - x0) * 0.985, y0 + (ty - y0) * 0.985, z0, tz);
}
/* bakanın gözleri: kendi karesi; boşluğun kenarındaysa eğilip bakabildiği kareler */
function ktGoz(K, j) {
  const k0 = K.find(p => p.z === 0);
  const b = Math.max(1, j.boy || 1), z = (+j.z || 0) + 5, T = k0 ? agT(k0.H) : '', o = agOrta(j, T), L = [[o[0], o[1], z]], k = k0; if (!k || !k.bos.size) return L;
  if (T) { const S = new Set(); agKare(j.x, j.y, b, T).forEach(c => agKomsu(c[0], c[1], T).forEach(q => { const n = q[1] * 1000 + q[0]; if (q[0] < 0 || q[1] < 0 || S.has(n) || !k.bos.has(n)) return; S.add(n); const m = agM(q[0], q[1], T); if (ktAcik(k, o[0], o[1], m[0], m[1], z, z)) L.push([m[0], m[1], z]); })); return L; }
  for (const [a, c] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const x = a < 0 ? j.x - 1 : a > 0 ? j.x + b : j.x + Math.floor(b / 2), y = c < 0 ? j.y - 1 : c > 0 ? j.y + b : j.y + Math.floor(b / 2); if (k.bos.has(y * 1000 + x) && ktAcik(k, L[0][0], L[0][1], x + 0.5, y + 0.5, z, z)) L.push([x + 0.5, y + 0.5, z]); }
  return L;
}
function ktImza(H) { return [agT(H), H.resimId, H.duvarSurum || 0, (H.duvarlar || []).length, (H.duvarlar || []).filter(d => d.k && d.a).length, H.bosluk || '', H.isikFt, H.zaman && H.zaman.dk].join('~'); }
/* katın kendi ışıklarıyla aydınlanan kareler */
function ktIsikli(k) {
  if (!(k.H.esyalar || []).some(x => x.isik || ISK_VARS[x.t]) && !Object.keys(k.H.jetonIsik || {}).length) return KT_BOS;
  return ktSahnede(k.id, () => {
    const H = hrDm(), I = isListe(H), a = ktImza(H) + I.map(i => [i.x, i.y, i.r, i.aci, i.yon].join()).join(';'), e = KT.isikli.get(k.id); if (e && e.a === a) return e.S;
    const S = new Set(), op = hsOpak(H), T = agT(H); I.forEach(i => { hsLOS(i.x, i.y, i.r, op, new Set(), hsKesici(H, i.x, i.y, i.r)).forEach(n => { const m = agNM(n, T), c = agM(i.x, i.y, T); if (i.aci >= 360 || isKoniIcinde(i, m[0] - c[0], m[1] - c[1])) S.add(n); }); });
    KT.isikli.set(k.id, { a, S }); return S;
  }) || KT_BOS;
}
/* bakanlar şu kareleri / noktaları görüyor mu; L = [[x, y, z, kat]] (kare merkezi) */
function ktGorulen(K, bakan, L, anahtar) {
  const a = [anahtar, K.map(k => k.id + k.x + ',' + k.y + ktImza(k.H)).join('|'), bakan.map(j => [j.ad, j.x, j.y, j.z || 0, j.boy].join()).join(';')].join('#') + '#' + L.length + ':' + L.reduce((s, c) => (s * 31 + c[0] * 7 + c[1] * 13 + c[2]) | 0, 0);
  const I = new Map(), isikli = k => { if (!I.has(k)) I.set(k, ktIsikli(k)); return I.get(k); }; const ic = [...new Set(L.map(c => c[3]))].map(k => isikli(k).size).join(); const e = KT.gor.get(anahtar); if (e && e.a === a + ic) return e.V;
  const G = bakan.map(j => ({ g: ktGoz(K, j), R: new Map(), j }));
  const V = L.map(([x, y, z, k]) => {
    const isk = isikli(k).has(agNo(x - k.ux, y - k.uy, agT(k.H)));
    return G.some(b => { let R = b.R.get(k); if (R === undefined) { R = hsYaricap(k.H, b.j); b.R.set(k, R); } const [vx, vy] = b.g[0]; const u = Math.hypot(x - vx, y - vy, (z - b.g[0][2]) / 5); return u <= (isk ? 30 : R + 0.5) && b.g.some(g => ktHat(K, g[0], g[1], g[2], x, y, z)); });
  });
  if (KT.gor.size > 80) KT.gor.clear(); KT.gor.set(anahtar, { a: a + ic, V }); return V;
}

/* ======================= DM: görünüme katları ekle ======================= */
function ktResim(id) { if (id === (dm.sahneAktif || '')) return SH.icinde ? SH.ana.r : HR.resim; const s = shListe().find(x => x.id === id); return (s && s.g && GR.depo[s.g]) || ''; }
function ktTasinir(j, dmMi) {
  if (dmMi) return Object.assign({}, j);
  const o = { ad: j.ad, x: j.x, y: j.y, boy: j.boy, oyuncu: j.oyuncu, esId: j.esId, sirada: !!j.sirada, dustu: !!j.dustu, durumlar: j.durumlar, can: dm.esCanGoster || j.yoldas ? j.can : null }; if (j.yoldas) Object.assign(o, { yoldas: true, sahip: j.sahip, yi: j.yi }); if (j.npc) o.npc = true;
  const g = j.resim ? hxPaylas(j.resim) : ''; if (g) o.g = g; else if (j.jr) o.jr = j.jr; return o;
}
function ktEkle(d, dmMi) {
  if (!d) return d; const H = hrDm(), bu = shBu(), T0 = agT(H); if (dmMi) ktSaydamTazele(H);
  const Y = H.yuksek || {}, A = H.jetonAura || {}; (d.jetonlar || []).forEach(j => { if (j.ad in Y) { j.z = +Y[j.ad] || 0; j.ucar = true; } if (A[j.ad]) j.aura = A[j.ad]; });
  const kt = {}; if (H.ic) kt.ic = H.ic;
  ktUstVeri(H, d, dmMi);
  const K = ktKatlar(bu);
  if (H.bosluk || K.length > 1) ktDonuk(() => {
    const kisi = dmMi ? '' : hsKisi(H), sis = !dmMi && !!H.sis, hat = sis && hsHat(H), kendi = j => (j.oyuncu || j.yoldas) && (!kisi || hsKimlik(j) === kisi), bakan = hat ? hsBakan(H).map(j => Object.assign({}, j)) : [];
    const b0 = K.find(k => k.z === 0) || { bos: ktCoz(H.bosluk) }; let C = [...b0.bos]; if (sis) C = C.filter(n => hsAcikMi(H, n % 1000, Math.floor(n / 1000), 1));
    if (C.length) { kt.bos = hsSar(new Set(C)); const q = H.alfa && H.alfa.id === H.resimId && ktSaydam(H); if (q && q.size) { const s = C.filter(n => q.has(n)); if (s.length) { const y = ktKomsu(q.yarim, s); y.forEach(n => s.push(n)); kt.sy = hsSar(new Set(s)); if (y.length) kt.yar = hsSar(new Set(y)); } } }
    const alt = [], ust = [], buz = K.findIndex(k => k.z === 0); const jet = (k, j) => Object.assign(ktTasinir(j, dmMi), { x: j.x + k.x, y: j.y + k.y, z: k.z + (+j.z || 0), kat2: k.z < 0 ? 'alt' : 'ust', ucar: j.ucar });
    const kareler = (j, k) => { return agKare(j.x, j.y, Math.max(1, j.boy || 1), T0).map(c => [c[0] + k.x, c[1] + k.y]); };
    /* aşağı doğru: boşluklar üst üste geldikçe daha alttaki kat da görünür */
    kt.altlar = [];
    for (let i = buz + 1; buz >= 0 && i < K.length && C.length; i++) {
      const k = K[i]; if (i > buz + 1) { const u = K[i - 1]; C = C.filter(n => { const x = n % 1000; return u.bos.has((Math.floor(n / 1000) - u.y) * 1000 + x - u.x); }); if (!C.length) break; }
      const V = hat ? ktGorulen(K, bakan, C.map(n => { const m = agNM(n, T0); return [m[0], m[1], k.z + 0.5, k]; }), `a${bu}|${k.id}|${kisi}`) : null; const S = V ? new Set(C.filter((n, q) => V[q])) : new Set(C), cs = new Set(C);
      const T = k.H, o = { id: ktResim(k.id) ? T.resimId || '' : '', gen: T.gen, yuk: T.yuk, hucre: T.hucre, ox: +T.ox || 0, oy: +T.oy || 0, izgara: T.izgara !== false, x: k.x, y: k.y, z: k.z, b: hsSar(cs) }; if (dmMi) o.s = k.id;
      if (V && S.size < cs.size) o.l = hsSar(new Set(C.filter((n, q) => !V[q])));
      const ic = (x, y, w, h) => { for (let p = 0; p < w; p++) for (let q = 0; q < h; q++) if (cs.has((y + q + k.y) * 1000 + x + p + k.x)) return true; return false; };
      const e = (T.esyalar || []).filter(x => HE_ESYA[x.t] && (dmMi || (!x.gizli && x.t !== 'isik' && x.t !== 'ses')) && x.t !== 'isik' && x.t !== 'ses' && ic(x.x, x.y, x.w || 1, x.h || 1)).slice(0, 80).map(({ t, x, y, w, h, r, g, i }) => (t === 'ozel' ? { t, x, y, w, h, r, g, i } : { t, x, y, w, h, r })); if (e.length) o.e = e;
      const m = (T.isaretler || []).filter(x => HR_ISARET[x.t] && (dmMi || (!x.gizli && x.t !== 'bolge')) && ic(x.x, x.y, x.w || 1, x.h || 1)).slice(0, 60).map(({ t, x, y, w, h }) => ({ t, x, y, w, h })); if (m.length) o.m = m;
      if ((T.esyalar || []).some(x => x.isik || ISK_VARS[x.t]) || Object.keys(T.jetonIsik || {}).length) { const I = ktSahnede(k.id, () => isGonder(hrDm(), true).filter((q, n) => n < 40)) || []; const y = I.filter(q => { const u = ((+q.r || 0) + (+q.l || 0)) / 5 + 1; return C.some(n => { const m = agNM(n, T0); return Math.hypot(m[0] - q.x - k.ux, m[1] - q.y - k.uy) <= u; }); }).slice(0, 10); if (y.length) o.i = y; }
      kt.altlar.push(o);
      ktJeton(k.id).forEach(j => { if (!dmMi && (j.gizli || j.bekle)) return; const L = kareler(j, k); if (L.some(c => (dmMi || kendi(j) ? cs : S).has(c[1] * 1000 + c[0]))) alt.push(jet(k, j)); });
    }
    if (!kt.altlar.length) delete kt.altlar;
    /* yukarı doğru: kenarda duranlar ve boşluğun üstünde uçanlar */
    for (let i = 0; i < buz; i++) {
      const k = K[i]; if (!k.bos.size) continue; const yakin = ktJeton(k.id).filter(j => (dmMi || (!j.gizli && !j.bekle)) && kareler(j, { x: 0, y: 0 }).some(([x, y]) => k.bos.has(y * 1000 + x) || agKomsu(x, y, T0).some(c => k.bos.has(c[1] * 1000 + c[0]))));
      const J = hat ? ktJeton(k.id).filter(j => !j.gizli && !j.bekle) : yakin; if (!J.length) continue;
      const V = hat ? ktGorulen(K, bakan, J.map(j => { const o = agOrta({ x: j.x, y: j.y, boy: Math.max(1, j.boy || 1) }, T0); return [o[0] + k.ux, o[1] + k.uy, k.z + (+j.z || 0) + 3, k]; }), `u${bu}|${k.id}|${kisi}`) : null;
      J.forEach((j, q) => { if (V ? V[q] : dmMi || !sis || hsAcikMi(H, j.x + k.x, j.y + k.y, j.boy)) ust.push(jet(k, j)); });
    }
    const var0 = new Set(d.jetonlar.map(j => j.ad)); d.jetonlar = [...alt.filter(j => !var0.has(j.ad)), ...d.jetonlar, ...ust.filter(j => !var0.has(j.ad))];
  });
  if (Object.keys(kt).length) d.kt = kt; return d;
}

/* ======================= üst görseller: çatı ve ağaç tepesi ======================= */
/* H.ustler = [{ id, g: görsel, x, y, w, h (kare), r: 0-3, tur: 'cati' | 'agac', gizli, uz: sis altındayken de görünür }] */
const KT_UST = { cati: ['🏠', 'Çatı', 'Altına biri girince o grup için açılır, silik izi kalır; çatı kapalıyken içeridekiler oyunculara gönderilmez.'], agac: ['🌳', 'Ağaç tepesi', 'Altından geçenin çevresinde 15 ft açılır.'] };
function ktMaske(g, veri) { // görselin dolu yerleri: 24×24
  const e = KT.maske.get(g); if (e || !veri) return e && e.d ? e.d : null; KT.maske.set(g, {}); const im = new Image();
  im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 24; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, 24, 24); const D = q.getImageData(0, 0, 24, 24).data; KT.maske.set(g, { d: Array.from({ length: 576 }, (_, i) => D[i * 4 + 3] > 90) }); if (KT_DM && typeof ES !== 'undefined') { ES.cizBekle = true; hrDmYenile(); } }; im.src = veri; return null;
}
function ktAltinda(u, j, M) {
  const o = agOrta({ x: j.x, y: j.y, boy: Math.max(1, j.boy || 1) }, agT()); let x = (o[0] - u.x) / u.w, y = (o[1] - u.y) / u.h; if (x < 0 || y < 0 || x >= 1 || y >= 1) return false; if (!M) return true;
  for (let i = 0; i < (u.r || 0); i++) [x, y] = [y, 1 - x]; return !!M[Math.min(23, Math.floor(y * 24)) * 24 + Math.min(23, Math.floor(x * 24))];
}
function ktUstVeri(H, d, dmMi) {
  if (H.zindan && H.zindan.bina && !H.uzY) { H.uzY = 1; (H.ustler || []).forEach(u => { if (u && u.tur !== 'agac') u.uz = 0; }); } /* üretilen yerlerde çatı ancak önündeki sokak görülünce belirir */
  const L = (H.ustler || []).filter(u => u && u.g && (dmMi || !u.gizli)); if (!L.length) return; const kisi = dmMi ? '' : hsKisi(H);
  const J = hrDmJetonlar(), P = J.filter(j => (j.oyuncu || j.yoldas) && (!kisi || hsKimlik(j) === kisi)); const o = [];
  L.forEach(u => {
    const v = GR.depo[u.g] || '', M = ktMaske(u.g, v), al = P.filter(j => ktAltinda(u, j, M)); const kx = Math.max(0, u.x - 1), ky = Math.max(0, u.y - 1), kw = u.x + u.w + 1 - kx, kh = u.y + u.h + 1 - ky; if (!dmMi && H.sis && !(u.uz && u.tur !== 'agac') && !hsAlanAcik(H, ...(agT(H) ? agAralik(kx, ky, kw, kh, agT(H)) : [Math.floor(kx), Math.floor(ky), Math.ceil(kw), Math.ceil(kh)]))) return;
    const y = { id: u.id, g: u.g, x: u.x, y: u.y, w: u.w, h: u.h, r: u.r || 0, tur: u.tur }; if (v && !dmMi) HX.paylas[u.g] = v; if (dmMi && u.gizli) y.gizli = true;
    if (u.tur === 'agac') { if (al.length) y.d = al.slice(0, 8).map(j => agOrta(j, agT(H))); }
    else if (al.length) y.a = 1; else if (!dmMi) d.jetonlar = d.jetonlar.filter(j => j.kat2 || (j.oyuncu || j.yoldas) && (!kisi || hsKimlik(j) === kisi) || !ktAltinda(u, j, M));
    o.push(y);
  });
  if (o.length) d.ustler = o;
}

/* ======================= DM: veri sarmalayıcıları ======================= */
if (KT_DM) {
  GA_ALAN.push('bosluk', 'ic', 'altKat', 'yuksek', 'ustler', 'jetonAura');
  { const _dj = hrDmJetonlar; hrDmJetonlar = function () { const L = _dj.apply(this, arguments), Y = hrDm().yuksek; if (Y) L.forEach(j => { if (j.ad in Y) { j.z = +Y[j.ad] || 0; j.ucar = true; } }); return L; }; }
  { const _dv = hrDmVeri; hrDmVeri = function () { return ktEkle(_dv.apply(this, arguments), true); }; }
  const YU = new Map(); const yuEkle = d => { const H = hrDm(), bu = shBu(); if (d) (d.jetonlar || []).forEach(j => { if (!(j.oyuncu || j.yoldas) || j.kat2) return; const a = bu + '|' + j.ad, e = YU.get(a); if (!e || e.x !== j.x || e.y !== j.y) { if (YU.size > 300) YU.clear(); const y = e ? jyBul(H, [e.x, e.y], [j.x, j.y]) : []; YU.set(a, { x: j.x, y: j.y, yol: y.length > 1 ? [[e.x, e.y], ...y] : null }); } const y = YU.get(a).yol; if (y) j.yol = y; }); return d; };
  { const _hg = haritaGorunum; haritaGorunum = function () { const a = arguments, t = this; return shYayinIle(() => yuEkle(ktEkle(_hg.apply(t, a), false))); }; }
  /* ayrı katlardaki iki jeton arası */
  { const _du = dmUzaklik; dmUzaklik = function (a, b) {
    const u = _du.apply(this, arguments); if (u != null || !dmHaritali()) return u; const K = ktKatlar(shBu()); if (K.length < 2) return u;
    return ktDonuk(() => { const bul = ad => { for (const k of K) { const j = ktJeton(k.id).find(z => z.ad === ad && !z.bekle); if (j) return Object.assign({}, j, { x: j.x + k.x, y: j.y + k.y, z: k.z + (+j.z || 0) }); } return null; }, p = bul(a), q = bul(b); return p && q ? mzMesafe(p, q) : null; });
  }; }
  /* büyü alanları: tur başı ve sonu, sırası gelenin bulunduğu katta işler */
  { const _at = alanTetikle; alanTetikle = function (zaman, ie) {
    if (ie && typeof ie === 'object' && shBu()) { const k = ie.kid && kBul(ie.kid), ev = k && k.ch ? shKisiId(k.ch.esId || 'ad:' + k.ch.ad) : ie.kat; const s = ev && ev !== shBu() && ktKatlar(shBu()).some(z => z.id === ev) && shListe().find(z => z.id === ev); if (s) { const a = arguments, t = this; return shSahneIle(s, () => _at.apply(t, a)); } }
    return _at.apply(this, arguments);
  }; }
  /* ışık boşluktan öbür kata da vurur */
  { const _il = isListe; isListe = function (H) {
    const L = _il.apply(this, arguments); if (KT.isikIc || !H || H !== dm.harita) return L; const K = ktKatlar(shBu()), i = K.findIndex(k => k.z === 0); if (i < 0 || K.length < 2) return L;
    [[K[i - 1], K[i - 1]], [K[i + 1], K[i]]].forEach(([k, ust]) => {
      if (!k || !ust || !ust.bos.size || (!(k.H.esyalar || []).length && !Object.keys(k.H.jetonIsik || {}).length)) return; KT.isikIc = true;
      try { (ktSahnede(k.id, () => _il(hrDm())) || []).forEach(I => {
        const X = I.x + k.x - ust.x, Y = I.y + k.y - ust.y; const g = ust.bos.has(Y * 1000 + X) || agKomsu(X, Y, agT(H)).some(c => ust.bos.has(c[1] * 1000 + c[0])); if (!g) return;
        const yk = k.z > 0 ? k.z + I.a.yk : Math.max(1, -k.z - I.a.yk), ft = k.z > 0 ? k.z + I.a.yk - 5 : yk; const dus = v => v > ft ? Math.sqrt(v * v - ft * ft) : 0, top = dus(I.a.r + I.a.l), r = dus(I.a.r), R = Math.round(top / 5); if (R < 1 || I.x + k.x < 0 || I.y + k.y < 0) return;
        L.push(Object.assign({}, I, { x: I.x + k.x, y: I.y + k.y, cx: I.cx + k.ux, cy: I.cy + k.uy, r: R, a: Object.assign({}, I.a, { r, l: top - r, yk: k.z > 0 ? yk : 0 }) }));
      }); } finally { KT.isikIc = false; }
    }); return L;
  }; }
  /* alt kata düşen büyü alanı o kata konur */
  { const _an = alanTanim; alanTanim = function (ad, sv, kz, r) { const v = _an.apply(this, arguments); if (v && r && r.ktz) v.ktz = r.ktz; return v; }; }
  { const _ae = alanEkle; alanEkle = function (v) {
    const K = v && +v.ktz < 0 && !v.takip ? ktKatlar(shBu()) : [], k = K.find(q => q.z === +v.ktz), s = k && shListe().find(q => q.id === k.id); if (!s) return _ae.apply(this, arguments);
    const a = [...arguments], t = this; a[0] = Object.assign({}, v, { ktz: 0, hucreler: (v.hucreler || []).map(c => [c[0] - k.x, c[1] - k.y]) }); return shSahneIle(s, () => _ae.apply(t, a));
  }; }
} else if (typeof alanTanim === 'function') { const _an = alanTanim; alanTanim = function (ad, sv, kz, r) { const v = _an.apply(this, arguments); if (v && r && r.ktz) v.ktz = r.ktz; return v; }; }

/* ======================= çizim (iki taraf) ======================= */
function ktKosu(t) { return !t ? [] : String(t).split(',').map(p => { const [a, n] = p.split('.'), v = parseInt(a, 36), u = n ? parseInt(n, 36) : 1; return Number.isFinite(v) && u > 0 && u <= 1000 ? [v % 1000, Math.floor(v / 1000), u] : null; }).filter(Boolean); }
/* boşluğun kenarındaki yarı saydam kareler: kural gereği zemindir ama resmin saydam ucundan aşağısı görünür */
function ktKomsu(Y, B) { const S = B instanceof Set ? B : new Set(B), T = agT(); if (T) return [...Y].filter(n => S.has(n) || agKomsuNo(n, T).some(m => S.has(m))); return [...Y].filter(n => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (S.has(n + b * 1000 + a)) return true; return false; }); }
function ktYol(t, h, ox, oy) { const T = agT(); if (T) return agYol(agNoL(ktCoz(t)), h, ox, oy, T, 1.015); return ktKosu(t).map(([x, y, n]) => `M${ox + x * h} ${oy + y * h}h${n * h + 0.6}v${h + 0.6}h${-n * h - 0.6}z`).join(''); }
function ktKenar(S, h, ox, oy) {
  const T = agT(); if (T) return agKenar(S, h, ox, oy, T); let p = ''; S.forEach(n => { const x = n % 1000, y = Math.floor(n / 1000), X = ox + x * h, Y = oy + y * h; if (!S.has(n - 1000)) p += `M${X} ${Y}h${h}`; if (!S.has(n + 1000)) p += `M${X} ${Y + h}h${h}`; if (!S.has(n - 1)) p += `M${X} ${Y}v${h}`; if (!S.has(n + 1)) p += `M${X + h} ${Y}v${h}`; }); return p;
}
{
  const _k = hrKokOlustur; hrKokOlustur = function () {
    const k = _k.apply(this, arguments); k.querySelector('.hr-resim').insertAdjacentHTML('afterend', '<div class="kt-altlar"></div>'); k.querySelector('.hr-jetonlar').insertAdjacentHTML('afterend', '<div class="kt-ustler"></div>'); k.insertAdjacentHTML('beforeend', '<div class="kt-katlar" hidden></div><div class="kt-serit" hidden></div>'); return k;
  };
}
function ktAltCiz(k) {
  const el = k.querySelector('.kt-altlar'), d = k._d; if (!el || !d) return; const h = Math.max(10, +d.hucre || 50), ox = +d.ox || 0, oy = +d.oy || 0, kt = d.kt || {}, dmMi = hxDmMi(k);
  const A = (Array.isArray(kt.altlar) ? kt.altlar : []).slice(0, 6), resim = a => dmMi ? ktResim(a.s) : HR.onbellek.get(a.id) || (HR.resimId === a.id ? HR.resim : ''); const hay = dmMi && KT.hayalet && ktHayalet();
  const L = hay ? [...A, hay] : A; const [W, Hh] = hrSahneBoyut(d); const T = agT(d), anahtar = JSON.stringify([T, h, ox, oy, W, Hh, kt.bos || '', L, L.map(a => !!resim(a)), L.map(a => (Array.isArray(a.e) ? a.e : []).filter(x => x.g).map(x => !!GR.depo[x.g])), k._mod && k._mod.startsWith('kt'), kt.sy || '', !!HR.resim && HR.resimId === d.resimId]);
  if (el._h === anahtar) return; el._h = anahtar; const yar = kt.yar ? [...ktCoz(kt.yar)] : [], gorunen = (a, n) => { const l = ktCoz(a.l); return ktKomsu([n], [...ktCoz(a.b)].filter(c => !l.has(c))).length > 0; };
  el.innerHTML = L.map((a, i) => {
    const hl = Math.max(10, +a.hucre || 50), o = h / hl, [ax, ay] = agKay(+a.x || 0, +a.y || 0, T), sol = ox + ax * h - (+a.ox || 0) * o, ust = oy + ay * h - (+a.oy || 0) * o, xk = v => ox + (v + ax) * h, yk = v => oy + (v + ay) * h;
    const es = (Array.isArray(a.e) ? a.e : []).slice(0, 80).map(x => { const T = HE_ESYA[x.t]; if (!T) return ''; const w = Math.max(1, +x.w || 1) * h, hh = Math.max(1, +x.h || 1) * h, q = agEsya(x, agT(d)); return `<span class="kt-esya" style="left:${xk(q[0])}px;top:${yk(q[1])}px;width:${w}px;height:${hh}px;font-size:${Math.min(w, hh) * 0.8}px"><b style="width:${(+x.r || 0) % 2 ? hh : w}px;height:${(+x.r || 0) % 2 ? w : hh}px;transform:rotate(${((+x.r || 0) % 4) * 90}deg)">${heResim(x)}</b></span>`; }).join('');
    const is = (Array.isArray(a.m) ? a.m : []).slice(0, 60).map(m => { const I = HR_ISARET[m.t], q = agKutu({ x: +m.x || 0, y: +m.y || 0, w: +m.w || 1, h: +m.h || 1 }, T); return I ? `<span class="kt-esya" style="left:${xk(q[0])}px;top:${yk(q[1])}px;width:${q[2] * h}px;height:${q[3] * h}px;${T ? `clip-path:path('${agYol(agDik(m), h, -q[0] * h, -q[1] * h, T, 1.01)}');` : ''}background:${I.renk};font-size:${h * 0.45}px">${I.ikon}</span>` : ''; }).join('');
    return `<div class="kt-alt${a.hayalet ? ' hayalet' : ''}${resim(a) ? '' : ' resimsiz'}" data-i="${i}" style="${a.hayalet ? '' : `clip-path:path('${ktYol(a.b, h, ox, oy)}${yar.length ? ktYol(hsSar(new Set(ktKomsu(yar, ktCoz(a.b)))), h, ox, oy) : ''}')`}">${resim(a) ? `<img alt="" draggable="false" style="left:${sol}px;top:${ust}px;width:${(+a.gen || 0) * o}px;height:${(+a.yuk || 0) * o}px">` : ''}${a.izgara === false ? '' : `<i class="kt-izgara" style="background-size:${h}px ${h}px;background-position:${ox}px ${oy}px"></i>`}${is}${es}<div class="kt-isk"></div>${a.l ? `<i class="kt-los" style="clip-path:path('${ktYol(a.l, h, ox, oy)}${yar.length ? ktYol(hsSar(new Set(ktKomsu(yar, ktCoz(a.l)).filter(n => !gorunen(a, n)))), h, ox, oy) : ''}')"></i>` : ''}</div>`;
  }).join('') + (kt.sy && A.length && HR.resim && HR.resimId === d.resimId ? `<img class="kt-kendi" alt="" draggable="false" style="width:${+d.gen || 0}px;height:${+d.yuk || 0}px;clip-path:path('${ktYol(kt.sy, h, ox, oy)}')">` : '') + (kt.bos ? `<svg class="kt-kenar${A.length ? '' : ' dipsiz'}" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" style="--kk:${Math.max(3, h * 0.12)}px">${A.length ? '' : `<path class="dolgu" d="${ktYol(kt.bos, h, ox, oy)}"/>`}<path class="g" d="${ktKenar(ktCoz(kt.bos), h, ox, oy)}"/><path class="c" d="${ktKenar(ktCoz(kt.bos), h, ox, oy)}"/></svg>` : '');
  if (T) el.querySelectorAll('.kt-izgara').forEach(i => agIzgara(i, T, h, ox, oy, 0.28));
  { const im = el.querySelector('.kt-kendi'); if (im) im.src = HR.resim; }
  el.querySelectorAll('.kt-alt').forEach(e => { const a = L[+e.dataset.i], im = e.querySelector('img'); if (im) im.src = resim(a); if (Array.isArray(a.i) && a.i.length) isKatman({ querySelector: () => e.querySelector('.kt-isk'), _d: { hucre: h, ox: ox + agKay(+a.x || 0, +a.y || 0, T)[0] * h, oy: oy + agKay(+a.x || 0, +a.y || 0, T)[1] * h, isiklar: a.i } }); });
}
/* alt katın hayali: hizalarken üstte soluk durur */
function ktHayalet() { const H = hrDm(), k = ktKatlar(shBu()).find(z => H.altKat && z.id === H.altKat.s); if (!k) return null; const T = k.H; return { s: k.id, id: T.resimId || '', gen: T.gen, yuk: T.yuk, hucre: T.hucre, ox: +T.ox || 0, oy: +T.oy || 0, x: k.x, y: k.y, izgara: false, hayalet: true, b: '' }; }
function ktUstCiz(k) {
  const el = k.querySelector('.kt-ustler'), d = k._d; if (!el || !d) return; const h = Math.max(10, +d.hucre || 50), ox = +d.ox || 0, oy = +d.oy || 0, dmMi = hxDmMi(k), duz = dmMi && k._mod === 'ktUst';
  const L = (Array.isArray(d.ustler) ? d.ustler : []).slice(0, 160), v = u => { if (GR.depo[u.g]) return GR.depo[u.g]; if (!dmMi) grIste(u.g); return ''; };
  const anahtar = JSON.stringify([agT(d), h, ox, oy, L, L.map(u => !!GR.depo[u.g]), duz, KT.sec, d.sis && L.some(u => u.tur === 'agac') ? d.sis.b : '']); el.classList.toggle('duzenle', duz); if (el._h === anahtar) { L.forEach(v); return; } el._h = anahtar;
  const eski = new Map([...el.children].map(e => [e.dataset.u, e])); const yeni = new Set();
  L.forEach(u => {
    const r = v(u); let e = eski.get(u.id); if (!e) { e = document.createElement('div'); e.dataset.u = u.id; e.innerHTML = '<img alt="" draggable="false">'; } yeni.add(u.id);
    const W = (+u.w || 1) * h, Hh = (+u.h || 1) * h, don = (+u.r || 0) % 4, yan = don % 2, im = e.querySelector('img'); if (r && im._s !== r) { im._s = r; im.src = r; } im.hidden = !r;
    e.className = `kt-ust ${u.tur === 'agac' ? 'agac' : 'cati'}${u.a ? ' acik' : ''}${dmMi ? ' dmde' : ''}${u.gizli ? ' gizli' : ''}${duz && KT.sec === u.id ? ' secili' : ''}`; Object.assign(e.style, { left: ox + u.x * h + 'px', top: oy + u.y * h + 'px', width: W + 'px', height: Hh + 'px' });
    Object.assign(im.style, { width: (yan ? Hh : W) + 'px', height: (yan ? W : Hh) + 'px', transform: `translate(-50%,-50%) rotate(${don * 90}deg)` });
    const D = (Array.isArray(u.d) ? u.d : []).slice(0, 8), m = D.map(c => { const x = (c[0] - u.x) * h, y = (c[1] - u.y) * h; return `radial-gradient(circle ${3 * h}px at ${x}px ${y}px, rgba(0,0,0,.12) 60%, #000 100%)`; }).join(','); e.style.maskImage = m; e.style.webkitMaskImage = m; e.style.maskComposite = D.length > 1 ? 'intersect' : ''; if (D.length > 1) e.style.webkitMaskComposite = 'source-in';
    e.style.clipPath = !dmMi && u.tur === 'agac' && d.sis && typeof d.sis.b === 'string' ? `path('${ktSisYol(d.sis, u, h)}')` : '';
    let t = e.querySelector('.kt-tut'); if (duz && KT.sec === u.id) { if (!t) e.insertAdjacentHTML('beforeend', '<b class="kt-tut en" title="Genişliği değiştir"></b><b class="kt-tut boy" title="Yüksekliği değiştir"></b><b class="kt-tut" title="Enine ve boyuna boyutlandır (Shift: oranı koru)"></b>'); } else if (t) e.querySelectorAll('.kt-tut').forEach(b => b.remove());
    el.appendChild(e);
  });
  eski.forEach((e, id) => { if (!yeni.has(id)) e.remove(); });
}
function ktSisYol(s, u, h) { const T = agT(); if (T) { const L = []; for (let i = 0; i < s.b.length; i++) if (s.b[i] !== '0') L.push([i % s.c, Math.floor(i / s.c)]); return agYol(L, h, -u.x * h, -u.y * h, T, 1.015) || 'M0 0z'; } let p = ''; for (let y = 0; y < s.r; y++) for (let x = 0; x < s.c; x++) { if (s.b[y * s.c + x] === '0') continue; let n = 1; while (x + n < s.c && s.b[y * s.c + x + n] !== '0') n++; p += `M${(x - u.x) * h} ${(y - u.y) * h}h${n * h + 0.6}v${h + 0.6}h${-n * h - 0.6}z`; x += n; } return p || 'M0 0z'; }
/* jetonun yükseklik yazısı, kat görünümü, halkası */
{
  const _jc = hrJetonCiz; hrJetonCiz = function (k) {
    const r = _jc.apply(this, arguments); try {
      const J = (k._d && k._d.jetonlar) || [], h = Math.max(10, +k._d.hucre || 50), ben = J.find(j => j.ben), z0 = ben ? +ben.z || 0 : 0;
      k.querySelectorAll('.hr-jetonlar .hr-jeton').forEach(el => {
        const j = J[+el.dataset.i]; if (!j) return; const z = +j.z || 0; el.classList.toggle('kt-asagi', j.kat2 === 'alt'); el.classList.toggle('kt-yukari', j.kat2 === 'ust'); el.classList.toggle('kt-ucan', !!j.ucar && !j.kat2);
        const f = j.ben ? z : z - z0; const y = j.ben ? (j.ucar ? (z ? `🪽 ${z} ft` : '🪽') : '') : f ? `${f > 0 ? '↑' : '↓'} ${ktFt(f)}` : j.ucar ? '🪽' : ''; if (y) { el.insertAdjacentHTML('beforeend', `<span class="kt-z">${y}</span>`); el.title += j.ben ? '' : f ? ` · ${ktFt(f)} ${f > 0 ? 'yukarıda' : 'aşağıda'}` : ' · havada'; }
        const a = j.aura; if (a && +a.ft > 0) { const c = ((Math.max(1, j.boy || 1)) + 2 * ktSay(a.ft, 5, 120, 10) / 5) * h; el.insertAdjacentHTML('afterbegin', `<span class="kt-aura" style="width:${c}px;height:${c}px;--ar:${/^#[0-9a-f]{6}$/i.test(a.c || '') ? a.c : '#ffd23f'}"></span>`); }
      });
    } catch (e) { console.warn(e); } return r;
  };
}
/* iç mekâna yağış düşmez */
{
  const _kr = hvKare; hvKare = function () {
    const r = _kr.apply(this, arguments); HV_ANIM.koklar.forEach(k => { const t = k._d && k._d.kt && k._d.kt.ic, c = k.querySelector('.hv-hava'); if (!t || !c || !c._tur || !k._g || k._ciziyorKt) return; const g = c.getContext('2d'), d = k._d, h = Math.max(10, +d.hucre || 50), z = k._g.z; g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; const T = agT(d); if (T) g.fill(new Path2D(agYol(agNoL(ktCoz(t)), h * z, k._g.x + (+d.ox || 0) * z, k._g.y + (+d.oy || 0) * z, T, 1.02))); else ktKosu(t).forEach(([x, y, n]) => g.fillRect(k._g.x + ((+d.ox || 0) + x * h) * z, k._g.y + ((+d.oy || 0) + y * h) * z, n * h * z + 0.5, h * z + 0.5)); g.restore(); }); return r;
  };
  const _hu = hrUygula; hrUygula = function (k) {
    const r = _hu.apply(this, arguments); try {
      const t = k._d && k._d.kt && k._d.kt.ic; const E = k._ktHv || (k._ktHv = [...k.querySelectorAll('.hv-bulut, .hv-sis, .hv-simsek')]); if (!t || !k._g) { if (k._ktHvV) { k._ktHvV = false; E.forEach(e => { e.style.clipPath = ''; }); } return r; }
      const d = k._d, h = Math.max(10, +d.hucre || 50), z = k._g.z; const p = `path(evenodd,'M0 0H${k.offsetWidth}V${k.offsetHeight}H0z${agT(d) ? agYol(agNoL(ktCoz(t)), h * z, k._g.x + (+d.ox || 0) * z, k._g.y + (+d.oy || 0) * z, agT(d)) : ktKosu(t).map(([x, y, n]) => `M${k._g.x + ((+d.ox || 0) + x * h) * z} ${k._g.y + ((+d.oy || 0) + y * h) * z}h${n * h * z}v${h * z}h${-n * h * z}z`).join('')}')`; k._ktHvV = true; E.forEach(e => { e.style.clipPath = p; });
    } catch (e) { /* yok */ } return r;
  };
}
{
  const _xc = hxCiz; hxCiz = function (k) {
    const r = _xc.apply(this, arguments); try { ktAltCiz(k); ktUstCiz(k); if (hxDmMi(k)) ktDmCiz(k); } catch (e) { console.error(e); } return r;
  };
}

/* ======================= ekran etkileri ======================= */
const KT_EFEKT = { sars: ['🌋', 'Sars'], simsek: ['⚡', 'Şimşek'], kan: ['🩸', 'Darbe'], karart: ['🌑', 'Karart'], ac: ['☀', 'Aç'] };
function ktEfekt(k, e) {
  if (!k || !KT_EFEKT[e]) return; let p = k.querySelector('.kt-perde'); if (!p) { p = document.createElement('div'); p.className = 'kt-perde'; k.appendChild(p); }
  if (e === 'karart') { p.classList.add('kara'); return; } if (e === 'ac') { p.classList.remove('kara'); return; }
  const s = 'kt-e-' + e, h = e === 'sars' ? k : p; h.classList.remove(s); void h.offsetWidth; h.classList.add(s); setTimeout(() => h.classList.remove(s), 900);
}

if (!KT_DM) {
/* ================================================================================= OYUNCU */
  const ktSec = html => { const k = HR.oyKok; if (k) hxPanelYaz(k, 'ktoy', html); };
  /* alt katların resimleri: önce asıl harita iner, sonra bunlar sırayla */
  const ktResimIste = () => {
    const h = ES.harita, L = h && h.kt && Array.isArray(h.kt.altlar) ? h.kt.altlar : []; if (!L.length || (h.resimId && HR.resimId !== h.resimId)) return; const id = (L.find(a => a.id && a.id !== HR.resimId && !HR.onbellek.has(a.id)) || {}).id; if (!id) { KT.ist = null; return; }
    if (KT.ist && KT.ist.id === id && Date.now() - KT.ist.z < 9000) return; KT.ist = { id, z: Date.now() }; esGonder(ES.conn, { t: 'haritaIste', id, p: 1 }); clearTimeout(KT.istT); KT.istT = setTimeout(ktResimIste, 9500);
  };
  const ktGeldi = (id, v) => { KT.parca = null; KT.ist = null; HR.onbellek.delete(id); HR.onbellek.set(id, v); while (HR.onbellek.size > 8) HR.onbellek.delete(HR.onbellek.keys().next().value); hrOyYenile(); ktResimIste(); };
  const _om = haritaOyMesaj; haritaOyMesaj = function (m) {
    const id = String(m.id || ''), yan = (m.t === 'haritaParca' || m.t === 'haritaResim') && ES.harita && id !== ES.harita.resimId && ((ES.harita.kt || {}).altlar || []).some(a => a.id === id);
    if (yan && m.t === 'haritaResim') { if (/^data:image\/(jpeg|png|webp);base64,/.test(m.veri || '')) ktGeldi(id, m.veri); return undefined; }
    if (yan) {
      const n = +m.n, i = +m.i; if (typeof m.v !== 'string' || !Number.isInteger(n) || !Number.isInteger(i) || n < 1 || n > 600 || i < 0 || i >= n) return undefined; let P = KT.parca; if (!P || P.id !== id || P.n !== n) P = KT.parca = { id, n, L: new Array(n), al: 0 };
      if (P.L[i] === undefined) { P.L[i] = m.v; P.al++; } if (KT.ist) KT.ist.z = Date.now(); if (P.al === n) { const v = P.L.join(''); if (/^data:image\/(jpeg|png|webp);base64,/.test(v)) ktGeldi(id, v); else KT.parca = null; } return undefined;
    }
    const once = m.t === 'harita' && ES.harita ? ES.harita.resimId : null, r = _om.apply(this, arguments);
    if (m.t === 'harita' && once !== null && ES.harita && ES.harita.resimId !== once && HR.oyKok) { const s = HR.oyKok.querySelector('.hr-sahne'); s.classList.remove('kt-gecis'); void s.offsetWidth; s.classList.add('kt-gecis'); }
    ktResimIste(); return r;
  };
  /* boşluğa adım: ne yapacağını sor */
  const ktUcabilir = c => { try { return (hesapla(c.ch).ucma || 0) > 0; } catch (e) { return false; } };
  const _ob = hrOySec.birak; hrOySec.birak = function (j, x, y) {
    const h = ES.harita, S = h && h.kt ? ktCoz(h.kt.bos) : KT_BOS; if (!j.ben || j.benim || j.ucar || KT.niyet || !ktKaplar(S, x, y, j.boy)) return _ob.apply(this, arguments);
    const A = (h.kt.altlar || []).filter(a => ktCoz(a.b).has(y * 1000 + x)), ft = A.length ? Math.abs(A[A.length - 1].z) : 10, uc = ktUcabilir({ ch }); KT.bekle = { j, x, y }; hrOyYenile();
    ktSec(`<div class="hx-p-bas"><b>🕳 Burada zemin yok</b><button type="button" data-hx="kapat" title="Kapat">×</button></div><p class="hx-p-not">Aşağısı ${ft} ft.</p>
      <div class="kt-secim">${uc ? '<button type="button" class="dugme ana" data-kt-oy="uc">🪽 Uçarak geç</button>' : ''}<button type="button" class="dugme${uc ? '' : ' ana'}" data-kt-oy="dus">⬇ Atla <small>${Math.min(20, Math.floor(ft / 10))}d6 düşme hasarı</small></button><button type="button" class="dugme" data-kt-oy="in">🪢 Hasarsız in <small>ip, Feather Fall, Yavaş Düşüş… DM görür</small></button><button type="button" class="dugme" data-hx="kapat">Vazgeç</button></div>`); return undefined;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-kt-oy]'), B = KT.bekle; if (!b || !B) return; hxPanelKapat(HR.oyKok); KT.bekle = null; const j = ((ES.harita || {}).jetonlar || []).find(z => z.esId && z.esId === ch.esId) || B.j;
    esGonder(ES.conn, { t: 'ktNiyet', ad: j.ad, k: b.dataset.ktOy }); KT.niyet = true; try { hrOySec.birak(Object.assign({}, B.j), B.x, B.y); } finally { KT.niyet = false; } hrOyYenile();
  });
  /* E / Q: yüksel, alçal */
  document.addEventListener('keydown', e => {
    const h = String(e.key).toLowerCase(); if ((h !== 'e' && h !== 'q') || e.ctrlKey || e.metaKey || e.altKey) return; const k = jkHazir(e); if (!k) return; const j = (k._d.jetonlar || []).find(z => z.ben); if (!j || j.kilit) return; e.preventDefault(); ktOyDikey(h === 'e' ? 5 : -5);
  });
  function ktOyDikey(n) {
    const j = ((ES.harita || {}).jetonlar || []).find(z => z.esId && z.esId === ch.esId); if (!j) return; if (n > 0 && !j.ucar && !ktUcabilir({ ch })) { e8Bilgi('🪽 Uçma hızın yok.'); return; }
    if (!j.ucar && n < 0 && !ktKaplar(ktCoz((ES.harita.kt || {}).bos), j.x, j.y, j.boy)) return; const en = hrOySec.maxFt ? hrOySec.maxFt(Object.assign({ ben: true }, j)) : null; if (en != null && en < 5) { if (hrOySec.fazla) hrOySec.fazla(5, en); return; }
    if (typeof ekoHareket === 'function') ekoHareket(5); esGonder(ES.conn, { t: 'ktDikey', ad: j.ad, n });
  }
  const _oy = hrOyYenile; hrOyYenile = function () {
    const r = _oy.apply(this, arguments); try {
      const k = HR.oyKok, s = k && k.querySelector('.kt-serit'), j = s && ((ES.harita || {}).jetonlar || []).find(z => z.esId && z.esId === ch.esId); if (!s) return r;
      const g = !!j && (j.ucar || ktUcabilir({ ch })), H = g ? `<span>🪽 ${j.ucar ? +j.z ? `${j.z} ft yukarıdasın` : 'Havadasın' : 'Uçabilirsin'}</span><button type="button" class="dugme kucuk" data-kt-dikey="5" title="5 ft yüksel (E)">▲ Yüksel</button><button type="button" class="dugme kucuk" data-kt-dikey="-5" title="5 ft alçal (Q)"${j.ucar ? '' : ' disabled'}>▼ Alçal</button>` : ''; if (s._h !== H) { s._h = H; s.innerHTML = H; } s.hidden = !g;
    } catch (e) { /* yok */ } return r;
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-kt-dikey]'); if (b) ktOyDikey(+b.dataset.ktDikey); });
  hrOySec.tasinabilir = (f => j => !j.kat2 && f(j))(hrOySec.tasinabilir);
}

/* ================================================================================= DM */
/* jetonu başka kata taşı; git = { s, p: [x, y], z: havadaysa yükseklik } */
function ktGec(ad, sid, git) {
  const j = ktSahnede(sid, () => hrDmJetonlar().find(z => z.ad === ad)); if (!j) return false; const eski = ktHar(sid); const oy = j.oyuncu || j.yoldas;
  const G = katTasi(oy ? [hsKimlik(j)] : [], oy ? [] : [ad], sid, git); if (!G.length) return false; G.forEach(a => { if (eski.yuksek) delete eski.yuksek[a]; });
  if (git.z != null) { const T = ktHar(git.s); T.yuksek = T.yuksek || {}; T.yuksek[ad] = git.z; } dmKaydet(); return true;
}
function ktDus(ad, sid, hasarsiz) {
  const H0 = ktHar(sid), p = H0 && H0.konum && H0.konum[ad]; if (!p) return; const j = ktSahnede(sid, () => hrDmJetonlar().find(z => z.ad === ad)); if (!j) return;
  let ft = (H0.yuksek || {})[ad] || 0, id = sid, x = p[0], y = p[1]; const g = new Set();
  while (!g.has(id)) { g.add(id); const h = ktHar(id), k = h.altKat; if (!ktKaplar(ktCoz(h.bosluk), x, y, j.boy)) break; if (!ktAltVar(h)) { if (id === sid) ft += 10; break; } ft += k.ft || 10; x -= k.dx || 0; y -= k.dy || 0; id = k.s; }
  if (H0.yuksek) delete H0.yuksek[ad]; if (id !== sid) ktGec(ad, sid, { s: id, p: [Math.max(0, x), Math.max(0, y)] });
  const h = hedefAdla(ad), n = Math.min(20, Math.floor(ft / 10)), yer = id !== sid ? ` → ${shSahneAd(id)}` : ''; let not = '', mk = 0;
  if (hasarsiz || n < 1 || !h || !(h.k || h.x)) not = 'hasarsız indi';
  else if (h.k && ktTuy(h.k)) not = 'Tüy Düşüşü Yüzüğü: hasar yok';
  else {
    const R = ifadeAt(n + 'd6'); mk = R.toplam; const mn = h.k ? TP_SV(hesaplaK(h.k), 'monk') : 0; not = R.detay; if (mn >= 4) { mk = Math.max(0, mk - 5 * mn); not += ` · Yavaş Düşüş (tepki) −${5 * mn}`; }
    if (mk > 0) { const dv = hasarVer(h, mk, { parca: [[mk, 'ezme']] }); mk = dv.mk; if (dv.not) not += ' ' + dv.not; if (mk > 0 && !etkiBagisik(h, 'Yerde')) { hedefDurum(h, 'Yerde', true); not += ' · yere düştü'; } }
  }
  kayitEkle({ kim: ad, ne: `🕳 ${ft} ft düştü${yer}`, detay: not, toplam: hasarsiz || n < 1 ? '🪢' : mk, oyuncu: true });
  ktBildir(j, hasarsiz || !mk ? `🪢 ${ft} ft aşağı indin.` : `🕳 ${ft} ft düştün: ${mk} ezme hasarı.`); ktBitti();
}
function ktTuy(k) { try { return (hesaplaK(k).buyuluEsyalar || k.ch.buyuluEsyalar || []).some(e => e && (e.id === 'tuy-yuzuk' || e.tid === 'tuy-yuzuk')) || (typeof gnEsya === 'function' && !!gnEsya(hesaplaK(k), 'tuy-yuzuk')); } catch (e) { return false; } }
function ktBildir(j, metin) { if (!j.oyuncu || typeof ES === 'undefined' || !ES.baglantilar) return; ES.baglantilar.forEach(b => { if (b.esId && b.esId === j.esId) esGonder(b.conn, { t: 'bildirim', metin }); }); }
function ktBitti() { HS.gorA = ''; dmKaydet(); ES.cizBekle = true; ciz(); hrDmYenile(); }
/* n ft yüksel / alçal; boşluktan geçince kat değişir */
function ktDikey(ad, sid, n) {
  const H = ktHar(sid), p = H && H.konum && H.konum[ad]; if (!p) return ''; const j = ktSahnede(sid, () => hrDmJetonlar().find(z => z.ad === ad)); if (!j || j.kilit) return j ? '🔒 Jeton kilitli.' : '';
  const havada = !!H.yuksek && ad in H.yuksek, bos = ktKaplar(ktCoz(H.bosluk), p[0], p[1], j.boy); let y = (havada ? +H.yuksek[ad] || 0 : 0) + n; H.yuksek = H.yuksek || {}; let yz = '';
  if (y < 0) {
    if (bos && ktAltVar(H)) { const k = H.altKat; ktGec(ad, sid, { s: k.s, p: [Math.max(0, p[0] - (k.dx || 0)), Math.max(0, p[1] - (k.dy || 0))], z: Math.max(0, (k.ft || 10) + y) }); yz = `⬇ ${shSahneAd(k.s)}`; }
    else { delete H.yuksek[ad]; yz = '🦶 Yere indi'; }
  } else {
    const u = y > 0 && shListe().map(s => ({ id: s.id, H: ktHar(s.id) })).find(q => q.H && q.H.altKat && q.H.altKat.s === sid);
    if (u && y >= (u.H.altKat.ft || 10)) {
      const k = u.H.altKat, X = p[0] + (k.dx || 0), Y = p[1] + (k.dy || 0); if (ktKaplar(ktCoz(u.H.bosluk), X, Y, j.boy)) { ktGec(ad, sid, { s: u.id, p: [X, Y], z: y - (k.ft || 10) }); yz = `⬆ ${shSahneAd(u.id)}`; } else { y = (k.ft || 10) - 5; H.yuksek[ad] = y; yz = `Tavan: ${y} ft`; }
    } else { if (y === 0 && !bos) delete H.yuksek[ad]; else H.yuksek[ad] = Math.min(500, y); yz = y ? `🪽 ${y} ft yukarıda` : bos ? '🪽 Boşluğun üstünde' : '🦶 Yerde'; }
  }
  if (typeof yurBilgi === 'function') { const B = yurBilgi(); if (B && B.ad === ad && !B.uzak) yurYaz(Y2 => { Y2.ft += Math.abs(n); }); } ktBitti(); return yz;
}
function ktUcar(j) { const h = hedefAdla(j.ad); try { if (h && h.k) return (hesaplaK(h.k).ucma || 0) > 0; const y = h && h.x && h.x.yad && yaratikBul(h.x.yad); return !!(y && /uçma/i.test(y.hiz || '')); } catch (e) { return false; } }

/* ---- girilen işaretler (tuzak, alev, ağ…) */
const KT_TET = { tuzak: { zar: '2d10', tur: 'delici', yet: 'DEX', kz: 13, yari: true, durum: '' }, alev: { zar: '1d10', tur: 'ateş', yet: 'DEX', kz: 12, yari: true, durum: '' }, zehir: { zar: '2d6', tur: 'zehir', yet: 'CON', kz: 12, yari: true, durum: '' }, ag: { zar: '', tur: '', yet: 'DEX', kz: 12, yari: false, durum: 'Kısıtlanmış' }, yag: { zar: '', tur: '', yet: 'DEX', kz: 12, yari: false, durum: 'Yerde' }, buz: { zar: '', tur: '', yet: 'DEX', kz: 10, yari: false, durum: 'Yerde' } };
const ktTet = m => (KT_TET[m.t] ? Object.assign({}, KT_TET[m.t], m.tet) : null);
const ktIc = (m, x, y, b) => { b = Math.max(1, b || 1); const T = agT(); if (m.k) { const S = ktCoz(m.k); return agKare(x, y, b, T).some(c => S.has(c[1] * 1000 + c[0])); } if (T) return agKare(x, y, b, T).some(c => c[0] >= m.x && c[0] < m.x + (m.w || 1) && c[1] >= m.y && c[1] < m.y + (m.h || 1)); return x < m.x + (m.w || 1) && m.x < x + b && y < m.y + (m.h || 1) && m.y < y + b; };
/* jeton yer değiştirdi (o sahnenin verisiyle çağrılır) */
function ktTasindi(ad, eski, niyet) {
  const H = hrDm(), sid = shBu(), j = hrDmJetonlar().find(z => z.ad === ad); if (!j || j.bekle || j.dustu || !eski) return; const b = j.boy || 1, S = ktCoz(H.bosluk), bos = ktKaplar(S, j.x, j.y, b), havada = !!H.yuksek && ad in H.yuksek;
  if (!havada) (H.isaretler || []).forEach(m => {
    const T = ktTet(m); if (!T || T.sorma || ktIc(m, eski[0], eski[1], b) || (m.t === 'tuzak' && !j.oyuncu && !j.yoldas)) return; const g = agCizgi(eski[0], eski[1], j.x, j.y, agT(H)).some(c => ktIc(m, c[0], c[1], b)); if (g) ktUyar({ tur: 'tet', ad, sid, m: m.id, metin: `${HR_ISARET[m.t].ikon} ${ad}: ${HR_ISARET[m.t].ad.replace(/ \(.*\)/, '').toLocaleLowerCase('tr')} alanına girdi` });
  });
  if (j.yoldas) return;
  if (!bos) { if (havada && !(+H.yuksek[ad] > 0)) { delete H.yuksek[ad]; dmKaydet(); } return; } if (havada) return;
  if (niyet === 'uc' || (!niyet && !j.oyuncu && ktUcar(j))) { H.yuksek = H.yuksek || {}; H.yuksek[ad] = 0; dmKaydet(); return; }
  /* oyuncunun yürüyüş kaydı önce gelsin: hasar ve "Yerde" üstüne yazılmasın */
  if (niyet) { setTimeout(() => { const p = (ktHar(sid) || { konum: {} }).konum[ad]; if (p && p[0] === j.x && p[1] === j.y) ktDus(ad, sid, niyet === 'in'); }, 900); return; }
  ktUyar({ tur: 'bos', ad, sid, eski: eski.slice(), metin: `🕳 ${ad}: ayağının altında zemin yok` });
}
function ktUyar(u) { KT.uyari = KT.uyari.filter(z => !(z.tur === u.tur && z.ad === u.ad && z.m === u.m)); u.id = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); KT.uyari.push(u); KT.uyari = KT.uyari.slice(-5); kayitEkle({ kim: u.ad, ne: u.metin, detay: 'haritanın üstündeki uyarıdan uygulayın', toplam: '⚠' }); ES.cizBekle = true; if (HR.dmKok && HR.dmKok.isConnected) ktSeritCiz(HR.dmKok); }
function ktSeritCiz(k) {
  const s = k.querySelector('.kt-serit'); if (!s) return; const L = KT.uyari;
  const H = L.map(u => `<div class="kt-uyari"><span>${esc(u.metin)}${u.sid !== dm.sahneAktif ? ` <small>(${esc(shSahneAd(u.sid))})</small>` : ''}</span>${u.tur === 'bos' ? '<button type="button" class="dugme kucuk ana" data-kt-uy="dus">⬇ Düşür</button><button type="button" class="dugme kucuk" data-kt-uy="in">🪢 Hasarsız indir</button><button type="button" class="dugme kucuk" data-kt-uy="uc">🪽 Uçuyor</button><button type="button" class="dugme kucuk" data-kt-uy="geri">↩ Geri</button>' : '<button type="button" class="dugme kucuk ana" data-kt-uy="ac">🎲 Uygula…</button>'}<button type="button" class="dugme kucuk" data-kt-uy="kapat" title="Yok say" aria-label="Yok say">✕</button></div>`.replace(/data-kt-uy="/g, `data-u="${u.id}" data-kt-uy="`)).join('');
  if (s._h !== H) { s._h = H; s.innerHTML = H; } s.hidden = !L.length; if (!L.length) return;
  /* yüzen araç çubuğunun ve ipucu şeridinin altında, onlarla aynı ortada dursun */
  const r = k.getBoundingClientRect(), o = r.width / (k.offsetWidth || r.width) || 1; let alt = 0, x = 0;
  document.querySelectorAll('.masa-orta > *:not(.masa-harita-kap):not(.sh-sekmeler)').forEach(e => { const q = e.getBoundingClientRect(); if (!q.height || q.bottom <= r.top || q.top > r.top + r.height * .4) return; alt = Math.max(alt, q.bottom - r.top); if (e.matches('.masa-cubuk')) x = q.left + q.width / 2 - r.left; });
  s.style.top = Math.round(alt / o + 10) + 'px'; s.style.left = x > 0 ? Math.round(x / o) + 'px' : '';
}
function ktTetAlan(T, on) {
  const yet = ['', 'STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];
  return `<div class="hx-p-sat"><label>Hasar <input type="text" ${on}="zar" value="${esc(T.zar || '')}" size="6" placeholder="yok"></label><label>Tür <input type="text" ${on}="tur" value="${esc(T.tur || '')}" size="7" placeholder="ateş"></label></div>
    <div class="hx-p-sat"><label>Kurtarma <select ${on}="yet">${yet.map(y => `<option value="${y}"${y === T.yet ? ' selected' : ''}>${y ? YETENEK_KISA[y] : 'yok'}</option>`).join('')}</select></label><label>KZ <input type="number" ${on}="kz" min="1" max="30" value="${+T.kz || 12}" style="width:56px"></label></div>
    <div class="hx-p-sat"><label>Başarısızsa <select ${on}="durum"><option value="">durum yok</option>${Object.keys(DURUM_IKON).map(d => `<option${d === T.durum ? ' selected' : ''}>${d}</option>`).join('')}</select></label><label><input type="checkbox" ${on}="yari"${T.yari ? ' checked' : ''}> Başaran yarım hasar alır</label></div>`;
}
function ktTetOku(p, on) { const v = {}; p.querySelectorAll(`[${on}]`).forEach(e => { v[e.getAttribute(on)] = e.type === 'checkbox' ? e.checked : e.type === 'number' ? ktSay(e.value, 1, 30, 12) : e.value.trim(); }); return v; }
function ktTetPanel(u) {
  const m = ((ktHar(u.sid) || {}).isaretler || []).find(z => z.id === u.m); if (!m) return ''; const I = HR_ISARET[m.t];
  return `<div class="hx-p-bas"><b>${I.ikon} ${esc(I.ad.replace(/ \(.*\)/, ''))}: ${esc(u.ad)}</b><button type="button" data-hx="kapat" title="Kapat">×</button></div>${m.not ? `<p class="hx-p-not">${esc(m.not)}</p>` : ''}${ktTetAlan(ktTet(m), 'data-kt-t')}
    ${m.t === 'tuzak' ? '<label class="hx-p-sat"><input type="checkbox" data-kt-tet-bitir checked> Tuzak artık boşa çıktı (haritadan kalksın)</label>' : ''}
    <div class="hx-p-sat"><button type="button" class="dugme ana" data-kt-tet="${u.id}">🎲 Kurtarma attır ve uygula</button></div><p class="hx-p-not">Çevrimiçi oyuncu kurtarmasını kendi ekranında atar.</p>`;
}
function ktTetUygula(u, T, bitir) {
  const H = ktHar(u.sid), m = H && (H.isaretler || []).find(z => z.id === u.m); if (!m) return true; const h = hedefAdla(u.ad), ne = m.ad || HR_ISARET[m.t].ad.replace(/ \(.*\)/, ''); if (!h || !(h.k || h.x)) { alert(`${u.ad} inisiyatifte ya da grupta bulunamadı.`); return true; }
  const R = T.zar ? ifadeAt(T.zar) : null; if (T.zar && !R) { alert('Hasar ifadesi anlaşılamadı. Örnek: 2d10'); return false; }
  if (m.t !== 'bolge') m.tet = Object.assign({}, m.tet, T); const tam = R ? Math.max(0, R.toplam) : 0, dur = T.durum ? [T.durum] : [];
  const gitti = T.yet && h.k && tpTehdit(h, { tur: 'kurtarma', kim: 'DM', ne, yet: T.yet, kz: T.kz, hasar: tam, hasarDetay: R ? R.detay : '', tip: T.tur, parca: [[tam, T.tur]], yari: !!T.yari, durumlar: dur });
  if (!gitti) {
    let mk = tam, not = R ? R.detay : '', kaldi = true; if (T.yet) { const K = h.k ? olcOyuncuKurtarma(h.k, T.yet, T.kz) : canavarKurtarma(h.x, T.yet, T.kz, false); kaldi = !K.basari; if (K.basari) mk = T.yari ? Math.floor(tam / 2) : 0; not += ` · ${YETENEK_KISA[T.yet]} kurtarması ${K.toplam} ${K.basari ? '✓' : '✗'} (KZ ${T.kz})`; }
    if (mk > 0) { const dv = hasarVer(h, mk, { parca: [[mk, T.tur]] }); mk = dv.mk; if (dv.not) not += ' ' + dv.not; } if (kaldi && dur.length && !etkiBagisik(h, dur[0])) hedefDurum(h, dur[0], true);
    kayitEkle({ kim: u.ad, ne: `${HR_ISARET[m.t].ikon} ${ne}${tam ? `: ${mk} hasar${T.tur ? ' ' + T.tur : ''}` : ''}${kaldi && dur.length ? ` · ${dur[0]}` : ''}`, detay: not, toplam: tam ? mk : kaldi ? '✗' : '✓', oyuncu: !!h.k });
  }
  if (m.t === 'tuzak') { if (bitir) H.isaretler = H.isaretler.filter(z => z !== m); else m.gizli = false; } return true;
}

/* ---- yeni kat, hizalama, boyama */
function ktSahne() { const A = shAktif() || shYeni('1. kat'); return A; }
function ktYeniKat(ust) {
  const A = ktSahne(), H = hrDm(), L = shListe(); if (!ust && ktAltVar(H)) return null; let m = L.length + 1; while (L.some(s => s.ad === `${m}. kat`)) m++;
  const S = { id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ad: ust ? `${m}. kat` : L.some(s => s.ad === 'Bodrum') ? `${m}. kat` : 'Bodrum', guncel: Date.now(), g: '', h: { resimId: '', gen: 0, yuk: 0, hucre: H.hucre || 50, ox: 0, oy: 0, izgara: true, paylas: true, konum: {}, gizli: {}, isaretler: [], boyEk: {}, igneler: [] } }; if (agT(H)) S.h.altigen = H.altigen;
  ['sis', 'sisKisi', 'gorusModu', 'isikFt', 'sisOto', 'zaman', 'hava', 'isikEtki'].forEach(a => { if (H[a] !== undefined) S.h[a] = JSON.parse(JSON.stringify(H[a])); }); if (A.klasor) S.klasor = A.klasor; L.splice(L.indexOf(A) + (ust ? 1 : 0), 0, S);
  if (ust) S.h.altKat = { s: A.id, dx: 0, dy: 0, ft: 10 }; else H.altKat = { s: S.id, dx: 0, dy: 0, ft: 10 }; dmKaydet(); return S;
}
function ktAltSec(id) {
  const H = hrDm(); ktSahne(); if (!id) { delete H.altKat; dmKaydet(); return; } const e = H.altKat || {}, T = ktHar(id); let dx = 0, dy = 0; if (!T) return; const Z = agT(H);
  if (agT(T) !== Z) { if (T.zindan) { alert(`Bu katın ızgarası ${agAd(H)}, seçtiğiniz zindanınki ${agAd(T)}: üst üste bağlanamaz.`); return; } agCevir(T, Z); }
  ignListe(H).forEach(n => { [n.git, ...(n.ek || [])].forEach(g => { if (g && g.s === id) { const p = ignListe(T).find(z => z.id === g.i); if (p) { [dx, dy] = agKayBirim((Z ? n.x : Math.floor(n.x)) - (Z ? p.x : Math.floor(p.x)), (Z ? n.y : Math.floor(n.y)) - (Z ? p.y : Math.floor(p.y)), Z); } } }); }); H.altKat = { s: id, dx, dy, ft: e.ft || 10 }; ktSaydamUygula(H); dmKaydet();
}
/* duvarların çevrelediği kareler; açık alansa null */
function ktDoldur(H, x, y) {
  const [c, r] = hsBoyut(H), T = agT(H), D = H.duvarlar || [], op = H.zindan ? hsOpak(H) : null, G = new Set([y * 1000 + x]), Q = [[x, y]]; if (op && op(y * 1000 + x)) return null;
  while (Q.length) {
    const [a, b] = Q.pop(), p = agM(a, b, T); for (const [X, Y] of agKomsu(a, b, T, true)) {
      const q = agM(X, Y, T), n = Y * 1000 + X; if (G.has(n)) continue; if (D.some(d => hsKesisir(p[0], p[1], q[0], q[1], d.x1, d.y1, d.x2, d.y2))) continue; if (X < 0 || Y < 0 || X >= c || Y >= r) return null; if (op && op(n)) continue; G.add(n); if (G.size > 6000) return null; Q.push([X, Y]);
    }
  } return G;
}
/* ---- saydam resim: üst kat resminin saydam yerleri kendiliğinden boşluk olur */
/* H.alfa = { id: resim, w, h, d: saydam noktalar } · H.saydamOto: resimden bulunan boşluğun son hâli */
function ktSaydam(H) {
  const a = H.alfa; if (!a || a.id !== H.resimId || !H.gen) return KT_BOS; const T = agT(H), im = [T, a.id, H.hucre, H.ox, H.oy, H.gen, H.yuk].join(); if (KT.sy && KT.sy.im === im) return KT.sy.S;
  const D = hsCoz(a.d), h = Math.max(10, +H.hucre || 50), [c, r] = hsBoyut(H), S = new Set(), sx = a.w / H.gen, sy = a.h / H.yuk; S.yarim = new Set();
  for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) { let n = 0, ic = 0; const m = T && agM(x, y, T); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const X = Math.floor(((+H.ox || 0) + (T ? m[0] + (i - 2) * 0.18 : x + (i + 0.5) / 5) * h) * sx), Y = Math.floor(((+H.oy || 0) + (T ? m[1] + (j - 2) * 0.18 : y + (j + 0.5) / 5) * h) * sy); if (X < 0 || Y < 0 || X >= a.w || Y >= a.h) continue; ic++; if (D.has(Y * 1000 + X)) n++; } if (ic > 4 && n * 2 > ic) S.add(y * 1000 + x); else if (n) S.yarim.add(y * 1000 + x); }
  KT.sy = { im, S }; return S;
}
function ktSaydamUygula(H, zorla) {
  if (!H.alfa || H.alfa.id !== H.resimId || (!zorla && (!ktAltVar(H) || H.bosluk))) return 0; const S = ktSaydam(H); if (!S.size) return 0; H.bosluk = hsSar(S); H.saydamOto = H.bosluk; H.saydamIz = [H.hucre, H.ox, H.oy, agT(H)].join(); HS.gorA = ''; return S.size;
}
/* ızgara değişince resimden bulunan boşluk da yeniden oturur */
function ktSaydamTazele(H) { if (!H.saydamOto || H.saydamOto !== H.bosluk || H.saydamIz === [H.hucre, H.ox, H.oy, agT(H)].join()) return; ktSaydamUygula(H, true); }

/* ---- kat ekleme sihirbazı: resim → hizala → boşluk */
function ktSihirPanel() {
  const Z = KT.sihir, H = hrDm(), ad = Z.ust ? 'Üst kat' : 'Alt kat', bas = `<div class="hx-p-bas"><b>🏢 ${ad} ekle</b><button type="button" data-hx="kapat" title="Kapat">×</button></div><div class="kt-adim">${['Resim', 'Hizala', 'Boşluk'].map((a, i) => `<span class="${i + 1 === Z.adim ? 'simdi' : i + 1 < Z.adim ? 'bitti' : ''}">${i + 1}. ${a}</span>`).join('')}</div>`;
  if (Z.adim > 1 && !ktAltVar(H)) { KT.sihir = null; return ''; }
  if (Z.adim === 1) {
    const b = new Set(ktKatlar(dm.sahneAktif).map(z => z.id)), L = shListe().filter(s => s.id !== dm.sahneAktif && !b.has(s.id));
    return `${bas}<p class="hx-p-not">${ad}ın harita resmini seçin. ${Z.ust ? 'Zemini olmayan yerleri saydam olan PNG ya da WebP seçerseniz boşluklar kendiliğinden açılır.' : 'Bu katın resminde saydam yer varsa boşluklar kendiliğinden açılır.'}</p>
      <div class="hx-p-sat"><label class="dugme kucuk ana">🖼 Resim seç<input type="file" accept="image/*" data-kt-sresim hidden></label><button type="button" class="dugme kucuk" data-kt="s-bos">Resimsiz ekle</button></div>
      ${L.length ? `<label class="hx-p-sat">ya da var olan sahne <select data-kt-svar><option value="">— seçin —</option>${L.map(s => `<option value="${s.id}">${esc(s.ad)}</option>`).join('')}</select></label>` : ''}`;
  }
  const A = H.altKat, son = Z.adim === 3, n = ktCoz(H.bosluk).size, m = (HR.dmKok || {})._mod, d = (v, a, t) => `<button type="button" class="dugme kucuk${m === v ? ' ana' : ''}" data-kt-mod="${v}" title="${t}">${a}</button>`;
  if (!son) return `${bas}<p class="hx-p-not">${Z.ayni ? '✔ İki resim aynı ölçüde: kendiliğinden üst üste oturdu.' : 'Alttaki kat soluk görünüyor. Haritayı sürükleyerek ya da oklarla iki katı üst üste getirin.'}</p>
      <div class="hx-p-sat kt-ok">${[['◀', -1, 0], ['▲', 0, -1], ['▼', 0, 1], ['▶', 1, 0]].map(([i, x, y]) => `<button type="button" class="dugme kucuk" data-kt-kay="${x},${y}" aria-label="Alt katı kaydır ${i}">${i}</button>`).join('')}<small>${A.dx || 0}, ${A.dy || 0} kare</small></div>
      <div class="hx-p-sat"><label>Kat yüksekliği <input type="number" min="5" max="200" step="5" value="${A.ft || 10}" data-kt-ft style="width:60px"> ft</label><button type="button" class="dugme kucuk ana" data-kt="s-ileri">İleri ▶</button></div>`;
  return `${bas}<p class="hx-p-not">${n && H.saydamOto === H.bosluk ? `✔ Resmin saydam yerlerinden ${n} kare boşluk bulundu. İsterseniz düzeltin.` : `Alt katın görüneceği yeri sürükleyerek çizin: merdiven boşluğu, balkon önü…${n ? ` Şu an ${n} kare.` : ''}`}</p>
      <div class="hx-p-sat">${d('ktKutu', '⬜ Alan', 'Sürükleyerek alan çizin')}${d('ktDolu', '🪄 Duvarların içi', 'Kapalı bir odaya tıklayın')}${d('ktSil', '🧽 Sil', 'Sürüklediğiniz alanı kapatır')}</div>
      <div class="hx-p-sat">${d('ktMer', '🪜 Merdiven koy', 'Haritaya tıklayın: iki kata da merdiven konur')}<button type="button" class="dugme kucuk ana" data-kt="s-bitti">✔ Bitti</button></div>`;
}
function ktSihirAc() { const k = HR.dmKok; if (k) hxPanelYaz(k, 'kt', ktPanel(k)); hrDmYenile(); }
/* hizalama ve boşluk her zaman üstteki katta yapılır */
function ktSihirGec(ustId) { const s = shListe().find(z => z.id === ustId), Z = KT.sihir; if (s && s.id !== dm.sahneAktif) shGec(s); KT.sihir = Z; Z.adim = 2; KT.hayalet = true; if (HR.dmKok) HR.dmKok._mod = 'ktHiza'; ktSihirAc(); }
function ktSihirIs(ne) {
  const Z = KT.sihir, k = HR.dmKok; if (!Z) return;
  if (ne === 'ileri') { Z.adim = 3; KT.hayalet = false; k._mod = 'ktKutu'; KT.ne = 'bosluk'; ktSihirAc(); }
  else if (ne === 'bitti') { KT.sihir = null; KT.hayalet = false; k._mod = ''; hxPanelKapat(k); hrDmYenile(); gaBilgi('🏢 Kat hazır: sağdaki düğmelerle katlar arasında geçin'); }
  else if (ne === 'bos') { const bu = (ktSahne() || {}).id, S = ktYeniKat(Z.ust); if (!S) return; const T = hrDm(); Object.assign(S.h, { altigen: agT(T), hucre: T.hucre, ox: T.ox, oy: T.oy, gen: T.gen, yuk: T.yuk }); Z.ayni = true; grKaydet(); ciz(); ktSihirGec(Z.ust ? S.id : bu); }
}
function ktSihirVar(id) { const Z = KT.sihir, bu = (ktSahne() || {}).id; if (Z.ust) { shGec(shListe().find(s => s.id === id)); KT.sihir = Z; ktAltSec(bu); } else ktAltSec(id); Z.ayni = false; ktSihirGec(Z.ust ? id : bu); }
function ktSihirResim(f) {
  const Z = KT.sihir, bu = (ktSahne() || {}).id, S = ktYeniKat(Z.ust); if (!S) return; const T = hrDm(), E = { gen: T.gen, yuk: T.yuk, hucre: T.hucre, ox: +T.ox || 0, oy: +T.oy || 0, var: !!T.resimId }; grKaydet(); shGec(S); KT.sihir = Z;
  hrResimYukle(f, r => {
    const H = hrDm(), o = r.gen / E.gen; Z.ayni = E.var && Math.abs(r.gen / r.yuk / (E.gen / E.yuk) - 1) < 0.02 && (!r.kare || Math.abs(r.kare.hucre / (E.hucre * o) - 1) < 0.05); if (Z.ayni) Object.assign(H, { hucre: Math.round(E.hucre * o * 1000) / 1000, ox: Math.round(E.ox * o * 100) / 100, oy: Math.round(E.oy * o * 100) / 100 }); else if (!r.kare && E.var) H.hucre = E.hucre;
    setTimeout(() => { const s = shAktif(); if (s) shKaydet(s); grKaydet(); const u = Z.ust ? S.id : bu; if (!Z.ust) { shGec(shListe().find(z => z.id === bu)); KT.sihir = Z; } ktSaydamUygula(hrDm()); dmKaydet(); ktSihirGec(u); }, 0);
  });
}
function ktBoya(C, ekle) { const H = hrDm(), a = KT.ne === 'ic' ? 'ic' : 'bosluk', S = new Set(ktCoz(H[a])); C.forEach(n => { if (ekle) S.add(n); else S.delete(n); }); if (S.size) H[a] = hsSar(S); else delete H[a]; HS.gorA = ''; dmKaydet(); hrDmYenile(); }
function ktPanel(k) {
  if (KT.sihir) { const s = ktSihirPanel(k); if (s) return s; }
  const H = hrDm(), K = ktKatlar(dm.sahneAktif), m = k._mod, A = H.altKat, ak = ktAltVar(H), L = shListe(), yuk = new Set(K.filter(z => z.z >= 0).map(z => z.id)); if (!L.length || !dm.sahneAktif) yuk.add('');
  const b = (v, ad, t) => `<button type="button" class="dugme kucuk${m === v ? ' ana' : ''}" data-kt-mod="${v}" title="${t}">${ad}</button>`, ic = KT.ne === 'ic', dolu = ktCoz(ic ? H.ic : H.bosluk).size;
  return `<div class="hx-p-bas"><b>🏢 Katlar ve boşluk</b><button type="button" data-hx="kapat" title="Kapat">×</button></div>
    ${K.length > 1 ? `<div class="kt-sema">${K.map(z => `<button type="button" class="dugme kucuk${z.z ? '' : ' ana'}" data-kt-git="${z.id}"><b>${esc(shSahneAd(z.id))}</b><small>${z.z ? `${z.z > 0 ? '↑' : '↓'} ${ktFt(z.z)}` : 'buradasınız'}</small></button>`).join('')}</div>` : '<p class="hx-p-not">Bu haritanın üstüne ya da altına bir kat ekleyin; boşluk açtığınız yerden alt kat ve oradakiler görünür.</p>'}
    <div class="hx-p-sat"><button type="button" class="dugme kucuk" data-kt="ustEkle">＋ Üst kat</button>${ak ? '' : '<button type="button" class="dugme kucuk" data-kt="altEkle">＋ Alt kat</button>'}</div>
    <label class="hx-p-sat">Bu katın altında <select data-kt-alt><option value="">— kat yok —</option>${L.filter(s => !yuk.has(s.id) && s.id !== dm.sahneAktif || (A && A.s === s.id)).map(s => `<option value="${s.id}"${ak && A.s === s.id ? ' selected' : ''}>${esc(s.ad)}</option>`).join('')}</select></label>
    ${ak ? `<div class="hx-p-sat"><label>Kat yüksekliği <input type="number" min="5" max="200" step="5" value="${A.ft || 10}" data-kt-ft style="width:60px"> ft</label></div>
    <details class="hs-gel"${KT.hiz ? ' open' : ''}><summary data-kt="hiz">Katlar üst üste oturmuyorsa kaydırın</summary><div class="hx-p-sat"><label><input type="checkbox" data-kt-hayalet${KT.hayalet ? ' checked' : ''}> Alt katı soluk göster</label></div><div class="hx-p-sat kt-ok">${[['◀', -1, 0], ['▲', 0, -1], ['▼', 0, 1], ['▶', 1, 0]].map(([i, x, y]) => `<button type="button" class="dugme kucuk" data-kt-kay="${x},${y}" aria-label="Alt katı kaydır ${i}">${i}</button>`).join('')}<small>${A.dx || 0}, ${A.dy || 0} kare</small></div></details>` : ''}
    <b class="hs-bas">Çiz</b><div class="hx-p-sat kt-ne"><button type="button" class="dugme kucuk${ic ? '' : ' ana'}" data-kt-ne="bosluk" title="Zemini olmayan yer: merdiven boşluğu, balkon altı, çukur">🕳 Boşluk</button><button type="button" class="dugme kucuk${ic ? ' ana' : ''}" data-kt-ne="ic" title="Kapalı yer: yağmur ve kar buraya yağmaz">🏠 İç mekân</button></div>
    <div class="hx-p-sat">${b('ktKutu', '⬜ Alan', 'Sürükleyerek alan çizin')}${b('ktDolu', '🪄 Duvarların içi', 'Kapalı bir odaya tıklayın: içi bütünüyle seçilir')}${b('ktSil', '🧽 Sil', 'Sürüklediğiniz alanı eski hâline getirir')}${!ic && H.alfa && H.alfa.id === H.resimId && H.saydamOto !== H.bosluk ? '<button type="button" class="dugme kucuk" data-kt="saydam" title="Resmin saydam yerlerini boşluk yapar">✨ Resmin saydam yeri</button>' : ''}${dolu ? '<button type="button" class="dugme kucuk" data-kt="temizle">Tümünü sil</button>' : ''}</div>
    <p class="hx-p-not">${ic ? 'Yağmur, kar ve sis iç mekâna girmez.' : `${ak ? 'Boşluktan alt kat görünür; aşağıdakiler de kenardakileri ve uçanları görür. Üstüne basan düşer, uçan geçer.' : 'Alt kat seçilmezse boşluk bir çukur olur.'}`}${dolu ? ` Şu an ${dolu} kare.` : ''}</p>`;
}
/* çatı ve ağaç tepesi paneli */
function ktUstPanel() {
  const H = hrDm(), L = H.ustler || [], s = L.find(u => u.id === KT.sec);
  return `<div class="hx-p-bas"><b>🏠 Çatı ve üst görsel</b><button type="button" data-hx="kapat" title="Kapat">×</button></div><p class="hx-p-not">Jetonların üstünde durur; altına giren oyuncuya açılır. Aşağıdan hazır birini koyun ya da arka planı saydam bir PNG / WebP yükleyin.</p>
    <div class="hx-p-sat"><label class="dugme kucuk ana">＋ Kendi görselinizi ekleyin<input type="file" accept="image/png,image/webp,image/*" multiple data-kt-ust hidden></label></div>${ktHazirHTML()}
    ${L.length ? `<div class="kt-ustliste">${L.map(u => `<button type="button" class="dugme kucuk${u === s ? ' ana' : ''}" data-kt-usec="${u.id}">${KT_UST[u.tur === 'agac' ? 'agac' : 'cati'][0]} ${esc(u.ad || 'Görsel')}</button>`).join('')}</div>` : ''}
    ${s ? `<div class="hx-p-sat">${Object.entries(KT_UST).map(([v, [i, a, t]]) => `<button type="button" class="dugme kucuk${(s.tur === 'agac' ? 'agac' : 'cati') === v ? ' ana' : ''}" data-kt-utur="${v}" title="${t}">${i} ${a}</button>`).join('')}</div><p class="hx-p-not">${KT_UST[s.tur === 'agac' ? 'agac' : 'cati'][2]}</p>
    ${s.tur === 'agac' ? '' : `<div class="hx-p-sat"><button type="button" class="dugme kucuk${s.uz ? ' ana' : ''}" data-kt-uis="uz" aria-pressed="${!!s.uz}" title="Savaş sisi açıkken oyuncular bu çatıyı dışarıdan görür">${s.uz ? '✔' : '👁'} Uzaktan görünsün</button></div><p class="hx-p-not">${s.uz ? 'Oyuncular çatıyı sisin üstünde, dışarıdan görür; içi kapalı kalır.' : 'Oyuncular çatıyı ancak yanına varınca görür; o ana dek üstünde sis vardır.'}</p>`}
    <div class="hx-p-sat"><button type="button" class="dugme kucuk" data-kt-uis="don">⟳ Döndür</button><button type="button" class="dugme kucuk" data-kt-uis="yay">⤢ Haritaya yay</button><button type="button" class="dugme kucuk" data-kt-uis="gizle">${s.gizli ? '👁 Oyunculara göster' : '🚫 Gizle'}</button><button type="button" class="dugme kucuk" data-kt-uis="sil">🗑 Sil</button></div><p class="hx-p-not">Haritada sürükleyerek taşıyın. Mavi tutamaçlar: köşe enine ve boyuna, sağ kenar genişliği, alt kenar yüksekliği değiştirir. Shift oranı korur.</p>` : ''}`;
}
function ktUstOku(f, sinir) {
  return new Promise((ok, red) => { const r = new FileReader(); r.onerror = () => red(new Error('okunamadı')); r.onload = () => { const im = new Image(); im.onerror = () => red(new Error('açılamadı')); im.onload = () => {
    let en = Math.min(sinir || 1600, Math.max(im.width, im.height)), v = ''; for (let i = 0; i < 12; i++) { const o = Math.min(1, en / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * o)); c.height = Math.max(1, Math.round(im.height * o)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); v = c.toDataURL('image/webp', i < 3 ? 0.8 - i * 0.15 : 0.6); if (v.length < 590000) break; en *= 0.8; } if (v.length < 590000) ok({ v, w: im.width, h: im.height }); else red(new Error('çok büyük')); }; im.src = r.result; }; r.readAsDataURL(f); });
}
async function ktUstEkle(L) {
  const H = hrDm(), h = Math.max(10, +H.hucre || 50), [W, Hh] = hrSahneBoyut(H); H.ustler = H.ustler || [];
  for (const f of L) {
    try {
      if (H.ustler.length >= 60) { alert('En fazla 60 üst görsel konabilir.'); break; } const o = await ktUstOku(f), g = grEkle(o.v); if (!g) throw new Error('kaydedilemedi'); const u = { id: hxYeniId(), g, ad: f.name.replace(/\.[^.]+$/, '').slice(0, 40), x: 1, y: 1, w: 4, h: 4, r: 0, tur: /tree|agac|ağaç|foliage|canopy|leaves|branch/i.test(f.name) ? 'agac' : 'cati', uz: 1 };
      const e = /(?<!\d)(\d{1,3})\s*[x×]\s*(\d{1,3})(?!\d)/i.exec(f.name); if (H.resimId && Math.abs(o.w / o.h / (W / Hh) - 1) < 0.02 && Math.max(o.w, o.h) > 1200) Object.assign(u, { x: -(+H.ox || 0) / h, y: -(+H.oy || 0) / h, w: W / h, h: Hh / h }); else if (e && Math.abs(o.w / o.h / (e[1] / e[2]) - 1) < 0.05) Object.assign(u, { w: +e[1], h: +e[2] }); else u.h = Math.max(0.5, Math.round(4 * o.h / o.w * 10) / 10);
      ['x', 'y', 'w', 'h'].forEach(a => { u[a] = Math.round(u[a] * 1000) / 1000; }); H.ustler.push(u); KT.sec = u.id;
    } catch (er) { alert(`${f.name}: görsel ${er.message}.`); }
  } HR.dmKok._mod = 'ktUst'; dmKaydet(); hrDmYenile(); hxPanelYaz(HR.dmKok, 'ktust', ktUstPanel());
}
/* jeton paneli: yükseklik ve halka */
function ktJPanel(ad) {
  const H = hrDm(), z = H.yuksek && ad in H.yuksek ? +H.yuksek[ad] || 0 : null, a = (H.jetonAura || {})[ad] || {};
  return `<div class="hx-p-bas"><b>🪽 ${esc(ad)}</b><button type="button" data-hx="kapat" title="Kapat">×</button></div>
    <div class="hx-p-sat"><span>${z == null ? 'Yerde' : `${z} ft yukarıda`}</span><button type="button" class="dugme kucuk" data-kt-j="5">▲ 5 ft</button><button type="button" class="dugme kucuk" data-kt-j="-5">▼ 5 ft</button>${z == null ? '' : '<button type="button" class="dugme kucuk" data-kt-j="dus" title="Uçuşu kesildi: yükseklik kadar düşme hasarı">🕳 Düşür</button>'}</div>
    <p class="hx-p-not">Kısayol: jetona tıklayıp E ile yükseltin, Q ile alçaltın. Uzaklıklar yüksekliği de sayar.</p>
    <div class="hx-p-sat"><label>Halka <input type="number" min="0" max="120" step="5" value="${a.ft || 0}" data-kt-aura="ft" style="width:60px"> ft</label><label>Renk <input type="color" value="${a.c || '#ffd23f'}" data-kt-aura="c"></label></div><p class="hx-p-not">Halka jetonla birlikte yürür; oyuncular da görür (aura, ışık menzili, tehdit alanı).</p>`;
}
function ktDmCiz(k) {
  ktSeritCiz(k); const p = k.querySelector('.hx-panel');
  if (p && !p.hidden && !(p.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName))) { const h = p.dataset.tur === 'kt' ? ktPanel(k) : p.dataset.tur === 'ktust' ? ktUstPanel() : p.dataset.tur === 'ktj' && KT.jad ? ktJPanel(KT.jad) : ''; if (h && p._kh !== h) { p._kh = h; p.innerHTML = h; } }
  k.classList.toggle('kt-boya', /^kt(Kutu|Sil|Dolu|Hiza|Mer|Hedef|Isin)$/.test(k._mod || ''));
  const el = k.querySelector('.kt-katlar'), K = ktKatlar(dm.sahneAktif); if (!el) return; const H = K.length < 2 ? '' : ktDonuk(() => K.map(z => { const n = z.z ? ktJeton(z.id).filter(j => !j.bekle).length : 0, b = shSahneAd(z.id); return `<button type="button" class="${z.z ? '' : 'aktif'}" data-kt-git="${z.id}" title="${esc(b)}: ${z.z ? 'bu kata geç' : 'buradasınız'}">${esc(b)}${n ? `<i>${n}</i>` : ''}</button>`; }).join(''));
  if (el._h !== H) { el._h = H; el.innerHTML = H; } el.hidden = !H;
  let ic = k.querySelector('.kt-icsvg'); const t = hrDm().ic, gor = /^kt/.test(k._mod || '') && KT.ne === 'ic' && t; if (!gor) { if (ic) ic.remove(); } else { const d = k._d, h = Math.max(10, +d.hucre || 50), [W, Hh] = hrSahneBoyut(d), s = `<svg class="kt-icsvg" width="${W}" height="${Hh}"><path d="${ktYol(t, h, +d.ox || 0, +d.oy || 0)}"/></svg>`; if (!ic || ic._s !== s) { if (ic) ic.remove(); k.querySelector('.hr-isaretler').insertAdjacentHTML('beforebegin', s); k.querySelector('.kt-icsvg')._s = s; } }
}

if (KT_DM) {
  hrDmSec.tasinabilir = (f => j => !j.kat2 && f(j))(hrDmSec.tasinabilir);
  /* DM jetonu bıraktı */
  { const _b = hrDmSec.birak; hrDmSec.birak = function (j, x, y) { const p = hrDm().konum[j.ad], e = p && p.slice(); const r = _b.apply(this, arguments); try { ktTasindi(j.ad, e, ''); } catch (er) { console.error(er); } return r; }; }
  { const _ts = alanTurSonu; alanTurSonu = function (ie) {
    const r = _ts.apply(this, arguments); try { const j = ie && hrDmJetonlar().find(z => z.ad === ie.ad && !z.bekle && !z.dustu && !z.ucar); if (j) (hrDm().isaretler || []).forEach(m => { const T = ktTet(m); if (T && !T.sorma && m.t !== 'tuzak' && ktIc(m, j.x, j.y, j.boy)) ktUyar({ tur: 'tet', ad: j.ad, sid: shBu(), m: m.id, metin: `${HR_ISARET[m.t].ikon} ${j.ad}: turunu ${HR_ISARET[m.t].ad.replace(/ \(.*\)/, '').toLocaleLowerCase('tr')} alanında bitirdi` }); }); } catch (e) { console.warn(e); } return r;
  }; }
  /* oyuncudan gelenler */
  { const _hm = haritaDmMesaj; haritaDmMesaj = function (b, m) {
    const kisi = f => kisiIle(b && b.esId, () => shYayinIle(f));
    if (m.t === 'haritaIste') { const v = kisi(() => { if (hrDm().paylas === false) return null; const k = ktKatlar(shBu()).find(z => z.z && z.H.resimId === m.id); return k ? ktResim(k.id) : null; }); if (v) { hrResimGonder(b, String(m.id), v, true); return undefined; } }
    if (m.t !== 'jeton' || !b.esId) return _hm.apply(this, arguments);
    const once = kisi(() => { const p = hrDm().konum[m.ad]; return p ? p.slice() : null; }), N = b._kt && b._kt.ad === m.ad && Date.now() - b._kt.t < 8000 ? b._kt.k : ''; b._kt = null; const r = _hm.apply(this, arguments);
    kisi(() => { const p = hrDm().konum[m.ad]; if (once && p && (p[0] !== once[0] || p[1] !== once[1])) ktTasindi(m.ad, once, N); }); return r;
  }; }
  { const _em = esDmMesaj; esDmMesaj = function (conn, m) {
    if (!m || (m.t !== 'ktNiyet' && m.t !== 'ktDikey')) return _em.apply(this, arguments); const b = ES.baglantilar.get(conn.peer); if (!b || !b.esId) return undefined; const ad = String(m.ad || '');
    if (m.t === 'ktNiyet') { b._kt = { ad, k: ['uc', 'dus', 'in'].includes(m.k) ? m.k : '', t: Date.now() }; return undefined; }
    const Q = kisiIle(b.esId, () => shYayinIle(() => { const j = hrDmJetonlar().find(z => z.ad === ad && z.oyuncu && z.esId === b.esId); return j ? { sid: shBu(), havada: !!j.ucar } : null; })); if (!Q) return undefined;
    const k = dm.karakterler.find(z => z.ch && z.ch.esId === b.esId), n = +m.n > 0 ? 5 : -5; if (n > 0 && !Q.havada && !(k && (hesaplaK(k).ucma || 0) > 0)) { esGonder(conn, { t: 'bildirim', metin: '🪽 Uçma hızın yok.' }); return undefined; }
    const yz = ktDikey(ad, Q.sid, n); if (yz) esGonder(conn, { t: 'bildirim', metin: yz }); return undefined;
  }; }
  /* tek kat değil: haritada E / Q */
  document.addEventListener('keydown', e => {
    const h = String(e.key).toLowerCase(); if ((h !== 'e' && h !== 'q') || e.ctrlKey || e.metaKey || e.altKey) return; const k = jkHazir(e); if (!k) return; const S = jkSecili(k); if (!S.length) return; e.preventDefault(); let y = ''; S.forEach(j => { y = ktDikey(j.ad, dm.sahneAktif || '', h === 'e' ? 5 : -5) || y; }); if (y) e8Bilgi(`${S.length === 1 ? S[0].ad + ': ' : ''}${y}`);
  });
  /* işaretin panelinde: girince ne olsun */
  { const _ip = isPanelHTML; isPanelHTML = function (m) {
    const h = _ip.apply(this, arguments), T = ktTet(m); if (!T) return h;
    return h + `<details class="hs-gel kt-tet"${m.tet ? ' open' : ''}><summary>Üstüne basınca ne olsun</summary><div data-kt-is="${esc(m.id)}">${ktTetAlan(T, 'data-kt-m')}<label class="hx-p-sat"><input type="checkbox" data-kt-sorma${T.sorma ? '' : ' checked'}> Jeton girince beni uyar</label></div></details>`;
  }; }
  document.addEventListener('change', e => {
    const t = e.target, k = HR.dmKok; if (!t.closest || !k) return; const s = t.closest('[data-kt-is]'), H = hrDm();
    if (s) { const m = (H.isaretler || []).find(z => z.id === s.dataset.ktIs); if (m) { m.tet = ktTetOku(s, 'data-kt-m'); if (!s.querySelector('[data-kt-sorma]').checked) m.tet.sorma = true; dmKaydet(); } return; }
    if (t.matches('[data-kt-sresim]')) { const f = t.files[0]; t.value = ''; if (f) ktSihirResim(f); }
    else if (t.matches('[data-kt-svar]')) { if (t.value) ktSihirVar(t.value); }
    else if (t.matches('[data-dv-yt]')) { const p = t.closest('.hx-panel'), v = [...p.querySelectorAll('[data-dv-yt]')].map(e => (e.value === '' ? null : ktSay(e.value, 0, 500, null))); if (v[0] === 0) v[0] = null; DVC.yt = v[0] == null && v[1] == null ? null : v; if (DVC.yt && v[0] != null && v[1] != null && v[0] >= v[1]) DVC.yt = [v[1], v[0]]; t.blur(); hxCiz(k); }
    else if (t.matches('[data-kt-alt]')) { ktAltSec(t.value); t.blur(); hrDmYenile(); }
    else if (t.matches('[data-kt-ft]') && H.altKat) { H.altKat.ft = Math.max(5, ktSay(t.value, 5, 200, 10)); dmKaydet(); hrDmYenile(); }
    else if (t.matches('[data-kt-hayalet]')) { KT.hayalet = t.checked; t.blur(); hrDmYenile(); }
    else if (t.matches('[data-kt-ust]')) { const L = [...t.files]; t.value = ''; if (L.length) ktUstEkle(L); }
    else if (t.matches('[data-kt-aura]') && KT.jad) { const p = t.closest('.hx-panel'), ft = ktSay(p.querySelector('[data-kt-aura="ft"]').value, 0, 120, 0), c = p.querySelector('[data-kt-aura="c"]').value; H.jetonAura = H.jetonAura || {}; if (ft >= 5) H.jetonAura[KT.jad] = { ft, c }; else delete H.jetonAura[KT.jad]; dmKaydet(); hrDmYenile(); }
  });
  const ktMod = (k, v) => { k._mod = v; HR.arac = null; HX.secEsya = null; };
  document.addEventListener('click', e => {
    const k = HR.dmKok; if (!k || !e.target.closest) return; if (e.target.closest('.hx-panel [data-hx="kapat"]') && (/^kt/.test(k._mod || '') || KT.sihir)) { k._mod = ''; KT.hayalet = false; KT.sihir = null; setTimeout(hrDmYenile, 0); return; }
    const b = e.target.closest('[data-kt],[data-kt-mod],[data-kt-git],[data-kt-kay],[data-kt-ne],[data-kt-usec],[data-kt-utur],[data-kt-uis],[data-kt-uy],[data-kt-tet],[data-kt-j],[data-kt-jac],[data-kt-efekt]'); if (!b) return; const H = hrDm(), D = b.dataset;
    if (D.ktEfekt) { ktEfekt(k, D.ktEfekt === 'karart' ? '' : D.ktEfekt); if (ES.baglantilar) ES.baglantilar.forEach(z => { if (z.esId) esGonder(z.conn, { t: 'ktEfekt', e: D.ktEfekt }); }); e8Bilgi(`${KT_EFEKT[D.ktEfekt][0]} Oyunculara gönderildi`); return; }
    if (D.ktGit) { const s = shListe().find(z => z.id === D.ktGit); const ac = !k.querySelector('.hx-panel').hidden && k.querySelector('.hx-panel').dataset.tur === 'kt'; if (s && s.id !== dm.sahneAktif) { shGec(s); if (ac && HR.dmKok) hxPanelYaz(HR.dmKok, 'kt', ktPanel(HR.dmKok)); } return; }
    if (D.ktJac) { KT.jad = D.ktJac; if (dm.masaPop && typeof masaPopAc === 'function') masaPopAc(''); hxPanelYaz(k, 'ktj', ktJPanel(KT.jad)); return; }
    if (D.ktJ) { if (D.ktJ === 'dus') ktDus(KT.jad, dm.sahneAktif || ''); else ktDikey(KT.jad, dm.sahneAktif || '', +D.ktJ); hrDmYenile(); return; }
    if (D.ktMod) { ktMod(k, k._mod === D.ktMod ? '' : D.ktMod); if (k._mod === 'ktDolu') gaBilgi('🪄 Duvarları kapalı bir odanın içine tıklayın'); hrDmYenile(); return; }
    if (D.ktNe) { KT.ne = D.ktNe; if (!/^kt/.test(k._mod || '')) ktMod(k, 'ktKutu'); hrDmYenile(); return; }
    if (D.ktKay && H.altKat) { const Z = agT(H); let [x, y] = D.ktKay.split(',').map(Number); if (Z && agSatir(Z)) y *= 2; else if (Z) x *= 2; H.altKat.dx = (H.altKat.dx || 0) + x; H.altKat.dy = (H.altKat.dy || 0) + y; KT.hiz = true; dmKaydet(); hrDmYenile(); return; }
    if (D.ktUsec) { KT.sec = D.ktUsec; ktMod(k, 'ktUst'); hrDmYenile(); return; }
    const s = (H.ustler || []).find(u => u.id === KT.sec);
    if (D.ktUtur && s) { s.tur = D.ktUtur; dmKaydet(); hrDmYenile(); return; }
    if (D.ktUis && s) {
      if (D.ktUis === 'sil') { H.ustler = H.ustler.filter(u => u !== s); KT.sec = ''; } else if (D.ktUis === 'gizle') s.gizli = !s.gizli; else if (D.ktUis === 'uz') s.uz = s.uz ? 0 : 1; else if (D.ktUis === 'don') { s.r = ((s.r || 0) + 1) % 4; [s.w, s.h] = [s.h, s.w]; }
      else { const h = Math.max(10, +H.hucre || 50), [W, Hh] = hrSahneBoyut(H); Object.assign(s, { x: -(+H.ox || 0) / h, y: -(+H.oy || 0) / h, w: W / h, h: Hh / h, r: 0 }); } dmKaydet(); hrDmYenile(); return;
    }
    if (D.ktUy) {
      const u = KT.uyari.find(z => z.id === D.u); if (!u) return; const kaldir = () => { KT.uyari = KT.uyari.filter(z => z !== u); };
      if (D.ktUy === 'ac') { const h = ktTetPanel(u); if (h) hxPanelYaz(k, 'kttet', h); else { kaldir(); ktSeritCiz(k); } return; }
      kaldir(); const T = ktHar(u.sid);
      if (D.ktUy === 'dus' || D.ktUy === 'in') ktDus(u.ad, u.sid, D.ktUy === 'in'); else if (D.ktUy === 'uc' && T) { T.yuksek = T.yuksek || {}; T.yuksek[u.ad] = 0; ktBitti(); } else if (D.ktUy === 'geri' && T) { T.konum[u.ad] = u.eski; ktBitti(); } ktSeritCiz(k); return;
    }
    if (D.ktTet) { const u = KT.uyari.find(z => z.id === D.ktTet), p = b.closest('.hx-panel'); if (!u) { hxPanelKapat(k); return; } const x = p.querySelector('[data-kt-tet-bitir]'); if (ktTetUygula(u, ktTetOku(p, 'data-kt-t'), !!(x && x.checked))) { KT.uyari = KT.uyari.filter(z => z !== u); hxPanelKapat(k); ktBitti(); } return; }
    if (D.kt === 'panel') { ktMod(k, ''); hxPanelYaz(k, 'kt', ktPanel(k)); }
    else if (D.kt === 'ust') { ktMod(k, 'ktUst'); hxPanelYaz(k, 'ktust', ktUstPanel()); hrDmYenile(); }
    else if (D.kt === 'hiz') { e.preventDefault(); KT.hiz = !KT.hiz; if (!KT.hiz) KT.hayalet = false; hrDmYenile(); }
    else if (D.kt === 'temizle') { delete H[KT.ne === 'ic' ? 'ic' : 'bosluk']; dmKaydet(); hrDmYenile(); }
    else if (D.kt === 'ustEkle' || D.kt === 'altEkle') { KT.sihir = { ust: D.kt === 'ustEkle', adim: 1 }; ktMod(k, ''); hxPanelYaz(k, 'kt', ktPanel(k)); }
    else if (D.kt === 'saydam') { delete H.bosluk; ktSaydamUygula(H, true); HS.gorA = ''; dmKaydet(); hrDmYenile(); }
    else if (/^s-/.test(D.kt || '')) ktSihirIs(D.kt.slice(2));
  });
  /* haritada çizim ve üst görsel taşıma */
  { const _hb = hxBas; hxBas = function (k, e) {
    const m = k._mod || ''; if (!hxDmMi(k) || !/^kt/.test(m) || !k._g || !k._d || (e.target.closest && e.target.closest('.hx-arac, .hx-panel, .hv-rozet, .hr-zoom, .hr-esya-arac, .kt-katlar, .kt-serit'))) return _hb.apply(this, arguments); if (e.pointerType === 'mouse' && e.button !== 0) return false;
    const H = hrDm(), d = k._d, h = Math.max(10, +d.hucre || 50), ox = +d.ox || 0, oy = +d.oy || 0; const dinle = (f, bit) => { const son = ev => { removeEventListener('pointermove', f); removeEventListener('pointerup', son); removeEventListener('pointercancel', son); bit(ev); }; addEventListener('pointermove', f); addEventListener('pointerup', son); addEventListener('pointercancel', son); };
    if (m === 'ktUst') {
      const el = e.target.closest && e.target.closest('.kt-ust'); if (!el) return false; const u = (H.ustler || []).find(z => z.id === el.dataset.u); if (!u) return false; e.preventDefault(); const tk = e.target.classList, tut = tk.contains('kt-tut'), en = !tk.contains('boy'), boy = !tk.contains('en'), [sx, sy] = hrSahneNokta(k, e), i = Object.assign({}, u); let o = false; if (KT.sec !== u.id) { KT.sec = u.id; hrDmYenile(); }
      dinle(ev => { const [px, py] = hrSahneNokta(k, ev), dx = (px - sx) / h, dy = (py - sy) / h, y = v => ev.altKey ? Math.round(v * 100) / 100 : Math.round(v * 4) / 4; if (!o && Math.hypot(px - sx, py - sy) * k._g.z < 4) return; o = true; KT.tasi = true; if (tut) { if (en) u.w = Math.max(0.5, y(i.w + dx)); if (boy) u.h = Math.max(0.5, y(i.h + dy)); if (ev.shiftKey) { if (en) u.h = Math.round(u.w * i.h / i.w * 1000) / 1000; else u.w = Math.round(u.h * i.w / i.h * 1000) / 1000; } } else { u.x = y(i.x + dx); u.y = y(i.y + dy); } ktUstCiz(Object.assign(k, { _d: Object.assign({}, k._d, { ustler: (H.ustler || []) }) })); }, ev => { KT.tasi = false; if (ev.type === 'pointercancel') Object.assign(u, i); if (o) dmKaydet(); hrDmYenile(); }); return true;
    }
    if (m === 'ktHedef' || m === 'ktIsin') return typeof blHaritaTik === 'function' ? blHaritaTik(k, e, m) : false;
    if (m === 'ktHiza') { if (!H.altKat) return false; e.preventDefault(); const [sx, sy] = hrSahneNokta(k, e), x = H.altKat.dx || 0, y = H.altKat.dy || 0; dinle(ev => { const [px, py] = hrSahneNokta(k, ev), q = agKayBirim((px - sx) / h, (py - sy) / h, agT(H)), a = x + q[0], b = y + q[1]; if (a === H.altKat.dx && b === H.altKat.dy) return; H.altKat.dx = a; H.altKat.dy = b; hrDmYenile(); }, ev => { if (ev.type === 'pointercancel') { H.altKat.dx = x; H.altKat.dy = y; } dmKaydet(); hrDmYenile(); }); return true; }
    e.preventDefault(); const yer = ev => { const [px, py] = hrSahneNokta(k, ev), [c, r] = hsBoyut(H); const q = agH((px - ox) / h, (py - oy) / h, agT(d)); return [Math.max(0, Math.min(c - 1, q[0])), Math.max(0, Math.min(r - 1, q[1]))]; }, [x0, y0] = yer(e); let x1 = x0, y1 = y0;
    if (m === 'ktMer') { hrBirakinca(e, () => { const n = { id: 'm' + hxYeniId(), x: agM(x0, y0, agT(H))[0], y: agM(x0, y0, agT(H))[1], ad: 'Merdiven', not: '', acik: '', ikon: '🪜', renk: '#d32f2f', gizli: false, df: '' }; H.igneler = ignListe(H).concat(n); katBagla(n, H.altKat.s); ktMod(k, ''); dmKaydet(); hrDmYenile(); gaBilgi('🪜 Merdiven iki kata da kondu'); }); return true; }
    if (m === 'ktDolu') { hrBirakinca(e, () => { const C = ktDoldur(H, x0, y0); if (!C) { gaBilgi('Burası duvarlarla kapalı değil: 🧱 ile çevresini kapatın ya da ⬜ Alan kullanın'); return; } ktBoya(C, true); }); return true; }
    const on = document.createElement('div'); on.className = 'hs-on' + (m === 'ktSil' ? ' kapat' : ''); k.querySelector('.hr-odano').appendChild(on); const kutu = () => { const x = Math.min(x0, x1), y = Math.min(y0, y1), w = Math.abs(x1 - x0) + 1, q = Math.abs(y1 - y0) + 1; agKutuStil(on, { x, y, w, h: q }, h, ox, oy, agT(d)); return [x, y, w, q]; }; kutu();
    dinle(ev => { [x1, y1] = yer(ev); kutu(); }, ev => { const [x, y, w, q] = kutu(); on.remove(); if (ev.type === 'pointercancel') return; const C = []; for (let a = 0; a < w; a++) for (let b = 0; b < q; b++) C.push((y + b) * 1000 + x + a); ktBoya(C, m !== 'ktSil'); }); return true;
  }; }
  if (typeof hxGorselDugme === 'function') { const _gd = hxGorselDugme; hxGorselDugme = function (j) { const h = _gd.apply(this, arguments); return j && !j.kat2 ? h + `<button type="button" class="dugme kucuk${j.ucar ? ' gr-var' : ''}" data-kt-jac="${esc(j.ad)}" title="Yükseklik ve halka${j.ucar ? `: ${+j.z || 0} ft yukarıda` : ''}">🪽 Yükseklik</button>` : h; }; }
  { const _zp = hxZamanPanel; hxZamanPanel = function () { return _zp.apply(this, arguments).replace('<label class="hx-p-sat"><input type="checkbox" data-hv="isik"', `<div class="hx-p-et">🎬 Ekran etkisi <small>(oyuncuların haritasında)</small></div><div class="hx-p-hava">${Object.entries(KT_EFEKT).map(([v, [i, a]]) => `<button type="button" class="dugme kucuk" data-kt-efekt="${v}">${i} ${a}</button>`).join('')}</div>$&`); }; }
} else {
  const _oe = esOyuncuMesaj; esOyuncuMesaj = function (m) { if (m && m.t === 'ktEfekt') { ktEfekt(HR.oyKok, String(m.e)); return undefined; } return _oe.apply(this, arguments); };
}
