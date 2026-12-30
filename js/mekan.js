/* Rastgele bina üretici (DM): ev ve han; kale ile şato js/kale.js'te. Zindan penceresini kullanır (js/zindan.js).
   Zindanın tersi: önce dış duvar, sonra içi odalara bölünür. Duvarlar kare kenarındadır.
   Z = { bina, ad, W, H, G, N, bx, by, bw, bh, odalar, kapilar, disKapi, pencere, duvar, merdiven, esya, kisi, katlar }
   Üst katlar aynı dış duvara oturur; merdiven iki katta da aynı karededir. */
'use strict';

const MK_SECENEK = {
  evKat: { ad: 'Kat sayısı', s: [['1', 'Tek kat'], ['2', '2 kat'], ['3', '3 kat']] },
  hanKat: { ad: 'Kat sayısı', s: [['2', '2 kat'], ['3', '3 kat'], ['4', '4 kat']] },
  bodrum: { ad: 'Bodrum', s: [['yok', 'Yok'], ['var', 'Var']] },
  durum: { ad: 'Durum', s: [['sakin', '😌 Sakin'], ['terk', '🕸 Terk edilmiş'], ['dusman', '⚔ Düşman elinde']] },
  cati: { ad: 'Çatı', s: [['rast', 'Rastgele'], ['kiremit', 'Kiremit'], ['arduvaz', 'Arduvaz'], ['saman', 'Saman'], ['yok', 'Çatısız']] },
};
const MK_VARSAYILAN = { mekan: 'zindan', evKat: '1', hanKat: '2', bodrum: 'yok', durum: 'sakin', cati: 'rast' };
const MK_TUR = { zindan: ['🏰', 'Zindan'], ev: ['🏠', 'Ev'], han: ['🍺', 'Han'] };
/* en küçük kenarlar [kısa, uzun], pencere, zemin, sakin haldeki betimler */
const MK_ODA = {
  oturma: { ad: 'Oturma odası', en: [4, 5], p: 1, s: ['Şömine yanıyor, koltuğun üstünde yarım kalmış bir örgü var.', 'Duvarda aile yadigârı bir kılıç asılı, halı yeni süpürülmüş.', 'Masada soğumuş çay ve açık bırakılmış bir mektup var.'] },
  mutfak: { ad: 'Mutfak', en: [3, 4], p: 1, z: 'tas', s: ['Tencere fokurduyor; ortalık soğan ve kekik kokuyor.', 'Tezgâhta yarım doğranmış sebzeler, tavanda kurutulmuş otlar.', 'Bulaşıklar üst üste; fırından ekmek kokusu geliyor.'] },
  kiler: { ad: 'Kiler', en: [2, 3], p: 0, z: 'tas', s: ['Raflarda reçeller, yerde un çuvalları.', 'Serin ve karanlık; peynir ve tütsülenmiş et kokuyor.', 'Fıçıların arasında bir fare deliği var.'] },
  yatak: { ad: 'Yatak odası', en: [3, 4], p: 1, s: ['Yatak özenle toplanmış, yastığın altında ufak bir kese duruyor.', 'Komodinde yarısı okunmuş bir kitap ve sönük bir mum.', 'Dolabın kapağı aralık, içeride bayramlık giysiler.'] },
  cocuk: { ad: 'Çocuk odası', en: [3, 3], p: 1, s: ['Yerde tahta askerler; duvarda boya kalemiyle çizilmiş bir ejder.', 'Yatağın altında gizlenmiş bir kutu dolusu parlak taş.'] },
  yemek: { ad: 'Yemek odası', en: [3, 4], p: 1, s: ['Sofra kurulmuş, bir tabak fazla konmuş.', 'Uzun masanın üstünde mum damlaları kurumuş.'] },
  calisma: { ad: 'Çalışma odası', en: [3, 3], p: 1, s: ['Masada mühürlü bir zarf ve kurumamış mürekkep.', 'Raflar dolu; bir kitap ters konmuş.'] },
  banyo: { ad: 'Banyo', en: [2, 3], p: 0, z: 'tas', s: ['Küvetteki su hâlâ ılık.', 'Lavanta kokuyor, havlular katlı.'] },
  koridor: { ad: 'Koridor', en: [2, 4], p: 1, s: ['Döşemeler her adımda gıcırdıyor.', 'Duvarda soluk portreler dizili.'] },
  salon: { ad: 'Salon', en: [6, 6], p: 1, s: ['Bardaklar tokuşuyor, ocağın başında biri hikâye anlatıyor.', 'Köşede kâğıt oynayanlar var; konuşmalar yabancılar girince kesiliyor.', 'Ozan akort yapıyor, tezgâhın üstünde günün yemeği yazılı.'] },
  hanci: { ad: 'Hancının odası', en: [3, 3], p: 1, s: ['Kilitli sandık ve hesap defteri yatağın yanında.', 'Duvardaki çivide yedek oda anahtarları asılı.'] },
  ozel: { ad: 'Özel oda', en: [3, 4], p: 1, s: ['Gizli konuşmalar için kiralanan oda; kapısı kalın.', 'Masada üstü çizilmiş bir harita unutulmuş.'] },
  misafir: { ad: 'Misafir odası', en: [3, 3], p: 1, s: ['Çarşaflar temiz, pencere ahıra bakıyor.', 'Boş; sandıkta önceki konuğun unuttuğu bir eldiven var.', 'İçeriden horultu geliyor.', 'Kapı içeriden sürgülü.', 'Yatakta açık bir yol çantası duruyor.'] },
  suit: { ad: 'Geniş oda', en: [4, 4], p: 1, s: ['Hanın en pahalı odası: kendi şöminesi var.', 'Kadife örtüler ve dolu bir şarap sürahisi.'] },
  camasir: { ad: 'Çamaşır odası', en: [2, 3], p: 0, s: ['Katlanmış çarşaflar ve lavanta torbaları.', 'Leğende kan lekesi çıkmayan bir gömlek ıslanıyor.'] },
  koguş: { ad: 'Koğuş', en: [4, 5], p: 1, s: ['Ucuz yataklar yan yana; herkes çantasına sarılıp uyuyor.', 'Saman yastıklar ve ayak kokusu.'] },
  mahzen: { ad: 'Mahzen', en: [4, 4], p: 0, s: ['Fıçılar duvar boyunca dizili, hava serin ve nemli.', 'Tavandan sarımsak örgüleri sarkıyor.'] },
  depo: { ad: 'Depo', en: [2, 3], p: 0, s: ['Kışlık odun ve kırık sandalyeler.', 'Üstü örtülü eski eşyalar.'] },
  sarap: { ad: 'Şaraplık', en: [2, 3], p: 0, s: ['Tozlu şişeler; birinin mumu yeni kırılmış.', 'En dipteki raf duvardan hafifçe ayrık duruyor.'] },
  hucre: { ad: 'Hücre', en: [2, 3], p: 0, s: ['Zincirler paslı.'] },
};
const MK_TERK = ['Toz kalın; yerde yalnızca fare izleri var.', 'Eşyalar devrilmiş, sanki aceleyle çıkılmış.', 'Tavandan su damlıyor, tahtalar çürümüş.', 'Duvara kömürle bir uyarı yazılmış: “Geri dönmeyin”.', 'Örümcek ağları kapıyı neredeyse kapatmış.', 'Her şey yerli yerinde ama aylardır kimse dokunmamış.', 'Pencereden sızan sarmaşık yere kadar inmiş.', 'Yerde eski, kurumuş bir kan lekesi var.'];
const MK_ISGAL = ['Boş; ama yerde taze çamur izleri var.', 'Dolaplar boşaltılmış, içindekiler yere saçılmış.', 'Kırık şişeler ve yarım yenmiş yemekler.', 'Kapıya kaba bir işaret kazınmış.', 'Ağır ter ve is kokusu; biraz önce burada biri varmış.'];
const MK_CETE = [
  { ad: 'Haydutlar', L: ['Bandit', 'Thug', 'Tough', 'Tough Boss', 'Bandit Captain', 'Veteran', 'Warrior Veteran', 'Gladiator', 'Assassin'] }, { ad: 'Goblinler', L: ['Goblin', 'Goblin Warrior', 'Goblin Boss', 'Hobgoblin', 'Hobgoblin Warrior', 'Hobgoblin Captain', 'Bugbear', 'Bugbear Warrior', 'Bugbear Stalker', 'Ogre'] },
  { ad: 'Orklar', L: ['Orc', 'Ogre', 'Gladiator'] }, { ad: 'Tarikatçılar', L: ['Cultist', 'Cult Fanatic', 'Cultist Fanatic', 'Mage', 'Assassin'] }];
const MK_HORTLAK = ['Giant Rat', 'Skeleton', 'Zombie', 'Ghoul', 'Shadow', 'Specter', 'Giant Spider', 'Ghast', 'Wight', 'Ghost', 'Wraith'];
const mkTur = () => { const m = (dm.zindanSecenek || {}).mekan; return MK_TUR[m] ? m : 'zindan'; };
const mkNo = (x, y) => y * 1000 + x;
/* js/mekanek.js'teki yapılar (tapınak, gemi, büyücü kulesi) kendilerini buraya yazar: { uret, bas, cete, kisi, ad, cati, zemin, dis, ust, bahce, … } */
const MK_EK = {}, mkEk = Z => MK_EK[Z.bina] || {};

/* ------------------------------------------------------------ kat planı */
/* dikdörtgeni odalara böler: L = [[tür, ağırlık]] */
function mkBol(R, r, L) {
  if (L.length === 1) return [Object.assign({ t: L[0][0] }, r)];
  const Q = L.slice(); for (let i = Q.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [Q[i], Q[j]] = [Q[j], Q[i]]; }
  const k = 1 + Math.floor(R() * (Q.length - 1)), A = Q.slice(0, k), B = Q.slice(k), top = l => l.reduce((s, q) => s + q[1], 0), f = top(A) / top(Q), dik = r.w > r.h * 1.25 ? R() < 0.85 : r.h > r.w * 1.25 ? R() < 0.15 : R() < 0.5, uz = dik ? r.w : r.h;
  if (uz < 4) return null; const c = Math.max(2, Math.min(uz - 2, Math.round(uz * f + (R() - 0.5) * 1.6)));
  const p = mkBol(R, dik ? { x: r.x, y: r.y, w: c, h: r.h } : { x: r.x, y: r.y, w: r.w, h: c }, A), q = p && mkBol(R, dik ? { x: r.x + c, y: r.y, w: r.w - c, h: r.h } : { x: r.x, y: r.y + c, w: r.w, h: r.h - c }, B);
  return q ? p.concat(q) : null;
}
/* ortak duvar: [[ax, ay, dx, dy], …] (a odasındaki kare ve öteki odaya yön) */
function mkOrtak(a, b) {
  const L = [];
  if (a.x + a.w === b.x || b.x + b.w === a.x) { const d = a.x + a.w === b.x ? 1 : -1, x = d > 0 ? a.x + a.w - 1 : a.x; for (let y = Math.max(a.y, b.y); y < Math.min(a.y + a.h, b.y + b.h); y++) L.push([x, y, d, 0]); }
  if (a.y + a.h === b.y || b.y + b.h === a.y) { const d = a.y + a.h === b.y ? 1 : -1, y = d > 0 ? a.y + a.h - 1 : a.y; for (let x = Math.max(a.x, b.x); x < Math.min(a.x + a.w, b.x + b.w); x++) L.push([x, y, 0, d]); }
  return L;
}
const mkIcinde = (o, [x, y]) => x >= o.x && y >= o.y && x < o.x + o.w && y < o.y + o.h;
const mkOlcu = o => { const e = MK_ODA[o.t].en, a = Math.min(o.w, o.h), b = Math.max(o.w, o.h); return a >= e[0] && b >= e[1] && (a >= 5 || b <= a * 2.6 + 1); };
/* her odanın hangi odadan girileceği; olmazsa null */
function mkAgac(L, ana, rez) {
  const EV = { mutfak: ['yemek', 'ozel'], kiler: ['mutfak'], depo: ['mahzen'], sarap: ['mahzen'], hucre: ['mahzen'], hanci: ['mutfak'] }, K = [], bagli = new Set([ana]);
  const kapi = (a, b) => mkOrtak(a, b).filter(([x, y, dx, dy]) => !rez.has(mkNo(x, y)) && !rez.has(mkNo(x + dx, y + dy)));
  for (let tur = 0; tur < 3; tur++) for (const o of L) {
    if (bagli.has(o)) continue; const aday = (o.t === 'kiler' ? [] : [ana]).concat(L.filter(q => bagli.has(q) && (EV[o.t] || []).includes(q.t)));
    for (const a of aday) { const q = kapi(a, o); if (q.length) { K.push([a, o, q]); bagli.add(o); break; } }
  }
  return bagli.size === L.length ? K : null;
}
function mkKatKur(Z, K, L, R, rez) { // odalar → hücreler, kapılar, duvarlar, pencereler
  const { W, H } = Z; K.N = Array.from({ length: H }, () => new Int16Array(W).fill(-1)); K.G = Array.from({ length: H }, () => new Uint8Array(W).fill(K.kat === 0 ? 4 : 0));
  K.odalar = L.map((o, i) => { const c = o.hucre ? o.hucre.slice() : []; if (!o.hucre) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) c.push([x, y]); c.forEach(([x, y]) => { K.N[y][x] = i; K.G[y][x] = 1; }); return Object.assign({}, o, { hucre: c, merkez: [o.x + (o.w >> 1), o.y + (o.h >> 1)] }); });
  if (K.kat === 0 && Z.kutle) Z.kutle.forEach(([x, y, w, h]) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) K.N[y + b][x + a] = -2; });
  /* iki kare arasındaki duvarın türü: maz ve cit geçişi keser ama görüşü kesmez */
  const acikta = n => n === -1 || (n >= 0 && !!K.odalar[n].dis), dt = (u, v) => { const a = Math.min(u, v), b = Math.max(u, v), O = K.odalar; if (a >= 0 ? O[a].acik && O[b].acik : a === -1 && O[b].t === 'rihtim') return ''; /* arada duvar yok */ return a === -2 ? (b >= 0 && !O[b].dis ? 'dis' : 'maz') : a === -1 ? (O[b].dis ? (O[b].t === 'sur' ? 'maz' : 'cit') : 'dis') : O[a].dis || O[b].dis || O[a].b !== O[b].b ? 'dis' : 'ic'; };
  const kenar = (x, y, dx, dy) => dx ? `d${x + (dx > 0 ? 1 : 0)},${y}` : `y${x},${y + (dy > 0 ? 1 : 0)}`, kapi = new Set(K.kapilar.map(k => kenar(...k)));
  /* pencereler: dış duvarda, kapıdan ve merdivenden uzak */
  const pen = new Map(); K.odalar.forEach(o => {
    if (K.kat < 0 || !MK_ODA[o.t].p) return;
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => {
      const S = o.hucre.filter(([x, y]) => (dx ? x === (dx > 0 ? o.x + o.w - 1 : o.x) : y === (dy > 0 ? o.y + o.h - 1 : o.y)) && acikta(K.N[y + dy][x + dx])); if (S.length < 3) return;
      const uy = S.slice(1, -1).filter(([x, y]) => !rez.has(mkNo(x, y)) && !kapi.has(kenar(x, y, dx, dy))), n = Math.max(1, Math.round(S.length / 5)); for (let i = 0; i < n && uy.length; i++) { const c = uy[Math.min(uy.length - 1, Math.floor((i + 0.5) * uy.length / n))]; pen.set(kenar(c[0], c[1], dx, dy), [c[0], c[1], dx, dy]); }
    });
  });
  K.pencere = [...pen.values()]; const D = [], P = [];
  const topla = (dik) => { for (let a = 0; a <= (dik ? W : H); a++) { let bas = null, tur = ''; const kapat = b => { if (bas != null) (tur === 'p' ? P : D).push(dik ? [a, bas, a, b, tur] : [bas, a, b, a, tur]); bas = null; };
    for (let b = 0; b <= (dik ? H : W); b++) { const x = dik ? a : b, y = dik ? b : a, no = (X, Y) => (K.N[Y] && K.N[Y][X] !== undefined ? K.N[Y][X] : -1), u = no(x, y), v = dik ? no(x - 1, y) : no(x, y - 1), e = (dik ? 'd' : 'y') + x + ',' + y, t = b === (dik ? H : W) || u === v || kapi.has(e) ? '' : pen.has(e) ? 'p' : dt(u, v); if (t !== tur || !t) { kapat(b); tur = t; if (t) bas = b; } } } };
  topla(true); topla(false); K.duvar = D; K.cam = P; K.kapiSay = K.kapilar.length - (K.cift ? 1 : 0); K.gizliKapi = []; K.tuzaklar = []; K.tohum = Z.tohum + K.kat * 7919;
}
function mkUret(S, tohum) {
  if (MK_EK[S.mekan]) return MK_EK[S.mekan].uret(S, tohum);
  if (srMi(S.mekan)) return S.mekan === 'koy' ? srKoy(S, tohum) : srSehir(S, tohum); if (S.mekan === 'kale') return klKale(S, tohum); if (S.mekan === 'sato') return klSato(S, tohum);
  const han = S.mekan === 'han', R = znRastgele(tohum), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), sec = L => L[Math.floor(R() * L.length)], kat = +(han ? S.hanKat : S.evKat) || 1, B = S.boyut || 'orta', bod = S.bodrum === 'var';
  const [bw, bh] = (han ? { kucuk: [ri(14, 16), ri(11, 12)], orta: [ri(18, 21), ri(12, 14)], buyuk: [ri(24, 27), ri(14, 16)] } : { kucuk: [ri(8, 10), ri(7, 8)], orta: [ri(11, 13), ri(9, 10)], buyuk: [ri(15, 18), ri(11, 12)] })[B];
  const bx = 5, by = 4, W = bw + 10, H = bh + 10, Z = { bina: S.mekan, durum: S.durum, W, H, bx, by, bw, bh, tohum, kat: 0, alti: false }, bina = { x: bx, y: by, w: bw, h: bh };
  /* koridor şeridi (üst katlar) ve merdivenler */
  const cy = bh < 8 ? by : by + ri(3, bh - 5), yan = [R() < 0.5]; yan.push(!yan[0]); const sat = bh < 8 ? 0 : ri(0, 1);
  const mer = i => { const sol = yan[i % 2], y = cy + sat, x = sol ? bx : bx + bw - 1, d = sol ? 1 : -1; return { u: [x, y], k: [x + d, y], on: [x + 2 * d, y], yon: sol ? 3 : 1 }; }; // u: duvardaki basamak, k: iğnenin karesi, on: merdivenin önü
  const rezEkle = (s, m) => { if (m) [m.u, m.k, m.on].forEach(c => s.add(mkNo(...c))); };
  /* giriş katı */
  const ODA = han ? { kucuk: [['salon', 9], ['mutfak', 3], ['kiler', 1.6]], orta: [['salon', 10], ['mutfak', 3], ['kiler', 1.7], ['hanci', 2.2], ['ozel', 2.4]], buyuk: [['salon', 12], ['mutfak', 3.4], ['kiler', 1.8], ['hanci', 2.4], ['ozel', 2.5], ['ozel', 2.4]] }[B]
    : kat > 1 ? { kucuk: [['oturma', 5], ['mutfak', 3]], orta: [['oturma', 6], ['mutfak', 3], ['kiler', 1.5], sec([['calisma', 2.4], ['yemek', 3]])], buyuk: [['oturma', 7], ['yemek', 3.4], ['mutfak', 3.4], ['kiler', 1.6], ['calisma', 2.6]] }[B]
      : { kucuk: [['oturma', 4.4], ['mutfak', 2.6], ['yatak', 2.8]], orta: [['oturma', 6], ['mutfak', 3], ['kiler', 1.4], ['yatak', 3]], buyuk: [['oturma', 7], ['yemek', 3], ['mutfak', 3], ['kiler', 1.4], ['yatak', 3.2], ['cocuk', 2.4]] }[B];
  const ANA = han ? 'salon' : 'oturma'; let L = null, A = null, m0 = kat > 1 ? mer(0) : null, rez = new Set(); let liste = ODA.slice();
  for (let n = 1; n < 12000 && !L; n++) {
    if (n % 3000 === 0 && liste.length > 2) liste = liste.filter((_, i) => i !== liste.length - 1);
    if (m0 && n % 2 === 0) { yan.reverse(); m0 = mer(0); }
    rez = new Set(); rezEkle(rez, m0); const Q = mkBol(R, bina, liste); if (!Q || !Q.every(mkOlcu)) continue; const a = Q.find(o => o.t === ANA);
    if (a.y + a.h !== by + bh || a.w < 4 || (m0 && ![m0.u, m0.k, m0.on].every(c => mkIcinde(a, c)))) continue; const g = mkAgac(Q, a, rez); if (!g) continue;
    L = [a, ...Q.filter(o => o !== a)]; A = g;
  }
  if (!L) return null;
  const kapilar = [], uzak = new Map(), koy = (q, tek) => { const orta = q.length > 2 && R() < 0.8 ? q.slice(1, -1) : q, U = orta.filter(k => !kapilar.some(z => Math.abs(z[0] - k[0]) + Math.abs(z[1] - k[1]) < 2)), k = sec(U.length ? U : orta); kapilar.push(k); return k; };
  A.forEach(([, , q]) => koy(q));
  /* sokak kapısı (handa çift kanat) ve mutfağın arka kapısı */
  { const a = L[0], y = a.y + a.h - 1, aday = []; for (let x = a.x + 1; x < a.x + a.w - (han ? 2 : 1); x++) if (![x, x + 1].some(v => rez.has(mkNo(v, y))) && !kapilar.some(k => Math.abs(k[0] - x) + Math.abs(k[1] - y) < 2)) aday.push(x); if (!aday.length) return null;
    const x = aday.sort((p, q) => Math.abs(p - a.x - a.w / 2) - Math.abs(q - a.x - a.w / 2))[Math.floor(R() * Math.min(3, aday.length))]; Z.disKapi = [x, y]; kapilar.push([x, y, 0, 1]); if (han) { kapilar.push([x + 1, y, 0, 1]); Z.cift = true; }
    const mt = L.find(o => o.t === 'mutfak'), dis = mt && [...Array(mt.w).keys()].slice(1, -1).filter(() => mt.y === by).map(i => [mt.x + i, mt.y, 0, -1]).concat([...Array(mt.h).keys()].slice(1, -1).filter(() => mt.x === bx).map(i => [mt.x, mt.y + i, -1, 0]), [...Array(mt.h).keys()].slice(1, -1).filter(() => mt.x + mt.w === bx + bw).map(i => [mt.x + mt.w - 1, mt.y + i, 1, 0])).filter(k => !kapilar.some(z => Math.abs(z[0] - k[0]) + Math.abs(z[1] - k[1]) < 2)); if (dis && dis.length && (han || R() < 0.5)) { const k = sec(dis); kapilar.push(k); Z.arkaKapi = k; } }
  Z.kapilar = kapilar; Z.merdiven = m0 ? [Object.assign({ yukari: true }, m0)] : []; Z.katAd = 'Giriş katı';
  /* bodrum merdiveni: kilerde ya da mutfakta duvar dibi */
  let mb = null; if (bod) {
    const yer = ['kiler', 'mutfak', ANA].map(t => L.find(o => o.t === t)).filter(Boolean);
    for (const o of yer) { const aday = []; [[0, 3], [1, 0], [2, 1], [3, 2]].forEach(([, r]) => { const d = [[0, 1], [-1, 0], [0, -1], [1, 0]][r]; for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) { const u = [x, y], k = [x + d[0], y + d[1]], on = [x + 2 * d[0], y + 2 * d[1]], ark = [x - d[0], y - d[1]]; if (mkIcinde(o, ark) || !mkIcinde(o, k)) continue; const bosOn = mkIcinde(o, on); if ([u, k].some(c => rez.has(mkNo(...c)) || kapilar.some(z => (z[0] === c[0] && z[1] === c[1]) || (z[0] + z[2] === c[0] && z[1] + z[3] === c[1])))) continue; const kose = [[d[1], d[0]], [-d[1], -d[0]]].some(e => !mkIcinde(o, [x + e[0], y + e[1]])); aday.push([{ u, k, on: bosOn ? on : k, yon: r }, (kose ? 2 : 0) + (bosOn ? 3 : 0) + R()]); } }); if (aday.length) { mb = aday.sort((a, b) => b[1] - a[1])[0][0]; break; } }
    if (mb) { Z.merdiven.push(Object.assign({ asagi: true }, mb)); rezEkle(rez, mb); }
  }
  mkKatKur(Z, Z, L, R, rez); Z.katlar = [Z];
  /* üst katlar */
  for (let n = 1; n < kat; n++) {
    const K = { bina: Z.bina, durum: Z.durum, W, H, bx, by, bw, bh, kat: n, katAd: `${n}. kat`, alti: false, merdiven: [Object.assign({ asagi: true }, mer(n - 1))] }; if (n < kat - 1) K.merdiven.push(Object.assign({ yukari: true }, mer(n)));
    const rz = new Set(); K.merdiven.forEach(m => rezEkle(rz, m)); const kor = { t: 'koridor', x: bx, y: cy, w: bw, h: 2 }, O = [kor], serit = (y, h) => { if (h < 2) return; const hf = han ? 4.2 : 4.6, k = Math.max(1, Math.min(Math.floor(bw / 3), Math.round(bw / hf + (R() - 0.5) * 0.8))), w = Array(k).fill(Math.floor(bw / k)); for (let i = 0; i < bw % k; i++) w[Math.floor(R() * k)]++; let x = bx; w.forEach(q => { O.push({ t: '', x, y, w: q, h }); x += q; }); }; serit(by, cy - by); serit(cy + 2, by + bh - cy - 2);
    /* türler: en büyük oda önemli olana, dar olanlar banyo ya da çamaşır odasına */
    const oda = O.slice(1).sort((a, b) => b.w * b.h - a.w * a.h), T = han ? (n === 1 ? ['suit'] : n === 2 ? ['koguş'] : ['hizmetli', 'hizmetli', 'depo', 'calisma']) : n > 1 ? ['misafir', 'depo', 'calisma', 'camasir', 'hizmetli', 'depo'] : ['yatak', 'cocuk', 'calisma', 'banyo', 'yatak', 'cocuk', 'depo']; /* evin ve hanın en üstü: hizmetliler ve ambar */ oda.forEach((o, i) => { o.t = han ? (i < T.length ? T[i] : i === oda.length - 1 && oda.length > 3 ? (n === 1 ? 'banyo' : 'camasir') : 'misafir') : T[i] || 'yatak'; if (!mkOlcu(o)) o.t = han ? 'misafir' : 'cocuk'; });
    K.kapilar = []; const kp = kapilar.splice(0), g = O.slice(1).map(o => [kor, o, mkOrtak(kor, o).filter(([x, y, , dy]) => !rz.has(mkNo(x, y)) && !rz.has(mkNo(x, y + dy)))]); if (g.some(q => !q[2].length)) return null; g.forEach(q => koy(q[2])); K.kapilar = kapilar.splice(0); kapilar.push(...kp);
    mkKatKur(Z, K, O, R, rz); Z.katlar.push(K);
  }
  /* bodrum */
  if (mb) {
    let D = null, g = null; const cete = Z.durum === 'dusman', T = B === 'kucuk' && !han ? [['mahzen', 5]] : han ? [['mahzen', 6], ['depo', 2.4], [cete ? 'hucre' : 'sarap', 2]].slice(0, B === 'kucuk' ? 2 : 3) : [['mahzen', 5], [cete ? 'hucre' : 'depo', 2]], rz = new Set(); const K = { bina: Z.bina, durum: Z.durum, W, H, bx, by, bw, bh, kat: -1, katAd: 'Bodrum', alti: false, merdiven: [Object.assign({ yukari: true }, mb)] }; rezEkle(rz, mb);
    for (let n = 0; n < 6000 && !D; n++) { const w = Math.max(5, Math.min(bw, Math.round(bw * (0.6 + R() * 0.3)))), h = Math.max(4, Math.min(bh, Math.round(bh * (0.65 + R() * 0.3)))), r = { x: bx + ri(0, bw - w), y: by + ri(0, bh - h), w, h }; if (![mb.u, mb.k, mb.on].every(c => mkIcinde(r, c))) continue; const Q = mkBol(R, r, n > 4500 ? T.slice(0, 1) : T); if (!Q || !Q.every(mkOlcu)) continue; const a = Q.find(o => o.t === 'mahzen'); if (![mb.u, mb.k, mb.on].every(c => mkIcinde(a, c))) continue; g = mkAgac(Q, a, rz); if (g) D = [a, ...Q.filter(o => o !== a)]; }
    if (D) { const kp = kapilar.splice(0); g.forEach(q => koy(q[2])); K.kapilar = kapilar.splice(0); kapilar.push(...kp); mkKatKur(Z, K, D, R, rz); Z.katlar.push(K); } else Z.merdiven = Z.merdiven.filter(m => !m.asagi);
  }
  return Z;
}

/* ------------------------------------------------------------ eşyalar */
const mkDon = (P, h) => P.map(p => ({ t: p.t, x: h - p.y - p.h, y: p.x, w: p.h, h: p.w, r: ((p.r || 0) + 1) % 4, ust: p.ust })); // öbeği saat yönünde çevirir
const mkSandalye = (x, y, r) => ({ t: 'sandalye', x, y, w: 1, h: 1, r });
const MK_OBEK = {
  masa: () => [4, 1, [{ t: 'masa', x: 1, y: 0, w: 2, h: 1, r: 0 }, mkSandalye(0, 0, 3), mkSandalye(3, 0, 1)]],
  masa2: () => [2, 3, [mkSandalye(0, 0, 0), mkSandalye(1, 0, 0), { t: 'masa', x: 0, y: 1, w: 2, h: 1, r: 0 }, mkSandalye(0, 2, 2), mkSandalye(1, 2, 2)]],
  uzun: () => [4, 3, [{ t: 'bank', x: 0, y: 0, w: 2, h: 1, r: 0 }, { t: 'bank', x: 2, y: 0, w: 2, h: 1, r: 0 }, { t: 'uzunmasa', x: 0, y: 1, w: 4, h: 1, r: 0 }, { t: 'bank', x: 0, y: 2, w: 2, h: 1, r: 2 }, { t: 'bank', x: 2, y: 2, w: 2, h: 1, r: 2 }]],
  yuvarlak: () => [2, 2, [{ t: 'yuvarlakmasa', x: 0, y: 0, w: 2, h: 2, r: 0 }]],
  yazi: () => [2, 2, [{ t: 'yazimasasi', x: 0, y: 0, w: 2, h: 1, r: 0 }, { t: 'sandalye', x: 0, y: 1, w: 1, h: 1, r: 2 }]],
};
/* oda başına: 'd:' duvar dibi, 'o:' ortada öbek, 'h:' halı; sondaki sayı en az oda alanı */
const MK_DOSE = {
  oturma: 'd:somine h:hali d:koltuk d:berjer:18 o:masa2:22 d:kitaplik o:yuvarlak:34 d:dolap:26 d:saksi d:samdan:24',
  mutfak: 'd:ocak d:mutfaktezgahi d:tasfirin:20 d:kilerrafi o:masa2:20 d:fici d:cuval d:kova d:testi:12 d:mutfaktezgahi:18',
  kiler: 'd:kilerrafi d:fici d:cuval d:kutu d:ficiyigini:14 d:cuval:9 d:testi:8 d:kutuyigini:16', yatak: 'd:ciftyatak d:komodin d:dolap h:yuvarlakhali d:sandik d:berjer:18 d:samdan:14 d:saksi:20',
  cocuk: 'd:yatak d:yatak:12 d:sandik h:yuvarlakhali d:kutu:10 d:besik:14 d:komodin:14', yemek: 'h:hali o:uzun o:masa2 d:dolap d:samdan d:saksi:16', calisma: 'h:post d:kitaplik o:yazi d:kitaplik:12 d:sandik:12 d:berjer:14 d:samdan:14',
  banyo: 'd:kuvet d:legen d:kova d:komodin:8', koridor: 'h:mavihali d:saksi d:samdan d:sandik:28', salon: 'd:somine o:uzun o:yuvarlak o:yuvarlak o:uzun:90 o:yuvarlak:80 o:masa:70 o:yuvarlak:110 o:uzun:130 o:yuvarlak:150 o:masa2:120 d:fici d:saksi d:samdan d:fici:80 d:dolap:90 d:samdan:110',
  hanci: 'd:ciftyatak d:sandik o:yazi d:dolap d:komodin', ozel: 'h:hali o:yuvarlak o:masa d:samdan d:dolap d:samdan:14', misafir: 'd:yatak d:komodin d:sandik d:yatak:14 d:dolap:14 d:legen:16 h:?:15 d:saksi:22',
  suit: 'd:ciftyatak d:somine h:post d:dolap d:komodin d:koltuk:20 o:masa:24 d:sandik d:kuvet:28 d:saksi', camasir: 'd:legen d:kilerrafi d:cuval d:legen:8', koguş: 'd:ranza d:ranza d:ranza d:ranza d:ranza:20 d:ranza:24 d:sandik d:sandik:20 d:kova o:masa:30',
  mahzen: 'd:ficiyigini d:ficiyigini:24 d:kutuyigini d:fici d:cuval d:saraprafi:30 d:kutu d:fici:30 d:fener d:testi', depo: 'd:kutuyigini d:kutu d:cuval d:odunyigini d:fici:10 d:kutu:12', sarap: 'd:saraprafi d:saraprafi d:saraprafi:9 d:fici', hucre: 'd:kafes d:zincir d:kemik d:kova:8',
};
function mkYerlestir(Z, K, R) {
  K.esya = []; K.oturak = {}; const dolu = new Set(), rez = new Set(), tek = c => mkNo(c[0], c[1]), cam = new Set(K.pencere.map(tek));
  K.merdiven.forEach(m => { dolu.add(tek(m.u)); dolu.add(tek(m.k)); rez.add(tek(m.on)); }); K.kapilar.forEach(([x, y, dx, dy]) => { rez.add(mkNo(x, y)); rez.add(mkNo(x + dx, y + dy)); }); K.dolu = dolu;
  const terk = Z.durum === 'terk', hucre = p => { const L = []; for (let a = 0; a < p.w; a++) for (let b = 0; b < p.h; b++) L.push([p.x + a, p.y + b]); return L; };
  K.odalar.forEach((o, i) => {
    (o.bos || []).forEach(c => rez.add(tek(c))); // geçit: üstüne eşya konmaz
    const S = new Set(o.hucre.map(tek)), kilit = o.hucre.filter(c => rez.has(tek(c)));
    /* kapılar ve merdiven birbirine açık kalsın, boş karelerin hiçbiri kapanmasın */
    const acik = yeni => { const D = new Set(yeni.map(tek)), bos = c => S.has(tek(c)) && !dolu.has(tek(c)) && !D.has(tek(c)), B = o.hucre.filter(bos); if (!B.length) return false; const Q = [kilit.find(bos) || B[0]], G = new Set([tek(Q[0])]); while (Q.length) { const [x, y] = Q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const c = [x + a, y + b]; if (bos(c) && !G.has(tek(c))) { G.add(tek(c)); Q.push(c); } }); } return kilit.every(c => G.has(tek(c))) && B.length - G.size <= 1; };
    const uygun = P => { const H = P.flatMap(hucre); return H.every(c => S.has(tek(c)) && !dolu.has(tek(c)) && !rez.has(tek(c))) && acik(H) ? H : null; };
    const koy = P => { P.forEach(p => { K.esya.push(p); if (p.t !== 'sandalye' && p.t !== 'bank') hucre(p).forEach(c => dolu.add(tek(c))); else (K.oturak[i] = K.oturak[i] || []).push(...hucre(p)); if (p.t === 'yuvarlakmasa') (K.oturak[i] = K.oturak[i] || []); }); P.flatMap(hucre).forEach(c => dolu.add(tek(c))); };
    const duvar = (t, mrk) => {
      const E = HE_ESYA[t]; if (!E) return false; const ew = E.w || 1, eh = E.h || 1, L = []; if (o.yuv) { for (let r = 0; r < 4; r++) { const w = r % 2 ? eh : ew, h = r % 2 ? ew : eh, [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][r]; o.hucre.forEach(([x, y]) => { const p = { t, x, y, w, h, r }, C = hucre(p); if (!C.every(c => S.has(tek(c)))) return; const ark = C.filter(([a, b]) => (dx ? a === (dx > 0 ? x + w - 1 : x) : b === (dy > 0 ? y + h - 1 : y))), n = ark.filter(([a, b]) => !S.has(mkNo(a + dx, b + dy))).length; if (n) L.push([p, R() * 0.8 + n / ark.length * 2 + (mrk ? [3, 0, -1, 0][r] - Math.abs(x + w / 2 - o.x - o.w / 2) * 0.5 : 0)]); }); } } /* köşeli olmayan oda: sırtı duvara değen her yer */
      else for (let r = 0; r < 4; r++) { const w = r % 2 ? eh : ew, h = r % 2 ? ew : eh; if (w > o.w || h > o.h) continue; for (let q = 0; q <= (r % 2 ? o.h - h : o.w - w); q++) { const p = { t, x: r === 1 ? o.x + o.w - w : r === 3 ? o.x : o.x + q, y: r === 2 ? o.y + o.h - h : r === 0 ? o.y : o.y + q, w, h, r }, kose = q === 0 || q === (r % 2 ? o.h - h : o.w - w), pn = hucre(p).some(c => cam.has(tek(c))); let s = R() + (kose ? 0.55 : 0); if (mrk) s = R() * 0.2 - Math.abs(q - (r % 2 ? o.h - h : o.w - w) / 2) + [2, 0, -1, 0][r]; if (pn && /dolap|kitaplik|somine|raf|firin|ocak/.test(t)) s -= 3; if (t === 'somine' && !kose) s += 0.6; if (t === 'komodin') s += K.esya.some(e => e.o === i && /yatak|ranza/.test(e.t) && (e.r === r) && (r % 2 ? e.y === p.y + 1 || e.y + e.h === p.y : e.x === p.x + 1 || e.x + e.w === p.x)) ? 4 : 0; if (/yatak|ranza/.test(t) && !kose) s -= 0.3; if (/koltuk|berjer/.test(t)) { const f = K.esya.find(e => e.o === i && e.t === 'somine'); if (f) s -= Math.hypot(f.x + f.w / 2 - p.x - w / 2, f.y + f.h / 2 - p.y - h / 2) * 0.12; } L.push([p, s]); } }
      L.sort((a, b) => b[1] - a[1]); for (const [p] of L) if (uygun([p])) { p.o = i; if (['fici', 'cuval', 'kutu', 'saksi', 'samdan', 'testi', 'kova', 'fener', 'kemik', 'zincir', 'legen', 'okfici', 'zirhmanken', 'heykel', 'kure', 'mangal', 'mesale', 'hazineyigini'].includes(t)) p.r = 0; koy([p]); return true; } return false;
    };
    const orta = ad => { let [w, h, P] = MK_OBEK[ad](); if (R() < 0.5) { P = mkDon(P, h); [w, h] = [h, w]; } const dene = (w, h, P) => { const L = []; for (let y = o.y; y <= o.y + o.h - h; y++) for (let x = o.x; x <= o.x + o.w - w; x++) { let s = R(); const cv = []; for (let a = -1; a <= w; a++) for (let b = -1; b <= h; b++) if (a < 0 || b < 0 || a === w || b === h) cv.push([x + a, y + b]); s -= cv.filter(c => dolu.has(tek(c))).length * 0.7; if (o.t !== 'salon') s -= Math.hypot(x + w / 2 - o.x - o.w / 2, y + h / 2 - o.y - o.h / 2) * 0.3; L.push([x, y, s]); } L.sort((a, b) => b[2] - a[2]); for (const [x, y] of L) { const Q = P.map(p => Object.assign({}, p, { x: x + p.x, y: y + p.y, o: i })); if (uygun(Q)) { koy(Q); return true; } } return false; }; return dene(w, h, P) || dene(h, w, mkDon(P, h)); };
    const hali = t => { const E = HE_ESYA[t]; let w = E.w || 1, h = E.h || 1, r = 0; if (o.h > o.w && w > h) { [w, h] = [h, w]; r = 1; } if (w > o.w - 1 + (o.t === 'koridor') || h > o.h - 1 + (o.t === 'koridor' ? 1 : 0)) return; const n = t === 'mavihali' ? Math.floor((o.w - 4) / 4) : 1; for (let q = 0; q < n; q++) { const x = t === 'mavihali' ? o.x + 2 + q * 4 + ((o.w - 4) % 4 >> 1) : o.x + ((o.w - w) >> 1), y = t === 'mavihali' ? K.merdiven[0].k[1] === o.y ? o.y + 1 : o.y : o.y + ((o.h - h) >> 1), p = { t, x, y, w, h, r, o: i, ust: true }; if (!hucre(p).some(c => dolu.has(tek(c)))) K.esya.push(p); } };
    (o.onden || []).forEach(p => { p = Object.assign({ w: 1, h: 1, r: 0, o: i }, p); if (p.ust) K.esya.push(p); else koy([p]); }); // yeri önceden belli eşyalar
    /* hanın tezgâhı: mutfak duvarının önünde, arkasında hancıya yer kalır */
    if (MK_ODA[o.t].tz && o.arka != null) { /* dükkân tezgâhı: arka duvarın önünde, satıcının yeri arkasında */
      const L = []; for (const r of [o.arka, (o.arka + 1) % 4, (o.arka + 3) % 4]) { const uz = r % 2 ? o.h : o.w; for (let q = 0; q <= uz - 3; q++) { const p = r === 0 ? { x: o.x + q, y: o.y + 1, w: 3, h: 1 } : r === 2 ? { x: o.x + q, y: o.y + o.h - 2, w: 3, h: 1 } : r === 1 ? { x: o.x + o.w - 2, y: o.y + q, w: 1, h: 3 } : { x: o.x + 1, y: o.y + q, w: 1, h: 3 }, d = [[0, -1], [1, 0], [0, 1], [-1, 0]][r]; L.push([Object.assign({ t: 'dukkantezgah', r, o: i }, p), hucre(p).map(c => [c[0] + d[0], c[1] + d[1]]), R() + (r === o.arka ? 1 : 0)]); } }
      L.sort((a, b) => b[2] - a[2]); for (const [p, ark] of L) if (ark.every(c => !dolu.has(tek(c))) && uygun([p])) { koy([p]); (K.tezgahlar = K.tezgahlar || {})[i] = ark[1]; ark.forEach(c => rez.add(tek(c))); break; } }
    if (o.t === 'salon') { const mt = K.odalar.find(q => q.t === 'mutfak' && q.b === o.b), L = []; for (let r = 0; r < 4; r++) for (let q = 0; q <= (r % 2 ? o.h : o.w) - 4; q++) { const p = r === 0 ? { x: o.x + q, y: o.y + 1, w: 4, h: 1 } : r === 2 ? { x: o.x + q, y: o.y + o.h - 2, w: 4, h: 1 } : r === 1 ? { x: o.x + o.w - 2, y: o.y + q, w: 1, h: 4 } : { x: o.x + 1, y: o.y + q, w: 1, h: 4 }, d = [[0, -1], [1, 0], [0, 1], [-1, 0]][r], ark = hucre(p).map(c => [c[0] + d[0], c[1] + d[1]]); L.push([Object.assign({ t: 'bar', r }, p), ark, (mt && ark.some(c => mkIcinde(mt, [c[0] + d[0], c[1] + d[1]])) ? 2 : 0) + (r === 2 ? -2 : 0) + R()]); } L.sort((a, b) => b[2] - a[2]);
      for (const [p, ark] of L) { if (!ark.every(c => S.has(tek(c)) && !dolu.has(tek(c)))) continue; if (!uygun([p])) continue; p.o = i; koy([p]); K.tezgah = ark[1]; (K.tezgahlar = K.tezgahlar || {})[i] = ark[1]; const uc = ark[3], f = { t: 'fici', x: uc[0], y: uc[1], w: 1, h: 1, r: 0, o: i }; if (uygun([f])) koy([f]); ark.slice(0, 3).forEach(c => { if (!dolu.has(tek(c))) rez.add(tek(c)); }); break; } }
    /* açık havada serbest: kapı önleri boş kalır; x: çeşme gibi tam ortaya */
    const acikta = (t, mrk) => { const E = HE_ESYA[t]; if (!E) return; const w = E.w || 1, h = E.h || 1, L = o.hucre.map(([x, y]) => ({ t, x, y, w, h, r: 0, o: i, dis: true })).filter(p => hucre(p).every(c => S.has(tek(c)))).map(p => [p, mrk ? -Math.hypot(p.x + w / 2 - o.x - o.w / 2, p.y + h / 2 - o.y - o.h / 2) : R() - 0.3 * hucre(p).filter(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => dolu.has(mkNo(x + a, y + b)))).length + (E.k === 'depo' || t === 'silahraf' ? 0.5 * [[-1, 0], [w, 0], [0, -1], [0, h]].filter(([a, b]) => !S.has(mkNo(p.x + a, p.y + b))).length : 0)]).sort((a, b) => b[1] - a[1]); for (const [p] of L.slice(0, 40)) if (uygun([p])) { koy([p]); return; } };
    const sutunlar = () => { const yat = o.w >= o.h, uz = yat ? o.w : o.h, en = yat ? o.h : o.w; if (en < 5) return; const ad = uz > 11 ? 3 : 2, n = Math.floor((uz - 3) / ad) + 1, b0 = (uz - 1 - (n - 1) * ad) >> 1; for (let q = 0; q < n; q++) [1, en - 2].forEach(e => { const a = b0 + q * ad, p = { t: 'sutun', x: o.x + (yat ? a : e), y: o.y + (yat ? e : a), w: 1, h: 1, r: 0, o: i }; if (uygun([p])) koy([p]); }); };
    const siralar = () => { const s = K.esya.find(e => e.o === i && e.t.startsWith('sunak')); if (!s) return; const dik = s.r % 2 === 0, uz = dik ? o.w : o.h, y0 = dik ? s.y : s.x, yon = s.r === 0 || s.r === 3 ? 1 : -1, g = uz > 5 ? 2 : 1; for (let n = 2; n < 9; n += 2) [0, 1].slice(0, g).forEach(k => { const b = g === 2 ? (k ? (uz >> 1) + (uz % 2 ? 1 : uz > 6 ? 1 : 0) : (uz >> 1) - 2 - (uz % 2 ? 0 : uz > 6 ? 1 : 0)) : (uz - 2) >> 1, p = dik ? { t: 'bank', x: o.x + b, y: y0 + yon * n, w: 2, h: 1, r: s.r === 0 ? 2 : 0, o: i } : { t: 'bank', x: y0 + yon * n, y: o.y + b, w: 1, h: 2, r: s.r === 3 ? 1 : 3, o: i }; if (uygun([p])) koy([p]); }); };
    MK_DOSE[o.t].split(' ').forEach(q => { const [n, t, a] = q.split(':'); if ((+a || 0) > o.hucre.length) return; if (terk && n !== 'h' && R() < 0.38) return; if (t === '?') { const z = sec2(R, ['yuvarlakhali', 'post', '', 'hali']); if (z && !terk) hali(z); } else if (n === 'a' || n === 'x') acikta(t, n === 'x'); else if (n === 'm') duvar(t, true); else if (n === 's') sutunlar(); else if (n === 'q') siralar(); else if (n === 'd') duvar(/^(yatak|ranza)$/.test(t) && !['koguş', 'kisla', 'hizmetli'].includes(o.t) && R() < 0.4 ? 'ranza' : t); else if (n === 'o') { if (HE_ESYA[t] || MK_OBEK[t]) orta(t); } else if (!terk || R() < 0.5) hali(t); });
    if (terk) { if (R() < 0.7) duvar('orumcekagi'); if (R() < 0.3 && o.hucre.length > 12) { const E = [{ t: 'moloz', w: 2, h: 2, x: 0, y: 0, r: 0 }]; MK_OBEK._m = () => [2, 2, E]; orta('_m'); delete MK_OBEK._m; } }
    else if (Z.durum === 'dusman' && R() < 0.3) { const c = o.hucre.filter(q => !dolu.has(tek(q))); if (c.length > 4) { const q = c[Math.floor(R() * c.length)]; K.esya.push({ t: sec2(R, ['kan', 'kemik', 'kan']), x: q[0], y: q[1], w: 1, h: 1, r: 0, o: i }); } }
    /* etiket boş bir karede dursun */
    const B = o.hucre.filter(c => !dolu.has(tek(c))); o.etiket = (B.length ? B : o.hucre).reduce((e, c) => Math.hypot(c[0] + 0.5 - o.x - o.w / 2, c[1] + 0.5 - o.y - o.h / 2) < Math.hypot(e[0] + 0.5 - o.x - o.w / 2, e[1] + 0.5 - o.y - o.h / 2) ? c : e);
  });
  if (K.kat === 0) (srMi(Z.bina) ? srDis : mkEk(Z).bahce || mkBahce)(Z, K, R);
  if (terk) K.esya.forEach(p => { if (HE_ESYA[p.t + '_s']) p.t += '_s'; }); // ocaklar ve mumlar sönük
  K.esya.sort((a, b) => (b.ust ? 1 : 0) - (a.ust ? 1 : 0)); // halılar altta
}
const sec2 = (R, L) => L[Math.floor(R() * L.length)];
function mkBahce(Z, K, R) {
  const { W, H, bx, by, bw, bh } = Z, [kx, ky] = Z.disKapi, dolu = new Set(), tek = (x, y) => mkNo(x, y); K.N.forEach((s, y) => s.forEach((n, x) => { if (n !== -1) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) dolu.add(tek(x + a, y + b)); }));
  if (Z.hendek) { const [x, y, w, h] = Z.hendek; for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) dolu.add(tek(x + a, y + b)); }
  for (let y = ky + 1; y < H; y++) for (let x = kx - 1; x <= kx + (Z.cift ? 2 : 1); x++) dolu.add(tek(x, y)); if (Z.arkaKapi) { const [x, y, dx, dy] = Z.arkaKapi; for (let i = 1; i < 4; i++) dolu.add(tek(x + dx * i, y + dy * i)); }
  const koy = (t, L) => { const E = HE_ESYA[t] || {}, w = E.w || 1, h = E.h || 1, A = []; for (let y = 0; y <= H - h; y++) for (let x = 0; x <= W - w; x++) { if (L && !L(x, y)) continue; let ok = true; for (let a = -1; a <= w && ok; a++) for (let b = -1; b <= h; b++) { const ic = a >= 0 && b >= 0 && a < w && b < h; if (ic && dolu.has(tek(x + a, y + b))) { ok = false; break; } } if (ok) A.push([x, y]); } if (!A.length) return; const [x, y] = sec2(R, A); K.esya.push({ t, x, y, w, h, r: 0, dis: true }); for (let a = -1; a <= w; a++) for (let b = -1; b <= h; b++) dolu.add(tek(x + a, y + b)); };
  const on = (x, y) => y > by + bh, arka = (x, y) => y < by - 1 || x < bx - 2 || x > bx + bw; if (Z.bina !== 'sato') koy('sokaklambasi', (x, y) => y === by + bh + 1 && Math.abs(x - kx) < 4); if (!klMi(Z.bina)) { koy('kuyu', arka); koy('odunyigini', arka); }
  if (Z.bina === 'kale') { koy('barikat', on); koy('barikat', on); koy('tabela', on); }
  else if (Z.bina === 'sato') { [['heykel', 2, 2], ['cicektarhi', 4, 2], ['cicektarhi', 7, 2], ['cicektarhi', 10, 2], ['citcali', 2, 4], ['citcali', 5, 4], ['citcali', 8, 4], ['citcali', 11, 4], ['citcali', 14, 4]].forEach(([t, dx, dy]) => { const w = HE_ESYA[t].w || 1, L = [kx + 1 - dx - w, kx + 1 + dx], y = ky + dy; if (L.every(x => { for (let a = 0; a < w; a++) if (x + a < 0 || x + a >= W || dolu.has(tek(x + a, y))) return false; return true; })) L.forEach(x => { K.esya.push({ t, x, y, w, h: 1, r: 0, dis: true }); for (let a = 0; a < w; a++) dolu.add(tek(x + a, y)); }); }); ['golet', 'cicektarhi', 'bank', 'sokaklambasi'].forEach(t => koy(t, (x, y) => y > 1 && arka(x, y))); }
  else if (Z.bina === 'han') { koy('yukarabasi', on); koy('binekat', on); koy('yemlik', on); koy('samanbalya', arka); koy('fici', arka); } else { koy('calı', on); koy('calı', on); koy('fici', arka); }
  if (mkEk(Z).bahceEk) mkEk(Z).bahceEk(Z, koy, on, arka, R);
  for (let i = 0; i < (Z.durum === 'terk' ? 7 : 4); i++) koy('calı'); K.agac = []; [[0, 0], [W - 4, 0], [0, H - 4], [W - 4, H - 4]].concat(Z.bina === 'sato' ? [[1, Math.floor(H * 0.35)], [W - 5, Math.floor(H * 0.4)], [2, Math.floor(H * 0.6)], [W - 6, Math.floor(H * 0.62)]] : []).forEach(([x, y]) => { if (R() < 0.75) { let ok = true; for (let a = 0; a < 4 && ok; a++) for (let b = 0; b < 4; b++) if (dolu.has(tek(x + a, y + b)) && (a === 1 || a === 2) && (b === 1 || b === 2)) ok = false; if (ok) K.agac.push([x, y]); } });
  /* oyuncular sokak kapısının önünde başlar */
  Z.baslangic = { hucre: [] }; for (let y = ky + (Z.hendek ? 6 : 3); y < H; y++) for (let x = kx - 1; x <= kx + 2; x++) if (x >= 0 && x < W) Z.baslangic.hucre.push([x, y]);
}

/* ------------------------------------------------------------ kişiler ve oda notları */
function mkIcerik(Z) {
  const R = znRastgele(Z.tohum ^ 0x51ed), sec = L => sec2(R, L), han = Z.bina === 'han', sev = znGrupSeviye(), ort = sev.reduce((a, b) => a + b, 0) / sev.length, orta = sev.reduce((t, l) => t + ((dm24() ? ESIK24 : ESIK)[Math.min(19, Math.max(0, l - 1))] || [0, 100])[1], 0);
  const desteler = new Map(), cek = L => { let D = desteler.get(L); if (!D || !D.length) { D = L.slice(); desteler.set(L, D); } return D.splice(Math.floor(R() * D.length), 1)[0]; }; // aynı betim bitmeden yinelenmez
  let kalan = orta * { kucuk: 1.6, orta: 2.3, buyuk: 3 }[Z.boy || 'orta'] * (klMi(Z.bina) || MK_EK[Z.bina] ? 1.7 : 1); // baş hariç bütün binadaki düşman bütçesi
  const altin = () => { const z = n => Array.from({ length: n }, () => 1 + Math.floor(R() * 6)).reduce((a, b) => a + b, 0); return ort <= 4 ? z(2) * 5 : ort <= 10 ? z(4) * 10 : z(4) * 50; }, ek = () => (R() < 0.5 ? ' ve ' + ZN_HAZINE_EK[Math.floor(R() * ZN_HAZINE_EK.length)] : '');
  const EK = mkEk(Z), cete = sec(EK.cete || MK_CETE), bulY = L => (typeof YARATIKLAR !== 'undefined' ? YARATIKLAR : []).filter(y => y.xp > 0 && L.includes(y.en)), olu = bulY(MK_HORTLAK), cY = Z.durum === 'terk' ? olu : bulY(cete.L), carp = n => dm24() || n === 1 ? 1 : n === 2 ? 1.5 : n <= 6 ? 2 : 2.5;
  let Y = cY; const grup = (b, patron) => { let L = Y.filter(y => y.xp <= b); if (!L.length) L = Y.slice().sort((p, q) => p.xp - q.xp).slice(0, 1); if (!L.length) return null; L = L.sort((p, q) => q.xp - p.xp); const y = patron ? L[0] : sec(L.filter(q => q.xp >= b / 9).length ? L.filter(q => q.xp >= b / 9) : L.slice(0, 1)); let n = 1; while (n < 5 && y.xp * (n + 1) * carp(n + 1) <= b) n++; if (!patron) kalan -= y.xp * n * carp(n); return { yad: y.ad, adet: patron ? 1 : n }; };
  if (srMi(Z.bina)) { srIcerik(Z, { R, sec, cek, grup, orta, altin, ek, cete }); return; }
  const tum = Z.katlar.flatMap(K => K.odalar.map((o, i) => [K, o, i])), yat = /^(yatak|hanci|suit|sarap|calisma|hazineo|lord|kaptan|basrahip|emanet|anamezar|buyucuo|tilsim)$/;
  /* çetenin başı: giriş dışındaki en iyi oda */
  const bas = Z.durum === 'dusman' && ((EK.bas || []).map(t => tum.find(([, o]) => o.t === t)).find(Boolean) || tum.filter(([, o]) => o.t === 'lord')[0] || tum.filter(([, o]) => o.t === 'suit')[0] || tum.filter(([K, o]) => o.t === 'yatak' || o.t === 'hanci').sort((a, b) => b[0].kat - a[0].kat)[0] || tum[tum.length - 1]);
  Z.katlar.forEach(K => { Y = K.hortlak ? olu : cY; K.kisi = []; K.icerik = K.odalar.map((o, i) => { // mezar odalarında her zaman ölüler gezer
    const T = MK_ODA[o.t], x = { tur: i || K.kat ? 'bos' : 'giris', metin: '' }; let m = '';
    if (Z.durum === 'sakin') { m = cek(T.s); if (yat.test(o.t) && R() < 0.4) { x.tur = 'hazine'; x.hazine = altin() + ' ap' + ek(); m += ` Saklı para: ${x.hazine}.`; } }
    else if (Z.durum === 'terk') { m = cek(EK.terk || MK_TERK); const r = R(); if (i && r < 0.3) { const y = grup(orta * (0.35 + R() * 0.4)); if (y) { x.tur = 'yaratik'; x.yaratik = [y]; } } else if (i && r < 0.48) { x.tur = 'hazine'; x.hazine = altin() + ' ap' + ek(); m += ` Gözden kaçmış: ${x.hazine}.`; } }
    else { const p = bas && bas[1] === o, y = p ? grup(orta * 0.9, true) : kalan > 0 && o.t !== 'hucre' && (((i === 0 || o.t === 'avlu' || o.t === 'guverte') && K.kat === 0 && o.t !== 'rihtim') || R() < 0.42) ? (o.hucre.length > 7 ? grup(orta * (0.3 + R() * 0.3)) : null) : null; m = y ? '' : o.t === 'hucre' ? 'Zincire vurulmuş bir esir var; kurtarılırsa düşman sayısını söyler.' : cek(EK.isgal || MK_ISGAL); if (y) { x.tur = p ? 'son' : 'yaratik'; x.yaratik = p && o.hucre.length > 11 ? [y, ...[grup(orta * 0.3)].filter(Boolean).filter(z => z.yad !== y.yad)] : [y]; } if (p) { x.hazine = altin() * 2 + ' ap' + ek(); m = `Başları burada. Hazine: ${x.hazine}.`; } }
    if (x.yaratik) m = `${x.yaratik.map(y => `${y.adet > 1 ? y.adet + '× ' : ''}${y.yad}`).join(', ')}. ${m}`.trim(); x.metin = `${T.ad}: ${m}`; return x;
  }); K.merdiven.forEach(s => { const i = K.N[s.k[1]][s.k[0]]; if (i >= 0 && K.icerik[i]) K.icerik[i].metin += ` (${s.yukari ? 'Yukarı çıkan' : 'Aşağı inen'} merdiven burada.)`; }); });
  /* sakinler: savaşa girmeyen jetonlar */
  if (Z.durum === 'sakin') {
    const adlar = new Set(hrDmJetonlar().map(j => j.ad)), kisi = (K, i, c, meslek, soy) => { if (!c) return null; let n, q = 0; do { n = npcUret('rastgele', 'rastgele', meslek); if (soy) n.ad = n.ad.split(' ')[0] + ' ' + soy; } while (adlar.has(n.ad) && q++ < 20); adlar.add(n.ad); K.kisi.push({ n, oda: i, c }); K.dolu.add(mkNo(...c)); (K.icerik[i].kisi = K.icerik[i].kisi || []).push(`${n.ad} (${n.meslek})`); return n; };
    const yer = (K, i) => { const o = K.odalar[i], B = o.hucre.filter(c => !K.dolu.has(mkNo(...c))); const ot = (K.oturak[i] || []).filter(c => !K.kisi.some(k => k.c[0] === c[0] && k.c[1] === c[1])); return ot.length && R() < 0.8 ? sec(ot) : B.length ? sec(B) : null; }, bul = t => { for (const K of Z.katlar) { const L = K.odalar.map((o, i) => [o, i]).filter(([o, i]) => o.t === t && !(K.icerik[i].kisi || []).length); if (L.length) return [K, sec(L)[1]]; } return null; }, koy = (t, mes, soy) => { const y = bul(t); return y && kisi(y[0], y[1], yer(...y), mes, soy); };
    if (EK.kisi) EK.kisi(Z, { R, kisi, yer, koy });
    else if (klMi(Z.bina)) klKisi(Z, { R, kisi, yer, koy });
    else if (han) { const h = kisi(Z, 0, Z.tezgah || yer(Z, 0), 'hancı'); if (h) Z.sahip = h.ad; koy('mutfak', 'aşçı'); kisi(Z, 0, yer(Z, 0), 'hizmetçi'); const M = ['tüccar', 'kervan başı', 'avcı', 'gezgin ozan', 'kumarbaz', 'çiftçi', 'paralı asker', 'oduncu', 'liman işçisi', 'kaçakçı', 'bilgin', 'kelle avcısı', 'rahip']; const n = { kucuk: 3, orta: 5, buyuk: 7 }[Z.boy] || 5; for (let i = 0; i < n; i++) kisi(Z, 0, yer(Z, 0), M.splice(Math.floor(R() * M.length), 1)[0]); for (let i = 0; i < (Z.katlar.length > 2 ? 3 : 2) && M.length; i++) koy(i ? 'misafir' : 'suit', M.splice(Math.floor(R() * M.length), 1)[0]); }
    else { const M = ['çiftçi', 'demirci', 'marangoz', 'terzi', 'şifacı', 'değirmenci', 'avcı', 'kâtip', 'kuyumcu', 'muhtar', 'simyacı', 'balıkçı'], h = kisi(Z, 0, yer(Z, 0), M.splice(Math.floor(R() * M.length), 1)[0]), soy = h && h.ad.split(' ').slice(1).join(' '); if (h) Z.sahip = h.ad; koy('mutfak', sec(M), soy); if (Z.boy !== 'kucuk') { const y = koy('cocuk', 'büyücü çırağı', soy); if (y) { y.yas = 'genç'; } } if (Z.boy === 'buyuk') koy('calisma', 'bilgin', soy); }
  }
  /* esir tek hücrede olur */
  if (Z.durum === 'dusman') { let e = 0; Z.katlar.forEach(K => K.odalar.forEach((o, i) => { if (o.t === 'hucre' && e++) K.icerik[i].metin = `${MK_ODA.hucre.ad}: ${cek(MK_ODA.hucre.s)}`; })); }
  Z.katlar.forEach(K => K.icerik.forEach(x => { if (x.kisi) x.metin += ` İçeride: ${x.kisi.join(', ')}.`; }));
  const hAd = `${sec(HAN_ON)} ${sec(HAN_SON)} Hanı`; Z.ad = han ? hAd : Z.sahip ? `${Z.sahip} evi` : 'Eski ev'; if (Z.durum === 'terk') Z.ad = han ? hAd + ' (terk edilmiş)' : 'Terk edilmiş ev'; if (Z.durum === 'dusman') { Z.cete = cete.ad; Z.ad = `${han ? hAd : 'Ev'} (${cete.ad.toLocaleLowerCase('tr')} elinde)`; }
  if (klMi(Z.bina) || EK.ad) Z.ad = (EK.ad || klAd)(Z, R) + (Z.durum === 'terk' ? ' (terk edilmiş)' : Z.durum === 'dusman' ? ` (${cete.ad.toLocaleLowerCase('tr')} elinde)` : '');
}

/* ------------------------------------------------------------ çizim */
function mkCiz(K, ayrinti) {
  const { W, H } = K, OD = K.ic || K.odalar, yer = srMi(K.bina), P = Math.max(20, Math.min(50, Math.floor(2000 / Math.max(W, H)))), gen = W * P, yuk = H * P, ok = !ayrinti && klMi(K.bina) ? 0.6 : !ayrinti || !(typeof DP !== 'undefined' && DP.var) ? 1 : Math.min(2, 4096 / Math.max(gen, yuk)), c = document.createElement('canvas'); c.width = Math.round(gen * ok); c.height = Math.round(yuk * ok); const g = c.getContext('2d'); g.scale(ok, ok); const R = znRastgele(K.tohum ^ 0x9e37), terk = K.durum === 'terk', EK = mkEk(K), gm = K.bina === 'gemi', bod = K.kat < 0 && !gm;
  const leke = (n, f, a, b, x0 = 0, y0 = 0, w = gen, h = yuk) => { for (let i = 0; i < n; i++) { g.fillStyle = f(); g.beginPath(); g.ellipse(x0 + R() * w, y0 + R() * h, P * (a + R() * b), P * (a + R() * b), R() * 3, 0, 7); g.fill(); } };
  if (EK.zemin) EK.zemin(g, K, P, R, leke);
  else if (bod) { g.fillStyle = '#1d1814'; g.fillRect(0, 0, gen, yuk); leke(W * H, () => `rgba(${R() < 0.5 ? '70,60,50' : '0,0,0'},${0.08 + R() * 0.16})`, 0.2, 0.5); }
  else { g.fillStyle = terk ? '#5d6239' : '#5f7a3f'; g.fillRect(0, 0, gen, yuk); leke(W * H * 0.5, () => `rgba(${R() < 0.5 ? '120,150,75' : '40,62,30'},${0.05 + R() * 0.1})`, 0.5, 1.4); g.lineWidth = Math.max(1, P * 0.03); for (let i = 0; i < W * H * 7; i++) { const x = R() * gen, y = R() * yuk; g.strokeStyle = `rgba(${R() < 0.5 ? '150,178,95' : '38,58,28'},${0.2 + R() * 0.3})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * P * 0.12, y - P * (0.07 + R() * 0.12)); g.stroke(); }
    if (yer) srDisCiz(g, K, P, R); else if (K.kat === 0) { const [kx, ky] = K.disKapi, gn = K.cift ? 2 : 1, yol = (x, y, w, h) => { for (let i = 0; i < w * h * 9; i++) { g.fillStyle = `rgba(${150 + R() * 24},${124 + R() * 18},${84 + R() * 14},.5)`; g.beginPath(); g.ellipse((x + R() * w) * P, (y + R() * h) * P, P * (0.2 + R() * 0.3), P * (0.16 + R() * 0.2), R() * 3, 0, 7); g.fill(); } for (let i = 0; i < w * h * 6; i++) { const v = 105 + R() * 45; g.fillStyle = `rgba(${v},${v - 6},${v - 16},.8)`; g.beginPath(); g.ellipse((x + R() * w) * P, (y + R() * h) * P, P * (0.05 + R() * 0.1), P * (0.04 + R() * 0.07), R() * 3, 0, 7); g.fill(); } }; yol(kx - 0.2, ky + 1, gn + 0.4, H - ky - 2.6); yol(0, H - 2.4, W, 1.9); if (K.bina === 'han') yol(K.bx, ky + 1.6, K.bw, 2.4); if (K.arkaKapi) { const [x, y, dx, dy] = K.arkaKapi; yol(x + (dx > 0 ? 1 : dx * 2), y + (dy > 0 ? 1 : dy * 2), dx ? 2 : 1, dy ? 2 : 1); } }
    if (K.zem && klMi(K.bina) && (K.kat === 0 || K.bina === 'kale')) klDis(g, K, P, R); if (EK.dis) EK.dis(g, K, P, R);
    if (K.kat > 0) { g.fillStyle = K.bina === 'kale' || EK.dis || yer ? 'rgba(8,11,18,.42)' : 'rgba(8,11,18,.62)'; g.fillRect(0, 0, gen, yuk); } }
  /* binanın gölgesi */
  if (K.kat === 0) { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = P * 0.7 * ok; g.shadowOffsetX = P * 0.18 * ok; g.shadowOffsetY = P * 0.25 * ok; g.fillStyle = '#332417'; if (klMi(K.bina) || EK.uret || yer) { g.beginPath(); OD.filter(o => !o.dis).forEach(o => mkOdaYol(g, o, P)); g.fill(); } else g.fillRect(K.bx * P, K.by * P, K.bw * P, K.bh * P); g.restore(); }
  /* zeminler */
  OD.forEach(o => {
    if (o.dis && !/^(sur|rihtim|guverte)$/.test(o.t)) return; const X = o.x * P, Y = o.y * P, w = o.w * P, h = o.h * P; g.save(); g.beginPath(); mkOdaYol(g, o, P); g.clip();
    const zm = bod ? 'tas' : MK_ODA[o.t].z || (o.t === 'koridor' && K.kat === 0 && K.bina === 'sato' ? 'mermer' : '');
    if (zm === 'mermer') { for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const v = (R() - 0.5) * 10, t = (i + j) % 2 ? [214, 206, 190] : [112, 100, 92], x = X + i * P, y = Y + j * P; g.fillStyle = `rgb(${t.map(q => Math.round(q + v)).join()})`; g.fillRect(x, y, P, P); g.strokeStyle = (i + j) % 2 ? 'rgba(120,108,92,.35)' : 'rgba(210,200,185,.22)'; g.lineWidth = Math.max(0.6, P * 0.02); for (let q = 0; q < 2; q++) { const a = x + R() * P * 0.7, b = y + R() * P * 0.8; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + P * 0.15, b + (R() - 0.5) * P * 0.3, a + P * 0.3, b + (R() - 0.5) * P * 0.3); g.stroke(); } g.strokeStyle = 'rgba(40,32,24,.35)'; g.strokeRect(x, y, P, P); } }
    else if (zm === 'toprak') { g.fillStyle = '#7d6343'; g.fillRect(X, Y, w, h); leke(o.w * o.h * 3, () => `rgba(${R() < 0.5 ? '150,122,82' : '70,50,30'},${0.08 + R() * 0.16})`, 0.1, 0.4, X, Y, w, h); g.lineWidth = Math.max(1, P * 0.03); for (let i = 0; i < o.w * o.h * 14; i++) { const x = X + R() * w, y = Y + R() * h, a = R() * 6.283; g.strokeStyle = `rgba(${200 + R() * 30},${168 + R() * 24},${96 + R() * 20},${0.35 + R() * 0.4})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * P * 0.2, y + Math.sin(a) * P * 0.2); g.stroke(); } }
    else if (zm === 'tas') { const a = P / 2, t = bod ? [104, 98, 90] : [150, 141, 126]; for (let j = 0; j < o.h * 2; j++) for (let i = -1; i < o.w; i++) { const v = (R() - 0.5) * 22, x = X + (i + (j % 2) * 0.5) * P, y = Y + j * a; g.fillStyle = `rgb(${t.map(q => Math.round(q + v)).join()})`; g.fillRect(x, y, P, a); g.strokeStyle = 'rgba(30,25,20,.42)'; g.lineWidth = Math.max(1, P * 0.035); g.strokeRect(x, y, P, a); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x + 1, y + 1, P - 2, a * 0.18); } leke(o.w * o.h * 0.6, () => `rgba(20,16,12,${R() * 0.12})`, 0.1, 0.5, X, Y, w, h); }
    else { const dik = o.t === 'koridor' || (gm && o.b == null) ? false : (o.x + o.y + o.w) % 2 === 0, kn = P / 3, uz = dik ? h : w, en = dik ? w : h, t = [[142, 101, 62], [128, 88, 53], [151, 112, 72]][(o.x * 3 + o.y) % 3]; g.translate(X, Y); if (dik) g.transform(0, 1, 1, 0, 0, 0);
      for (let y = 0; y < en - 0.1; y += kn) { let x = -R() * P * 3; while (x < uz) { const L = P * (2 + R() * 2.6), v = (R() - 0.5) * 24; g.fillStyle = `rgb(${t.map(q => Math.round(q + v)).join()})`; g.fillRect(x, y, L, kn); g.strokeStyle = 'rgba(45,24,8,.2)'; g.lineWidth = Math.max(0.6, P * 0.018); for (let i = 0; i < 3; i++) { const q = y + kn * (0.2 + R() * 0.6), s = x + R() * L * 0.5; g.beginPath(); g.moveTo(s, q); g.quadraticCurveTo(s + L * 0.2, q + (R() - 0.5) * kn * 0.4, s + L * (0.25 + R() * 0.25), q); g.stroke(); } g.fillStyle = 'rgba(32,16,5,.6)'; g.fillRect(x, y, Math.max(1, P * 0.03), kn); g.beginPath(); g.arc(x + P * 0.09, y + kn / 2, Math.max(0.7, P * 0.02), 0, 7); g.arc(x - P * 0.07, y + kn / 2, Math.max(0.7, P * 0.02), 0, 7); g.fill(); x += L; } g.fillStyle = 'rgba(32,16,5,.5)'; g.fillRect(0, y, uz, Math.max(1, P * 0.028)); } if (dik) g.transform(0, 1, 1, 0, 0, 0); g.translate(-X, -Y); }
    if (terk) leke(o.w * o.h * 0.7, () => (R() < 0.3 ? `rgba(70,84,38,${0.12 + R() * 0.2})` : `rgba(24,18,12,${0.1 + R() * 0.2})`), 0.15, 0.6, X, Y, w, h);
    /* duvar dibi gölgesi */
    if (o.daire) { const r = w / 2, G = g.createRadialGradient(X + r, Y + r, r * 0.72, X + r, Y + r, r); G.addColorStop(0, 'rgba(10,6,3,0)'); G.addColorStop(1, 'rgba(10,6,3,.42)'); g.fillStyle = G; g.fillRect(X, Y, w, h); }
    else if (!o.dis || o.t === 'sur') [[X, Y, X, Y + P * 0.55, w, P * 0.55, 0.42], [X, Y, X + P * 0.45, Y, P * 0.45, h, 0.32], [X, Y + h, X, Y + h - P * 0.3, w, -P * 0.3, 0.2], [X + w, Y, X + w - P * 0.3, Y, -P * 0.3, h, 0.2]].forEach(([a, b, d, e, q, s, m]) => { const G = g.createLinearGradient(a, b, d, e); G.addColorStop(0, `rgba(10,6,3,${m})`); G.addColorStop(1, 'rgba(10,6,3,0)'); g.fillStyle = G; g.fillRect(a, b, q, s); }); g.restore();
  });
  /* kare çizgileri: içeride belirgin, dışarıda soluk */
  g.lineWidth = 1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if ((K.N[y][x] < 0 && K.kat !== 0) || K.N[y][x] < -1) continue; g.strokeStyle = K.N[y][x] < 0 ? 'rgba(20,28,12,.16)' : 'rgba(24,13,5,.24)'; g.strokeRect(x * P + 0.5, y * P + 0.5, P, P); }
  /* merdivenler: basamaklar duvara doğru yükselir ya da alçalır */
  K.merdiven.forEach(m => { const X = Math.min(m.u[0], m.k[0]) * P, Y = Math.min(m.u[1], m.k[1]) * P, dik = m.u[0] === m.k[0], w = (dik ? 1 : 2) * P, h = (dik ? 2 : 1) * P, ters = dik ? m.u[1] < m.k[1] : m.u[0] < m.k[0], n = 8, s = 2 * P / n; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X + P * 0.02, Y + P * 0.02, w, h); for (let i = 0; i < n; i++) { const t = ters ? n - 1 - i : i, v = m.yukari ? 0.5 + t * 0.075 : 1 - t * 0.115, k = bod ? [150, 143, 132] : [176, 128, 80]; g.fillStyle = `rgb(${k.map(q => Math.round(q * v)).join()})`; const a = i * s; if (dik) g.fillRect(X + P * 0.07, Y + a, P * 0.86, s); else g.fillRect(X + a, Y + P * 0.07, s, P * 0.86); g.fillStyle = 'rgba(0,0,0,.45)'; if (dik) g.fillRect(X + P * 0.07, Y + a, P * 0.86, Math.max(1, P * 0.03)); else g.fillRect(X + a, Y + P * 0.07, Math.max(1, P * 0.03), P * 0.86); } g.fillStyle = '#3a2412'; if (dik) { g.fillRect(X, Y, P * 0.08, h); g.fillRect(X + P * 0.92, Y, P * 0.08, h); } else { g.fillRect(X, Y, w, P * 0.08); g.fillRect(X, Y + P * 0.92, w, P * 0.08); } });
  /* duvarlar */
  const cz = (L, w, r, k = 0) => { g.strokeStyle = r; g.lineWidth = P * w; g.lineCap = 'square'; g.beginPath(); L.forEach(([a, b, d, e]) => { g.moveTo(a * P, b * P + k); g.lineTo(d * P, e * P + k); }); g.stroke(); }, dis = K.duvar.filter(d => d[4] === 'dis').concat(K.cam), ic = K.duvar.filter(d => d[4] === 'ic'), rk = (klMi(K.bina) || EK.tas) && !bod ? (K.bina === 'kale' || EK.tas === 2 ? ['#17140f', '#5f594f', '#8f877a'] : ['#1c1814', '#8d8371', '#c4b9a2']) : bod ? ['#15110e', '#57514a', '#7a7369'] : K.bina === 'han' || K.bina === 'sehir' ? ['#1b120b', '#6a6259', '#938a7d'] : ['#1b100a', '#5b3b22', '#83593a'];
  if (EK.ust) EK.ust(g, K, P, R); if (klMi(K.bina)) klCit(g, K.duvar.filter(d => d[4] === 'cit'), P); if (K.bina === 'kale' && K.kat === 1) klSur(g, K, P, R);
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = P * 0.18 * ok; g.shadowOffsetY = P * 0.07 * ok; cz(ic, 0.22, rk[0]); cz(dis, 0.36, rk[0]); g.restore(); cz(ic, 0.13, bod || klMi(K.bina) || EK.tas ? rk[1] : '#6b4629'); cz(dis, 0.25, rk[1]); cz(ic, 0.035, bod || klMi(K.bina) || EK.tas ? rk[2] : '#946742', -P * 0.03); cz(dis, 0.06, rk[2], -P * 0.05);
  if (bod || !/^(ev|koy|gemi)$/.test(K.bina)) { g.strokeStyle = 'rgba(20,16,12,.55)'; g.lineWidth = Math.max(1, P * 0.03); g.beginPath(); dis.forEach(([a, b, d, e]) => { const dik = a === d; if (!dik && b !== e) { const uz = Math.hypot(d - a, e - b), ux = (d - a) / uz, uy = (e - b) / uz; for (let q = 0.2; q < uz; q += 0.42 + R() * 0.2) { const x = a + ux * q, y = b + uy * q; g.moveTo((x - uy * 0.12) * P, (y + ux * 0.12) * P); g.lineTo((x + uy * 0.12) * P, (y - ux * 0.12) * P); } return; } for (let q = 0.25; q < (dik ? e - b : d - a); q += 0.42 + R() * 0.2) { if (dik) { g.moveTo((a - 0.12) * P, (b + q) * P); g.lineTo((a + 0.12) * P, (b + q) * P); } else { g.moveTo((a + q) * P, (b - 0.12) * P); g.lineTo((a + q) * P, (b + 0.12) * P); } } }); g.stroke(); }
  K.cam.forEach(([a, b, d, e]) => { const egik = a !== d && b !== e; g.save(); if (egik) { const uz = Math.hypot(d - a, e - b), mx = (a + d) / 2, my = (b + e) / 2; g.translate(mx * P, my * P); g.rotate(Math.atan2(e - b, d - a)); g.translate(-mx * P, -my * P); a = mx - uz / 2; d = mx + uz / 2; b = e = my; } const dik = a === d, X = (dik ? a - 0.1 : a + 0.14) * P, Y = (dik ? b + 0.14 : b - 0.1) * P, w = (dik ? 0.2 : d - a - 0.28) * P, h = (dik ? e - b - 0.28 : 0.2) * P; g.fillStyle = '#2a190c'; g.fillRect(X - P * 0.05, Y - P * 0.05, w + P * 0.1, h + P * 0.1); g.fillStyle = terk ? '#4d5a5a' : '#9fc6d0'; g.fillRect(X, Y, w, h); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(X, Y, dik ? w * 0.35 : w, dik ? h : h * 0.35); g.fillStyle = '#2a190c'; if (dik) g.fillRect(X, Y + h / 2 - P * 0.025, w, P * 0.05); else g.fillRect(X + w / 2 - P * 0.025, Y, P * 0.05, h); g.restore(); });
  K.kapilar.forEach(k => { const [a, b, d, e] = znKanat(K, k), dik = a === d, X = (dik ? a - 0.11 : a + 0.05) * P, Y = (dik ? b + 0.05 : b - 0.11) * P, w = (dik ? 0.22 : 0.9) * P, h = (dik ? 0.9 : 0.22) * P; g.fillStyle = '#1c0f06'; g.fillRect(X - P * 0.05, Y - P * 0.05, w + P * 0.1, h + P * 0.1); g.fillStyle = '#a06a35'; g.fillRect(X, Y, w, h); g.fillStyle = 'rgba(255,220,160,.3)'; g.fillRect(X, Y, dik ? w * 0.3 : w, dik ? h : h * 0.3); g.fillStyle = 'rgba(30,14,4,.5)'; for (let i = 1; i < 4; i++) if (dik) g.fillRect(X, Y + h * i / 4, w, P * 0.03); else g.fillRect(X + w * i / 4, Y, P * 0.03, h); g.fillStyle = '#d9b14a'; g.beginPath(); g.arc(dik ? X + w / 2 : X + w * 0.85, dik ? Y + h * 0.85 : Y + h / 2, P * 0.05, 0, 7); g.fill(); });
  /* resme işlenen eşyalar (köy ve şehirde binlerce parça ayrı ayrı taşınmasın) */
  if (yer) K.esya.filter(p => p.sabit).forEach(p => { const T = HE_ESYA[p.t]; if (!T || !T.cv) return; const yan = p.r % 2, w = (yan ? p.h : p.w) * P, h = (yan ? p.w : p.h) * P; g.save(); g.translate((p.x + p.w / 2) * P, (p.y + p.h / 2) * P); g.rotate(p.r * Math.PI / 2); g.drawImage(T.cv, -w / 2, -h / 2, w, h); g.restore(); });
  return { veri: c.toDataURL('image/jpeg', yer ? 0.84 : 0.88), P, gen, yuk };
}
/* odanın yolu: yuvarlak, köşeleri kırpık ya da dikdörtgen */
function mkOdaYol(g, o, P) { if (o.daire) { const r = o.w / 2 * P; g.moveTo(o.x * P + 2 * r, o.y * P + r); g.arc(o.x * P + r, o.y * P + r, r, 0, 7); } else if (o.hucre && o.hucre.length < o.w * o.h) { const S = new Map(); o.hucre.forEach(([x, y]) => { const s = S.get(y); if (s && s[1] === x) s[1] = x + 1; else { if (s) g.rect(s[0] * P, y * P, (s[1] - s[0]) * P, P + 0.6); S.set(y, [x, x + 1]); } }); S.forEach(([a, b], y) => g.rect(a * P, y * P, (b - a) * P, P + 0.6)); } else g.rect(o.x * P, o.y * P, o.w * P, o.h * P); }
/* önizleme: resmin üstüne eşyalar, kişiler ve oda numaraları */
function mkOnizle(K) {
  if (!K.cizim) K.cizim = mkCiz(K);
  const y = (v, t) => (v / t * 100).toFixed(3) + '%', kt = (x, yy, w, h, s, ic) => `<span class="${s}" style="left:${y(x, K.W)};top:${y(yy, K.H)};width:${y(w, K.W)};height:${y(h, K.H)}">${ic}</span>`;
  return `<div class="mk-on" style="aspect-ratio:${K.W}/${K.H};--mk-kare:${(100 / K.W).toFixed(3)}cqw"><img src="${K.cizim.veri}" alt="${esc(K.katAd)} önizlemesi">${K.esya.filter(p => !p.sabit).map(p => { const yan = p.r % 2; return kt(p.x, p.y, p.w, p.h, 'mk-esya', `<b style="width:${yan ? (p.h / p.w * 100).toFixed(1) : 100}%;height:${yan ? (p.w / p.h * 100).toFixed(1) : 100}%;transform:translate(-50%,-50%) rotate(${p.r * 90}deg)">${heResim(p)}</b>`); }).join('')}${K.kisi.map(k => kt(k.c[0], k.c[1], 1, 1, 'mk-kisi', `<i title="${esc(k.n.ad)}, ${esc(k.n.meslek)}">${esc(k.n.ad[0])}</i>`)).join('')}${K.odalar.map((o, i) => kt(o.etiket[0], o.etiket[1], 1, 1, 'mk-no' + (i ? '' : ' g'), `<i>${i || 'G'}</i>`)).join('')}</div>`;
}
function mkUretVeCiz() {
  let Z = null, tohum = 0; const S = znSecenek(); for (let n = 0; n < 8 && !Z; n++) { tohum = (Math.random() * 1e9) >>> 0; Z = mkUret(S, tohum); } if (!Z) { alert('Bu seçeneklerle bina kurulamadı; başka bir boyut deneyin.'); return; }
  Z.boy = S.boyut; const R = znRastgele(tohum ^ 0x3c1); Z.katlar.forEach(K => mkYerlestir(Z, K, R)); mkIcerik(Z); Z.catiTur = S.cati === 'rast' ? (mkEk(Z).cati ? sec2(R, mkEk(Z).cati) : '') || (srMi(Z.bina) ? 'karma' : '') || sec2(R, Z.bina === 'han' ? ['kiremit', 'arduvaz'] : klMi(Z.bina) ? ['arduvaz', 'arduvaz', 'kiremit'] : ['kiremit', 'saman', 'arduvaz']) : S.cati; ZN.son = Z; // katların resmi bakıldıkça çizilir
  ZN.bak = 0; if (srMi(Z.bina)) srHazirla(Z); else znYenile();
}
/* pencerenin bina hali */
function mkPanelIc(S) {
  const grup = (k, T) => `<div class="zn-grup"><div class="zn-et">${T.ad}</div><div class="zn-sec">${T.s.map(([v, a]) => `<button type="button" class="${S[k] === v ? 'aktif' : ''}" data-zn="${k}" data-v="${v}">${a}</button>`).join('')}</div></div>`, kutu = (n, v, a) => `<label class="zn-k"><input type="checkbox" ${n}${v !== false ? ' checked' : ''}> ${a}</label>`;
  const Z = ZN.son && ZN.son.bina ? ZN.son.katlar[ZN.bak] || ZN.son : null, U = ZN.son, kisi = Z ? U.katlar.reduce((a, k) => a + k.kisi.length, 0) : 0, yar = Z ? U.katlar.reduce((a, k) => a + k.icerik.reduce((b, x) => b + (x.yaratik || []).reduce((c, y) => c + y.adet, 0), 0), 0) : 0;
  return `<div class="zn-duzen"><div class="zn-secenekler">${grup('boyut', ZN_SECENEK.boyut)}${MK_SECENEK[S.mekan + 'Kat'] ? grup(S.mekan + 'Kat', MK_SECENEK[S.mekan + 'Kat']) : ''}${S.mekan === 'sehir' ? grup('ickale', MK_SECENEK.ickale) + (S.ickale !== 'yok' ? grup('kaleBoy', MK_SECENEK.kaleBoy) : '') + grup('sur', MK_SECENEK.sur) : ''}${srMi(S.mekan) ? grup('su', MK_SECENEK.su) : ''}${S.mekan === 'gemi' ? grup('gemiYer', MK_SECENEK.gemiYer) : grup('bodrum', S.mekan === 'mabet' ? Object.assign({}, MK_SECENEK.bodrum, { ad: 'Altında mezar odaları' }) : MK_SECENEK.bodrum)}${S.mekan === 'kale' ? grup('hendek', MK_SECENEK.hendek) : ''}${grup('durum', MK_SECENEK.durum)}${S.mekan === 'gemi' && S.gemiYer === 'deniz' ? '' : grup('cati', MK_SECENEK.cati)}
      <div class="zn-dugmeler"><button type="button" class="dugme" data-zn-eylem="uret">🎲 Başka bir tane</button><button type="button" class="dugme ana" data-zn-eylem="uygula"${Z ? '' : ' disabled'}>${ZN.yeni ? '✔ Yeni harita olarak ekle' : '✔ Haritaya koy'}</button></div>${ZN.yeni ? `<p class="es-not">${SH.hedef && SH.hedef !== '-' ? `📁 <b>${esc(SH.hedef)}</b> klasörüne` : 'Sahnelere'} yeni harita olarak eklenir; açık haritanıza dokunulmaz.</p>` : ''}
      <details class="ks-kat" data-katlanir="zindan"${(dm.katlar || {}).zindan ? ' open' : ''}><summary>⚙ Daha fazla ayar</summary>${kutu('data-zn-yer', dm.zindanYerlestir, srMi(S.mekan) ? 'Oyuncuları girişe yerleştir' : 'Oyuncuları kapının önüne yerleştir')}${kutu('data-zn-ayar="zindanBekle"', dm.zindanBekle, 'Yaratıkları odalarına ⏸ beklemede koy (siz sokana kadar savaşa girmezler)')}${kutu('data-zn-ayar="mekanKisi"', dm.mekanKisi, srMi(S.mekan) ? 'Esnafı ve sokaktakileri jeton olarak koy' : 'Binadaki kişileri jeton olarak koy')}${kutu('data-zn-defter', dm.zindanNot, 'Oda notlarını Kampanya defterine yaz')}${kutu('data-zn-sis', dm.zindanSis, 'Savaş sisiyle başla (oyuncular yalnızca gördükleri yerleri bilir)')}</details></div>
    <div class="zn-onizleme">${Z ? `<h4 class="mk-ad">${esc(U.ad)}</h4>${U.katlar.length > 1 ? `<div class="zn-sec zn-katsec">${U.katlar.map((q, i) => `<button type="button" class="${ZN.bak === i ? 'aktif' : ''}" data-zn-kat="${i}">${q.katAd}</button>`).join('')}</div>` : ''}${mkOnizle(Z)}<small>${srMi(U.bina) ? `${U.yapilar.length} yapı, ${U.katlar.reduce((a, k) => a + k.ic.length, 0)} oda · harita ${Z.W}×${Z.H} kare` : `${Z.odalar.length} oda · ${U.bina === 'gemi' ? 'gemi' : 'bina'} ${Z.bw}×${Z.bh} kare (${Z.bw * 5}×${Z.bh * 5} ft)`}${kisi ? ` · ${kisi} kişi` : ''}${yar ? ` · ${yar} yaratık` : ''}. ${srMi(U.bina) ? 'Her yapının içine girilir. Numaraları haritada yalnızca siz, tabelaları herkes görür.' : '<b>G</b> bu kata girilen oda; numaraları haritada yalnızca siz görürsünüz.'}${U.catiTur === 'yok' ? '' : srMi(U.bina) ? ' Çatılar, içeri giren oyuncuya açılır.' : U.bina === 'gemi' ? ' Kamaranın ve depoların üstü kapalıdır, yelkenler altına girilince solar.' : ' Haritada binanın üstü çatıyla örtülür, içeri giren oyuncuya açılır.'}</small><p class="zn-not-ipucu">✎ Oda notlarına tıklayıp değiştirebilirsiniz; haritaya koyunca bunlar kullanılır.</p><ol class="zn-icerik">${Z.odalar.map((o, i) => `<li><b>${i || 'G'}</b><textarea data-zn-not="${i}" rows="1" maxlength="600" aria-label="${esc(o.ad || MK_ODA[o.t].ad)} notu">${esc(((Z.icerik || [])[i] || {}).metin || '')}</textarea></li>`).join('')}</ol>` : ''}</div></div>`;
}

/* ------------------------------------------------------------ haritaya koyma */
function mkKur(K, H, dolu) { // znKur çağırır: duvar, pencere, eşya, çatı, iç mekân
  const iid = () => 'mk' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); H.zindan.bina = K.bina; if (K.kat < 0) H.zindan.bodrum = true;
  K.duvar.forEach(([x1, y1, x2, y2, t]) => H.duvarlar.push(Object.assign({ id: iid(), x1, y1, x2, y2, k: false, a: false }, t === 'maz' || t === 'cit' ? { t: 'gorunmez' } : {})));
  /* sur gövdesinin görüşü kesen duvarı tam ortadan geçer: iki yandan da taşı görülür */
  if (K.kat === 0 && K.kutle) K.kutle.forEach(([x, y, w, h]) => H.duvarlar.push(Object.assign({ id: iid(), k: false, a: false }, w > h ? { x1: x, y1: y + 1, x2: x + w, y2: y + 1 } : { x1: x + 1, y1: y, x2: x + 1, y2: y + h })));
  K.cam.forEach(([x1, y1, x2, y2]) => H.duvarlar.push(Object.assign({ id: iid(), x1, y1, x2, y2, k: false, a: false }, K.kat === 0 || K.bina === 'kale' ? { t: 'pencere' } : {}))); H.duvarSurum = (H.duvarSurum || 0) + 1;
  if (srMi(K.bina)) H.igneler.push(...srIgneler(K));
  K.esya.filter(p => !p.sabit).forEach(p => H.esyalar.push({ id: iid(), t: p.t, x: p.x, y: p.y, w: p.w, h: p.h, r: p.r })); K.dolu.forEach(n => dolu.add(n % 1000 + ',' + Math.floor(n / 1000)));
  H.ic = hsSar(new Set(K.kat === 0 || (K.kat > 0 && K.bina === 'kale') ? (K.ic || K.odalar).filter(o => !o.dis).flatMap(o => o.hucre.map(c => mkNo(...c))) : Array.from({ length: K.W * K.H }, (_, i) => mkNo(i % K.W, Math.floor(i / K.W)))));
  if (K.kat === 0) {
    const ekle = (ad, tur, x, y, w, h, tam) => { const dik = tam && (srMi(K.bina) || mkEk(K).dikCati) && h > w * 1.1, g = grEkle(ktHazirVeri(ad, tam ? (dik ? h : w) : 0, tam ? (dik ? w : h) : 0)); if (g) H.ustler.push({ id: iid(), g, ad, x, y, w, h, r: dik ? 1 : 0, tur, uz: 0 }); }; (K.agac || []).forEach(([x, y], i) => ekle(i % 2 ? 'Büyük meşe' : 'Ağaç', 'agac', x, y, 4, 4)); (K.ortu || []).forEach(q => ekle(...q, true));
    if (K.catiTur !== 'yok' && K.catilar) K.catilar.forEach(([, x, y, w, h], i) => ekle(klCatiAd(K.catilar[i], K.catiTur), 'cati', x - 0.2, y - 0.2, w + 0.4, h + 0.4, true));
    else if (K.catiTur !== 'yok') ekle({ kiremit: 'Kiremit çatı', arduvaz: 'Arduvaz çatı', saman: 'Saman çatı' }[K.catiTur], 'cati', K.bx - 0.4, K.by - 0.4, K.bw + 0.8, K.bh + 0.8, true);
  }
  if (dm.mekanKisi !== false) K.kisi.forEach(({ n, c }) => { (H.npcJeton = H.npcJeton || []).push({ ad: n.ad, mk: 1 }); H.konum[n.ad] = c.slice(); npcStatSakla(Object.assign(npcStat(n), { mk: 1 })); });
}
/* yenisi konmadan önce: eski binanın kişileri kalkar, başka yerde kullanılmayan sayfaları silinir */
function mkKisiSil(H) {
  (H.npcJeton || []).filter(n => n.mk).forEach(n => { if (H.konum) delete H.konum[n.ad]; }); H.npcJeton = (H.npcJeton || []).filter(n => !n.mk);
  const var2 = new Set([H, ...shListe().filter(s => s.id !== dm.sahneAktif).map(s => s.h)].flatMap(h => ((h && h.npcJeton) || []).concat((h && h.bekleyen) || [])).concat(dm.ini.liste).map(x => x && x.ad)); (dm.ozelYaratiklar || []).filter(z => z.mk && !var2.has(z.ad)).forEach(z => mkSil(z.ad));
}
function mkSil(ad) { const y = npcStatBul(ad); if (y && y.mk && !dm.ini.liste.some(x => x.ad === ad) && !(dm.defter || []).some(x => x.ad === ad)) dm.ozelYaratiklar = dm.ozelYaratiklar.filter(z => z !== y); }
function mkKatlar(Z, H) {
  const A = shAktif() || shYeni(Z.ad), L = shListe(), iid = () => 'zm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), S = new Map([[0, { s: A, h: H }]]), altlar = []; let top = 0; if (/^(Sahne \d+|Zindan)$/.test(A.ad) || A.ad === Z.ad || A.mk === A.ad) A.mk = A.ad = Z.ad.slice(0, 60); // sizin verdiğiniz sahne adı korunur
  Z.katlar.slice(1).forEach(K => {
    const id = 'z' + Date.now().toString(36) + 'b' + (K.kat + 2), c = mkCiz(K, true), h = { paylas: true, gizli: {}, konum: {}, boyEk: {} }; ['zaman', 'hava', 'isikEtki', 'sisKisi', 'isikFt', 'sisOto', 'ses'].forEach(a => { if (H[a] !== undefined) h[a] = JSON.parse(JSON.stringify(H[a])); });
    top += znKur(K, h, id, c).bekSay; const s = { id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ad: `${K.katAd} · ${Z.ad.slice(0, 46)}`, guncel: Date.now(), g: grEkle(c.veri, true), h }; if (!s.g) h.resimId = ''; const alt = K.kat < 0 ? s : S.get(K.kat - 1).s, ust = K.kat < 0 ? S.get(K.kat + 1) : { s, h }; L.splice(L.indexOf(K.kat < 0 ? ust.s : alt) + (K.kat < 0 ? 0 : 1), 0, s); altlar.push(s.id); S.set(K.kat, { s, h }); ust.h.altKat = { s: alt.id, dx: 0, dy: 0, ft: 10 };
    const dk = K.kat < 0 ? K.kat + 1 : K.kat - 1, diger = S.get(dk); K.merdiven.filter(q => (K.kat < 0 ? q.yukari : q.asagi)).forEach(m => { const a = iid(), b = iid(), n = (id, git, ad) => ({ id, x: m.k[0] + 0.5, y: m.k[1] + 0.5, ad, not: '', acik: '', ikon: '🪜', renk: '#d32f2f', gizli: false, df: '', git }); h.igneler.push(n(b, { s: diger.s.id, i: a }, (Z.katlar.find(q => q.kat === dk) || {}).katAd || 'Giriş katı')); diger.h.igneler.push(n(a, { s: s.id, i: b }, K.katAd)); });
  });
  shKatKlasor(A, A.ad, altlar.map(id => L.find(s => s.id === id))); H.zindan.altlar = altlar; return top;
}
function mkNotYaz(Z, H) {
  if (dm.zindanNot === false || typeof dfYeni !== 'function') return; const kisi = Z.katlar.flatMap(K => K.kisi.map(k => npcMetin(k.n)));
  const df = dfYeni('yer', Z.ad, Z.katlar.map(K => `${K.katAd}\n${K.icerik.map((x, i) => `${i || 'G'}: ${x.metin}`).join('\n')}`).join('\n\n') + (kisi.length ? '\n\nKişiler\n' + kisi.map(t => '• ' + t).join('\n') : '')); df.uret = true; H.zindan.defter = df.id;
}
