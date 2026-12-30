/* Rastgele kale ve şato (DM). js/mekan.js'in üstüne kurulur; aynı oda, eşya ve çizim yollarını kullanır.
   Kale: köşe kuleleri, iki kare kalınlığında sur, kapı binası, avlu, yan yapılar ve iç kale.
   Şato: ortada saray, öne uzanan iki kanat, köşe kuleleri ve demir parmaklıklı ön avlu.
   N içinde -2 = sur gövdesi. dis:true olan odalar (avlu, sur üstü) açık havadır. */
'use strict';

Object.assign(MK_SECENEK, {
  kaleKat: { ad: 'İç kalenin kat sayısı', s: [['2', '2 kat'], ['3', '3 kat'], ['4', '4 kat'], ['5', '5 kat']] }, satoKat: { ad: 'Kat sayısı', s: [['2', '2 kat'], ['3', '3 kat'], ['4', '4 kat'], ['5', '5 kat']] },
  hendek: { ad: 'Hendek', s: [['var', 'Var'], ['yok', 'Yok']] },
});
Object.assign(MK_VARSAYILAN, { kaleKat: '2', satoKat: '2', hendek: 'var' });
Object.assign(MK_TUR, { kale: ['🛡', 'Kale'], sato: ['👑', 'Şato'] });
const klMi = b => b === 'kale' || b === 'sato';
Object.assign(MK_ODA, {
  gecit: { ad: 'Kapı geçidi', en: [2, 5], p: 0, z: 'tas', s: ['Tavandaki deliklerden kaynar yağ dökülebiliyor; demir parmaklık yarıya kadar kalkık.', 'At arabalarının izi taşlara işlemiş, nöbetçiler gelen herkesi durduruyor.'] },
  avlu: { ad: 'Avlu', en: [4, 4], p: 0, dis: 1, s: ['Askerler talim yapıyor, demirhaneden çekiç sesi geliyor.', 'Erzak arabası boşaltılıyor; tavuklar ayak altında dolaşıyor.', 'Kuyunun başında sıra var, burçlardan nöbetçiler bakıyor.'] },
  bahce: { ad: 'Ön avlu', en: [4, 4], p: 0, dis: 1, s: ['Çeşmenin sesi duyuluyor, çakıllar yeni tırmıklanmış.', 'Çiçekler özenle dizilmiş; bahçıvan bir gülü budarken sizi süzüyor.'] },
  sur: { ad: 'Sur üstü', en: [2, 4], p: 0, dis: 1, z: 'tas', s: ['Rüzgâr sert; buradan bütün vadi görünüyor.', 'Mazgalların dibinde ok demetleri hazır bekliyor.', 'Nöbetçinin bıraktığı çorba hâlâ ılık.', 'Taşların arasında kuş yuvası var.', 'Mazgallardan birine eski bir kuşatmanın tarihi kazınmış.'] },
  buyuksalon: { ad: 'Büyük salon', en: [6, 6], p: 1, z: 'tas', s: ['Uzun masalar kurulmuş, duvarlarda sancaklar ve av başları asılı.', 'Şöminenin üstünde kılıçla kesilmiş bir ejder dişi duruyor.'] },
  muhafiz: { ad: 'Muhafız odası', en: [3, 3], p: 1, z: 'tas', s: ['Masada yarım kalmış bir zar oyunu var.', 'Duvarda nöbet çizelgesi, altında bir anahtar halkası.', 'Aranan üç kişinin resmi kapıya çivilenmiş.'] },
  cephane: { ad: 'Cephanelik', en: [3, 3], p: 0, z: 'tas', s: ['Mızraklar ve kalkanlar sıra sıra; yağ kokuyor.', 'Defterde iki arbalet eksik yazılmış.'] },
  kisla: { ad: 'Kışla', en: [4, 5], p: 1, s: ['Ranzalar düzgün, botlar kapının yanında dizili.', 'Biri yastığının altına yazılmış bir mektup saklamış.'] },
  sapel: { ad: 'Şapel', en: [4, 4], p: 1, z: 'tas', s: ['Mumlar yanıyor, sunakta taze çiçekler var.', 'Zemin taşlarından birinin altı boş ses veriyor.'] },
  ahir: { ad: 'Ahır', en: [4, 4], p: 1, z: 'toprak', s: ['Atlar huzursuz; biri kapıya doğru kişniyor.', 'Saman yeni serilmiş, eyerler duvarda asılı.'] },
  demirhane: { ad: 'Demirhane', en: [3, 4], p: 1, z: 'tas', s: ['Ocak kor gibi, örsün üstünde yarım bir kılıç var.', 'Körük inip kalkıyor; duvarda at nalları asılı.'] },
  kule: { ad: 'Kule', en: [3, 3], p: 1, z: 'tas', s: ['Ok delikleri dört yana bakıyor.', 'Yedek ok fıçıları ve sarılı halatlar.', 'Dar ve serin; basamaklar ortadan aşınmış.', 'Duvarda çentiklerle gün sayılmış.', 'İşaret ateşi için kuru odun yığılmış.'] },
  simya: { ad: 'Simya odası', en: [3, 3], p: 1, z: 'tas', s: ['Cam şişelerde renkli sıvılar kaynıyor.', 'Not defterinin son sayfası yanmış.'] },
  cark: { ad: 'Kapı çarkı odası', en: [4, 5], p: 1, z: 'tas', s: ['Demir parmaklığı ve köprüyü indirip kaldıran çark burada.', 'Zeminde kapı geçidine bakan ızgaralı delikler var.'] },
  harp: { ad: 'Savaş odası', en: [3, 3], p: 1, s: ['Büyük bir harita masaya yayılmış, üstünde küçük tahta askerler var.', 'Haritada bir geçidin üstü kırmızıyla çizilmiş.'] },
  hazineo: { ad: 'Hazine odası', en: [2, 3], p: 0, z: 'tas', s: ['Kapıda üç ayrı kilit var; sandıklar mühürlü.', 'Defterdeki sayılarla sandıklar tutmuyor.'] },
  nobet: { ad: 'Gardiyan odası', en: [4, 4], p: 0, s: ['Duvarda hücre anahtarları, masada soğumuş yemek.', 'Mahkûm defterinde bir isim karalanmış.'] },
  iskence: { ad: 'Sorgu odası', en: [3, 3], p: 0, s: ['Mangal sönmüş, duvarda paslı aletler var.', 'Sandalyenin kayışları yeni değiştirilmiş.'] },
  lord: { ad: 'Lordun odası', en: [4, 4], p: 1, s: ['Ağır perdeler, kalın halılar; yazı masasında mühür ve mum.', 'Şöminenin arkasından hafif bir esinti geliyor.'] },
  taht: { ad: 'Taht salonu', en: [6, 6], p: 1, z: 'mermer', s: ['Taht boş olsa bile herkes alçak sesle konuşuyor.', 'Sütunların arasında dilekçe sahipleri bekliyor.'] },
  giris: { ad: 'Giriş holü', en: [4, 6], p: 1, z: 'mermer', s: ['Mermer zemin ayna gibi; heykeller gelenleri izliyor.', 'Kâhya elinde listeyle konukların adını soruyor.'] },
  kutuphane: { ad: 'Kütüphane', en: [3, 4], p: 1, s: ['Raflar tavana kadar; merdiven bir kitabın önünde bırakılmış.', 'Bir rafta tek bir cilt eksik, tozundan belli.'] },
  muzik: { ad: 'Müzik odası', en: [4, 4], p: 1, s: ['Piyanonun kapağı açık, notalar yarım kalmış.', 'Kanepede unutulmuş bir yelpaze var.'] },
  hizmetli: { ad: 'Hizmetli odası', en: [3, 3], p: 1, s: ['Dar yataklar, temiz önlükler.', 'Duvardaki çan dizisi üst kattaki odalara bağlı.', 'Şiltenin altında birikmiş bahşişler var.'] },
  gozlem: { ad: 'Gözlem odası', en: [3, 3], p: 1, s: ['Teleskop boş görünen bir yıldıza çevrilmiş.', 'Duvarlar yıldız haritalarıyla kaplı.'] },
});
MK_ODA.hucre.s = ['Zincirler paslı.', 'Duvarda tırnakla kazınmış bir dua var.', 'Samanın altında bir kaşık bileylenmiş.', 'Boş; kapısı aralık bırakılmış.'];
Object.assign(MK_OBEK, {
  sira: () => [4, 1, [{ t: 'bank', x: 0, y: 0, w: 2, h: 1, r: 2 }, { t: 'bank', x: 2, y: 0, w: 2, h: 1, r: 2 }]],
  harpm: () => [3, 4, [mkSandalye(0, 0, 0), mkSandalye(2, 0, 0), { t: 'haritamasasi', x: 0, y: 1, w: 3, h: 2, r: 0 }, mkSandalye(0, 3, 2), mkSandalye(2, 3, 2)]],
  piyano: () => [2, 3, [{ t: 'piyano', x: 0, y: 0, w: 2, h: 2, r: 0 }, mkSandalye(0, 2, 2)]],
  ors: () => [1, 1, [{ t: 'ors', x: 0, y: 0, w: 1, h: 1, r: 0 }]], teleskop: () => [1, 1, [{ t: 'teleskop', x: 0, y: 0, w: 1, h: 1, r: 0 }]],
});
/* ek harfler: 'm:' duvarın ortası, 's:' iki sıra sütun, 'a:' açık havada serbest */
Object.assign(MK_DOSE, {
  gecit: 'd:mesale', buyuksalon: 'm:taht:40 s:sutun:70 d:somine o:uzun o:uzun:50 o:uzun:75 h:hali o:uzun:100 d:zirhmanken d:bayrak d:samdan d:fici d:bayrak:60 d:dolap:60 d:samdan:70 d:zirhmanken:80',
  muhafiz: 'o:masa d:silahraf d:mesale d:sandik d:okfici d:ranza:14', cephane: 'd:silahraf d:silahraf d:zirhmanken d:okfici d:kutu d:zirhmanken:12 d:okfici:12 d:kutuyigini:16 d:silahraf:14', kisla: 'd:ranza d:ranza d:ranza d:ranza d:ranza:28 d:ranza:34 d:ranza:42 d:sandik d:sandik d:silahraf d:sandik:34 o:masa:30 d:mesale',
  sapel: 'm:sunak d:samdan d:samdan q:sira:16 d:heykel d:bayrak:30', ahir: 'd:ahirbolme d:ahirbolme d:ahirbolme:24 d:ahirbolme:34 d:ahirbolme:42 d:yemlik d:samanbalya d:kova', demirhane: 'd:demirocagi o:ors d:silahraf d:fici d:kova d:cuval d:mutfaktezgahi:20',
  kule: 'd:okfici d:mesale d:kutu d:fici d:silahraf:14 d:okfici:20', simya: 'd:simyamasa d:kitaplik d:kure d:simyamasa:14 h:post d:samdan', cark: 'm:cark d:okfici d:okfici d:mesale d:silahraf d:kova d:mesale o:masa:30', sur: 'd:okfici d:okfici:16 d:mangal:12 d:kutu:22',
  harp: 'o:harpm d:kitaplik d:bayrak d:samdan d:zirhmanken d:dolap:20', hazineo: 'd:hazineyigini d:hazine d:sandik d:sandik d:hazine:9 d:hazineyigini:15 d:vazo:9', nobet: 'o:masa d:silahraf d:mesale d:ranza d:sandik d:mesale:18 d:fici', iskence: 'd:kafes d:zincir d:mangal d:kova d:kafes:12 o:masa:14',
  lord: 'd:ciftyatak d:somine h:hali d:dolap d:komodin o:yazi:20 d:sandik d:berjer d:zirhmanken:20 d:samdan d:saksi', taht: 'm:taht s:sutun h:hali d:bayrak d:bayrak d:zirhmanken d:zirhmanken d:samdan d:samdan d:saksi:60', giris: 's:sutun:44 h:hali d:heykel d:heykel d:saksi d:saksi d:samdan d:tablo:50',
  kutuphane: 'd:kitaplik d:kitaplik d:kitaplik d:kitaplik:20 d:kitaplik:28 o:yazi h:post:24 d:berjer d:samdan d:kitaplik:40', muzik: 'o:piyano d:koltuk d:berjer h:yuvarlakhali:24 d:saksi d:samdan d:somine:28 d:berjer:28', hizmetli: 'd:yatak d:yatak d:dolap d:sandik d:legen d:yatak:16',
  gozlem: 'o:teleskop d:kitaplik d:yazimasasi d:kure d:samdan',
  avlu: 'a:kuyu a:kukla a:kukla a:kukla a:silahraf a:yukarabasi a:samanbalya a:odunyigini a:mangal a:mangal a:ficiyigini a:kutuyigini:150 a:tezgah:190', bahce: 'x:cesme a:cicektarhi a:cicektarhi a:heykel a:heykel a:cicektarhi:60 a:saksi a:saksi',
});

/* ------------------------------------------------------------ ortak yardımcılar */
/* dikdörtgen odanın, verilen hücre kümesine bakan kenarları */
function klKenar(o, S) { const L = []; for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { if (!mkIcinde(o, [x + a, y + b]) && S.has(mkNo(x + a, y + b))) L.push([x, y, a, b]); }); return L; }
/* kapı koyar; çift kanat için yan yana iki kare arar */
function klKapi(R, K, q, cift) {
  const uzak = k => !K.some(z => Math.abs(z[0] - k[0]) + Math.abs(z[1] - k[1]) < 2 || Math.abs(z[0] + z[2] - k[0]) + Math.abs(z[1] + z[3] - k[1]) < 2), orta = q.length > 3 ? q.slice(1, -1) : q;
  if (cift) { const P = orta.filter(k => uzak(k)).map(k => [k, orta.find(z => z[2] === k[2] && z[3] === k[3] && z[0] === k[0] + (k[2] ? 0 : 1) && z[1] === k[1] + (k[2] ? 1 : 0) && uzak(z))]).filter(p => p[1]); if (P.length) { const p = P[P.length >> 1]; K.push(p[0], p[1]); return p[0]; } }
  const U = orta.filter(uzak), k = sec2(R, U.length ? U : orta.length ? orta : q); if (k) K.push(k); return k;
}
const klRez = (S, L) => L.forEach(m => [m.u, m.k, m.on].forEach(c => S.add(mkNo(...c))));
/* bodruma inen merdiven için duvar dibi; köşeler öncelikli */
function klInis(R, o, rez, K) {
  const L = []; [[0, 1], [-1, 0], [0, -1], [1, 0]].forEach((d, yon) => { for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) { const u = [x, y], k = [x + d[0], y + d[1]], on = [x + 2 * d[0], y + 2 * d[1]]; if (mkIcinde(o, [x - d[0], y - d[1]]) || !mkIcinde(o, k)) continue; if ([u, k].some(c => rez.has(mkNo(...c)) || K.some(z => (z[0] === c[0] && z[1] === c[1]) || (z[0] + z[2] === c[0] && z[1] + z[3] === c[1])))) continue; const b = mkIcinde(o, on); if (b && rez.has(mkNo(...on))) continue; L.push([{ u, k, on: b ? on : k, yon }, (b ? 3 : 0) + ([[d[1], d[0]], [-d[1], -d[0]]].some(e => !mkIcinde(o, [x + e[0], y + e[1]])) ? 2 : 0) + R()]); } });
  return L.length ? L.sort((a, b) => b[1] - a[1])[0][0] : null;
}
/* koridorlu kat: [koridor, odalar…]; T önem sırasıyla türler (en büyük oda ilkine) */
function klSerit(R, r, cy, hf, T, dolgu) {
  const kor = { t: 'koridor', x: r.x, y: cy, w: r.w, h: 2 }, O = [kor]; [[r.y, cy - r.y], [cy + 2, r.y + r.h - cy - 2]].forEach(([y, h]) => { if (h < 2) return; const k = Math.max(1, Math.min(Math.floor(r.w / 3), Math.round(r.w / hf + (R() - 0.5) * 0.8))), w = Array(k).fill(Math.floor(r.w / k)); for (let i = 0; i < r.w % k; i++) w[Math.floor(R() * k)]++; let x = r.x; w.forEach(q => { O.push({ t: '', x, y, w: q, h }); x += q; }); });
  O.slice(1).sort((a, b) => b.w * b.h - a.w * a.h).forEach((o, i) => { o.t = T[i] || dolgu; if (!mkOlcu(o)) o.t = dolgu; }); return O;
}
function klBodrum(Z, R, r, mb, T) {
  const K = { bina: Z.bina, durum: Z.durum, kat: -1, katAd: 'Bodrum', merdiven: [Object.assign({ yukari: true }, mb)], kapilar: [] }, rz = new Set(), ri = (a, b) => a + Math.floor(R() * (b - a + 1)); klRez(rz, [mb]);
  for (let n = 0; n < 8000; n++) {
    const w = Math.max(6, Math.round(r.w * (0.7 + R() * 0.3))), h = Math.max(6, Math.round(r.h * (0.75 + R() * 0.25))), q = { x: r.x + ri(0, r.w - w), y: r.y + ri(0, r.h - h), w, h }, L = n > 6000 ? T.slice(0, 2) : n > 3500 ? T.slice(0, -1) : T; if (![mb.u, mb.k, mb.on].every(c => mkIcinde(q, c))) continue;
    const Q = mkBol(R, q, L); if (!Q || !Q.every(mkOlcu)) continue; const a = Q.find(o => o.t === L[0][0]); if (![mb.u, mb.k, mb.on].every(c => mkIcinde(a, c))) continue; const g = mkAgac(Q, a, rz); if (!g) continue;
    g.forEach(([, , k]) => klKapi(R, K.kapilar, k)); mkKatKur(Z, K, [a, ...Q.filter(o => o !== a)], R, rz); return K;
  }
  return null;
}
const klBitir = Z => { Z.katlar.forEach(K => { ['W', 'H', 'bx', 'by', 'bw', 'bh', 'hendek', 'kutle', 'catilar', 'durum', 'bina'].forEach(a => { K[a] = Z[a]; }); K.alti = false; K.zem = Z; }); return Z; };

/* ------------------------------------------------------------ kale */
function klKale(S, tohum) {
  const R = znRastgele(tohum), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), B = S.boyut || 'orta', n = { kucuk: 0, orta: 1, buyuk: 2 }[B], kat = +S.kaleKat || 2;
  const sw = [5, 5, 6][n], kw = [ri(12, 13), ri(16, 17), ri(20, 22)][n], kh = [ri(9, 10), ri(10, 11), ri(12, 13)][n], CW = 12 + 2 * sw + kw, CH = 6 + kh + [9, 10, 12][n], X0 = 6, Y0 = 6, X1 = X0 + CW, Y1 = Y0 + CH, W = CW + 12, H = CH + 14;
  const Z = { bina: 'kale', durum: S.durum, W, H, bx: X0, by: Y0, bw: CW, bh: CH, tohum, kat: 0, katAd: 'Giriş katı', alti: false, cift: true }, ic = { x: X0 + 3 + sw + 3, y: Y0 + 3, w: kw, h: kh }, gx = X0 + ((CW - 8) >> 1) + ri(-1, 1);
  const kule = [[X0, Y0], [X1 - 5, Y0], [X0, Y1 - 5], [X1 - 5, Y1 - 5]].map(([x, y]) => ({ t: 'kule', x, y, w: 5, h: 5 })), gec = { t: 'gecit', x: gx + 3, y: Y1 - 5, w: 2, h: 5 }, ng = [{ t: 'muhafiz', x: gx, y: Y1 - 5, w: 3, h: 5 }, { t: 'muhafiz', x: gx + 5, y: Y1 - 5, w: 3, h: 5 }];
  Z.kutle = [[X0 + 5, Y0 + 1, CW - 10, 2], [X0 + 1, Y0 + 5, 2, CH - 10], [X1 - 3, Y0 + 5, 2, CH - 10], [X0 + 5, Y1 - 3, gx - X0 - 5, 2], [gx + 8, Y1 - 3, X1 - 13 - gx, 2]];
  /* yan yapılar: surun iç yüzünde, avluya bakar */
  const uz = CH - 12, bat = [['kisla', 5], [n ? 'sapel' : 'depo', 4]], dog = n > 1 ? [['ahir', 5], ['demirhane', 4], ['depo', 3]] : [['ahir', 5], ['demirhane', 4]], dizi = (L, x) => { const top = L.reduce((a, q) => a + q[1], 0); let y = Y0 + 6; return L.map(([t, a], i) => { const h = i === L.length - 1 ? Y0 + 6 + uz - y : Math.max(4, Math.round(uz * a / top)), o = { t, x, y, w: sw, h }; y += h; return o; }); };
  if (R() < 0.5) bat.reverse(); if (R() < 0.5) dog.reverse(); const yan = dizi(bat, X0 + 3).concat(dizi(dog, X1 - 3 - sw));
  /* iç kale: giriş katı */
  const cy = ic.y + ri(3, kh - 5), sol = [R() < 0.5]; sol.push(!sol[0]); const sat = ri(0, 1), mer = i => { const s = sol[i % 2], y = cy + sat, x = s ? ic.x : ic.x + kw - 1, d = s ? 1 : -1; return { u: [x, y], k: [x + d, y], on: [x + 2 * d, y], yon: s ? 3 : 1 }; };
  const ODA = [[['buyuksalon', 8], ['mutfak', 3], ['kiler', 1.5]], [['buyuksalon', 9], ['mutfak', 3], ['kiler', 1.6], ['cephane', 2.4]], [['buyuksalon', 11], ['mutfak', 3.4], ['kiler', 1.8], ['cephane', 2.6], ['yemek', 3]]][n]; let L = null, A = null, m0 = mer(0), rez = new Set();
  for (let i = 1; i < 12000 && !L; i++) { if (i % 2 === 0) { sol.reverse(); m0 = mer(0); } rez = new Set(); klRez(rez, [m0]); const Q = mkBol(R, ic, i > 9000 ? ODA.slice(0, 3) : ODA); if (!Q || !Q.every(mkOlcu)) continue; const a = Q.find(o => o.t === 'buyuksalon'); if (a.y + a.h !== ic.y + kh || a.w < 6 || ![m0.u, m0.k, m0.on].every(c => mkIcinde(a, c))) continue; const g = mkAgac(Q, a, rez); if (g) { L = [a, ...Q.filter(o => o !== a)]; A = g; } }
  if (!L) return null;
  /* avlu: surun içinde kalan her yer */
  const kapali = [...kule, gec, ...ng, ...yan, ic], AV = []; for (let y = Y0 + 3; y < Y1 - 3; y++) for (let x = X0 + 3; x < X1 - 3; x++) if (!kapali.some(o => mkIcinde(o, [x, y]))) AV.push([x, y]);
  const avlu = { t: 'avlu', dis: true, x: X0 + 3, y: Y0 + 3, w: CW - 6, h: CH - 6, hucre: AV }, AS = new Set(AV.map(c => mkNo(...c)));
  /* kule merdivenleri: karşılıklı iki kulede, dış köşede */
  const km = [{ u: [X0, Y0], k: [X0 + 1, Y0], on: [X0 + 2, Y0], yon: 3 }, { u: [X1 - 1, Y1 - 1], k: [X1 - 2, Y1 - 1], on: [X1 - 3, Y1 - 1], yon: 1 }]; klRez(rez, km);
  const K = Z.kapilar = []; [gx + 3, gx + 4].forEach(x => K.push([x, Y1 - 1, 0, 1])); [gx + 3, gx + 4].forEach(x => K.push([x, Y1 - 5, 0, -1])); Z.disKapi = [gx + 3, Y1 - 1];
  ng.forEach(o => klKapi(R, K, mkOrtak(gec, o).slice(1, -1))); A.forEach(([, , q]) => klKapi(R, K, q));
  { const a = L[0], y = a.y + a.h - 1, q = []; for (let x = a.x + 1; x < a.x + a.w - 1; x++) if (!rez.has(mkNo(x, y)) && AS.has(mkNo(x, y + 1))) q.push([x, y, 0, 1]); if (!q.length || !klKapi(R, K, q, true)) return null; }
  yan.concat(kule).forEach(o => klKapi(R, K, klKenar(o, AS).filter(([x, y]) => !rez.has(mkNo(x, y))), o.t === 'ahir')); 
  Z.merdiven = [Object.assign({ yukari: true }, m0), ...km.map(m => Object.assign({ yukari: true }, m))];
  let mb = null; if (S.bodrum === 'var') { mb = klInis(R, L.find(o => o.t === 'kiler') || L[0], rez, K); if (mb) { Z.merdiven.push(Object.assign({ asagi: true }, mb)); klRez(rez, [mb]); } }
  mkKatKur(Z, Z, [gec, avlu, ...L, ...ng, ...yan, ...kule], R, rez); Z.katlar = [Z]; Z.kapiSay -= 3;
  /* üst katlar: birincide kuleler, sur üstü ve kapı çarkı da var */
  for (let i = 1; i < kat; i++) {
    const U = { kat: i, katAd: `${i}. kat`, bina: 'kale', durum: S.durum, kapilar: [], merdiven: [Object.assign({ asagi: true }, mer(i - 1))] }; if (i < kat - 1) U.merdiven.push(Object.assign({ yukari: true }, mer(i))); if (i === 1) U.merdiven.push(...km.map(m => Object.assign({ asagi: true }, m))); const rz = new Set(); klRez(rz, U.merdiven);
    const son = i === kat - 1, T = kat === 2 ? ['lord', 'harp', 'misafir', 'hazineo', 'kutuphane', 'hizmetli', 'misafir'] : son ? ['lord', 'calisma', 'hazineo', 'yatak', 'banyo'] 
      : [['harp', 'kutuphane', 'misafir', 'hizmetli', 'depo', 'misafir'], ['yemek', 'muzik', 'misafir', 'calisma', 'banyo', 'misafir'], ['kisla', 'cephane', 'hizmetli', 'depo', 'misafir', 'camasir']][i - 1], O = klSerit(R, ic, cy, 4.4, T, 'misafir'), kor = O[0];
    for (const o of O.slice(1)) { const q = mkOrtak(kor, o).filter(([x, y, , dy]) => !rz.has(mkNo(x, y)) && !rz.has(mkNo(x, y + dy))); if (!q.length) return null; klKapi(R, U.kapilar, q); }
    let ek = []; if (i === 1) {
      const su = [[X0 + 5, Y0 + 1, CW - 10, 2], [X0 + 1, Y0 + 5, 2, CH - 10], [X1 - 3, Y0 + 5, 2, CH - 10], [X0 + 5, Y1 - 3, gx - X0 - 5, 2], [gx + 8, Y1 - 3, X1 - 13 - gx, 2]].map(([x, y, w, h]) => ({ t: 'sur', dis: true, x, y, w, h })), ku = kule.map((o, j) => Object.assign({}, o, { t: j === 1 && R() < 0.6 ? 'simya' : 'kule' })), ck = { t: 'cark', x: gx, y: Y1 - 5, w: 8, h: 5 };
      su.forEach(s => ku.concat(ck).forEach(k => { const q = mkOrtak(s, k); if (q.length) klKapi(R, U.kapilar, q); })); const kz = O.slice(1).filter(o => o.y === ic.y && !['lord', 'hazineo'].includes(o.t)); if (kz.length) klKapi(R, U.kapilar, mkOrtak(sec2(R, kz), su[0]).filter(([x, y]) => !rz.has(mkNo(x, y)))); ek = [...su, ck, ...ku];
    }
    mkKatKur(Z, U, [...O, ...ek], R, rz); Z.katlar.push(U);
  }
  if (mb) { const D = klBodrum(Z, R, ic, mb, [['nobet', 4], ['hucre', 1.7], ['hucre', 1.7], ['iskence', 2.4], ...(n ? [['mahzen', 4]] : [])]); if (D) Z.katlar.push(D); else Z.merdiven = Z.merdiven.filter(m => !m.asagi); }
  if (S.hendek !== 'yok') Z.hendek = [X0 - 4, Y0 - 4, CW + 8, CH + 8];
  Z.catilar = [[null, ic.x, ic.y, kw, kh], ...yan.map(o => [null, o.x, o.y, o.w, o.h]), ['Taş teras', gx, Y1 - 5, 8, 5], ...kule.map(o => ['Taş teras', o.x, o.y, 5, 5])];
  return klBitir(Z);
}

/* ------------------------------------------------------------ şato */
function klSato(S, tohum) {
  const R = znRastgele(tohum), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), n = { kucuk: 0, orta: 1, buyuk: 2 }[S.boyut || 'orta'], kat = +S.satoKat || 2;
  const kw = [6, 7, 8][n], ow = [ri(10, 11), ri(13, 14), ri(16, 18)][n], hk = [6, 7, 8][n], hg = [4, 5, 5][n], kn = [5, 6, 8][n], bw = 2 * kw + ow, by = 5, bx = 10, cy = by + hk, yk = cy + 2 + hg, ye = yk + kn, W = bw + 20, H = ye + 9;
  const Z = { bina: 'sato', durum: S.durum, W, H, bx, by, bw, bh: ye - by, tohum, kat: 0, katAd: 'Giriş katı', alti: false, cift: true }, ana = { x: bx, y: by, w: bw, h: hk + 2 + hg };
  const sol = [R() < 0.5]; sol.push(!sol[0]); const sat = ri(0, 1), mer = i => { const s = sol[i % 2], y = cy + sat, x = s ? bx : bx + bw - 1, d = s ? 1 : -1; return { u: [x, y], k: [x + d, y], on: [x + 2 * d, y], yon: s ? 3 : 1 }; }, m0 = mer(0), rez = new Set(); klRez(rez, [m0]);
  const kule = [[bx - 4, by - 1], [bx + bw, by - 1], [bx - 4, ye - 3], [bx + bw, ye - 3]].map(([x, y]) => ({ t: 'kule', x, y, w: 4, h: 4 })), ters = R() < 0.5, yx = i => ((i === 0) !== ters ? bx : bx + kw + ow); // ters: kanatlar yer değiştirir
  const kor = { t: 'koridor', x: bx, y: cy, w: bw, h: 2 }, taht = { t: 'taht', x: bx + kw, y: by, w: ow, h: hk }, yemek = { t: 'yemek', x: yx(0), y: by, w: kw, h: hk }, kut = { t: 'kutuphane', x: yx(1), y: by, w: kw, h: hk }, mut = { t: 'mutfak', x: yx(0), y: cy + 2, w: kw, h: hg }, gir = { t: 'giris', x: bx + kw, y: cy + 2, w: ow, h: hg }, muz = { t: 'muzik', x: yx(1), y: cy + 2, w: kw, h: hg };
  const y2 = kw >> 1, kil = n ? [{ t: 'kiler', x: yx(0), y: yk, w: y2, h: kn }, { t: 'hizmetli', x: yx(0) + y2, y: yk, w: kw - y2, h: kn }] : [{ t: 'kiler', x: yx(0), y: yk, w: kw, h: kn }], sap = { t: 'sapel', x: yx(1), y: yk, w: kw, h: kn }, bah = { t: 'bahce', dis: true, x: bx + kw, y: yk, w: ow, h: kn };
  const K = Z.kapilar = [], bos = q => q.filter(([x, y, a, b]) => !rez.has(mkNo(x, y)) && !rez.has(mkNo(x + a, y + b))), kp = (a, b, c) => klKapi(R, K, bos(mkOrtak(a, b)), c); const gk = bx + kw + (ow >> 1) - 1; [gk, gk + 1].forEach(x => K.push([x, ye - 1, 0, 1])); Z.disKapi = [gk, ye - 1];
  [gk, gk + 1].forEach(x => K.push([x, yk - 1, 0, 1], [x, cy + 2, 0, -1], [x, cy, 0, -1])); [yemek, kut, mut, muz].forEach(o => kp(kor, o)); kil.forEach(o => kp(mut, o)); kp(muz, sap); if (R() < 0.7) kp(sap, bah);
  const kuleKapi = (KP, L, r2) => kule.every(k => { const q = L.map(o => mkOrtak(o, k).filter(([x, y]) => !r2.has(mkNo(x, y)))).filter(z => z.length).sort((a, b) => b.length - a.length)[0]; return q && klKapi(R, KP, q); }), L0 = [gir, bah, kor, taht, yemek, kut, mut, muz, ...kil, sap]; if (!kuleKapi(K, L0.filter(o => !o.dis && o !== kor), rez)) return null;
  Z.merdiven = [Object.assign({ yukari: true }, m0)]; let mb = null; if (S.bodrum === 'var') { mb = klInis(R, kil[0], rez, K); if (mb) { Z.merdiven.push(Object.assign({ asagi: true }, mb)); klRez(rez, [mb]); } }
  const kt = (L) => kule.map((o, i) => Object.assign({}, o, { t: L[i] })); mkKatKur(Z, Z, [...L0, ...kt(['muhafiz', 'calisma', 'depo', 'muhafiz'])], R, rez); Z.katlar = [Z]; Z.kapiSay -= 4;
  for (let i = 1; i < kat; i++) {
    const U = { kat: i, katAd: `${i}. kat`, bina: 'sato', durum: S.durum, kapilar: [], merdiven: [Object.assign({ asagi: true }, mer(i - 1))] }; if (i < kat - 1) U.merdiven.push(Object.assign({ yukari: true }, mer(i))); const rz = new Set(); klRez(rz, U.merdiven);
    const T = i === 1 ? ['lord', 'misafir', 'hazineo', 'misafir', 'calisma', 'yatak', 'banyo', 'cocuk', 'misafir', 'camasir'] 
      : [['misafir', 'hizmetli', 'kutuphane', 'hizmetli', 'depo', 'misafir', 'camasir', 'hizmetli'], ['kutuphane', 'misafir', 'muzik', 'misafir', 'calisma', 'banyo', 'misafir', 'yatak'], ['harp', 'hizmetli', 'cephane', 'hizmetli', 'depo', 'camasir', 'hizmetli', 'depo']][i - 2], O = klSerit(R, ana, cy, n > 1 ? 5.4 : 4.8, T, i === 1 ? 'misafir' : 'hizmetli'), kr = O[0];
    for (const o of O.slice(1)) { const q = mkOrtak(kr, o).filter(([x, y, , dy]) => !rz.has(mkNo(x, y)) && !rz.has(mkNo(x, y + dy))); if (!q.length) return null; klKapi(R, U.kapilar, q); }
    const ka = [0, 1].map(j => ({ t: [['suit', 'muzik'], ['koguş', 'depo'], ['yemek', 'yatak'], ['kisla', 'depo']][i - 1][j], x: j ? bx + kw + ow : bx, y: yk, w: kw, h: kn })); for (const o of ka) { const q = O.slice(1).map(z => mkOrtak(z, o)).filter(z => z.length).sort((a, b) => b.length - a.length)[0]; if (!q || !klKapi(R, U.kapilar, q)) return null; }
    const ku = kt(i === 1 ? ['kule', R() < 0.6 ? 'simya' : 'calisma', 'banyo', 'kule'] : i === kat - 1 ? ['gozlem', 'kule', 'depo', 'kule'] : ['calisma', 'kule', 'depo', 'kule']); if (!kuleKapi(U.kapilar, O.slice(1).concat(ka), rz)) return null; mkKatKur(Z, U, [...O, ...ka, ...ku], R, rz); Z.katlar.push(U);
  }
  if (mb) { const x = kil[0].x, D = klBodrum(Z, R, { x: Math.max(bx, Math.min(bx + bw - 16, x - 4)), y: cy, w: 16, h: ye - cy }, mb, [['mahzen', 5], ['sarap', 2], ['hucre', 1.7], ...(n ? [['depo', 2.4]] : [])]); if (D) Z.katlar.push(D); else Z.merdiven = Z.merdiven.filter(m => !m.asagi); }
  Z.catilar = [[null, bx, by, bw, ana.h], [null, bx, yk, kw, kn], [null, bx + kw + ow, yk, kw, kn], ...kule.map(o => ['kule', o.x, o.y, 4, 4])];
  return klBitir(Z);
}

/* ------------------------------------------------------------ kişiler ve ad */
function klKisi(Z, { R, kisi, yer, koy }) {
  const n = { kucuk: 0, orta: 1, buyuk: 2 }[Z.boy] || 0, od = (K, t) => K && K.odalar.map((o, i) => [o, i]).filter(([o]) => o.t === t).map(q => q[1]), kon = (K, t, m, say = 1) => { const L = od(K, t) || []; for (let i = 0; i < say && L.length; i++) { const j = L[i % L.length]; kisi(K, j, yer(K, j), m); } }, U = Z.katlar.find(k => k.kat === 1), D = Z.katlar.find(k => k.kat < 0);
  if (Z.bina === 'kale') {
    const lm = sec2(R, ['baron', 'soylu', 'muhafız komutanı', 'şövalye']), h = koy('lord', lm) || koy('yatak', lm) || koy('misafir', lm); if (h) Z.sahip = h.ad; kon(Z, 'gecit', 'muhafız', 1); kon(Z, 'avlu', 'asker', 2 + n); kon(Z, 'avlu', 'hizmetçi'); kon(Z, 'demirhane', 'demirci'); kon(Z, 'ahir', 'seyis'); kon(Z, 'mutfak', 'aşçı'); kon(Z, 'sapel', 'rahip'); kon(Z, 'kisla', 'asker', 1 + n); kon(Z, 'buyuksalon', 'kâhya'); kon(U, 'sur', 'muhafız', 2 + n); kon(U, 'harp', 'muhafız komutanı'); kon(U, 'simya', 'büyücü'); kon(D, 'nobet', 'gardiyan'); if (n) kon(U, 'misafir', 'elçi');
  } else {
    const t = od(Z, 'taht')[0], h = t != null && kisi(Z, t, yer(Z, t), sec2(R, ['kral', 'dük', 'baron', 'prens'])); if (h) Z.sahip = h.ad; kon(Z, 'taht', 'vezir'); kon(Z, 'taht', 'soylu', 1 + n); kon(Z, 'giris', 'kâhya'); kon(Z, 'bahce', 'muhafız', 2); kon(Z, 'taht', 'muhafız'); kon(Z, 'mutfak', 'aşçı'); kon(Z, 'mutfak', 'hizmetçi'); kon(Z, 'kutuphane', 'kütüphaneci'); kon(Z, 'muzik', 'gezgin ozan'); kon(Z, 'sapel', 'başrahip'); kon(U, 'simya', 'büyücü'); kon(U, 'misafir', 'elçi'); kon(U, 'koridor', 'hizmetçi'); if (n) kon(U, 'suit', 'soylu');
  }
}
const klAd = (Z, R) => (Z.bina === 'kale' ? `${sec2(R, ['Kara', 'Demir', 'Kızıl', 'Boz', 'Yüksek', 'Ak', 'Fırtına', 'Yalçın'])} ${sec2(R, ['Kartal', 'Şahin', 'Kurt', 'Kaya', 'Aslan', 'Mızrak', 'Geçit', 'Burç'])} Kalesi` : `${sec2(R, ['Gül', 'Kuğu', 'Ay Işığı', 'Gümüş Göl', 'Ihlamur', 'Altın Dal', 'Akçam', 'Mavi Koru', 'Sabah Yıldızı'])} Şatosu`);

/* ------------------------------------------------------------ açık alanların çizimi */
/* sur gövdesi: taş yürüme yolu, dışa bakan yanda mazgallar */
function klSur(g, K, P, R) {
  const N = K.zem.N, S = new Set(); K.kutle.forEach(([x, y, w, h]) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) S.add(mkNo(x + a, y + b)); });
  g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = P * 0.55; g.shadowOffsetX = P * 0.14; g.shadowOffsetY = P * 0.22; g.fillStyle = '#3a352d'; g.beginPath(); K.kutle.forEach(([x, y, w, h]) => g.rect(x * P, y * P, w * P, h * P)); g.fill(); g.restore(); /* duvar yerden yüksek dursun */
  S.forEach(n => { const x = n % 1000, y = Math.floor(n / 1000); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = (R() - 0.5) * 20; g.fillStyle = `rgb(${Math.round(148 + v)},${Math.round(142 + v)},${Math.round(130 + v)})`; g.fillRect((x + i / 2) * P, (y + j / 2) * P, P / 2, P / 2); g.strokeStyle = 'rgba(30,26,20,.32)'; g.lineWidth = Math.max(1, P * 0.025); g.strokeRect((x + i / 2) * P, (y + j / 2) * P, P / 2, P / 2); } });
  S.forEach(n => { const x = n % 1000, y = Math.floor(n / 1000); [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b]) => {
    if (S.has(mkNo(x + a, y + b))) return; const q = N[y + b][x + a], dis = q === -1; if (q >= 0 && !(K.zem.ic || K.zem.odalar)[q].dis) return; const X = (x + (a > 0 ? 1 : 0)) * P, Y = (y + (b > 0 ? 1 : 0)) * P, kal = P * (dis ? 0.3 : 0.12); // kenar çizgisi
    g.fillStyle = '#2b2721'; if (a) g.fillRect(a > 0 ? X - kal : X, Y, kal, P); else g.fillRect(X, b > 0 ? Y - kal : Y, P, kal); g.fillStyle = dis ? '#8b8478' : '#756f64'; const u = P * 0.035; if (a) g.fillRect((a > 0 ? X - kal : X) + u, Y, kal - 2 * u, P); else g.fillRect(X, (b > 0 ? Y - kal : Y) + u, P, kal - 2 * u);
    if (dis) [0.03, 0.53].forEach(t => { const d = P * 0.32, e = P * 0.42; g.fillStyle = '#26221c'; const mx = a ? (a > 0 ? X - kal - P * 0.02 : X - P * 0.02) : X + t * P, my = a ? Y + t * P : b > 0 ? Y - kal - P * 0.02 : Y - P * 0.02, mw = a ? kal + P * 0.04 : d, mh = a ? d : kal + P * 0.04; g.fillRect(mx, my, mw, mh); g.fillStyle = '#b3ab9b'; g.fillRect(mx + u, my + u, mw - 2 * u, mh - 2 * u); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(mx + u, my + u, mw - 2 * u, Math.min(mh, e) * 0.22); });
  }); });
}
/* dışarısı: hendek, köprü, avlu zemini ve sur; üst katlarda aşağıdaki çatılar da görünür */
function klDis(g, K, P, R) {
  const Z = K.zem, [kx, ky] = Z.disKapi;
  if (Z.hendek) {
    const [x, y, w, h] = Z.hendek, yol = (e, r) => { g.roundRect((x + e) * P, (y + e) * P, (w - 2 * e) * P, (h - 2 * e) * P, r * P); }; [[-0.35, 3.5, 2.75, '#4e4a30'], [0, 3.2, 3, '#24434d'], [0.35, 2.9, 2.65, '#2f5b66'], [0.9, 2.4, 2.1, '#3a6c78']].forEach(([a, r, b, f]) => { g.fillStyle = f; g.beginPath(); yol(a, r); yol(b, Math.max(0.6, r - b)); g.fill('evenodd'); });
    g.save(); g.beginPath(); yol(0.5, 2.8); yol(2.5, 0.8); g.clip('evenodd'); g.lineWidth = Math.max(1, P * 0.05); for (let i = 0; i < (w + h) * 3; i++) { const a = (x + R() * w) * P, b = (y + R() * h) * P; g.strokeStyle = `rgba(210,235,240,${0.1 + R() * 0.2})`; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + P * 0.35, b - P * 0.14, a + P * (0.6 + R() * 0.5), b); g.stroke(); } g.restore();
    /* asma köprü */
    const X = (kx - 0.3) * P, Y = (ky + 1) * P, en = 2.6 * P, uz = 4.4 * P; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(X + P * 0.1, Y + P * 0.1, en, uz); for (let q = 0; q < uz - 1; q += P * 0.36) { const v = (R() - 0.5) * 22; g.fillStyle = `rgb(${Math.round(124 + v)},${Math.round(86 + v)},${Math.round(52 + v)})`; g.fillRect(X, Y + q, en, P * 0.33); g.fillStyle = '#23140a'; g.fillRect(X, Y + q + P * 0.33, en, P * 0.03); } g.fillStyle = '#4a2f1a'; g.fillRect(X, Y, P * 0.14, uz); g.fillRect(X + en - P * 0.14, Y, P * 0.14, uz); g.strokeStyle = '#3c3e43'; g.lineWidth = P * 0.07; g.setLineDash([P * 0.12, P * 0.07]); [X + P * 0.07, X + en - P * 0.07].forEach(q => { g.beginPath(); g.moveTo(q, Y); g.lineTo(q, Y + uz * 0.8); g.stroke(); }); g.setLineDash([]);
  }
  Z.odalar.filter(o => o.dis).forEach(o => {
    const bh = o.t === 'bahce', t = bh ? [186, 172, 142] : [142, 124, 96]; g.save(); g.beginPath(); o.hucre.forEach(([x, y]) => g.rect(x * P - 0.5, y * P - 0.5, P + 1, P + 1)); g.clip(); g.fillStyle = `rgb(${t.join()})`; g.fillRect(o.x * P, o.y * P, o.w * P, o.h * P);
    for (let i = 0; i < o.w * o.h * (bh ? 26 : 12); i++) { const v = (R() - 0.5) * (bh ? 50 : 44), r = P * (bh ? 0.03 + R() * 0.05 : 0.1 + R() * 0.14); g.fillStyle = `rgba(${t.map(q => Math.round(q + v)).join()},${bh ? 0.8 : 0.6})`; g.beginPath(); g.ellipse((o.x + R() * o.w) * P, (o.y + R() * o.h) * P, r, r * 0.75, R() * 3, 0, 7); g.fill(); if (!bh && i % 3 === 0) { g.strokeStyle = 'rgba(40,32,20,.3)'; g.lineWidth = Math.max(0.7, P * 0.02); g.stroke(); } }
    if (Z.durum === 'terk') for (let i = 0; i < o.w * o.h; i++) { g.fillStyle = `rgba(82,98,48,${0.12 + R() * 0.22})`; g.beginPath(); g.ellipse((o.x + R() * o.w) * P, (o.y + R() * o.h) * P, P * (0.2 + R() * 0.5), P * (0.15 + R() * 0.4), R() * 3, 0, 7); g.fill(); } g.restore();
  });
  if (Z.kutle) klSur(g, K, P, R);
  if (K.kat > 0) { const ustte = c => K.odalar.some(o => mkIcinde(o, [c[1], c[2]])); Z.catilar.filter(c => !ustte(c)).forEach(([ad, x, y, w, h]) => window.ktHazirYaz(g, klCati(ad, Z.catiTur), (x - 0.2) * P, (y - 0.2) * P, (w + 0.4) * P, (h + 0.4) * P, w, h)); }
}
const klCati = (ad, tur) => (ad === 'kulah' ? (tur === 'kiremit' ? 'Kule külahı (kırmızı)' : 'Kule külahı (mavi)') : ad === 'kule' ? (tur === 'kiremit' ? 'Kule çatısı (kiremit)' : 'Kule çatısı (arduvaz)') : ad || { kiremit: 'Kiremit çatı', saman: 'Saman çatı' }[tur] || 'Arduvaz çatı');
/* köy ve şehirde her yapının kendi çatısı vardır (altıncı değer); DM tek tür seçerse o kullanılır */
const klCatiAd = (c, tur) => (!c[0] && c[5] && !['kiremit', 'arduvaz', 'saman'].includes(tur) ? c[5] : klCati(c[0], tur));
/* demir parmaklık */
function klCit(g, L, P) { L.forEach(([a, b, d, e]) => { const dik = a === d, uz = dik ? e - b : d - a; [['#15161a', 0.16], ['#5a5d64', 0.07]].forEach(([r, k]) => { g.strokeStyle = r; g.lineWidth = P * k; g.beginPath(); g.moveTo(a * P, b * P); g.lineTo(d * P, e * P); g.stroke(); }); for (let q = 0; q <= uz + 0.01; q += 0.25) { const x = (dik ? a : a + q) * P, y = (dik ? b + q : b) * P, r = P * (Math.abs(q % 2) < 0.01 ? 0.15 : 0.065); g.fillStyle = '#15161a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#74777f'; g.beginPath(); g.arc(x - r * 0.15, y - r * 0.2, r * 0.6, 0, 7); g.fill(); } }); }
