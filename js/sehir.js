/* Rastgele köy ve şehir (DM). js/mekan.js ile js/kale.js'in üstüne kurulur.
   Bütün yapılar tek haritadadır ve hepsinin içi döşelidir; çatıları içeri girince açılır.
   Üst katlar ortak "1. kat" sahnesinde, mahzenler ortak "Bodrum" sahnesinde durur.
   Yapı önce kendi yerinde kurulur (kapısı altta), sonra sokağına döndürülür.
   K.ic = odalar (duvar, zemin, eşya); K.odalar = numaralı yapılar (liste, etiket, yaratık yeri). */
'use strict';

Object.assign(MK_SECENEK, {
  sur: { ad: 'Şehir suru', s: [['var', 'Var'], ['yok', 'Yok']] }, su: { ad: 'Dere', s: [['yok', 'Yok'], ['var', 'Var']] },
});
Object.assign(MK_VARSAYILAN, { sur: 'var', su: 'yok' });
Object.assign(MK_TUR, { koy: ['🌾', 'Köy'], sehir: ['⛲', 'Şehir'] });
const srMi = b => b === 'koy' || b === 'sehir';

/* ------------------------------------------------------------ odalar; tz: tezgâhlı dükkân */
const srOda = (ad, en, p, z, s, ek) => Object.assign({ ad, en, p, z, s }, ek);
Object.assign(MK_ODA, {
  sofa: srOda('Üst kat sofası', [2, 3], 1, '', ['']), tekoda: srOda('Tek göz oda', [4, 4], 1, '', ['']), arka: srOda('Arka oda', [2, 3], 1, '', ['']),
  dfirin: srOda('Fırın', [4, 5], 1, 'tas', [''], { tz: 1 }), dkasap: srOda('Kasap', [4, 5], 1, 'tas', [''], { tz: 1 }), dbakkal: srOda('Bakkal', [4, 5], 1, '', [''], { tz: 1 }), dterzi: srOda('Terzi', [4, 5], 1, '', [''], { tz: 1 }),
  dsilah: srOda('Silahçı', [4, 5], 1, 'tas', [''], { tz: 1 }), diksir: srOda('Simyacı', [4, 5], 1, 'tas', [''], { tz: 1 }), dbuyu: srOda('Büyülü eşyalar', [4, 5], 1, '', [''], { tz: 1 }), dkitap: srOda('Kitapçı', [4, 5], 1, '', ['']),
  dkuyum: srOda('Kuyumcu', [4, 5], 1, '', [''], { tz: 1 }), dsifa: srOda('Şifacı', [4, 5], 1, '', ['']), dharita: srOda('Haritacı', [4, 5], 1, '', ['']), dmarangoz: srOda('Marangoz', [4, 5], 1, '', ['']), dbalik: srOda('Balıkçı', [4, 5], 1, 'tas', [''], { tz: 1 }), dbanka: srOda('Banka', [4, 5], 1, 'mermer', [''], { tz: 1 }),
  tapinak: srOda('İbadet salonu', [6, 7], 1, 'mermer', ['']), rahipo: srOda('Rahip odası', [3, 3], 1, '', ['']), meclis: srOda('Meclis salonu', [5, 6], 1, 'mermer', ['']), loncas: srOda('Lonca salonu', [5, 6], 1, '', ['']), hamam: srOda('Hamam', [5, 6], 1, 'mermer', ['']), soyunma: srOda('Soyunma odası', [2, 3], 1, '', ['']),
  ambar: srOda('Ambar', [5, 6], 1, 'toprak', ['']), kumar: srOda('Kumar salonu', [5, 6], 1, '', ['']), derslik: srOda('Derslik', [5, 6], 1, '', ['']), tiyatro: srOda('Tiyatro salonu', [6, 7], 1, '', ['']), degirmen: srOda('Değirmen', [5, 5], 1, '', ['']), mezaro: srOda('Mezar odası', [4, 4], 0, '', ['']), yuva: srOda('Gizli sığınak', [4, 4], 0, '', ['']),
});
Object.assign(MK_DOSE, {
  sofa: 'h:?:12 d:saksi d:samdan:8 d:sandik:14', tekoda: 'd:ocak d:yatak o:masa:18 d:sandik d:kova d:kilerrafi:22 d:fici:26', arka: 'd:kutu d:kilerrafi d:cuval d:fici:9 d:sandik:12 d:kutuyigini:18',
  dfirin: 'd:tasfirin d:kilerrafi d:cuval d:cuval d:kilerrafi:24 d:fici d:kova:24', dkasap: 'd:kilerrafi d:mutfaktezgahi d:kova d:fici d:fici:24', dbakkal: 'd:kilerrafi d:kilerrafi d:cuval d:fici d:kutu d:kilerrafi:26 d:cuval d:kutuyigini:34', dterzi: 'd:dolap d:kukla d:ayna d:dolap:24 d:sandik h:yuvarlakhali:30 d:kukla:28',
  dsilah: 'd:silahraf d:zirhmanken d:silahraf d:okfici d:zirhmanken:24 d:silahraf:28 d:sandik', diksir: 'd:simyamasa d:kitaplik d:kure d:saraprafi d:samdan d:kazan:26', dbuyu: 'd:kitaplik d:kure d:ayna d:simyamasa:24 d:samdan d:sandik h:yuvarlakhali:30 d:kitaplik:30', dkitap: 'd:kitaplik d:kitaplik d:kitaplik o:yazi d:kitaplik:26 d:berjer d:samdan h:post:34 d:kitaplik:36',
  dkuyum: 'd:sandik d:dolap d:ayna d:samdan d:sandik:24 d:saksi', dsifa: 'd:yatak d:yatak d:kilerrafi d:legen d:saksi d:saksi d:yatak:28 d:dolap', dharita: 'o:yazi d:kitaplik d:kure d:saraprafi d:samdan d:tablo d:kitaplik:26', dmarangoz: 'd:odunyigini o:masa d:kutuyigini:24 d:sandik d:cuval d:odunyigini:30 d:fici', dbalik: 'd:fici d:fici d:mutfaktezgahi d:kova d:kutu d:fici:24', dbanka: 'd:samdan d:sandik d:saksi d:tablo d:koltuk:28',
  tapinak: 'm:sunak s:sutun:42 q:sira d:samdan d:samdan d:heykel d:heykel d:bayrak d:bayrak:60', rahipo: 'd:yatak d:komodin d:kitaplik d:sandik', meclis: 'h:hali o:uzun d:bayrak d:bayrak d:kitaplik d:samdan d:tablo d:koltuk:40 d:saksi', loncas: 'o:uzun d:kitaplik d:silahraf d:sandik o:yuvarlak:44 d:somine d:bayrak d:samdan d:fici', hamam: 's:sutun:48 d:kuvet d:kuvet d:kuvet d:kuvet:36 d:legen d:saksi d:saksi d:kuvet:50', soyunma: 'd:dolap d:sandik d:bank:9 d:ayna',
  ambar: 'd:kutuyigini d:ficiyigini d:kutuyigini d:cuval d:cuval o:kasalar:40 d:kutu d:kutuyigini:40 d:ficiyigini:48 d:cuval o:kasalar:64', kumar: 'o:yuvarlak o:yuvarlak d:fici o:yuvarlak:44 d:samdan d:dolap o:masa:50 d:koltuk h:hali:60 d:samdan', derslik: 'd:kitaplik o:uzun o:uzun:44 d:kure d:kitaplik d:yazimasasi d:samdan', tiyatro: 'm:ozansahnesi q:sira d:samdan d:samdan d:bayrak d:bayrak', degirmen: 'o:tas d:cuval d:cuval d:cuval d:kutuyigini:30 d:fici d:kova', mezaro: 'd:tabut d:tabut d:tabut:20 d:kemik d:mum d:tabut:30 d:urn d:heykel', yuva: 'o:masa2:20 d:sandik d:ranza d:ranza:20 d:silahraf d:hazine d:fici d:mum',
});
Object.assign(MK_OBEK, { kasalar: () => [2, 2, [{ t: 'kutuyigini', x: 0, y: 0, w: 2, h: 1, r: 0 }, { t: 'kutuyigini', x: 0, y: 1, w: 2, h: 1, r: 2 }]], tas: () => [2, 2, [{ t: 'degirmentasi', x: 0, y: 0, w: 2, h: 2, r: 0 }]] });

/* ------------------------------------------------------------ yapı türleri
   en: [en dar cephe, en az derinlik, en geniş, en derin]; oda: giriş katı (ilki sokağa bakan oda); ust/bod: katlar; i: iğne simgesi */
const SR_UST = [['sofa', 2.2], ['yatak', 3], ['oturma', 3.6]];
const srDk = (ad, t, mes, ek) => Object.assign({ ad, en: [6, 7, 10, 10], oda: [[t, 5], ['arka', 1.9]], ust: SR_UST, up: 0.6, mes, i: '💰', dk: 1 }, ek);
const SR_TIP = {
  tekev: { ad: 'Kulübe', en: [5, 5, 7, 8], oda: [['tekoda', 1]], mes: ['dilenci', 'liman işçisi', 'çoban', 'oduncu', 'hizmetçi'] },
  ev: { ad: 'Ev', en: [6, 6, 10, 10], oda: [['oturma', 5], ['mutfak', 3], ['yatak', 3]], mes: ['çiftçi', 'balıkçı', 'marangoz', 'avcı', 'madenci', 'seyis', 'kâtip', 'liman işçisi'] },
  ev2: { ad: 'İki katlı ev', en: [6, 7, 11, 10], oda: [['oturma', 5], ['mutfak', 3]], ust: [['sofa', 2.2], ['yatak', 3], ['cocuk', 2.4]], up: 1, mes: ['tüccar', 'kâtip', 'terzi', 'bilgin', 'kuyumcu', 'avcı', 'paralı asker'] },
  konak: { ad: 'Konak', en: [10, 8, 15, 12], oda: [['oturma', 6], ['yemek', 3.4], ['mutfak', 3], ['calisma', 2.4], ['kiler', 1.5]], ust: [['sofa', 3], ['yatak', 3.4], ['yatak', 3], ['banyo', 1.6], ['cocuk', 2.4]], up: 1, mes: ['soylu', 'tüccar', 'hâkim', 'vergi memuru', 'elçi'], zen: 1 },
  han: { ad: 'Han', en: [10, 8, 15, 12], oda: [['salon', 10], ['mutfak', 3], ['kiler', 1.5]], ust: [['sofa', 3], ['misafir', 3], ['misafir', 3], ['misafir', 3], ['misafir', 3]], up: 1, mes: ['hancı'], i: '🍺', bod: [['mahzen', 5], ['sarap', 2]], cift: 1 },
  meyhane: { ad: 'Meyhane', en: [8, 7, 12, 11], oda: [['salon', 8], ['mutfak', 2.6], ['kiler', 1.3]], ust: [['sofa', 2.2], ['hanci', 3], ['misafir', 3]], up: 0.5, mes: ['hancı'], i: '🍺', bod: [['mahzen', 5], ['depo', 2]] },
  tapinak: { ad: 'Tapınak', en: [8, 9, 13, 13], oda: [['tapinak', 10], ['rahipo', 1.8]], mes: ['başrahip'], i: '⛩', bod: [['mezaro', 5], ['mezaro', 3]], cift: 1 },
  belediye: { ad: 'Belediye', en: [10, 8, 15, 12], oda: [['meclis', 7], ['calisma', 2.6], ['depo', 1.5], ['calisma', 2.4]], ust: [['sofa', 3], ['calisma', 3], ['kutuphane', 3.4], ['arka', 2]], up: 1, mes: ['muhtar'], i: '📜', cift: 1, zen: 1 },
  demirci: { ad: 'Demirci', en: [6, 7, 10, 10], oda: [['demirhane', 5], ['depo', 1.7]], ust: SR_UST, up: 0.5, mes: ['demirci'], i: '🔥', dk: 1 },
  karakol: { ad: 'Karakol', en: [9, 8, 14, 12], oda: [['muhafiz', 5], ['kisla', 5], ['hucre', 1.7], ['hucre', 1.7], ['cephane', 2.4]], mes: ['muhafız komutanı'], i: '⚔' },
  ahir: { ad: 'Ahır', en: [7, 7, 12, 10], oda: [['ahir', 8], ['depo', 1.5]], mes: ['seyis'], i: '⭐', cift: 1 },
  ambar: { ad: 'Depo', en: [8, 7, 13, 11], oda: [['ambar', 9], ['calisma', 1.8]], mes: ['kervan başı', 'tüccar', 'kaçakçı'], cift: 1, bod: [['yuva', 5], ['hazineo', 1.8]] },
  firin: srDk('Fırın', 'dfirin', ['fırıncı']), bakkal: srDk('Bakkal', 'dbakkal', ['tüccar']), kasap: srDk('Kasap', 'dkasap', ['aşçı']), terzi: srDk('Terzi', 'dterzi', ['terzi']), silahci: srDk('Silahçı', 'dsilah', ['zırh ustası']), simyaci: srDk('Simyacı', 'diksir', ['simyacı']),
  sifaci: srDk('Şifacı', 'dsifa', ['şifacı']), kuyumcu: srDk('Kuyumcu', 'dkuyum', ['kuyumcu']), kitapci: srDk('Kitapçı', 'dkitap', ['bilgin']), buyucu: srDk('Büyülü eşya dükkânı', 'dbuyu', ['büyücü'], { ust: [['sofa', 2.2], ['yatak', 3], ['simya', 3]], up: 1 }), haritaci: srDk('Haritacı', 'dharita', ['rehber']), marangoz: srDk('Marangoz', 'dmarangoz', ['marangoz']), balikci: srDk('Balıkçı', 'dbalik', ['balıkçı']),
  banka: { ad: 'Banka', en: [8, 8, 13, 11], oda: [['dbanka', 5], ['hazineo', 1.8], ['calisma', 2.2]], mes: ['kâtip'], i: '💰', zen: 1 }, kutuphane: { ad: 'Kütüphane', en: [8, 8, 14, 12], oda: [['kutuphane', 8], ['calisma', 2]], ust: [['sofa', 2.4], ['kutuphane', 5], ['calisma', 2]], up: 0.6, mes: ['kütüphaneci'], i: '📜' },
  hamam: { ad: 'Hamam', en: [8, 8, 13, 11], oda: [['hamam', 8], ['soyunma', 1.6]], mes: ['hizmetçi'], i: '⭐' }, lonca: { ad: 'Lonca', en: [8, 8, 14, 12], oda: [['loncas', 7], ['calisma', 2], ['depo', 1.5]], ust: [['sofa', 2.4], ['koguş', 4], ['yatak', 2.6]], up: 0.7, mes: ['lonca başı'], i: '⚔' },
  kumarhane: { ad: 'Kumarhane', en: [8, 8, 13, 11], oda: [['kumar', 7], ['calisma', 2]], mes: ['kumarbaz'], i: '💰', bod: [['yuva', 5], ['hazineo', 1.8]] }, akademi: { ad: 'Akademi', en: [10, 8, 15, 12], oda: [['derslik', 6], ['simya', 2.8], ['kutuphane', 4]], ust: [['sofa', 3], ['koguş', 4], ['calisma', 2.6], ['gozlem', 2.6]], up: 1, mes: ['büyücü'], i: '📜', zen: 1 }, tiyatro: { ad: 'Tiyatro', en: [8, 9, 15, 13], oda: [['tiyatro', 9], ['soyunma', 1.6]], mes: ['gezgin ozan'], i: '⭐', cift: 1 },
  muhtar: { ad: 'Muhtarın evi', en: [8, 8, 11, 10], oda: [['oturma', 5], ['calisma', 2.4], ['mutfak', 2.8]], ust: [['sofa', 2.2], ['yatak', 3], ['cocuk', 2.4]], up: 1, mes: ['muhtar'], i: '📜' }, degirmen: { ad: 'Değirmen', en: [6, 6, 6, 6], oda: [['degirmen', 1]], mes: ['değirmenci'], i: '⭐' }, ciftlik: { ad: 'Çiftlik evi', en: [8, 7, 11, 9], oda: [['oturma', 5], ['mutfak', 3], ['yatak', 3], ['kiler', 1.4]], mes: ['çiftçi'] }, samanlik: { ad: 'Samanlık', en: [6, 6, 9, 8], oda: [['ambar', 1]], mes: ['çiftçi'], cift: 1 },
};

/* ------------------------------------------------------------ tek yapı */
/* kapısı altta duran plan; ana oda alt kenara değer. Sığmazsa oda sayısı azalır, sonunda tek oda kalır */
function srPlan(R, w, h, oda, altta, mer) {
  const ana = oda[0][0], rez = new Set(), M = mer ? [mer.u, mer.k, mer.on] : []; M.forEach(c => rez.add(mkNo(...c))); let L = oda.slice();
  for (let n = 1; n < 1600; n++) {
    if (n % 320 === 0 && L.length > 1) L = L.slice(0, -1);
    const Q = L.length === 1 ? [{ t: ana, x: 0, y: 0, w, h }] : mkBol(R, { x: 0, y: 0, w, h }, L); if (!Q || (L.length > 1 && !Q.every(mkOlcu))) continue;
    const a = Q.find(o => o.t === ana); if ((altta && (a.y + a.h !== h || a.w < 4)) || !M.every(c => mkIcinde(a, c))) continue;
    const g = mkAgac(Q, a, rez); if (g) return { L: [a, ...Q.filter(o => o !== a)], g, rez };
  }
  return { L: [{ t: ana, x: 0, y: 0, w, h }], g: [], rez };
}
function srYapi(R, tip, r, yon, no) { // r: haritadaki yeri; yon: sokağın yönü (0 üst, 1 sağ, 2 alt, 3 sol)
  const T = SR_TIP[tip], yan = yon % 2, w = yan ? r.h : r.w, h = yan ? r.w : r.h, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), ust = T.ust && w * h >= 42 && R() < T.up; let mer = null;
  if (ust) { const s = R() < 0.5, y = ri(1, h - 3), x = s ? 0 : w - 1, d = s ? 1 : -1; mer = { u: [x, y], k: [x + d, y], on: [x + 2 * d, y] }; }
  const P = srPlan(R, w, h, T.oda, true, mer), K = [], a = P.L[0]; P.g.forEach(q => klKapi(R, K, q[2]));
  const q = []; for (let x = a.x + 1; x < a.x + a.w - 1; x++) if (!P.rez.has(mkNo(x, h - 1)) && !K.some(z => Math.abs(z[0] - x) + Math.abs(z[1] - h + 1) < 2)) q.push([x, h - 1, 0, 1]); if (!q.length) q.push([a.x + (a.w >> 1), h - 1, 0, 1]);
  q.sort((c, d) => Math.abs(c[0] - a.x - a.w / 2 + 0.5) - Math.abs(d[0] - a.x - a.w / 2 + 0.5)); const kp = q[0], ik = T.cift && q.find(c => Math.abs(c[0] - kp[0]) === 1); const sk = [kp, ik].filter(Boolean); K.push(...sk);
  const U = ust ? srPlan(R, w, h, T.ust, false, mer) : null, UK = []; if (U) U.g.forEach(z => klKapi(R, UK, z[2]));
  /* döndür ve yerine taşı */
  const ay = R() < 0.5, f = ([x, y]) => { if (ay) x = w - 1 - x; const c = yon === 2 ? [x, y] : yon === 0 ? [x, h - 1 - y] : yon === 1 ? [y, x] : [h - 1 - y, x]; return [c[0] + r.x, c[1] + r.y]; }, d = (x, y) => { if (ay) x = -x; return (yon === 2 ? [x, y] : yon === 0 ? [x, -y] : yon === 1 ? [y, x] : [-y, x]).map(v => v || 0); };
  const oda = (o, i) => { const p = f([o.x, o.y]), z = f([o.x + o.w - 1, o.y + o.h - 1]), n = { t: o.t, x: Math.min(p[0], z[0]), y: Math.min(p[1], z[1]), b: no }; n.w = Math.abs(p[0] - z[0]) + 1; n.h = Math.abs(p[1] - z[1]) + 1; if (!i) n.arka = [2, 3, 0, 1][yon]; return n; }, kapi = k => [...f(k), ...d(k[2], k[3])], mr = mer && { u: f(mer.u), k: f(mer.k), on: f(mer.on) };
  return Object.assign({ tip, yon, no, L: P.L.map(oda), K: K.map(kapi), kapi: kapi(kp), kapilar: sk.map(kapi), mer: mr, U: U && { L: U.L.map(oda), K: UK.map(kapi) } }, r);
}
/* bodrum: yapının altında, merdiven ilk odada */
function srBodrum(R, B, rez) {
  const T = SR_TIP[B.tip].bod, od = B.L.find(o => /kiler|depo|rahipo|calisma/.test(o.t)) || B.L[0], mb = klInis(R, od, rez, B.K); if (!mb) return; const ic = c => [c[0] - B.x, c[1] - B.y], P = srPlan(R, B.w, B.h, T, false, { u: ic(mb.u), k: ic(mb.k), on: ic(mb.on) }), K = []; P.g.forEach(q => klKapi(R, K, q[2]));
  B.mb = mb; klRez(rez, [mb]); B.D = { L: P.L.map(o => Object.assign({}, o, { x: o.x + B.x, y: o.y + B.y, b: B.no })), K: K.map(k => [k[0] + B.x, k[1] + B.y, k[2], k[3]]) };
}

/* ------------------------------------------------------------ yerleşim */
/* Z.yer: 0 çimen, 1 sokak, 2 meydan, 3 arka bahçe, 4 su, 5 yapı, 6 toprak yol, 7 köprü */
const srIzgara = (W, H) => Array.from({ length: H }, () => new Uint8Array(W));
const srBoya = (Y, x, y, w, h, v, f) => { for (let b = Math.max(0, y); b < Math.min(Y.length, y + h); b++) for (let a = Math.max(0, x); a < Math.min(Y[0].length, x + w); a++) if (!f || f(Y[b][a])) Y[b][a] = v; };
/* uzunluğu yapı adalarına böler: [[başlangıç, boy], …]; aralarında sokak */
function srBol(R, L, boy, sokak) {
  for (let n = 0; n < 900; n++) {
    const q = []; let t = 0; while (true) { const [a, b] = boy[Math.floor(R() * boy.length)], v = a + Math.floor(R() * (b - a + 1)), e = q.length ? sokak : 0; if (t + e + v > L) break; q.push([v, b]); t += e + v; }
    let k = L - t; for (let i = 0; i < q.length && k > 0; i++) { const e = Math.min(k, q[i][1] - q[i][0]); q[i][0] += e; k -= e; } if (!q.length || (k > 0 && n < 800)) continue; if (k > 0) q[q.length - 1][0] += k;
    for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } let x = 0; return q.map(([v]) => { const o = [x, v]; x += v + sokak; return o; });
  }
  return [[0, L]];
}
function srSehir(S, tohum) {
  const R = znRastgele(tohum), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), n = { kucuk: 0, orta: 1, buyuk: 2 }[S.boyut || 'orta'], sur = S.sur !== 'yok', su = S.su === 'var', W = [70, 96, 120][n] + (su ? 9 : 0), H = [56, 76, 94][n], m = sur ? 4 : 1;
  const Z = { bina: 'sehir', durum: S.durum, W, H, tohum, kat: 0, katAd: 'Sokaklar ve giriş katları', alti: false, yer: srIzgara(W, H), yapilar: [], park: [], su: [] }, Y = Z.yer, x0 = m + (sur ? 2 : 2), y0 = m + (sur ? 2 : 2), x1 = W - x0, y1 = H - y0;
  srBoya(Y, x0, y0, x1 - x0, y1 - y0, 1); /* sokak: her yer, sonra adalar üstüne gelir */
  const a0 = x0 + 2, a1 = x1 - 2, b0 = y0 + 2, b1 = y1 - 2, mw = [14, 17, 21][n], mh = [11, 13, 15][n]; /* çevre sokağının içi ve meydan */
  let cx = Math.round((a0 + a1) / 2) + ri(-3, 3) - (mw >> 1), dere = null; const sutun = []; // [x, w, tür]
  if (su) { const sag = R() < 0.5; dere = sag ? cx + mw + 3 : cx - 8; if (!sag) { cx += 4; dere += 4; } else { cx -= 4; dere -= 4; } }
  const ada = [[17, 21], [18, 26], [8, 10]], yanlar = (a, b) => { if (b - a >= 8) srBol(R, b - a, ada, 2).forEach(([x, w]) => sutun.push([a + x, w])); };
  yanlar(a0, (dere != null && dere < cx ? dere - 2 : cx - 3)); if (dere != null && dere < cx && dere + 7 < cx - 3 - 7) yanlar(dere + 7, cx - 3); yanlar((dere != null && dere > cx ? dere + 7 : cx + mw + 3), a1);
  const satir = [[8, 10], [17, 20], [18, 21]], bloklar = []; sutun.forEach(([x, w]) => srBol(R, b1 - b0, satir, 2).forEach(([y, h]) => bloklar.push({ x, y: b0 + y, w, h })));
  const my = Math.round((b0 + b1) / 2) - (mh >> 1) + ri(-2, 2); [[b0, my - 3], [my + mh + 3, b1]].forEach(([p, q]) => srBol(R, q - p, satir, 2).forEach(([y, h]) => bloklar.push({ x: cx, y: p + y, w: mw, h, orta: true })));
  Z.meydan = { x: cx, y: my, w: mw, h: mh }; srBoya(Y, cx - 3, my - 3, mw + 6, mh + 6, 2);
  if (dere != null) { Z.dereX = dere; srBoya(Y, dere, 0, 5, H, 4); [0.2, 0.52, 0.84].slice(0, n + 2).forEach(t => { const y = Math.round(b0 + (b1 - b0) * t); srBoya(Y, dere - 1, y, 7, 3, 7); }); }
  /* surlar, köşe kuleleri ve iki kapı */
  const ek = []; if (sur) {
    const k = m, X = W - m, V = H - m, g1 = dere != null && dere < cx ? cx + mw : cx - 3, g2 = dere != null ? g1 : cx + mw; /* dere varsa kapılar öteki yanda */ Z.kapiX = g1; const kule = (x, y) => ek.push({ t: 'kule', x, y, w: 5, h: 5 }), parca = (y, g) => { const L = [[k + 3, g - 4], [g + 7, X - 3]]; Z.kutle.push(...L.map(([a, b]) => [a, y, b - a, 2])); [g - 4, g + 3].forEach(x => ek.push({ t: 'muhafiz', x, y: y < H / 2 ? y - 2 : y, w: 4, h: 4, kapi: y < H / 2 ? 2 : 0 })); srBoya(Y, g, y < H / 2 ? 0 : y - 1, 3, y < H / 2 ? y + 4 : H, 1); };
    Z.kutle = []; [[k - 2, k - 2], [X - 3, k - 2], [k - 2, V - 3], [X - 3, V - 3]].forEach(c => kule(...c)); parca(V - 2, g1); if (n) parca(k, g2); else Z.kutle.push([k + 3, k, X - k - 6, 2]); [k, X - 2].forEach(x => { if (n) { const y = ri(Math.round(H * 0.42), Math.round(H * 0.52)); ek.push({ t: 'kule', x: x === k ? k - 3 : x, y, w: 5, h: 5 }); Z.kutle.push([x, k + 3, 2, y - k - 3], [x, y + 5, 2, V - 8 - y]); } else Z.kutle.push([x, k + 3, 2, V - k - 6]); });
  } else { Z.kapiX = cx - 3; srBoya(Y, cx - 3, 0, 3, H, 1); srBoya(Y, 0, my + (mh >> 1) - 1, cx, 3, 1, v => v === 0); }
  if (dere != null && !sur) srBoya(Y, dere - 1, my + (mh >> 1) - 1, 7, 3, 7, v => v === 4);
  /* adaları parsellere böl */
  const pars = [], ort = [cx + mw / 2, my + mh / 2], uz = r => Math.hypot(r.x + r.w / 2 - ort[0], (r.y + r.h / 2 - ort[1]) * 1.2);
  const dizi = (x, y, w, d, yon, ilk) => { // cephesi yon'a bakan sıra; yan: dikey sıra
    const yan = yon % 2, L = yan ? d : w, D = yan ? w : d; let q = 0; const pay = []; while (L - q >= 6) { let g = ilk && !pay.length ? ri(11, 14) : R() < 0.18 ? ri(10, 13) : ri(6, 8), k = L - q; if (k - g < 6) g = k <= 14 ? k : k - 6 >= 6 ? Math.min(14, k - 6) : k; g = Math.min(g, k); pay.push([q, g]); q += g; if (R() < 0.3 && L - q >= 8) q += ri(1, 2); }
    pay.forEach(([o, g]) => { const e = Math.min(g, 15), der = Math.max(7, Math.min(11, D - (D > 8 ? ri(0, 1) : 0))); pars.push(yan ? { x: yon === 1 ? x + w - der : x, y: y + o, w: der, h: e, yon } : { x: x + o, y: yon === 2 ? y + d - der : y, w: e, h: der, yon }); });
  };
  let parkSay = [1, 2, 3][n]; bloklar.sort(() => R() - 0.5).forEach(b => {
    if (parkSay > 0 && !b.orta && b.h <= 10 && b.w > 10 && uz(b) > 14) { parkSay--; Z.park.push(Object.assign({ tur: Z.park.some(p => p.tur === 'mezar') ? 'park' : 'mezar' }, b)); srBoya(Y, b.x, b.y, b.w, b.h, 0); return; }
    if (b.h < 7 || b.w < 7) { srBoya(Y, b.x, b.y, b.w, b.h, 0); return; }
    if (b.w <= 10) { srBoya(Y, b.x, b.y, b.w, b.h, 3); dizi(b.x, b.y, b.w, b.h, R() < 0.5 ? 1 : 3); }
    else if (b.h < 15) { srBoya(Y, b.x, b.y, b.w, b.h, 3); dizi(b.x, b.y, b.w, b.h, b.orta ? (b.y < my ? 2 : 0) : R() < 0.5 ? 0 : 2, b.orta); }
    else { srBoya(Y, b.x, b.y, b.w, b.h, 3); const d = Math.min(10, (b.h - 1) >> 1); dizi(b.x, b.y, b.w, d, 0, b.orta && b.y > my); dizi(b.x, b.y + b.h - d, b.w, d, 2, b.orta && b.y < my); }
  });
  /* türleri dağıt: önemliler meydana yakın, kulübeler surun dibinde */
  const zor = ['belediye', 'tapinak', 'han', 'karakol', 'demirci', 'meyhane', 'firin', 'bakkal', 'silahci', 'simyaci', 'sifaci', 'terzi', 'kasap', 'ahir', 'ambar', ...(n ? ['banka', 'kutuphane', 'hamam', 'lonca', 'kuyumcu', 'buyucu', 'kitapci', 'marangoz', 'balikci', 'haritaci', 'meyhane', 'kumarhane', 'ambar', 'firin', 'konak'] : ['konak']), ...(n > 1 ? ['akademi', 'tiyatro', 'tapinak', 'han', 'meyhane', 'karakol', 'demirci', 'bakkal', 'terzi', 'lonca', 'ambar', 'ahir', 'kasap', 'sifaci', 'konak', 'konak', 'marangoz', 'silahci'] : [])];
  const bos = pars.slice().sort((a, b) => uz(a) - uz(b)), sigar = (t, p) => { const e = SR_TIP[t].en, w = p.yon % 2 ? p.h : p.w, h = p.yon % 2 ? p.w : p.h; return w >= e[0] && h >= e[1] && w <= e[2] + 1 && h <= e[3] + 1; }, say = {};
  zor.forEach((t, i) => { const kac = say[t] = (say[t] || 0) + 1, L = bos.filter(p => sigar(t, p)); if (!L.length && kac === 1 && i < 8) L.push(...bos.slice().sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 1)); /* temel yapılar mutlaka olur */ if (!L.length) return; const uzak = /ahir|ambar|karakol/.test(t), p = kac > 1 || uzak ? L[Math.floor(L.length * (0.35 + R() * 0.6))] : L[Math.floor(R() * Math.min(4, L.length))]; p.tip = t; bos.splice(bos.indexOf(p), 1); });
  const enUz = Math.max(...pars.map(uz)); bos.forEach(p => { const u = uz(p) / enUz, L = (u < 0.45 ? ['ev2', 'ev2', 'konak', 'ev'] : u < 0.75 ? ['ev', 'ev2', 'ev'] : ['ev', 'tekev', 'tekev', 'ev']).filter(t => sigar(t, p)); p.tip = L.length ? sec2(R, L) : sigar('konak', p) ? 'konak' : 'ev'; });
  pars.sort((a, b) => Math.round(a.y / 9) - Math.round(b.y / 9) || a.x - b.x).forEach(p => Z.yapilar.push(srYapi(R, p.tip, { x: p.x, y: p.y, w: p.w, h: p.h }, p.yon, Z.yapilar.length + 1)));
  /* arka bahçeye açılan kapılar */
  Z.yapilar.forEach(B => srBoya(Y, B.x, B.y, B.w, B.h, 5));
  Z.yapilar.forEach(B => { if (R() < 0.45) srArka(R, B, Y, 3); });
  Z.disKapi = [Z.kapiX + 1, H - m - (sur ? 1 : 0)]; return srBitir(Z, S, R, ek);
}
function srArka(R, B, Y, v) {
  const [dx, dy] = [[0, 1], [-1, 0], [0, -1], [1, 0]][B.yon], q = []; B.L.forEach(o => { if (/hucre|hazineo/.test(o.t)) return; for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) if (x + dx < B.x || y + dy < B.y || x + dx >= B.x + B.w || y + dy >= B.y + B.h) { if (Y[y + dy] && Y[y + dy][x + dx] === v && !(B.mer && [B.mer.u, B.mer.k, B.mer.on].some(c => c[0] === x && c[1] === y))) q.push([x, y, dx, dy]); } });
  const k = q.filter(c => !B.K.some(z => Math.abs(z[0] - c[0]) + Math.abs(z[1] - c[1]) < 2 || Math.abs(z[0] + z[2] - c[0]) + Math.abs(z[1] + z[3] - c[1]) < 2)); if (k.length) { const s = sec2(R, k); B.K.push(s); B.arka = s; }
}
function srKoy(S, tohum) {
  const R = znRastgele(tohum), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), n = { kucuk: 0, orta: 1, buyuk: 2 }[S.boyut || 'orta'], W = [54, 70, 88][n], H = [44, 56, 68][n], su = S.su === 'var';
  const Z = { bina: 'koy', durum: S.durum, W, H, tohum, kat: 0, katAd: 'Köy ve giriş katları', alti: false, yer: srIzgara(W, H), yapilar: [], park: [], tarla: [] }, Y = Z.yer, cx = W * (0.42 + R() * 0.16), cy = H * (0.46 + R() * 0.1);
  /* kıvrımlı yollar meydanda birleşir */
  const yol = (a, b, sap, en) => { const L = []; for (let i = 0; i <= 80; i++) { const t = i / 80, s = Math.sin(t * Math.PI * 1.5) * sap * (1 - t), dx = b[0] - a[0], dy = b[1] - a[1], u = Math.hypot(dx, dy) || 1; L.push([a[0] + dx * t - dy / u * s, a[1] + dy * t + dx / u * s]); } L.forEach(([x, y]) => { for (let q = Math.floor(y - en - 1); q <= y + en + 1; q++) for (let p = Math.floor(x - en - 1); p <= x + en + 1; p++) if (Y[q] && Y[q][p] !== undefined && Math.hypot(p + 0.5 - x, q + 0.5 - y) <= en) Y[q][p] = Y[q][p] === 4 || Y[q][p] === 7 ? 7 : 6; }); return L; };
  if (su) { const sag = R() < 0.5, x = sag ? W * 0.77 : W * 0.2, f = R() * 6; Z.dereYol = []; for (let y = 0; y < H; y++) { Z.dereYol.push([x + Math.sin(y / 9 + f) * 3 + 2, y]); const a = Math.round(x + Math.sin(y / 9 + f) * 3); for (let i = 0; i < 4; i++) if (a + i >= 0 && a + i < W) Y[y][a + i] = 4; } }
  const bas = [cx + ri(-8, 8), H - 0.5]; Z.yol = [yol(bas, [cx, cy], ri(-4, 4), 1.35), yol([0, cy + ri(-8, 8)], [cx, cy], ri(-6, 6), 1.35), yol([W - 1, cy + ri(-8, 8)], [cx, cy], ri(-6, 6), 1.35)]; if (n || R() < 0.5) Z.yol.push(yol([cx + ri(-14, 14), 0], [cx, cy], ri(-4, 4), 1.1));
  const mr = [5, 6, 7][n]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.hypot((x + 0.5 - cx) * 0.85, y + 0.5 - cy) < mr && Y[y][x] !== 4) Y[y][x] = 2; Z.meydan = { x: Math.round(cx - mr), y: Math.round(cy - mr), w: mr * 2, h: mr * 2, yuvarlak: true };
  /* yapılar yola bakar */
  const dolu = srIzgara(W, H), bosMu = (r, p, su2) => { for (let y = r.y - p; y < r.y + r.h + p; y++) for (let x = r.x - p; x < r.x + r.w + p; x++) { const ic = x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h; if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) { if (ic) return false; continue; } if (dolu[y][x] || (ic && Y[y][x]) || (su2 && Y[y][x] === 4)) return false; } return true; };
  const yakinYol = (x, y) => { let e = 99, c = null; for (let b = -7; b <= 7; b++) for (let a = -7; a <= 7; a++) { const v = Y[y + b] && Y[y + b][x + a]; if (v === 6 || v === 2) { const u = Math.hypot(a, b); if (u < e) { e = u; c = [x + a, y + b]; } } } return [e, c]; };
  const L = ['han', 'tapinak', 'muhtar', 'demirci', 'degirmen', 'bakkal', 'ciftlik', 'samanlik', ...[['ev', 'tekev'], ['ahir', 'sifaci', 'ev', 'ev', 'ev2', 'tekev', 'ciftlik'], ['ahir', 'sifaci', 'firin', 'marangoz', 'meyhane', 'ev', 'ev', 'ev', 'ev', 'ev2', 'ev2', 'tekev', 'tekev', 'ciftlik', 'samanlik', 'kasap']][n]];
  L.forEach((tip, sira) => {
    const e = SR_TIP[tip].en; let en = null; for (let i = 0; i < 1500; i++) {
      const yon = ri(0, 3), w = Math.min(e[2], e[0] + ri(0, 2)), h = Math.min(e[3], Math.max(6, e[1] + ri(0, 1))), r = yon % 2 ? { w: h, h: w } : { w, h }; r.x = ri(2, W - r.w - 2); r.y = ri(2, H - r.h - 2); if (!bosMu(r, 2, true)) continue;
      const k = yon === 2 ? [r.x + (r.w >> 1), r.y + r.h] : yon === 0 ? [r.x + (r.w >> 1), r.y - 1] : yon === 1 ? [r.x + r.w, r.y + (r.h >> 1)] : [r.x - 1, r.y + (r.h >> 1)], u = yakinYol(...k); if (u[0] > (i > 900 ? 7 : 4.5) || u[0] < 1) continue;
      const v = [[0, -1], [1, 0], [0, 1], [-1, 0]][yon]; if ((u[1][0] - k[0]) * v[0] + (u[1][1] - k[1]) * v[1] < 0.6) continue; /* yol gerçekten kapının önünde */
      const s = -Math.hypot(k[0] - cx, k[1] - cy) * (sira < 4 || tip === 'bakkal' ? 1 : tip === 'degirmen' || /ciftlik|samanlik/.test(tip) ? -0.6 : 0.15) + R() * 6; if (!en || s > en.s) en = { s, r, yon, yol: u[1] }; if (en && i > 500) break;
    }
    if (!en) return; const B = srYapi(R, tip, en.r, en.yon, Z.yapilar.length + 1); B.yol = en.yol; Z.yapilar.push(B); srBoya(dolu, B.x, B.y, B.w, B.h, 1);
    /* kapıdan yola patika */
    let [x, y] = [B.kapi[0] + B.kapi[2], B.kapi[1] + B.kapi[3]]; const [hx, hy] = B.yol; for (let i = 0; i < 24 && Y[y] && Y[y][x] !== 2; i++) { if (Y[y][x] === 0) Y[y][x] = 6; if (dolu[y][x] === 0) dolu[y][x] = 2; if (x === hx && y === hy) break; if (B.yon % 2 ? x !== hx : y === hy) x += Math.sign(hx - x); else y += Math.sign(hy - y); }
  });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Y[y][x] && !dolu[y][x]) dolu[y][x] = 2;
  /* tarlalar, ağıl ve mezarlık boş yerlere */
  const alan = (w, h, puan) => { let en = null; for (let i = 0; i < 700; i++) { const r = { x: ri(1, W - w - 1), y: ri(1, H - h - 1), w, h }; let ok = true; for (let y = r.y - 1; y < r.y + h + 1 && ok; y++) for (let x = r.x - 1; x < r.x + w + 1; x++) if (dolu[y] && dolu[y][x]) { ok = false; break; } if (!ok) continue; const s = puan(r) + R() * 5; if (!en || s > en.s) en = Object.assign(r, { s }); } if (en) srBoya(dolu, en.x, en.y, w, h, 3); return en; };
  const tp = Z.yapilar.find(b => b.tip === 'tapinak'), bul = (b, k) => r => -Math.hypot(r.x + r.w / 2 - b.x - b.w / 2, r.y + r.h / 2 - b.y - b.h / 2) * k; if (tp) { const r = alan(7, 6, bul(tp, 1)); if (r) Z.park.push(Object.assign(r, { tur: 'mezar' })); } { const c = Z.yapilar.find(b => b.tip === 'ciftlik'), r = c && alan(8, 6, bul(c, 1)); if (r) Z.park.push(Object.assign(r, { tur: 'agil' })); }
  for (let i = 0; i < [4, 6, 9][n]; i++) { const r = alan(ri(8, 14), ri(6, 10), q => Math.hypot(q.x + q.w / 2 - cx, q.y + q.h / 2 - cy) * 0.3 + q.w * q.h * 0.03) || alan(ri(6, 8), ri(5, 6), () => 0); if (r) Z.tarla.push(Object.assign(r, { ek: ri(0, 4), dik: R() < 0.5 })); }
  Z.disKapi = [Math.max(1, Math.min(W - 3, Math.round(bas[0]) - 1)), H - 5]; Z.doluKoy = dolu; return srBitir(Z, S, R, []);
}
/* katları kurar */
function srBitir(Z, S, R, ek) {
  const { W, H } = Z, rez = new Set(), tum = Z.yapilar; Z.merdiven = []; Z.bx = Z.by = 0; Z.bw = W; Z.bh = H; tum.forEach(B => { if (B.mer) klRez(rez, [B.mer]); });
  if (S.bodrum === 'var') { let k = [2, 4, 6][{ kucuk: 0, orta: 1, buyuk: 2 }[S.boyut || 'orta']]; tum.filter(B => SR_TIP[B.tip].bod).sort((a, b) => (b.tip === 'tapinak') - (a.tip === 'tapinak') || R() - 0.5).forEach(B => { if (k > 0) { srBodrum(R, B, rez); if (B.D) k--; } }); }
  tum.forEach(B => { if (B.mer) Z.merdiven.push(Object.assign({ yukari: true, b: B.no }, B.mer)); if (B.mb) Z.merdiven.push(Object.assign({ asagi: true, b: B.no }, B.mb)); });
  /* sur kuleleri ve kapı muhafızları: kapıları içe, sokağa açılır */
  const N = new Set(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Z.yer[y][x] === 1) N.add(mkNo(x, y)); const KU = Z.ic0 = ek.map((o, i) => Object.assign({ b: 1000 + i }, o)), ic = [W / 2, H / 2]; KU.forEach(o => srBoya(Z.yer, o.x, o.y, o.w, o.h, 1)); KU.forEach(o => { for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) N.delete(mkNo(x, y)); });
  const kk = []; KU.forEach(o => { const q = klKenar(o, N).filter(([x, y, a, b]) => (ic[0] - x) * a + (ic[1] - y) * b > 0 && x + a > 5 && y + b > 5 && x + a < W - 6 && y + b < H - 6); if (q.length) klKapi(R, kk, q); });
  Z.kapilar = tum.flatMap(B => B.K).concat(kk); mkKatKur(Z, Z, tum.flatMap(B => B.L).concat(KU), R, rez); Z.katlar = [Z];
  const kat = (no, ad, a, yon, m) => { const L = tum.filter(B => B[a]); if (!L.length) return; const K = { bina: Z.bina, durum: Z.durum, kat: no, katAd: ad, kapilar: L.flatMap(B => B[a].K), merdiven: L.map(B => Object.assign({ [yon]: true, b: B.no }, B[m])) }, rz = new Set(); klRez(rz, K.merdiven); mkKatKur(Z, K, L.flatMap(B => B[a].L), R, rz); Z.katlar.push(K); }; kat(1, '1. kat', 'U', 'asagi', 'mer'); kat(-1, 'Bodrum', 'D', 'yukari', 'mb');
  /* çatılar: [sabit ad, x, y, w, h, karışık seçilince kullanılan ad] */
  const yoksul = B => B.tip === 'tekev' || (Z.bina === 'koy' && !/tapinak|han|muhtar/.test(B.tip)); Z.catiTur = 'karma'; Z.catilar = tum.map(B => (B.tip === 'degirmen' ? ['Değirmen çatısı', B.x - 2, B.y - 2, B.w + 4, B.h + 4] : [null, B.x, B.y, B.w, B.h, yoksul(B) ? (R() < 0.7 ? 'Saman çatı' : 'Ahşap çatı') : SR_TIP[B.tip].zen || B.tip === 'tapinak' || R() < 0.35 ? 'Arduvaz çatı' : R() < 0.12 ? 'Yeşil çatı' : 'Kiremit çatı'])).concat(KU.map(o => ['Taş teras', o.x, o.y, o.w, o.h]));
  Z.katlar.forEach(K => { ['W', 'H', 'bx', 'by', 'bw', 'bh', 'kutle', 'catilar', 'durum', 'bina', 'yer', 'yapilar'].forEach(a => { K[a] = Z[a]; }); K.alti = false; K.zem = Z; }); return Z;
}

/* ------------------------------------------------------------ dışarısı: tezgâhlar, lambalar, bahçeler */
function srDis(Z, K, R) {
  const { W, H, yer: Y } = Z, dolu = new Set(), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), terk = Z.durum === 'terk', koy = Z.bina === 'koy'; K.agac = [];
  K.N.forEach((s, y) => s.forEach((v, x) => { if (v !== -1 || Y[y][x] === 4 || Y[y][x] === 7) dolu.add(mkNo(x, y)); })); const kapat = (x, y, w, h, p) => { for (let b = -p; b < h + p; b++) for (let a = -p; a < w + p; a++) dolu.add(mkNo(x + a, y + b)); };
  K.kapilar.forEach(([x, y, a, b]) => { for (let i = 1; i < 3; i++) dolu.add(mkNo(x + a * i, y + b * i)); }); Z.kapiX != null && kapat(Z.kapiX, 0, 3, H, 0); Z.ic0 && Z.ic0.forEach(o => kapat(o.x, o.y, o.w, o.h, 1)); /* kulelerin çevresi geçişe açık kalır */ if (koy) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Y[y][x] === 6) dolu.add(mkNo(x, y));
  const bos = (x, y, w, h) => { if (x < 0 || y < 0 || x + w > W || y + h > H) return false; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (dolu.has(mkNo(x + a, y + b))) return false; return true; };
  const kon = (t, x, y, r = 0, pay = 1) => { const E = HE_ESYA[t]; if (!E) return false; const w = r % 2 ? E.h || 1 : E.w || 1, h = r % 2 ? E.w || 1 : E.h || 1; if (!bos(x, y, w, h)) return false; K.esya.push({ t, x, y, w, h, r, dis: true }); kapat(x, y, w, h, pay); return true; };
  const rast = (t, L, say, pay, r) => { for (let i = 0, k = 0; i < 60 && k < say && L.length; i++) { const c = L[Math.floor(R() * L.length)]; if (kon(t, c[0], c[1], r == null ? 0 : r, pay)) k++; } }, kare = f => { const L = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!dolu.has(mkNo(x, y)) && f(Y[y][x], x, y)) L.push([x, y]); return L; };
  /* meydan */
  const M = Z.meydan, ox = M.x + (M.w >> 1) - 1, oy = M.y + (M.h >> 1) - 1; if (koy) kon('kuyu', ox, oy, 0, 2); else { kon('cesme', ox, oy, 0, 2); if (M.w > 15) { kon('anit', M.x + 2, oy); kon('anit', M.x + M.w - 4, oy); } }
  if (!terk) { const T = ['tezgah', 'tezgahmeyve', 'tezgahkumas', 'tezgahbalik'], S = koy ? [[M.x + 1, M.y + 2], [M.x + M.w - 5, M.y + 2], [M.x + 2, M.y + M.h - 4], [M.x + M.w - 6, M.y + M.h - 4]] : []; if (!koy) for (let x = M.x; x + 3 <= M.x + M.w; x += 4) S.push([x, M.y], [x, M.y + M.h - 2]); S.forEach(([x, y], i) => { if (R() < (koy ? 0.6 : 0.85)) kon(T[(i + ri(0, 1)) % 4], x, y); }); }
  rast('bank', kare(v => v === 2), koy ? 2 : 4, 1); if (Z.durum === 'dusman') rast('barikat', kare(v => v === 1 || v === 2), 5, 1);
  /* parklar */
  Z.park.forEach(p => {
    const L = []; for (let y = p.y + 1; y < p.y + p.h - 1; y++) for (let x = p.x + 1; x < p.x + p.w - 1; x++) L.push([x, y]);
    if (p.tur === 'mezar') { for (let y = p.y + 1; y < p.y + p.h - 1; y += 2) for (let x = p.x + 1; x < p.x + p.w - 1; x += 2) if (R() < 0.7) kon('mezartasi', x, y, 0, 0); if (p.w > 9) K.agac.push([p.x + (p.w >> 1) - 2, p.y + (p.h >> 1) - 2]); }
    else if (p.tur === 'agil') { ['koyun', 'koyun', 'inek', 'keci', 'koyun'].forEach(t => rast(t, L, 1, 0)); rast('yemlik', L, 1, 0); rast('samanbalya', L, 1, 0); }
    else { rast('golet', L, 1, 1); rast('bank', L, 2, 1); rast('cicektarhi', L, 3, 1); rast('heykel', L, 1, 1); [[0, 0], [p.w - 4, 0], [0, p.h - 4], [p.w - 4, p.h - 4]].forEach(([a, b]) => K.agac.push([p.x + a, p.y + b])); }
  });
  Z.tarla && Z.tarla.forEach(t => { if (R() < 0.6) kon('korkuluk', t.x + ri(2, t.w - 3), t.y + ri(1, t.h - 2)); });
  /* sokak lambaları: ana sokakta, duvar dibinde, aralıklı */
  const lamba = [], L1 = kare(v => v === 1 || v === 2).filter(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => K.N[y + b] && K.N[y + b][x + a] >= 0)).sort(() => R() - 0.5); for (const c of L1) { if (lamba.length >= 34) break; if (lamba.every(q => Math.hypot(q[0] - c[0], q[1] - c[1]) > 9) && kon('sokaklambasi', c[0], c[1])) lamba.push(c); } if (koy) rast('sokaklambasi', kare((v, x, y) => v === 2), 2, 1);
  /* dükkân önleri */
  Z.yapilar.forEach(B => { const T = { demirci: ['ors', 'fici'], firin: ['cuval', 'fici'], bakkal: ['kutu', 'cuval'], meyhane: ['fici', 'fici'], han: ['binekat', 'fici'], ambar: ['kutuyigini', 'kutu', 'araba'], ahir: ['yemlik', 'samanbalya'], kasap: ['fici'], tapinak: ['heykel', 'heykel'], belediye: ['bayrak', 'bayrak'], karakol: ['barikat', 'bayrak'], samanlik: ['samanbalya', 'araba'], ciftlik: ['araba', 'odunyigini'], marangoz: ['odunyigini'], konak: ['saksi', 'saksi'], sifaci: ['saksi'], silahci: ['silahraf'], muhtar: ['bayrak'], degirmen: ['cuval', 'cuval'], balikci: ['fici', 'kutu'] }[B.tip] || (R() < 0.3 ? [sec2(R, ['saksi', 'fici', 'kutu'])] : []);
    const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][B.yon], L = []; for (let i = 0; i < (dy ? B.w : B.h); i++) L.push(dy ? [B.x + i, dy > 0 ? B.y + B.h : B.y - 1] : [dx > 0 ? B.x + B.w : B.x - 1, B.y + i]); if (!terk) T.forEach(t => { const E = HE_ESYA[t] || {}, w = E.w || 1, h = E.h || 1; if ((w > 1 || h > 1) && !koy) { if (h > 1) return; if (dx) return; } rast(t, dy < 0 && h > 1 ? L.map(c => [c[0], c[1] - h + 1]) : dx < 0 && w > 1 ? L.map(c => [c[0] - w + 1, c[1]]) : L, 1, 1); }); });
  /* arka bahçeler */
  const A = kare(v => v === 3); A.sort(() => R() - 0.5).slice(0, Math.round(A.length * 0.16)).forEach(([x, y]) => { const t = sec2(R, ['camasirip', 'odunyigini', 'kutu', 'fici', 'calı', 'tavuk', 'saksi', 'kedi', 'kova', 'yukarabasi', 'calı', 'mantar']); if (R() < 0.7) kon(t === 'yukarabasi' ? 'kutuyigini' : t, x, y); });
  if (terk) { rast('moloz', kare(v => v === 1 || v === 2), 10, 1); rast('calı', kare(v => v === 1 || v === 3), 24, 1); rast('kemik', kare(v => v === 1 || v === 2), 6, 1); } else { rast('kopek', kare(v => v === 1 || v === 2 || (koy && v === 0)), 2, 1); rast('tavuk', kare(v => (koy ? v === 0 : v === 3)), koy ? 5 : 3, 1); }
  /* yeşillik */
  const C = kare(v => v === 0), tar = (x, y) => (Z.tarla || []).some(t => x >= t.x && y >= t.y && x < t.x + t.w && y < t.y + t.h), D = C.filter(c => !tar(...c)); rast('calı', D, koy ? 14 : 8, 1); rast('kaya', D, 3, 1); if (koy) rast('odunyigini', D, 2, 1);
  const agac = Math.min(koy ? 26 : 14, Math.round(D.length / (koy ? 45 : 30))); D.sort(() => R() - 0.5); let k = 0; for (const [x, y] of D) { if (k >= agac) break; if (x + 4 > W || y + 4 > H || !bos(x + 1, y + 1, 2, 2) || tar(x + 1, y + 1) || K.agac.some(q => Math.abs(q[0] - x) < 3 && Math.abs(q[1] - y) < 3)) continue; let ok = true; for (let b = 0; b < 4 && ok; b++) for (let a = 0; a < 4; a++) { const v = K.N[y + b][x + a]; if (v !== -1) { ok = false; break; } } if (ok) { K.agac.push([x, y]); k++; } }
  /* her kapıya yürünebilsin: yolu kesen dış eşya kaldırılır */
  for (let n = 0; n < 3; n++) {
    const B = new Set(); K.esya.filter(p => p.dis && p.t !== 'bank').forEach(p => { for (let a = 0; a < p.w; a++) for (let b = 0; b < p.h; b++) B.add(mkNo(p.x + a, p.y + b)); }); const G = new Set(), Q = [Z.disKapi.slice()]; while (Q.length) { const [x, y] = Q.pop(), k = mkNo(x, y); if (G.has(k) || !K.N[y] || K.N[y][x] !== -1 || Y[y][x] === 4 || B.has(k)) continue; G.add(k); Q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    const kotu = K.kapilar.map(([x, y, a, b]) => [x + a, y + b]).filter(([x, y]) => K.N[y] && K.N[y][x] === -1 && !G.has(mkNo(x, y))); if (!kotu.length) break; K.esya = K.esya.filter(p => !p.dis || !kotu.some(([x, y]) => Math.hypot(p.x + p.w / 2 - x, p.y + p.h / 2 - y) < 5 + n * 3));
  }
  Z.baslangic = { hucre: [] }; const [kx, ky] = Z.disKapi; for (let y = Math.min(ky, H - 3); y < H; y++) for (let x = kx - 1; x <= kx + 2; x++) if (x >= 0 && x < W && K.N[y][x] === -1) Z.baslangic.hucre.push([x, y]); if (Z.baslangic.hucre.length < 6) for (let y = H - 6; y < H; y++) for (let x = kx - 1; x <= kx + 2; x++) if (K.N[y] && K.N[y][x] === -1) Z.baslangic.hucre.push([x, y]);
}
/* haritada ayrı duran eşyalar: ışıklar (yapı başına bir), sandıklar, çeşme. Kalanı resme işlenir */
function srSabitle(K) { const I = new Map(); K.esya.forEach(p => { const b = p.o != null && K.ic && K.ic[p.o] ? K.ic[p.o].b : -1; if (ISK_VARS[p.t]) { const n = I.get(b) || 0; if (b >= 0 && n) p.sabit = true; I.set(b, n + 1); } else p.sabit = !/^(sandik|hazine|cesme|kuyu|hazineyigini)$/.test(p.t); }); }

/* ------------------------------------------------------------ adlar, kişiler, notlar */
const SR_AD = {
  meyhane: ['Kör Balıkçı', 'Üç Kupa', 'Çatlak Fıçı', 'Sarhoş Kaz', 'Kızıl Fener', 'Son Damla', 'Topal Ayı'], han: null, tapinak: ['Şafak Tapınağı', 'Gümüş Ay Tapınağı', 'Yedi Mum Tapınağı', 'Bereket Tapınağı', 'Sessiz Çan Tapınağı'], firin: ['Sıcak Somun', 'Altın Kabuk', 'Üç Buğday'], bakkal: ['Dolu Raf', 'Yolcu Erzağı', 'Kırk Kavanoz'], kasap: ['Keskin Satır', 'Yağlı Kanca'], terzi: ['İnce Dikiş', 'Kadife Makas', 'Gümüş İğne'], silahci: ['Kara Kılıç', 'Demir Yumruk', 'Son Savunma'],
  simyaci: ['Mavi Şişe', 'Tüten Kazan', 'Üç Damla'], sifaci: ['Yeşil El', 'Ak Sargı'], kuyumcu: ['Parlak Taş', 'Ay Halkası'], kitapci: ['Tozlu Sayfa', 'Kayıp Cilt'], buyucu: ['Yıldız Tozu', 'Fısıldayan Ayna', 'Dokuzuncu Rün'], haritaci: ['Kuzey Yıldızı', 'Katlanmış Dünya'], marangoz: ['Düz Budak', 'Meşe ve Çivi'], balikci: ['Islak Ağ', 'Gümüş Pul'], demirci: ['Kızgın Örs', 'Çekiç ve Kor', 'Kara Körük'], banka: ['Demir Kasa Bankası', 'Üç Mühür Bankası'], lonca: ['Maceracılar Loncası', 'Tüccarlar Loncası', 'Avcılar Loncası'], kumarhane: ['Şanslı Yedi', 'Çift Altı'], hamam: ['Sıcak Taş Hamamı', 'Buğulu Kubbe Hamamı'], tiyatro: ['Kırmızı Perde', 'Ay Işığı'], akademi: ['Yıldızkule Akademisi', 'Kuzgun Akademisi'],
};
/* tabelada adın ardından gelen tür: “Kızgın Örs Demircisi” */
const SR_EK = { meyhane: 'Meyhanesi', firin: 'Fırını', bakkal: 'Bakkalı', kasap: 'Kasabı', terzi: 'Terzisi', silahci: 'Silahçısı', simyaci: 'Simyacısı', sifaci: 'Şifacısı', kuyumcu: 'Kuyumcusu', kitapci: 'Kitapçısı', buyucu: 'Büyü Dükkânı', haritaci: 'Haritacısı', marangoz: 'Marangozu', balikci: 'Balıkçısı', demirci: 'Demircisi', kumarhane: 'Kumarhanesi', tiyatro: 'Tiyatrosu' };
const SR_BETIM = {
  tekev: ['Çatısı akıyor; içeride tek bir mum yanıyor.', 'Kapıda eski bir nal asılı, eşya az ama temiz.', 'Duvarın dibinde bir sepet yün, ocakta seyrek bir çorba.'], ev: ['Ocakta yemek var, pencerede saksılar dizili.', 'Komşular bu evi gürültüsüyle bilir.', 'Eşikte çamurlu çizmeler, içeride çocuk sesleri.', 'Kapı eşiğine koruma işareti kazınmış.', 'Evin yarısı satılığa çıkarılacak eşyayla dolu.'], konak: ['Kapıda bir uşak karşılar; içerisi balmumu kokar.', 'Duvarlarda aile portreleri, birinin yüzü kazınmış.'],
  meyhane: ['Yerler yapış yapış, içki ucuz, laf çok.', 'Kapıda silahlar toplanıyor; dönüşte eksik çıkıyor.'], han: ['Kokusu sokağın başından alınan bir yahni pişiyor.', 'Üst kattaki odaların çoğu dolu.'], tapinak: ['Kapısı gece de açık; sunakta taze çiçekler var.', 'Rahipler yaralılara bakar, bağış kabul eder.'], belediye: ['İlan tahtası dolu: kayıplar, ödüller, vergiler.', 'Dilekçe sırası kapıya taşmış.'], muhtar: ['Köyün mührü ve kavgaların defteri burada.'], karakol: ['Duvarda arananların resimleri, hücrede uyuyan bir sarhoş.', 'Nöbet değişimi hep geç yapılıyor.'],
  demirci: ['Çekiç sesi sokağa taşıyor; sipariş üç gün sürer.'], ahir: ['Atlar bakımlı; günlüğü beş gümüş.'], ambar: ['Kasaların üstündeki mühürlerden biri kırık.', 'Gündüz işçi dolu, gece kilitli.'], firin: ['Bugünün ekmeği bitmek üzere, dünkü yarı fiyatına.'], bakkal: ['Halat, meşale, erzak: yolcunun her şeyi raflarda.'], kasap: ['Tahta talaşı, bıçak sesi ve kapıda bekleyen köpekler.'], terzi: ['Vitrinde yarım bir pelerin; ölçü almadan söz vermiyor.'], silahci: ['Her parçanın bir hikâyesi var, çoğu uydurma.'], simyaci: ['Raflar etiketli, bir şişenin etiketi yok.'], sifaci: ['Kurutulmuş ot kokusu; sabırsız hastayı sevmez.'], kuyumcu: ['Kapı ancak içeriden açılıyor.'], kitapci: ['Raflar düzensiz ama sahibi her kitabın yerini biliyor.'], buyucu: ['Ayna, bakanı bir an gecikmeli gösteriyor.', 'Dokunmayın yazıları her yerde.'], haritaci: ['Duvarda ortası boş bırakılmış büyük bir bölge haritası.'], marangoz: ['Yarım bir tabut var; kimin için olduğunu söylemiyor.'], balikci: ['Kokusu üç kapı öteden belli.'], banka: ['İki muhafız, üç kilit, dört imza.'], kutuphane: ['Alt raflar herkese açık, üsttekiler izinle.'], hamam: ['Buharın içinde en gizli laflar konuşulur.'], lonca: ['Görev panosunda yeni bir ilan var.'], kumarhane: ['Zarlar fazla iyi yuvarlanıyor.'], akademi: ['Koridorda yanık kokusu; kimse şaşırmıyor.'], tiyatro: ['Bu geceki oyun son anda değişmiş.'], degirmen: ['Taş durmadan dönüyor, her yer un.'], ciftlik: ['Sabah erken kalkılan, akşam erken yatılan bir ev.'], samanlik: ['Samanın içinde birinin yattığı belli.'],
};
const SR_OLAY = ['Sahibinin yüklü bir borcu var ve alacaklı bu akşam gelecek.', 'Dün gece bodrumdan sesler gelmiş, kimse inmeye cesaret edemiyor.', 'Kayıp yeğenini bulana ödül veriyor.', 'Arka odada saklanan biri var.', 'Yabancılara indirim yapıyor, karşılığında dedikodu istiyor.', 'Kapıya her gece aynı kuş tüyü bırakılıyor.', 'Döşemenin altında eski bir harita parçası duruyor.', 'Muhafızlara haraç ödediğini ağzından kaçırır.', 'Son partide gelen mal lanetli çıkmış, kurtulmak istiyor.', 'Komşusunu hırsızlıkla suçluyor; haksız.', 'Bir büyücünün emanetini saklıyor ve pişman.', 'İki aile arasındaki kavganın tek tanığı.', 'Gerçek adını kimse bilmiyor.', 'Şehre gizlice mal sokanlara kapısını açıyor.', 'Yıllar önce maceracıymış; duvardaki kılıç süs değil.', 'Her dolunayda kepengi erken indiriyor.', 'Yanlış teslim edilmiş mühürlü bir mektubu açmaya korkuyor.', 'Farelerden şikâyetçi; fareler fazla akıllı.'];
const srYerAd = R => { const a = sec2(R, ['Ak', 'Kara', 'Kızıl', 'Gümüş', 'Taş', 'Demir', 'Eski', 'Yeşil', 'Sarı', 'Boz', 'Altın', 'Soğuk']); return a + sec2(R, ['pınar', 'kaya', 'köprü', 'dere', 'tepe', 'kapı', 'koru', 'ova', 'geçit', 'burç', 'su', 'bağ']); };
function srIcerik(Z, { R, sec, cek, grup, orta, altin, ek, cete }) {
  const n = { kucuk: 0, orta: 1, buyuk: 2 }[Z.boy || 'orta'], koy = Z.bina === 'koy', adlar = new Set(hrDmJetonlar().map(j => j.ad)), uret = m => { let k, q = 0; do { k = npcUret('rastgele', 'rastgele', m); } while (adlar.has(k.ad) && q++ < 20); adlar.add(k.ad); return k; }, sakin = Z.durum === 'sakin', yapi = Z.yapilar; let kalan = orta * [3, 4.5, 6][n] * (Z.durum === 'terk' ? 0.8 : 1);
  Z.yad = srYerAd(R); Z.katlar.forEach(K => { K.kisi = []; K.ic = K.odalar; K.kapiSay = K.kapilar.length; });
  const bul = b => Z.ic.map((o, i) => [o, i]).filter(([o]) => o.b === b), yer = (K, i) => { const o = K.ic[i], ot = (K.oturak[i] || []).filter(c => !K.kisi.some(k => k.c[0] === c[0] && k.c[1] === c[1])), B = o.hucre.filter(c => !K.dolu.has(mkNo(...c))); return (K.tezgahlar || {})[i] && !K.kisi.some(k => k.c.join() === K.tezgahlar[i].join()) ? K.tezgahlar[i] : B.length ? sec(B) : ot.length ? sec(ot) : null; };
  const kisi = (K, i, k, c) => { c = c || yer(K, i); if (!c) return; K.kisi.push({ n: k, oda: i, c }); K.dolu.add(mkNo(...c)); }; let jeton = [12, 20, 28][n];
  const basY = Z.durum === 'dusman' && (yapi.find(b => b.tip === 'belediye') || yapi.find(b => b.tip === 'muhtar') || yapi.find(b => b.tip === 'konak') || yapi[0]);
  yapi.forEach(B => {
    const T = SR_TIP[B.tip], x = { tur: 'bos', metin: '' }; let m = ''; B.x_ = x; const L = SR_AD[B.tip] !== undefined ? (B.tip === 'han' ? `${sec(HAN_ON)} ${sec(HAN_SON)} Hanı` : cek(SR_AD[B.tip]) + (SR_EK[B.tip] ? ' ' + SR_EK[B.tip] : '')) : '', isim = L || T.ad;
    if (sakin) { const k = uret(sec(T.mes)); B.sahip = k; B.ad = L || (B.tip === 'muhtar' ? T.ad : /^(tekev|ev|ev2|konak|ciftlik)$/.test(B.tip) ? `${k.ad.split(' ').slice(1).join(' ') || k.ad} ${B.tip === 'konak' ? 'konağı' : 'evi'}` : T.ad); m = `${cek(SR_BETIM[B.tip] || SR_BETIM[/^ev/.test(B.tip) ? 'ev' : 'konak'])} ${T.i || B.tip === 'konak' ? 'Sahibi' : 'Oturan'}: ${k.ad} (${k.meslek}).`; if (R() < (koy ? 0.45 : 0.32)) m += ` ${cek(SR_OLAY)}`; if (R() < 0.12) { x.tur = 'hazine'; x.hazine = altin() + ' ap' + ek(); m += ` Saklı para: ${x.hazine}.`; }
      if (jeton > 0 && T.i) { const o = bul(B.no); if (o.length) { kisi(Z, o[0][1], k); jeton--; } } }
    else if (Z.durum === 'terk') { B.ad = isim; const r = R(); m = cek(MK_TERK); if (kalan > 0 && r < 0.34) { const y = grup(orta * (0.3 + R() * 0.4)); if (y) { x.tur = 'yaratik'; x.yaratik = [y]; kalan -= orta * 0.4; } } else if (r < 0.5) { x.tur = 'hazine'; x.hazine = altin() + ' ap' + ek(); m += ` Gözden kaçmış: ${x.hazine}.`; } }
    else { B.ad = isim; const p = B === basY; m = R() < 0.4 ? 'Ev halkı içeride kilitli tutuluyor.' : cek(MK_ISGAL); if (p) { const y = grup(orta * 0.9, true), z = grup(orta * 0.35); x.tur = 'son'; x.yaratik = [y, z && y && z.yad !== y.yad ? z : null].filter(Boolean); x.hazine = altin() * 2 + ' ap' + ek(); m = `Başları burada. Hazine: ${x.hazine}.`; } else if (kalan > 0 && R() < (koy ? 0.5 : 0.36)) { const y = grup(orta * (0.3 + R() * 0.35)); if (y) { x.tur = 'yaratik'; x.yaratik = [y]; kalan -= orta * 0.45; } } }
    const kt = [B.U && 'üst katı', B.D && 'bodrumu'].filter(Boolean).join(' ve '); x.metin = `${B.ad}${B.ad === T.ad || SR_EK[B.tip] || B.ad.includes(T.ad) ? '' : ` (${T.ad.toLocaleLowerCase('tr')})`}: ${x.yaratik ? x.yaratik.map(y => `${y.adet > 1 ? y.adet + '× ' : ''}${y.yad}`).join(', ') + '. ' : ''}${m}${kt ? ` (${kt[0].toLocaleUpperCase('tr') + kt.slice(1)} var.)` : ''}`;
  });
  /* sokaktakiler */
  const M = Z.meydan, sok = []; for (let y = 0; y < Z.H; y++) for (let x = 0; x < Z.W; x++) if (Z.ic && Z.N[y][x] === -1 && !Z.dolu.has(mkNo(x, y)) && (Z.yer[y][x] === 2 || (Z.yer[y][x] === 1 && R() < 0.12) || (koy && Z.yer[y][x] === 6 && R() < 0.2)) && !Z.esya.some(e => x >= e.x && y >= e.y && x < e.x + e.w && y < e.y + e.h)) sok.push([x, y]);
  if (sakin) { (koy ? ['çiftçi', 'çoban', 'oduncu', 'gezgin ozan'] : ['tüccar', 'dilenci', 'yankesici', 'gezgin ozan', 'muhafız', 'muhafız', 'hizmetçi', 'kâhin', 'soylu', 'liman işçisi', 'rahip']).slice(0, koy ? 2 + n : 5 + n * 3).forEach(m => { if (sok.length) kisi(Z, 0, uret(m), sok.splice(Math.floor(R() * sok.length), 1)[0]); }); if (Z.kutle) [Z.kapiX - 1, Z.kapiX + 3].forEach(x => { const y = Z.H - 8; if (Z.N[y][x] === -1 && !Z.dolu.has(mkNo(x, y)) && !Z.esya.some(e => x >= e.x && y >= e.y && x < e.x + e.w && y < e.y + e.h)) kisi(Z, 0, uret('muhafız'), [x, y]); }); }
  /* numaralı liste: 0 sokaklar, sonra yapılar */
  const orta0 = { hucre: sok.length ? sok : [[M.x, M.y]], etiket: [M.x + (M.w >> 1), M.y + M.h - 1], ad: koy ? 'Köy meydanı' : 'Sokaklar ve meydan', x: M.x, y: M.y, w: M.w, h: M.h, merkez: [M.x, M.y] }, x0 = { tur: 'giris', metin: `${orta0.ad}: ${sakin ? (koy ? sec(['Kuyunun başında üç kişi hararetle konuşuyor, yabancı görünce susuyorlar.', 'Hasat zamanı; herkes işinde, çocuklar meydanda.']) : sec(['Pazar kurulmuş; satıcılar bağırıyor, muhafızlar ikişer ikişer dolaşıyor.', 'Çeşmenin önünde bir tellal bugünün haberlerini okuyor.'])) : Z.durum === 'terk' ? 'Rüzgârdan başka ses yok; tezgâhlar devrik, kapılar aralık.' : 'Sokaklar boş, pencereler kapalı; köşe başlarında silahlı nöbetçiler var.'}` };
  if (Z.durum === 'dusman') { const y = grup(orta * 0.5); if (y) { x0.yaratik = [y]; x0.metin += ` Devriye: ${y.adet > 1 ? y.adet + '× ' : ''}${y.yad}.`; } }
  Z.odalar = [orta0]; Z.icerik = [x0]; yapi.forEach(B => { const o = bul(B.no), h = o.flatMap(q => q[0].hucre), dolu = Z.dolu, e = h.filter(c => !dolu.has(mkNo(...c))), g = e.length ? e : h, or = [B.x + (B.w >> 1), B.y + (B.h >> 1)]; Z.odalar.push({ hucre: h, ad: B.ad, no: B.no, x: B.x, y: B.y, w: B.w, h: B.h, merkez: or, etiket: g.reduce((a, c) => (Math.hypot(c[0] - or[0], c[1] - or[1]) < Math.hypot(a[0] - or[0], a[1] - or[1]) ? c : a)) }); Z.icerik.push(B.x_); delete B.x_; });
  Z.katlar.slice(1).forEach(K => { const L = yapi.filter(B => K.ic.some(o => o.b === B.no)); K.odalar = L.map(B => { const h = K.ic.filter(o => o.b === B.no).flatMap(o => o.hucre), e = h.filter(c => !K.dolu.has(mkNo(...c))); return { hucre: h, ad: B.ad, no: B.no, x: B.x, y: B.y, w: B.w, h: B.h, merkez: [B.x + (B.w >> 1), B.y + (B.h >> 1)], etiket: (e.length ? e : h)[(e.length || h.length) >> 1] }; });
    K.icerik = L.map(B => { const od = K.ic.filter(o => o.b === B.no).map(o => MK_ODA[o.t].ad.toLocaleLowerCase('tr')), x = { tur: 'bos', metin: `${B.ad}, ${K.kat > 0 ? 'üst kat' : 'bodrum'}: ${[...new Set(od)].join(', ')}.` }; if (K.kat < 0) { if (Z.durum !== 'sakin' || R() < 0.5) { if (sakin) x.metin += B.tip === 'tapinak' ? ' Mezarlardan birinin kapağı içeriden itilmiş.' : ' Rafların arkasında gizli bir geçidin izi var.'; else { const y = grup(orta * 0.5); if (y) { x.tur = 'yaratik'; x.yaratik = [y]; x.metin = `${x.metin.split(':')[0]}: ${y.adet > 1 ? y.adet + '× ' : ''}${y.yad}.`; } } } if (R() < 0.6) { x.hazine = altin() + ' ap' + ek(); if (x.tur === 'bos') x.tur = 'hazine'; x.metin += ` Saklı para: ${x.hazine}.`; } } return x; }); });
  Z.katlar.forEach(srSabitle); Z.ad = Z.yad + (koy ? ' köyü' : '') + (Z.durum === 'terk' ? ' (terk edilmiş)' : Z.durum === 'dusman' ? ` (${cete.ad.toLocaleLowerCase('tr')} elinde)` : ''); if (Z.durum === 'dusman') Z.cete = cete.ad;
}
/* oyuncuların okuyacağı tabelalar */
function srIgneler(K) {
  if (K.kat) return []; const iid = () => 'sr' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  return K.yapilar.filter(B => SR_TIP[B.tip].i).map(B => ({ id: iid(), x: B.kapi[0] + 0.5 + B.kapi[2] * 0.9, y: B.kapi[1] + 0.5 + B.kapi[3] * 0.9, ad: B.ad, not: '', acik: SR_TIP[B.tip].ad, ikon: SR_TIP[B.tip].i, renk: '#6b4a2a', gizli: false, df: '', tb: 1 }));
}

/* ------------------------------------------------------------ zemin çizimi */
function srZemin(g, K, P, R) {
  const { W, H, yer: Y } = K, Z = K.zem, terk = K.durum === 'terk', say = v => { const L = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Y[y][x] === v) L.push([x, y]); return L; }, y4 = (x, y) => (Y[y] ? Y[y][x] : undefined), el = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x * P, y * P, a * P, b * P, r, 0, 7); g.fill(); };
  /* tarlalar */
  (Z.tarla || []).forEach(t => { g.save(); g.beginPath(); g.rect(t.x * P, t.y * P, t.w * P, t.h * P); g.clip(); g.fillStyle = '#6b4f30'; g.fillRect(t.x * P, t.y * P, t.w * P, t.h * P); const [f, k, m] = [['#c9a53f', '#9c7a26', '#e6cb6e'], ['#5b7d32', '#3d5a20', '#86a94c'], ['#7a5a36', '#5b4024', '#94724a'], ['#4f8042', '#335c2a', '#c9563a'], ['#8a9a3c', '#66752a', '#b6c55e']][t.ek], uz = t.dik ? t.h : t.w, en = t.dik ? t.w : t.h; for (let s = 0.25; s < en; s += 0.5) { g.fillStyle = 'rgba(40,24,10,.35)'; if (t.dik) g.fillRect((t.x + s + 0.12) * P, t.y * P, P * 0.12, t.h * P); else g.fillRect(t.x * P, (t.y + s + 0.12) * P, t.w * P, P * 0.12); if (t.ek === 2) continue; for (let q = 0.1; q < uz; q += 0.24) { const a = t.dik ? t.x + s : t.x + q, b = t.dik ? t.y + q : t.y + s; g.fillStyle = terk && R() < 0.5 ? '#6d6a3a' : R() < 0.5 ? f : k; el(a, b, 0.14 + R() * 0.05, 0.11, R() * 3); if (R() < 0.35) { g.fillStyle = m; el(a, b - 0.04, 0.05, 0.05); } } } g.restore(); srAhsapCit(g, t, P, R); });
  /* toprak: arka bahçe ve yol */
  const T = Object.assign([], { 3: [[122, 108, 74], 5], 6: [[158, 130, 88], 9] }); [3, 6].forEach(v => say(v).forEach(([x, y]) => { const [c, k] = T[v]; if (v === 3) { g.fillStyle = `rgb(${c.join()})`; g.fillRect(x * P, y * P, P + 0.5, P + 0.5); } for (let i = 0; i < k; i++) { const u = (R() - 0.5) * 30; g.fillStyle = `rgba(${c.map(q => Math.round(q + u)).join()},${v === 3 ? 0.5 : 0.62})`; el(x + R(), y + R(), 0.22 + R() * 0.3, 0.18 + R() * 0.2, R() * 3); } if (v === 3 && R() < 0.55) { g.fillStyle = `rgba(88,112,56,${0.25 + R() * 0.35})`; el(x + R(), y + R(), 0.3 + R() * 0.4, 0.25 + R() * 0.3, R() * 3); } if (v === 6) for (let i = 0; i < 4; i++) { const u = 108 + R() * 44; g.fillStyle = `rgba(${u},${u - 8},${u - 20},.75)`; el(x + R(), y + R(), 0.04 + R() * 0.07, 0.03 + R() * 0.05); } }));
  /* taş döşeli sokak ve meydan */
  const tas = (L, a, n, c0) => L.forEach(([x, y]) => { g.fillStyle = terk ? '#4c4b3a' : c0[1]; g.fillRect(x * P, y * P, P + 0.5, P + 0.5); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = (R() - 0.5) * 30, kay = (j + y * n) % 2 ? 0.5 : 0; g.fillStyle = `rgb(${c0[0].map(q => Math.round(q + v)).join()})`; const e = P / n, X = (x + (i + (kay && i < n ? kay * 0.5 : 0)) / n) * P, V = (y + j / n) * P; g.beginPath(); g.roundRect(X + e * 0.05, V + e * 0.07, e * 0.9, e * 0.84, e * a); g.fill(); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(X + e * 0.2, V + e * 0.14, e * 0.5, e * 0.12); } if (terk && R() < 0.5) { g.fillStyle = `rgba(78,96,44,${0.25 + R() * 0.3})`; el(x + R(), y + R(), 0.4 + R() * 0.4, 0.3 + R() * 0.3, R() * 3); } });
  tas(say(1), 0.32, 3, [[134, 128, 118], '#5c564c']); if (K.bina === 'koy') { say(2).forEach(([x, y]) => { for (let i = 0; i < 8; i++) { const u = (R() - 0.5) * 26; g.fillStyle = `rgba(${Math.round(170 + u)},${Math.round(144 + u)},${Math.round(102 + u)},.7)`; el(x + R(), y + R(), 0.25 + R() * 0.3, 0.2 + R() * 0.2, R() * 3); } if (R() < 0.8) for (let i = 0; i < 3; i++) { const u = 118 + R() * 40; g.fillStyle = `rgba(${u},${u - 6},${u - 16},.85)`; el(x + R(), y + R(), 0.08 + R() * 0.12, 0.06 + R() * 0.08); } }); } else { tas(say(2), 0.12, 2, [[168, 158, 140], '#6e665a']); const M = Z.meydan; g.strokeStyle = 'rgba(70,58,44,.5)'; g.lineWidth = P * 0.14; [2.4, 3.6].forEach(r => { g.beginPath(); g.arc((M.x + (M.w >> 1)) * P, (M.y + (M.h >> 1)) * P, r * P, 0, 7); g.stroke(); }); }
  /* kaldırım taşı: sokağın çimene ya da bahçeye değdiği kenar */
  g.fillStyle = 'rgba(52,46,38,.75)'; [...say(1), ...(K.bina === 'koy' ? [] : say(2))].forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const v = y4(x + a, y + b); if (v !== 0 && v !== 3) return; const k = P * 0.12; g.fillRect((x + (a > 0 ? 1 : 0)) * P - (a > 0 ? k : 0), (y + (b > 0 ? 1 : 0)) * P - (b > 0 ? k : 0), a ? k : P, b ? k : P); }));
  /* su ve köprüler */
  const S = [...say(4), ...say(7)]; if (S.length) {
    const suMu = (x, y) => { const v = y4(x, y); return v === 4 || v === 7 || v === undefined; }; [[0.34, '#4e4a30'], [0.16, '#24434d'], [-0.12, '#2f5b66'], [-0.45, '#3a6c78']].forEach(([e, r]) => { if (Z.dereYol) { g.strokeStyle = r; g.lineWidth = (4 + 2 * e) * P; g.lineJoin = 'round'; g.beginPath(); [...Z.dereYol, [Z.dereYol[H - 1][0], H + 1]].forEach(([x, y], i) => (i ? g.lineTo(x * P, y * P) : g.moveTo(x * P, -P))); g.stroke(); return; } g.fillStyle = r; S.forEach(([x, y]) => { const l = suMu(x - 1, y) ? 0.02 : e, s = suMu(x + 1, y) ? 0.02 : e, u = suMu(x, y - 1) ? 0.02 : e, a = suMu(x, y + 1) ? 0.02 : e; g.fillRect((x - l) * P, (y - u) * P, (1 + l + s) * P, (1 + u + a) * P); }); }); g.lineWidth = Math.max(1, P * 0.05); S.forEach(([x, y]) => { for (let i = 0; i < 2; i++) { const a = (x + R() * 0.7) * P, b = (y + R()) * P; g.strokeStyle = `rgba(210,235,240,${0.08 + R() * 0.18})`; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + P * 0.14, b + P * 0.3, a, b + P * (0.4 + R() * 0.4)); g.stroke(); } });
    const kp = say(7), kopru = new Set(kp.map(c => mkNo(...c))); kp.forEach(([x, y]) => { for (let q = 0; q < 1; q += 0.25) { const v = (R() - 0.5) * 24; g.fillStyle = `rgb(${Math.round(128 + v)},${Math.round(90 + v)},${Math.round(55 + v)})`; g.fillRect((x + q) * P, y * P, P * 0.23, P + 0.5); g.fillStyle = '#23140a'; g.fillRect((x + q + 0.23) * P, y * P, P * 0.03, P); } [-1, 1].forEach(d => { if (!kopru.has(mkNo(x, y + d))) { g.fillStyle = '#3a2412'; g.fillRect(x * P, (d < 0 ? y : y + 0.86) * P, P + 0.5, P * 0.14); } }); });
  }
  /* mezarlık ve ağıl çiti */
  Z.park.forEach(p => { if (p.tur === 'agil') { g.fillStyle = 'rgba(120,96,58,.55)'; for (let i = 0; i < p.w * p.h; i++) el(p.x + 0.4 + R() * (p.w - 0.8), p.y + 0.4 + R() * (p.h - 0.8), 0.3 + R() * 0.4, 0.25 + R() * 0.3, R() * 3); srAhsapCit(g, p, P, R); } else if (p.tur === 'mezar') { g.fillStyle = 'rgba(40,52,30,.35)'; g.fillRect(p.x * P, p.y * P, p.w * P, p.h * P); const [a, b, c, d] = [p.x + 0.15, p.y + 0.15, p.x + p.w - 0.15, p.y + p.h - 0.15], o = p.x + (p.w >> 1); klCit(g, [[a, b, c, b], [a, b, a, d], [c, b, c, d], [a, d, o, d], [o + 1.4, d, c, d]], P); } });
}
function srAhsapCit(g, r, P, R) {
  const k = [[r.x, r.y, r.w, 0], [r.x, r.y + r.h, r.w, 0], [r.x, r.y, 0, r.h], [r.x + r.w, r.y, 0, r.h]], bos = Math.floor(R() * 4); k.forEach(([x, y, w, h], i) => { const uz = w || h, o = uz >> 1, dik = !w; [0.07, -0.07].forEach(s => { g.strokeStyle = s > 0 ? '#4a3018' : '#8a6238'; g.lineWidth = P * 0.07; g.beginPath(); [[0, i === bos ? o - 0.8 : uz], [i === bos ? o + 0.8 : uz, uz]].forEach(([a, b]) => { if (b <= a) return; g.moveTo((x + (dik ? s : a)) * P, (y + (dik ? a : s)) * P); g.lineTo((x + (dik ? s : b)) * P, (y + (dik ? b : s)) * P); }); g.stroke(); }); for (let q = 0; q <= uz; q += 1) { if (i === bos && Math.abs(q - o) < 0.8) continue; const X = (x + (dik ? 0 : q)) * P, V = (y + (dik ? q : 0)) * P; g.fillStyle = '#2c1a0c'; g.beginPath(); g.arc(X, V, P * 0.13, 0, 7); g.fill(); g.fillStyle = '#a57a48'; g.beginPath(); g.arc(X - P * 0.02, V - P * 0.03, P * 0.08, 0, 7); g.fill(); } });
}
/* zemin, sur ve (üst katta) öteki yapıların çatıları */
function srDisCiz(g, K, P, R) {
  srZemin(g, K, P, R); if (K.kutle) klSur(g, K, P, R);
  if (K.kat > 0) { const ust = new Set(K.ic.map(o => o.b)), atla = new Set(K.yapilar.map((B, i) => (ust.has(B.no) ? i : -1))); K.catilar.forEach((c, i) => { if (!atla.has(i)) { const [, x, y, w, h] = c; const ad = klCatiAd(c, K.zem.catiTur), dik = h > w * 1.1; if (dik) { g.save(); g.translate((x + w + 0.2) * P, (y - 0.2) * P); g.rotate(Math.PI / 2); window.ktHazirYaz(g, ad, 0, 0, (h + 0.4) * P, (w + 0.4) * P, h, w); g.restore(); } else window.ktHazirYaz(g, ad, (x - 0.2) * P, (y - 0.2) * P, (w + 0.4) * P, (h + 0.4) * P, w, h); } }); }
}
/* resimleri önden yükler; hazır olunca önizlemeyi yeniler */
function srHazirla(Z) { const T = [...new Set(Z.katlar.flatMap(K => K.esya.map(p => p.t)))]; return Z.hazir = window.heHazirla(T).then(() => { Z.hazirOldu = true; if (ZN.son === Z) { Z.katlar.forEach(K => { K.cizim = null; }); znYenile(); } }); }
