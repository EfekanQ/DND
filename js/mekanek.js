/* Rastgele büyük tapınak, gemi (liman ya da açık deniz) ve büyücü kulesi (DM).
   js/mekan.js ile js/kale.js'in üstüne kurulur; her yapı kendini MK_EK'e yazar.
   Odalarda: acik = komşu açık odayla arasında duvar yok, yuv = köşeli değil (eşyalar sınır karelerine dizilir),
   daire = yuvarlak çizilir, onden = yeri önceden belli eşyalar. */
'use strict';

Object.assign(MK_SECENEK, {
  bkuleKat: { ad: 'Kat sayısı', s: [['3', '3 kat'], ['4', '4 kat'], ['5', '5 kat'], ['6', '6 kat'], ['8', '8 kat'], ['10', '10 kat']] },
  gemiYer: { ad: 'Gemi nerede', s: [['liman', '⚓ Limanda'], ['deniz', '🌊 Açık denizde']] },
});
Object.assign(MK_VARSAYILAN, { bkuleKat: '5', gemiYer: 'liman' });
Object.assign(MK_TUR, { mabet: ['🛕', 'Büyük tapınak'], gemi: ['⛵', 'Gemi'], bkule: ['🔮', 'Büyücü kulesi'] });
Object.assign(MK_ODA, {
  /* tapınak */
  nef: { ad: 'Ana salon', en: [6, 8], p: 1, z: 'mermer', s: ['Sütunların arasında birkaç kişi diz çökmüş, tütsü dumanı tavana yükseliyor.', 'Her adım yankılanıyor; en arka sırada biri uyuyakalmış.', 'Koro prova yapıyor, aynı dizeyi üçüncü kez baştan alıyorlar.'] },
  kutsal: { ad: 'Sunak', en: [4, 4], p: 1, z: 'mermer', s: ['Sunakta taze çiçekler ve yanan mumlar var; örtünün ucu hafifçe kalkık.', 'Sunağın arkasındaki taş, ötekilerden daha az aşınmış.'] },
  sundurma: { ad: 'Giriş revakı', en: [3, 6], p: 1, z: 'tas', s: ['Bağış kutusunun yanında silahların bırakıldığı bir raf duruyor.', 'Duvardaki levhada tapınağı kuranların adları yazılı; biri kazınmış.'] },
  basrahip: { ad: 'Başrahibin odası', en: [3, 3], p: 1, s: ['Sade bir yatak, dolu bir yazı masası. Mühürlü bir mektup yarım kalmış.', 'Duvardaki resmin arkasında küçük bir oyuk var.'] },
  kesis: { ad: 'Rahip odası', en: [3, 3], p: 1, s: ['Dar yatak, tek mum, temiz bir cübbe.', 'Yastığın altında yasak bir şiir kitabı saklı.', 'Duvarda dua çizelgesi, bir gün atlanmış.'] },
  yemekhane: { ad: 'Yemekhane', en: [3, 3], p: 1, z: 'tas', s: ['Tencerede mercimek çorbası; yoksullara da dağıtılıyor.', 'Masada sessizlik kuralı yazılı, altında kırıntılar.'] },
  emanet: { ad: 'Kutsal emanetler', en: [3, 3], p: 0, z: 'tas', s: ['Cam altında bir kemik parçası ve kararmış gümüş bir kupa var.', 'Kaidelerden biri boş; tozundan yakın zamana kadar dolu olduğu belli.'] },
  sifahane: { ad: 'Şifahane', en: [3, 3], p: 1, z: 'tas', s: ['Üç yatak dolu; biri uykusunda aynı ismi sayıklıyor.', 'Kaynamış su, temiz bez ve acı ot kokusu.'] },
  yazmalik: { ad: 'Yazmalık', en: [3, 3], p: 1, s: ['Rahipler eski bir metni kopyalıyor; bir sayfa eksik.', 'Mürekkep lekeli parmaklar, fısıltıyla süren bir tartışma.'] },
  koro: { ad: 'Koro balkonu', en: [3, 6], p: 1, s: ['Buradan bütün salon görünüyor; fısıltılar bile duyuluyor.', 'Nota sehpaları dizili, birinin üstünde tek bir siyah tüy var.'] },
  ipoda: { ad: 'Çan ipi odası', en: [4, 4], p: 1, z: 'tas', s: ['Tavandan sarkan kalın ipler çana çıkıyor; tutulan yerleri parlamış.', 'Duvarda çan saatleri yazılı: biri kırmızıyla çizilmiş.'] },
  can: { ad: 'Çan odası', en: [4, 4], p: 1, z: 'tas', s: ['Dev çan neredeyse odayı dolduruyor; dört yandan rüzgâr giriyor.', 'Çanın içine küçücük harflerle isimler kazınmış.'] },
  kript: { ad: 'Kript', en: [4, 4], p: 0, s: ['Basamaklar soğuk bir odaya iniyor; duvardaki mumlar hiç sönmezmiş.', 'Tavandan sunağın altındaki taşlar görünüyor.'] },
  dehliz: { ad: 'Dehliz', en: [2, 4], p: 0, s: ['İki yanda kapılar; hava kuru ve hareketsiz.', 'Duvarlarda ölenlerin adları sıra sıra yazılı.'] },
  mezar: { ad: 'Mezar odası', en: [3, 3], p: 0, s: ['Lahdin kapağında uyuyan bir şövalye yontulmuş.', 'Tabutlardan birinin çivileri yeni.', 'Duvardaki nişlerde küller duruyor, biri devrilmiş.', 'Zeminde sürüklenme izi var.'] },
  kemiklik: { ad: 'Kemiklik', en: [3, 3], p: 0, s: ['Kafatasları düzenle dizilmiş; birinin alnında bir sayı var.', 'Kemikler duvar boyunca tavana kadar yığılı.'] },
  ayin: { ad: 'Kapatılmış ayin odası', en: [3, 3], p: 0, s: ['Yerdeki daire silinmeye çalışılmış ama hâlâ seçiliyor.', 'Buradaki semboller yukarıdaki tapınağa ait değil.'] },
  anamezar: { ad: 'Kurucunun mezarı', en: [4, 6], p: 0, s: ['Büyük lahit zincirlerle çevrili; zincirler içeriden değil dışarıdan kilitli.', 'Heykellerin yüzleri lahde dönük, nöbet tutar gibi.'] },
  /* gemi ve liman */
  guverte: { ad: 'Güverte', en: [4, 6], p: 0, dis: 1, s: ['Halatlar gıcırdıyor, tayfa bir ezgiyle çalışıyor.', 'Tahtalar tuzlu suyla yeni ovulmuş.', 'Direğin dibine biri uğur parası çivilemiş.'] },
  kaptan: { ad: 'Kaptan kamarası', en: [3, 3], p: 1, s: ['Masada haritalar açık; bir ada elle eklenmiş.', 'Seyir defterinin son sayfası yırtılmış.'] },
  zabit: { ad: 'Dümenci kamarası', en: [3, 3], p: 1, s: ['Pusula ve kum saati kutusunda; yatak hiç bozulmamış.', 'Duvarda yıldızlara göre çizilmiş bir rota var.'] },
  kamara: { ad: 'Yolcu kamarası', en: [2, 3], p: 0, s: ['Dar ranza, yere çivili sandık.', 'Kapı içeriden sürgülü, içeriden mırıltı geliyor.', 'Yastığın altında başka bir ada düzenlenmiş geçiş belgesi var.', 'Kova devrilmiş, birini deniz tutmuş.'] },
  kuzine: { ad: 'Kuzine', en: [3, 4], p: 0, s: ['Ocak zincirle asılı; çorba geminin salınımıyla dalgalanıyor.', 'Aşçı peksimetteki kurtları sayıyor, moralli görünüyor.'] },
  gyol: { ad: 'Alt güverte koridoru', en: [2, 4], p: 0, s: ['Fenerler dalgayla birlikte sallanıyor.', 'Tavan alçak; uzun boylular eğilerek yürüyor.'] },
  tayfa: { ad: 'Tayfa koğuşu', en: [4, 4], p: 0, s: ['Hamaklar yan yana; nöbetten çıkanlar horluyor.', 'Zar oyunu dönüyor, herkes birbirini hileyle suçluyor.'] },
  gambar: { ad: 'Ambar', en: [4, 6], p: 0, s: ['Kasalar halatlarla bağlı; birinin içinden tıkırtı geliyor.', 'Yük defterindeki sayıyla fıçılar tutmuyor.'] },
  gcephane: { ad: 'Cephanelik', en: [3, 4], p: 0, s: ['Zıpkınlar, kancalar ve arbalet okları kilit altında.', 'Raftaki palalardan ikisi eksik.'] },
  sintine: { ad: 'Baş ambar ve hücre', en: [3, 3], p: 0, s: ['Yerde bir karış su var; demir kafes boş ama kilitli.', 'Tahtalara tırnakla çentikler atılmış, otuz yedi tane.'] },
  rihtim: { ad: 'Rıhtım', en: [4, 6], p: 0, dis: 1, z: 'tas', s: ['Hamallar yük taşıyor, martılar balık artıkları için kavga ediyor.', 'Vergi memuru elinde defterle gemilerin arasında dolaşıyor.'] },
  gdepo: { ad: 'Liman deposu', en: [4, 5], p: 1, s: ['Kasalar tavana kadar yığılı, dar geçitler labirent gibi.', 'Bir kasanın üstündeki mühür sahte.', 'Zeminde yeni çekilmiş ağır bir şeyin izi var.'] },
  ldaire: { ad: 'Liman dairesi', en: [4, 4], p: 1, s: ['Giriş çıkış defterleri ve damgalar; sıra kapıya taşmış.', 'Duvarda alacaklı gemilerin listesi asılı.'] },
  /* büyücü kulesi */
  kgiris: { ad: 'Karşılama odası', en: [5, 5], p: 1, z: 'tas', s: ['Askılıktaki pelerin, girenlere hafifçe selam veriyor.', 'Kapı arkanızdan kendiliğinden kapanıyor, mumlar sırayla yanıyor.'] },
  kutup: { ad: 'Büyülü kütüphane', en: [5, 5], p: 1, s: ['Kitaplar kendi kendine raf değiştiriyor.', 'Zincirle bağlı bir kitap arada bir hırlıyor.', 'Açık bir sayfadaki yazı siz baktıkça soluyor.'] },
  lab: { ad: 'Laboratuvar', en: [5, 5], p: 1, z: 'tas', s: ['Cam borularda mor bir sıvı yukarı doğru akıyor.', 'Duvarda yanık bir insan silüeti var; altında "tekrar deneme" yazıyor.'] },
  cagirma: { ad: 'Çağırma odası', en: [5, 5], p: 0, z: 'tas', s: ['Yerdeki dairenin çizgileri hafifçe parlıyor; tuz halkası bir yerden bozulmuş.', 'Hava kükürt kokuyor, dairenin içi dışından soğuk.'] },
  cirak: { ad: 'Çırak odası', en: [5, 5], p: 1, s: ['Yatak yerden bir karış havada duruyor.', 'Duvarda ceza olarak yüz kez yazılmış bir cümle var.'] },
  tilsim: { ad: 'Tılsım odası', en: [5, 5], p: 1, z: 'tas', s: ['Kaidelerde etiketli eşyalar: çoğunda "dokunma" yazıyor.', 'Kaidelerden birinin üstündeki ışık yanıyor ama eşya yok.'] },
  sera: { ad: 'Sera', en: [5, 5], p: 1, z: 'toprak', s: ['Bitkiler siz geçerken yapraklarını çeviriyor.', 'Bir saksıda diş izli bir budama makası duruyor.'] },
  golem: { ad: 'Golem atölyesi', en: [5, 5], p: 1, z: 'tas', s: ['Yarım bir golem masada; parmağı ara sıra kıpırdıyor.', 'Duvarda kol, bacak ve gövde taslakları asılı.'] },
  aynao: { ad: 'Ayna odası', en: [5, 5], p: 0, z: 'mermer', s: ['Aynalardan biri bu odayı değil başka bir yeri gösteriyor.', 'Yansımanız bir an geç kalıyor.'] },
  buyucuo: { ad: 'Büyücünün odası', en: [5, 5], p: 1, s: ['Yatak dağınık, tavanda yıldızlar gerçekten dönüyor.', 'Masadaki kalem kimse tutmadan not alıyor.'] },
  kafesm: { ad: 'Kafesli mahzen', en: [5, 5], p: 0, s: ['Kafeslerden biri içeriden bükülmüş.', 'Duvardaki defterde beslenme saatleri yazılı; son satır silinmiş.'] },
});
Object.assign(MK_OBEK, {
  daire: () => [3, 3, [{ t: 'buyucember', x: 0, y: 0, w: 3, h: 3, r: 0 }]], lahit: () => [1, 2, [{ t: 'lahit', x: 0, y: 0, w: 1, h: 2, r: 0 }]], rahle: () => [1, 1, [{ t: 'rahle', x: 0, y: 0, w: 1, h: 1, r: 0 }]],
  golem: () => [2, 2, [{ t: 'golem', x: 0, y: 0, w: 2, h: 2, r: 0 }]], buyukcan: () => [2, 2, [{ t: 'buyukcan', x: 0, y: 0, w: 2, h: 2, r: 0 }]], kristal: () => [1, 1, [{ t: 'kristal', x: 0, y: 0, w: 1, h: 1, r: 0 }]],
  lahitler: () => [4, 2, [{ t: 'heykel', x: 0, y: 0, w: 1, h: 1, r: 0 }, { t: 'lahit', x: 1, y: 0, w: 1, h: 2, r: 0 }, { t: 'lahit', x: 2, y: 0, w: 1, h: 2, r: 0 }, { t: 'heykel', x: 3, y: 0, w: 1, h: 1, r: 0 }]],
});
Object.assign(MK_DOSE, {
  nef: 'd:samdan d:samdan d:bayrak d:bayrak d:heykel d:heykel d:samdan:100 d:bayrak:140', kutsal: 'd:samdan d:samdan d:heykel d:heykel d:bayrak d:samdan:28', sundurma: 'd:bank d:silahraf d:samdan d:heykel d:saksi d:tablo',
  basrahip: 'd:yatak o:yazi d:kitaplik d:sandik d:komodin d:samdan', kesis: 'd:yatak d:komodin d:sandik d:yatak:15 d:dolap:16 d:samdan', yemekhane: 'd:ocak d:mutfaktezgahi o:masa2 d:fici d:cuval d:kilerrafi:15', emanet: 'd:heykel d:hazine d:vazo d:kitaplik d:urn d:sandik d:samdan o:rahle:15', sifahane: 'd:yatak d:yatak d:yatak:15 d:kilerrafi d:legen d:komodin',
  yazmalik: 'd:kitaplik o:yazi d:kitaplik d:kitaplik:15 d:samdan d:yazimasasi:18', koro: 'd:bank d:bank d:bank o:rahle d:samdan d:samdan d:bank:40', ipoda: 'd:halat d:kutu d:mesale d:sandik d:bank', can: 'o:buyukcan d:halat d:fener',
  kript: 'd:mum d:mum d:urn d:urn d:tabut d:heykel o:rahle', dehliz: 'd:mesale d:mesale d:urn d:mesale:24', mezar: 'o:lahit d:tabut d:urn d:mum d:tabut:15 d:kemik d:urn:15', kemiklik: 'd:kafatasi d:kemik d:kemik d:kafatasi d:tabut d:kafatasi d:mum d:kemik:14', ayin: 'o:kristal:30 d:mum d:mum d:mum d:kitaplik d:sunak:20 d:kemik', anamezar: 'o:lahitler d:heykel d:heykel d:mesale d:mesale d:hazine d:sandik d:urn d:vazo d:tabut:50',
  guverte: 'a:kayik:60 a:halat a:halat a:fici a:kutu a:balista:70 a:ficiyigini:110 a:kova a:kutuyigini:150 a:balista:150', kaptan: 'd:yatak o:yazi d:sandik d:kitaplik d:kure d:dolap:22 d:fener', zabit: 'd:yatak d:yazimasasi d:sandik d:kure', kamara: 'd:ranza d:sandik d:kova d:ranza:14 d:fener:12', kuzine: 'd:ocak d:mutfaktezgahi d:kilerrafi d:fici d:cuval d:uzunmasa:34 d:testi d:kova',
  gyol: 'd:fener d:fener:20', tayfa: 'd:hamak d:hamak d:hamak d:hamak d:hamak:30 d:hamak:38 d:sandik o:yuvarlak:30 d:fener d:sandik', gambar: 'o:kasalar d:ficiyigini d:kutuyigini d:cuval d:kutuyigini o:kasalar:60 d:fici d:ficiyigini:70 o:kasalar:80 d:cuval d:halat d:kutu d:fener d:kafes:90 o:kasalar:110', gcephane: 'd:silahraf d:silahraf d:okfici d:sandik d:kutu d:fici d:halat', sintine: 'd:kafes d:kova d:zincir d:halat d:fici d:kafes:18 d:moloz:24',
  rihtim: 'a:vinc a:kutuyigini a:ficiyigini a:cuval a:fici a:halat a:kutu a:kutuyigini:110 a:araba a:balikagi a:balikagi:110 a:ficiyigini:140 a:sokaklambasi a:sokaklambasi:120', gdepo: 'd:kutuyigini d:ficiyigini d:kutuyigini d:cuval o:kasalar d:kutu d:ficiyigini:40 o:kasalar:50 d:fici d:cuval d:halat', ldaire: 'o:yazi d:kitaplik d:kitaplik d:sandik d:bank d:samdan',
  kgiris: 'd:bank d:dolap d:heykel d:saksi h:yuvarlakhali d:samdan d:ayna d:berjer:50', kutup: 'd:kitaplik d:kitaplik d:kitaplik d:kitaplik d:kitaplik:50 d:kitaplik:60 o:yazi d:berjer d:samdan h:yuvarlakhali', lab: 'd:simyamasa d:simyamasa d:kitaplik o:masa:36 d:kazan d:fici d:kilerrafi d:simyamasa:50 d:kristal', cagirma: 'o:daire d:mum d:mum d:mum d:mum d:kitaplik d:kristal:36 d:kafes:50',
  cirak: 'd:yatak d:yatak d:sandik d:yazimasasi d:dolap d:legen h:yuvarlakhali d:kitaplik:50', tilsim: 'd:heykel d:vazo d:hazine d:kristal d:kure d:zirhmanken d:urn o:kristal d:sandik d:heykel:50 d:vazo:60', sera: 'd:saksi d:cicektarhi d:saksi d:cicektarhi d:mantar d:saksi o:yuvarlak:50 d:kova d:saksi:36 d:cicektarhi:60', golem: 'o:golem d:zirhmanken d:zirhmanken d:silahraf d:kutu d:mutfaktezgahi d:ors d:zirhmanken:50',
  aynao: 'd:ayna d:ayna d:ayna d:ayna d:ayna:50 o:kristal d:samdan', buyucuo: 'd:ciftyatak d:komodin o:yazi d:dolap d:kitaplik d:sandik h:yuvarlakhali d:berjer:50 d:kure', kafesm: 'd:kafes d:kafes d:kafes d:zincir d:fici d:kemik d:kutu d:kafes:50 d:mesale o:masa:50',
});

/* ------------------------------------------------------------ ortak */
const mxRi = R => (a, b) => a + Math.floor(R() * (b - a + 1)), mxN = S => ({ kucuk: 0, orta: 1, buyuk: 2 }[S.boyut || 'orta']);
/* uzunluğu n odaya böler; artanı rastgele dağıtır */
function mxBol(R, uz, n) { const L = Array(n).fill(Math.floor(uz / n)); for (let i = 0; i < uz % n; i++) L[(i * 2 + Math.floor(R() * 2)) % n]++; if (L.reduce((a, b) => a + b, 0) !== uz) { L.fill(Math.floor(uz / n)); for (let i = 0; i < uz % n; i++) L[i]++; } return L; }
/* iki oda arasına, merdivene değmeyen kapı */
function mxKapi(R, K, a, b, rz, cift) { const q = mkOrtak(a, b).filter(([x, y, dx, dy]) => !rz.has(mkNo(x, y)) && !rz.has(mkNo(x + dx, y + dy))); return q.length ? klKapi(R, K, q, cift) : null; }
const mxKat = (Z, kat, katAd, mer) => ({ bina: Z.bina, durum: Z.durum, kat, katAd, kapilar: [], merdiven: mer });
function mxTuzak(K, o, R) { const q = Math.floor(R() * ZN_TUZAK.length), c = o.hucre ? o.hucre[o.hucre.length >> 1] : [o.x, o.y + (o.h >> 1)]; try { K.tuzaklar.push({ x: c[0], y: c[1], metin: ZN_TUZAK[q](13, '2d10'), tet: ZN_TET[q](13, '2d10') }); } catch (e) { /* tuzak şart değil */ } }
/* kişi koyma kısaltması: katın t türündeki odalarına */
const mxKon = (Z, { kisi, yer }) => (K, t, m, say = 1) => { const L = K ? K.odalar.map((o, i) => [o.t, i]).filter(q => q[0] === t).map(q => q[1]) : []; let s = null; for (let i = 0; i < say && L.length; i++) { const j = L[i % L.length]; s = kisi(K, j, yer(K, j), m) || s; } return s; };

/* ------------------------------------------------------------ büyük tapınak */
function mxMabet(S, tohum) {
  const R = znRastgele(tohum), ri = mxRi(R), n = mxN(S), nw = [8, 10, 12][n], nl = [11, 14, 17][n], ww = [4, 5, 6][n], ah = [5, 5, 6][n], yk = Math.max(5, ww), bx = 6, by = 5, nx = bx + yk, ny = by + ah, sy = ny + nl, bw = nw + 2 * yk, bh = ah + nl + 5;
  const Z = { bina: 'mabet', durum: S.durum, W: bw + 12, H: by + bh + 9, bx, by, bw, bh, tohum, kat: 0, katAd: 'Giriş katı', alti: false, cift: true }, K = Z.kapilar = [], rez = new Set(), ox = nx + (nw >> 1);
  const nef = { t: 'nef', acik: 1, x: nx, y: ny, w: nw, h: nl, onden: [] }, kut = { t: 'kutsal', acik: 1, x: nx + 1, y: by, w: nw - 2, h: ah, onden: [{ t: 'sunak', x: ox - 1, y: by + 1, w: 2 }] }, sun = { t: 'sundurma', x: nx, y: sy, w: nw, h: 4 }, ks = R() < 0.5, kx = [nx - 5, nx + nw], ck = { t: 'ipoda', x: kx[ks ? 0 : 1], y: sy, w: 5, h: 5 }, dk = { t: 'muhafiz', x: kx[ks ? 1 : 0], y: sy, w: 5, h: 5 };
  /* çan kulesinin merdivenleri dış köşelerde, kattan kata karşılıklı */
  const mer = i => (i % 2 ? { u: [ck.x + 4, sy + 4], k: [ck.x + 3, sy + 4], on: [ck.x + 2, sy + 4], yon: 1 } : { u: [ck.x, sy + 4], k: [ck.x + 1, sy + 4], on: [ck.x + 2, sy + 4], yon: 3 }), kat = n > 1 ? 4 : 3; klRez(rez, [mer(0)]);
  Z.merdiven = [Object.assign({ yukari: true }, mer(0))]; let mb = null; if (S.bodrum === 'var') { const s = R() < 0.5, x = s ? kut.x : kut.x + kut.w - 1; mb = { u: [x, by], k: [x, by + 1], on: [x, by + 2], yon: 0 }; Z.merdiven.push(Object.assign({ asagi: true }, mb)); klRez(rez, [mb]); }
  /* salon: ortada kırmızı yol, iki yanda sıralar ve sütunlar */
  if (n) for (let y = ny + 1; y < sy - 1; y += 3) [nx + 1, nx + nw - 2].forEach(x => nef.onden.push({ t: 'sutun', x, y }));
  for (let y = ny + 1; y + 3 <= sy; y += 3) nef.onden.push({ t: 'hali', x: ox - 1, y, w: 2, h: 3, r: 1, ust: true });
  for (let y = ny + 3; y < sy - 2; y += 2) [ox - 3, ox + 1].forEach(x => { if (S.durum !== 'terk' || R() < 0.6) nef.onden.push({ t: 'bank', x, y, w: 2, r: 2 }); });
  if (n && S.durum !== 'terk') nef.onden.push({ t: 'rahle', x: ox - 2, y: ny }, { t: 'kutsalhavuz', x: ox + 1, y: ny });
  const sol = [['basrahip', 'kesis', 'yemekhane'], ['basrahip', 'kesis', 'yemekhane', 'kesis'], ['basrahip', 'kesis', 'kesis', 'yemekhane', 'kesis']][n], sag = [['emanet', 'sifahane', 'yazmalik'], ['emanet', 'sifahane', 'yazmalik', 'depo'], ['emanet', 'sifahane', 'yazmalik', 'sifahane', 'depo']][n], yan = [];
  const cev = R() < 0.5; [[cev ? sag : sol, nx - ww], [cev ? sol : sag, nx + nw]].forEach(([T, x]) => { let y = ny; mxBol(R, nl, T.length).forEach((h, i) => { yan.push({ t: T[i], x, y, w: ww, h }); y += h; }); });
  const gk = ox - 1; [gk, gk + 1].forEach(x => K.push([x, sy + 3, 0, 1], [x, sy, 0, -1])); Z.disKapi = [gk, sy + 3];
  for (const o of [...yan]) if (!mxKapi(R, K, nef, o, rez)) return null; if (![ck, dk].every(o => mxKapi(R, K, sun, o, rez))) return null;
  mkKatKur(Z, Z, [sun, nef, kut, ...yan, ck, dk], R, rez); Z.katlar = [Z]; Z.kapiSay--;
  for (let i = 1; i < kat; i++) {
    const son = i === kat - 1, U = mxKat(Z, i, son ? 'Çan katı' : `${i}. kat`, [Object.assign({ asagi: true }, mer(i - 1))]), rz = new Set(); if (!son) U.merdiven.push(Object.assign({ yukari: true }, mer(i))); klRez(rz, U.merdiven);
    const c = Object.assign({}, ck, { t: son ? 'can' : i > 1 ? 'depo' : 'ipoda' }), L = [c]; if (i === 1) { const kr = Object.assign({}, sun, { t: 'koro' }), d2 = Object.assign({}, dk, { t: 'kule' }); if (![c, d2].every(o => mxKapi(R, U.kapilar, kr, o, rz))) return null; L.push(kr, d2); } mkKatKur(Z, U, L, R, rz); Z.katlar.push(U);
  }
  if (mb) { /* mezar odaları: sunağın altından başlayan dehliz, dibinde kurucunun mezarı */
    const D = mxKat(Z, -1, 'Mezar odaları', [Object.assign({ yukari: true }, mb)]), rz = new Set(); klRez(rz, [mb]); D.hortlak = true;
    const sw = [4, 5, 6][n], kr = { t: 'kript', x: kut.x, y: by, w: kut.w, h: ah }, dh = { t: 'dehliz', x: ox - 1, y: ny, w: 2, h: nl }, am = { t: 'anamezar', x: ox - 1 - sw, y: sy, w: 2 * sw + 2, h: 5 }, T = ['mezar', 'kemiklik', 'mezar', 'ayin', 'mezar', 'hazineo', 'mezar', 'mezar', 'kemiklik', 'mezar'], O = []; for (let i = T.length - 1; i > 0; i--) { const j = ri(0, i); [T[i], T[j]] = [T[j], T[i]]; }
    [ox - 1 - sw, ox + 1].forEach(x => { let y = ny; mxBol(R, nl, [2, 3, 4][n] + (R() < 0.5 ? 1 : 0)).forEach(h => { O.push({ t: T[O.length % T.length], x, y, w: sw, h }); y += h; }); }); if (!O.every(mkOlcu)) return null;
    if (![kr, am, ...O].every(o => mxKapi(R, D.kapilar, dh, o, rz))) return null; mkKatKur(Z, D, [kr, dh, ...O, am], R, rz); if (S.durum !== 'sakin') mxTuzak(D, dh, R); Z.katlar.push(D);
  }
  Z.catilar = [[null, nx, by, nw, ah + nl + 4], ...[nx - ww, nx + nw].map(x => [null, x, ny, ww, nl]), ...[ck, dk].map(o => ['kule', o.x, o.y, 5, 5])]; return klBitir(Z);
}
MK_EK.mabet = {
  uret: mxMabet, tas: 1, dikCati: true, bas: ['basrahip', 'kutsal'], cati: ['arduvaz', 'arduvaz', 'kiremit'],
  cete: [{ ad: 'Tarikatçılar', L: ['Cultist', 'Cultist Fanatic', 'Acolyte', 'Priest', 'Mage', 'Assassin', 'Imp', 'Quasit'] }, { ad: 'Haydutlar', L: ['Bandit', 'Thug', 'Tough', 'Bandit Captain', 'Veteran', 'Gladiator'] }],
  ad: (Z, R) => `${sec2(R, ['Şafak', 'Gümüş Ay', 'Yedi Mum', 'Sessiz Çan', 'Yüksek Alev', 'Beyaz Taş', 'Gök Kapısı', 'Son Işık', 'Eski Yemin'])} Tapınağı`,
  bahceEk(Z, koy, on, arka, R) { for (let i = 0; i < 9; i++) koy('mezartasi', arka); koy('heykel', on); koy('heykel', on); koy('bank', on); },
  dis(g, K, P) { if (K.kat > 0) K.zem.catilar.filter(c => !K.odalar.some(o => mkIcinde(o, [c[1], c[2]]))).forEach(c => mxCati(g, c, K.zem.catiTur, P)); }, // üst katlardan aşağıdaki çatılar
  kisi(Z, y) { const k = mxKon(Z, y), n = { kucuk: 0, orta: 1, buyuk: 2 }[Z.boy] || 0, h = k(Z, 'kutsal', 'başrahip'), H = ['çiftçi', 'tüccar', 'dilenci', 'terzi', 'asker', 'balıkçı']; if (h) Z.sahip = h.ad; k(Z, 'nef', 'rahip'); for (let i = 0; i < 2 + n; i++) k(Z, 'nef', H.splice(Math.floor(y.R() * H.length), 1)[0]); k(Z, 'sundurma', 'şövalye'); k(Z, 'sundurma', 'dilenci'); k(Z, 'sifahane', 'şifacı'); k(Z, 'yazmalik', 'kâtip'); k(Z, 'yemekhane', 'aşçı'); k(Z, 'kesis', 'rahip'); k(Z, 'muhafiz', 'muhafız'); k(Z.katlar.find(q => q.kat === 1), 'koro', 'gezgin ozan'); k(Z.katlar.find(q => q.kat < 0), 'kript', 'mezarcı'); },
};
function mxCati(g, c, tur, P) { const [, x, y, w, h] = c, ad = klCatiAd(c, tur), dik = h > w * 1.1; g.save(); if (dik) { g.translate((x + w + 0.2) * P, (y - 0.2) * P); g.rotate(Math.PI / 2); window.ktHazirYaz(g, ad, 0, 0, (h + 0.4) * P, (w + 0.4) * P, h, w); } else window.ktHazirYaz(g, ad, (x - 0.2) * P, (y - 0.2) * P, (w + 0.4) * P, (h + 0.4) * P, w, h); g.restore(); }

/* ------------------------------------------------------------ gemi ve liman */
/* gövdenin x'teki yarı genişliği: kıçta hafif dar, başta sivrilir */
const mxYari = (T, x) => { const t = (x - T.xb) / T.bl; return T.w / 2 * (t <= 0 ? 1 : t >= 1 ? 0 : Math.pow(1 - Math.pow(t, 2.1), 0.62)); };
function mxGovde(T, x1, x2) { const L = [], cy = T.y0 + T.w / 2; for (let y = T.y0; y < T.y0 + T.w; y++) for (let x = x1; x < x2; x++) if (Math.abs(y + 0.5 - cy) + 0.5 <= mxYari(T, x + 0.5) + 0.25) L.push([x, y]); return L; }
const mxOda = (t, L, ek) => { const X = L.map(c => c[0]), Y = L.map(c => c[1]), x = Math.min(...X), y = Math.min(...Y); return Object.assign({ t, x, y, w: Math.max(...X) - x + 1, h: Math.max(...Y) - y + 1, hucre: L, yuv: 1 }, ek); };
function mxGemi(S, tohum) {
  const R = znRastgele(tohum), n = mxN(S), liman = S.gemiYer !== 'deniz', uz = [20, 28, 38][n], w = [6, 8, 10][n], a = [4, 5, 6][n], x0 = liman ? 4 : 6, y0 = liman ? 3 : 6, bl = Math.round(w * 0.95), T = { x0, y0, w, uz, bl, xb: x0 + uz - bl }, my = y0 + w / 2 - 1, W = uz + (liman ? 10 : 13), qy = y0 + w + 1, H = liman ? qy + 14 : w + 12;
  const Z = { bina: 'gemi', durum: S.durum, W, H, bx: x0, by: y0, bw: uz, bh: w, tohum, kat: 0, katAd: 'Güverte', alti: false, tekne: T, liman, qy }, K = Z.kapilar = [], rez = new Set(), dx = x0 + a;
  /* güverte: kıçta kamara, ortada direkler ve ambar ağzı */
  const dir = [[dx + 3], [dx + 5, dx + 12], [dx + 5, dx + 12, dx + 19]][n], hx = [dx + 5, dx + 8, dx + 8][n], m1 = { u: [hx, my], k: [hx + 1, my], on: [hx + 2, my], yon: 3 }, m2 = { u: [dx, my + 1], k: [dx + 1, my + 1], on: [dx + 2, my + 1], yon: 3 }; klRez(rez, [m1]); Z.merdiven = [Object.assign({ asagi: true }, m1)];
  const gv = mxOda('guverte', mxGovde(T, dx, x0 + uz), { dis: true, acik: 1, onden: [{ t: 'dumen', x: dx + 1, y: my, w: 1, h: 2 }, ...dir.map(x => ({ t: 'direk', x, y: my, w: 2, h: 2 }))] }); if (n) gv.onden.push({ t: 'ambarkapagi', x: dx + 15, y: my, w: 2, h: 2 }); { const uc = gv.hucre.filter(c => c[1] === my).pop(); gv.onden.push({ t: 'capa', x: uc[0] - 1, y: my }); }
  const kap = { t: 'kaptan', x: x0, y: y0, w: a, h: n ? w - 3 : w }, ARKA = [kap]; if (n) ARKA.push({ t: 'zabit', x: x0, y: y0 + w - 3, w: a, h: 3 }); ARKA.forEach(o => { const q = klKenar(o, new Set(gv.hucre.map(c => mkNo(...c)))).filter(([x, y]) => (y < my || y > my + 1) && x === x0 + a - 1); klKapi(R, K, q.length ? q : klKenar(o, new Set(gv.hucre.map(c => mkNo(...c))))); });
  const L = [gv, ...ARKA]; Z.catilar = [['Kıç güvertesi', x0, y0, a, w]];
  if (liman) {
    const gx = dx + 1, rh = []; for (let y = qy; y < qy + 4; y++) for (let x = 0; x < W; x++) rh.push([x, y]); rh.push([gx, qy - 1], [gx + 1, qy - 1]); Z.borda = gx; const BO = []; for (let x = 1; x < W; x += [4, 5, 5][n]) if (Math.abs(x - gx) > 1) BO.push({ t: 'baba', x, y: qy });
    const r = { t: 'rihtim', dis: true, acik: 1, x: 0, y: qy - 1, w: W, h: 5, hucre: rh, onden: BO, bos: [qy - 1, qy, qy + 1].flatMap(y => [[gx, y], [gx + 1, y]]) }; gv.bos = [1, 2].flatMap(q => [[gx, y0 + w - q], [gx + 1, y0 + w - q]]); L.unshift(r); const YP = [[['gdepo', 9], ['ldaire', 6], ['gdepo', 8]], [['gdepo', 10], ['ldaire', 7], ['gdepo', 9]], [['gdepo', 11], ['ldaire', 7], ['gdepo', 10], ['gdepo', 9]]][n], bos = W - 4 - YP.reduce((q, z) => q + z[1], 0), QS = new Set(rh.map(c => mkNo(...c))); if (R() < 0.5) YP.reverse(); let x = 2;
    YP.forEach(([t, g], i) => { const o = { t, x, y: qy + 4, w: g, h: 6, b: i + 1 }; klKapi(R, K, klKenar(o, QS), t === 'gdepo'); L.push(o); Z.catilar.push([null, x, o.y, g, 6]); x += g + Math.floor(bos / (YP.length - 1)); }); Z.kapiSay = 0;
  }
  mkKatKur(Z, Z, L, R, rez); Z.katlar = [Z]; if (S.durum !== 'terk') Z.ortu = dir.map(x => ['Yelken', 'agac', x - 0.4, y0 - 1, 2.8, w + 2]);
  /* alt güverte: kıçta kuzine, ortada koridor boyunca kamaralar, başta tayfa */
  const bs = T.xb - (n ? 3 : 2), A = mxKat(Z, -1, 'Alt güverte', [Object.assign({ yukari: true }, m1), Object.assign({ asagi: true }, m2)]), rz = new Set(); klRez(rz, A.merdiven); const kz = { t: 'kuzine', x: x0, y: y0, w: a, h: w }, ky = { t: 'gyol', x: dx, y: my, w: bs - dx, h: 2 }, tf = mxOda('tayfa', mxGovde(T, bs, x0 + uz)), CO = []; [y0, my + 2].forEach(y => { let x = dx; mxBol(R, bs - dx, Math.max(2, Math.round((bs - dx) / [4, 3.6, 4][n]))).forEach(g => { CO.push({ t: 'kamara', x, y, w: g, h: w / 2 - 1 }); x += g; }); }); if (n) CO[CO.length - 1].t = 'depo';
  if (![kz, ...CO].every(o => mxKapi(R, A.kapilar, ky, o, rz))) return null; if (!klKapi(R, A.kapilar, klKenar(ky, new Set(tf.hucre.map(c => mkNo(...c)))).filter(([x, y]) => !rz.has(mkNo(x, y))))) return null; mkKatKur(Z, A, [ky, kz, ...CO, tf], R, rz); Z.katlar.push(A);
  /* ambar */
  const B = mxKat(Z, -2, 'Ambar', [Object.assign({ yukari: true }, m2)]), r2 = new Set(); klRez(r2, B.merdiven); const am = { t: 'gambar', x: dx, y: y0, w: bs - dx, h: w }, cp = { t: 'gcephane', x: x0, y: y0, w: a, h: w }, st = mxOda('sintine', mxGovde(T, bs, x0 + uz - 1));
  if (!mxKapi(R, B.kapilar, am, cp, r2) || !klKapi(R, B.kapilar, klKenar(am, new Set(st.hucre.map(c => mkNo(...c)))))) return null; mkKatKur(Z, B, [am, cp, st], R, r2); Z.katlar.push(B);
  return klBitir(Z);
}
/* gövdenin çizgisi, dışa pay kadar taşar */
function mxGovdeYol(g, T, P, pay) { const cy = T.y0 + T.w / 2, U = [], son = T.xb + T.bl; for (let i = 0; i <= 40; i++) { const x = T.xb + T.bl * i / 40; U.push([x + pay * 1.5 * Math.pow(i / 40, 2), mxYari(T, x) + pay * (1 - 0.55 * Math.pow(i / 40, 6))]); } g.moveTo((T.x0 - pay) * P, (cy - T.w * 0.44) * P); g.quadraticCurveTo((T.x0 - pay * 0.4) * P, (cy - T.w / 2 - pay) * P, (T.x0 + 2) * P, (cy - T.w / 2 - pay) * P); U.forEach(([x, h]) => g.lineTo(x * P, (cy - h) * P)); g.quadraticCurveTo((son + pay * 1.9) * P, cy * P, U[40][0] * P, (cy + U[40][1]) * P); U.reverse().forEach(([x, h]) => g.lineTo(x * P, (cy + h) * P)); g.lineTo((T.x0 + 2) * P, (cy + T.w / 2 + pay) * P); g.quadraticCurveTo((T.x0 - pay * 0.4) * P, (cy + T.w / 2 + pay) * P, (T.x0 - pay) * P, (cy + T.w * 0.44) * P); g.closePath(); }
function mxSu(g, P, R, W, H, alt) {
  const G = g.createLinearGradient(0, 0, 0, H * P); G.addColorStop(0, '#24566a'); G.addColorStop(0.6, '#2d6679'); G.addColorStop(1, alt ? '#3b7a86' : '#235264'); g.fillStyle = G; g.fillRect(0, 0, W * P, H * P);
  for (let i = 0; i < W * H * 0.5; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '16,44,60' : '90,160,172'},${0.05 + R() * 0.09})`; g.beginPath(); g.ellipse(R() * W * P, R() * H * P, P * (0.8 + R() * 1.8), P * (0.25 + R() * 0.5), R() * 0.5 - 0.25, 0, 7); g.fill(); }
  for (let i = 0; i < W * H * 1.5; i++) { const x = R() * W * P, y = R() * H * P, u = P * (0.25 + R() * 0.6); g.strokeStyle = `rgba(214,238,242,${0.08 + R() * 0.2})`; g.lineWidth = Math.max(0.8, P * (0.02 + R() * 0.03)); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + u * 0.5, y - u * 0.3, x + u, y); g.stroke(); }
}
MK_EK.gemi = {
  uret: mxGemi, bas: ['kaptan'], cati: ['arduvaz', 'kiremit'],
  cete: [{ ad: 'Korsanlar', L: ['Bandit', 'Pirate', 'Thug', 'Tough', 'Bandit Captain', 'Pirate Captain', 'Scout', 'Spy', 'Veteran', 'Berserker', 'Gladiator'] }],
  terk: ['Hamaklar boş ama hâlâ sıcak gibi sallanıyor.', 'Tahtalar yosun bağlamış, köşede yengeçler geziyor.', 'Seyir defteri açık: son satır “Şarkıyı dinlemeyin” diye bitiyor.', 'Yerde bir parmak deniz suyu var, suda ay ışığı gibi bir parıltı.', 'Sofra kurulmuş, tabaklar dolu, kimse yok.', 'Halatlar kesilmemiş, çözülmüş.', 'Duvarda içeriden çakılmış tahtalar var.', 'Bir pusula durmadan dönüyor.'],
  isgal: ['Boş; yerde kanca ve kopmuş halat parçaları var.', 'Sandıklar kırılmış, işe yaramayanlar yere saçılmış.', 'Kapıya bıçakla kurukafa kazınmış.', 'Rom şişeleri ve yarım yenmiş peksimet.', 'Tahtalarda taze balta izleri var.'],
  ad: (Z, R) => `${sec2(R, ['Fırtına Kuşu', 'Tuzlu Gelin', 'Gümüş Martı', 'Kızıl Dalga', 'Yedi Rüzgâr', 'Kör Yunus', 'Gece Feneri', 'Son Liman', 'Kara Pusula', 'Uzun Yol'])}`,
  bahce(Z, K) { K.agac = []; const L = Z.liman ? K.odalar[0].hucre.filter(([x, y]) => x < 9 && y > Z.qy) : K.odalar[0].hucre.filter(([x]) => x > Z.bx + 7); Z.baslangic = { hucre: L.sort((a, b) => (Z.liman ? a[0] - b[0] : Math.abs(a[0] - Z.bx - Z.bw / 2) - Math.abs(b[0] - Z.bx - Z.bw / 2))) }; }, // oyuncular rıhtımda ya da güvertede başlar
  zemin(g, K, P, R, leke) {
    const Z = K.zem, T = Z.tekne, W = Z.W, H = Z.H;
    if (K.kat < 0) { g.fillStyle = '#0d1a22'; g.fillRect(0, 0, W * P, H * P); leke(W * H * 0.5, () => `rgba(${R() < 0.5 ? '40,80,96' : '0,0,0'},${0.06 + R() * 0.12})`, 0.4, 1.4); }
    else { mxSu(g, P, R, W, H, Z.liman); if (Z.liman) { const y = Z.qy * P; g.fillStyle = '#7c6d54'; g.fillRect(0, y, W * P, H * P - y); leke(W * (H - Z.qy) * 2.4, () => `rgba(${R() < 0.5 ? '148,130,100' : '78,66,48'},${0.1 + R() * 0.16})`, 0.08, 0.35, 0, y, W * P, H * P - y); for (let i = 0; i < W * (H - Z.qy) * 5; i++) { const v = 105 + R() * 50; g.fillStyle = `rgba(${v},${v - 8},${v - 22},.7)`; g.beginPath(); g.ellipse(R() * W * P, y + R() * (H * P - y), P * (0.04 + R() * 0.08), P * (0.03 + R() * 0.05), R() * 3, 0, 7); g.fill(); } /* rıhtımın suya inen yüzü */ g.fillStyle = '#2c2822'; g.fillRect(0, y - P * 0.34, W * P, P * 0.4); for (let x = 0.4; x < W; x += 1.7) { g.fillStyle = '#4a3219'; g.fillRect(x * P, y - P * 0.42, P * 0.26, P * 0.5); g.fillStyle = 'rgba(255,230,190,.2)'; g.fillRect(x * P, y - P * 0.42, P * 0.07, P * 0.5); } } }
    /* köpük, gövde ve kuşaklar */
    if (K.kat === 0) { g.save(); g.filter = `blur(${Math.max(1, P * 0.16)}px)`; g.strokeStyle = 'rgba(225,244,246,.5)'; g.lineWidth = P * 0.42; g.beginPath(); mxGovdeYol(g, T, P, 0.85); g.stroke(); g.restore(); if (!Z.liman) { g.strokeStyle = 'rgba(225,244,246,.35)'; g.lineWidth = P * 0.12; [1.3, 2.1].forEach(q => [-1, 1].forEach(s => { g.beginPath(); g.moveTo((T.x0 - 0.6) * P, (T.y0 + T.w / 2 + s * T.w * 0.3) * P); g.quadraticCurveTo((T.x0 - 3) * P, (T.y0 + T.w / 2 + s * (T.w * 0.3 + q * 0.6)) * P, (T.x0 - 6) * P, (T.y0 + T.w / 2 + s * (T.w * 0.35 + q * 1.3)) * P); g.stroke(); })); } }
    g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = P * 0.6; g.shadowOffsetY = P * 0.3; g.fillStyle = '#2b1a0d'; g.beginPath(); mxGovdeYol(g, T, P, 0.62); g.fill(); g.restore(); [[0.5, '#6b4527'], [0.36, '#3a2311'], [0.26, '#7d5330'], [0.12, '#4a2e17']].forEach(([p, r]) => { g.fillStyle = r; g.beginPath(); mxGovdeYol(g, T, P, p); g.fill(); });
    if (K.kat === 0) { /* burundaki kırpık kareler de tahta görünsün */ g.save(); g.beginPath(); mxGovdeYol(g, T, P, 0.12); g.clip(); for (let y = T.y0; y < T.y0 + T.w; y += 1 / 3) { const v = (R() - 0.5) * 18; g.fillStyle = `rgb(${Math.round(138 + v)},${Math.round(98 + v)},${Math.round(60 + v)})`; g.fillRect(T.xb * P, y * P, (T.bl + 1) * P, P / 3 + 0.6); g.fillStyle = 'rgba(32,16,5,.5)'; g.fillRect(T.xb * P, y * P, (T.bl + 1) * P, Math.max(1, P * 0.028)); } g.restore(); const cy = T.y0 + T.w / 2, x = T.xb + T.bl; g.lineCap = 'round'; [['#1c0f06', 0.34], ['#7d5330', 0.2], ['#a77748', 0.07]].forEach(([r, k]) => { g.strokeStyle = r; g.lineWidth = P * k; g.beginPath(); g.moveTo((x - 0.6) * P, cy * P); g.lineTo((x + 3.2) * P, cy * P); g.stroke(); }); g.lineCap = 'butt'; }
  },
  ust(g, K, P, R) { // küpeşte ve borda iskelesi
    if (K.kat !== 0) return; const Z = K.zem, T = Z.tekne; g.save(); [['#1b0f06', 0.26], ['#8a5c34', 0.16], ['#b98754', 0.05]].forEach(([r, k]) => { g.strokeStyle = r; g.lineWidth = P * k; g.beginPath(); mxGovdeYol(g, T, P, 0.12); g.stroke(); }); g.restore();
    for (let x = T.x0 + 5; x < T.xb; x += 1.5) [T.y0 - 0.12, T.y0 + T.w + 0.12].forEach(y => { g.fillStyle = '#1b0f06'; g.fillRect((x - 0.12) * P, (y - 0.17) * P, P * 0.24, P * 0.34); g.fillStyle = '#a77748'; g.fillRect((x - 0.08) * P, (y - 0.13) * P, P * 0.16, P * 0.26); });
    if (Z.liman) { const X = (Z.borda + 0.08) * P, Y = (Z.qy - 1.45) * P, w = 1.84 * P, h = 1.9 * P; g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = P * 0.3; g.shadowOffsetY = P * 0.12; g.fillStyle = '#5b3b20'; g.fillRect(X, Y, w, h); g.restore(); for (let q = 0; q < h - 1; q += P * 0.27) { const v = (R() - 0.5) * 24; g.fillStyle = `rgb(${Math.round(150 + v)},${Math.round(108 + v)},${Math.round(66 + v)})`; g.fillRect(X, Y + q, w, P * 0.24); } g.fillStyle = '#3a2412'; g.fillRect(X, Y, P * 0.1, h); g.fillRect(X + w - P * 0.1, Y, P * 0.1, h); }
  },
  kisi(Z, y) { const k = mxKon(Z, y), n = { kucuk: 0, orta: 1, buyuk: 2 }[Z.boy] || 0, A = Z.katlar.find(q => q.kat === -1), B = Z.katlar.find(q => q.kat === -2), h = k(Z, 'kaptan', 'gemi kaptanı'), Y = ['tüccar', 'bilgin', 'elçi', 'kaçakçı', 'gezgin ozan', 'rahip', 'paralı asker', 'kumarbaz']; if (h) Z.sahip = h.ad; k(Z, 'guverte', 'gemici', 3 + 2 * n); k(A, 'kuzine', 'aşçı'); k(A, 'tayfa', 'gemici', 1 + n); if (A) A.odalar.forEach((o, i) => { if (o.t === 'kamara' && Y.length && y.R() < 0.55) y.kisi(A, i, y.yer(A, i), Y.splice(Math.floor(y.R() * Y.length), 1)[0]); }); if (n) k(B, 'gambar', 'gemici'); k(Z, 'rihtim', 'liman işçisi', 2 + n); k(Z, 'rihtim', 'balıkçı'); k(Z, 'rihtim', 'muhafız'); k(Z, 'ldaire', 'vergi memuru'); k(Z, 'ldaire', 'kâtip'); k(Z, 'gdepo', 'liman işçisi', 1 + n); },
};

/* ------------------------------------------------------------ büyücü kulesi */
function mxKule(S, tohum) {
  const R = znRastgele(tohum), n = mxN(S), d = [7, 9, 11][n], r = d / 2, bx = 7, by = 6, kat = +S.bkuleKat || 5, or = (d - 1) / 2, cx = bx + or, cy = by + or, Z = { bina: 'bkule', durum: S.durum, W: d + 14, H: d + 15, bx, by, bw: d, bh: d, tohum, kat: 0, katAd: 'Giriş katı', alti: false };
  const C = []; for (let y = by; y < by + d; y++) for (let x = bx; x < bx + d; x++) if (Math.hypot(x - cx, y - cy) <= r - 0.3) C.push([x, y]);
  const oda = t => ({ t, x: bx, y: by, w: d, h: d, hucre: C, yuv: 1, daire: 1 }), mer = i => (i % 2 ? { u: [bx + d - 1, cy], k: [bx + d - 2, cy], on: [bx + d - 3, cy], yon: 1 } : { u: [bx, cy], k: [bx + 1, cy], on: [bx + 2, cy], yon: 3 });
  /* on altı kenarlı duvar; kapı alttaki düz kenarda */
  const duvar = (K, kapi, cam) => { K.duvar = []; K.cam = []; K.pencere = []; const u = r * Math.tan(Math.PI / 16), ox = bx + r, oy = by + r, v = (i, s) => { const a = i * Math.PI / 8, c = Math.cos(a), q = Math.sin(a); return [ox + c * r - q * s, oy + q * r + c * s].map(z => Math.round(z * 1000) / 1000); }, ek = (L, i, a, b, t) => L.push([...v(i, a), ...v(i, b), t]);
    for (let i = 0; i < 16; i++) { if (kapi && i === 4) { ek(K.duvar, i, -u, -0.5, 'dis'); ek(K.duvar, i, 0.5, u, 'dis'); } else if (cam.includes(i)) { ek(K.duvar, i, -u, -0.55, 'dis'); ek(K.cam, i, -0.55, 0.55, 'p'); ek(K.duvar, i, 0.55, u, 'dis'); } else ek(K.duvar, i, -u, u, 'dis'); } };
  const kur = (K, o, kapi, cam) => { const rz = new Set(); klRez(rz, K.merdiven); mkKatKur(Z, K, [o], R, rz); duvar(K, kapi, cam); };
  /* odalar: altta karşılama, tepede gözlem odası, hemen altında büyücünün odası; aradakiler karışık */
  let ORT = ['cirak', 'tilsim', 'sera', 'golem', 'aynao', 'yemek']; for (let i = ORT.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ORT[i], ORT[j]] = [ORT[j], ORT[i]]; } const T0 = ['kutup', 'lab', 'cagirma'].concat(ORT), ara = kat - (kat > 3 ? 3 : 2), SEC = T0.slice(0, ara); for (let i = SEC.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [SEC[i], SEC[j]] = [SEC[j], SEC[i]]; } const T = ['kgiris', ...SEC, ...(kat > 3 ? ['buyucuo'] : []), kat > 3 ? 'gozlem' : 'buyucuo'];
  Z.kapilar = [[cx, by + d - 1, 0, 1]]; Z.disKapi = [cx, by + d - 1]; Z.merdiven = [Object.assign({ yukari: true }, mer(0))]; let mb = null; if (S.bodrum === 'var') { mb = { u: [cx, by], k: [cx, by + 1], on: [cx, by + 2], yon: 0 }; Z.merdiven.push(Object.assign({ asagi: true }, mb)); }
  kur(Z, oda(T[0]), true, [10, 14]); Z.katlar = [Z];
  for (let i = 1; i < kat; i++) { const U = mxKat(Z, i, i === kat - 1 ? `${i}. kat (tepe)` : `${i}. kat`, [Object.assign({ asagi: true }, mer(i - 1))]); if (i < kat - 1) U.merdiven.push(Object.assign({ yukari: true }, mer(i))); kur(U, oda(T[i]), false, !MK_ODA[T[i]].p ? [] : i === kat - 1 ? [2, 4, 6, 10, 12, 14] : [[2, 10, 14], [6, 10, 12], [4, 10, 14]][i % 3]); Z.katlar.push(U); }
  if (mb) { const D = mxKat(Z, -1, 'Bodrum', [Object.assign({ yukari: true }, mb)]); kur(D, oda('kafesm'), false, []); Z.katlar.push(D); }
  Z.catilar = [['kulah', bx - 0.3, by - 0.3, d + 0.6, d + 0.6]]; return klBitir(Z);
}
MK_EK.bkule = {
  uret: mxKule, tas: 2, bas: ['buyucuo'], cati: ['arduvaz', 'kiremit'],
  cete: [{ ad: 'Başıboş büyüler', L: ['Imp', 'Quasit', 'Animated Armor', 'Animated Flying Sword', 'Gargoyle', 'Fire Elemental', 'Air Elemental', 'Stone Golem', 'Hell Hound', 'Mimic', 'Gelatinous Cube'] }, { ad: 'Kara büyücüler', L: ['Cultist', 'Cultist Fanatic', 'Acolyte', 'Imp', 'Quasit', 'Skeleton', 'Zombie', 'Mage', 'Shadow'] }],
  ad: (Z, R) => `${sec2(R, ['Gümüş Göz', 'Kırık Asa', 'Mavi Alev', 'Yedinci Yıldız', 'Eğri Ay', 'Sessiz Kuzgun', 'Mor Sis', 'Bin Basamak', 'Kum Saati'])} Kulesi`,
  bahceEk(Z, koy, on, arka) { koy('kristal', arka); koy('mantar', arka); koy('mantar', on); koy('buyukkaya', arka); koy('heykel', on); },
  kisi(Z, y) { const T = Z.katlar.flatMap(K => K.odalar.map((o, i) => [K, i, o.t])), bul = t => T.find(q => q[2] === t), k = (t, m) => { const q = bul(t); return q && y.kisi(q[0], q[1], y.yer(q[0], q[1]), m); }, h = k('buyucuo', 'büyücü') || k('gozlem', 'büyücü'); if (h) Z.sahip = h.ad; k('kgiris', 'hizmetçi'); k('kgiris', 'tüccar'); k('kutup', 'kütüphaneci'); k('lab', 'simyacı'); const c = k('cirak', 'büyücü çırağı') || k('lab', 'büyücü çırağı') || k('kutup', 'büyücü çırağı'); if (c) c.yas = 'genç'; k('yemek', 'aşçı'); k('sera', 'şifacı'); k('gozlem', 'bilgin'); },
};
