/* Kitap yapıcı: hazır kitaplar ve hazır sayfa düzenleri. Ölçüler 600 × 840 sayfaya göredir; başka boyda oranla taşınır. */
'use strict';

const KS_KREM = '#eadbb7', KS_MUREKKEP = '#2b2118', KS_ALTIN = '#a8843f', KS_SOLUK = '#7b6338';
const ksY = (m, x, y, w, h, b, s) => Object.assign({ t: 'yazi', m, x, y, w, h, b, f: 'georgia', r: KS_MUREKKEP, sa: 1.5 }, s);
const ksS = (tur, x, y, w, h, r, s) => Object.assign({ t: 'sekil', s: tur, x, y, w, h, r }, s);
const ksP = (ad, og, s) => Object.assign({ ad, zemin: KS_KREM, doku: 'parsomen', og }, s);

/* tek sayfalık düzenler: boş sayfaya konur ya da yeni sayfa olur */
const KS_SAYFA = {
  bolum: ['Bölüm başı', () => ksP('Bölüm başlığı', [
    ksS('ayrac', 150, 92, 300, 30, KS_ALTIN),
    ksY('BİRİNCİ BÖLÜM', 60, 136, 480, 30, 15, { hz: 'orta', r: KS_SOLUK }),
    ksY('Bölümün adı', 60, 172, 480, 60, 36, { hz: 'orta', kal: true, f: 'palatino', sa: 1.2 }),
    ksY('Bölümün ilk paragrafını buraya yazın. İlk harf büyük ve süslü başlar. Yazı kutuya sığmazsa sağ paneldeki düğme devamını sonraki sayfalara aktarır.', 60, 270, 480, 500, 18, { hz: 'yasla', ilk: true, sa: 1.55 }),
  ])],
  metin: ['Düz yazı', () => ksP('', [ksY('Metninizi buraya yazın.', 60, 60, 480, 710, 18, { hz: 'yasla', sa: 1.55 })])],
  sutun: ['İki sütun', () => ksP('', [
    ksY('Başlık', 50, 50, 500, 46, 28, { kal: true, f: 'palatino', sa: 1.2 }), ksS('cizgi', 50, 102, 500, 2, KS_ALTIN),
    ksY('Sol sütunun metni.', 50, 124, 238, 650, 16, { hz: 'yasla' }), ksY('Sağ sütunun metni.', 312, 124, 238, 650, 16, { hz: 'yasla' }),
  ])],
  resim: ['Resim ve yazı', () => ksP('', [
    { t: 'gorsel', g: '', x: 60, y: 60, w: 480, h: 330, kk: 3, kr: KS_ALTIN, yr: 4 },
    ksY('Resmin adı', 60, 402, 480, 28, 14, { hz: 'orta', ita: true, r: KS_SOLUK }),
    ksY('Resmin altındaki yazı.', 60, 448, 480, 330, 18, { hz: 'yasla' }),
  ])],
  yaratik: ['Yaratık kaydı', () => ksP('Yaratık kaydı', [
    ksY('Yaratığın adı', 50, 48, 500, 50, 32, { kal: true, f: 'palatino', r: '#7a2417', sa: 1.2 }), ksS('cizgi', 50, 102, 500, 3, '#7a2417'),
    { t: 'gorsel', g: '', x: 50, y: 126, w: 230, h: 260, kk: 2, kr: KS_ALTIN, yr: 4 },
    ksY('GÖRÜLDÜĞÜ YER\nEski maden, kuzey tüneli\n\nZAYIF YANI\nIşıktan kaçıyor\n\nTEHLİKESİ\nSürüyle saldırıyor', 304, 126, 246, 260, 16, { sa: 1.45 }),
    ksY('Alışkanlıkları', 50, 412, 500, 34, 21, { kal: true, f: 'palatino' }),
    ksY('Bu yaratık hakkında öğrendiklerinizi buraya yazın: nasıl avlanır, neden korkar, ne sesler çıkarır?', 50, 452, 500, 320, 17, { hz: 'yasla' }),
  ])],
  not: ['Çizgili not', () => ksP('Notlar', [ksY('Notlar', 50, 26, 500, 40, 28, { f: 'elyazi', sa: 1.4 }), ksY('Buraya el yazısıyla not düşün.', 50, 98, 500, 704, 17, { f: 'elyazi', sa: 32 / 17 })], { zemin: '#f1eee5', doku: 'cizgili' })],
};

const ksKapak = (ust, ad, alt, zemin) => ksP('Kapak', [
  ksS('dikdortgen', 28, 28, 544, 784, '#000000', { bos: true, kk: 2, kr: '#c9a860', yr: 6 }),
  ksS('kose', 42, 42, 96, 96, '#c9a860'), ksS('kose', 462, 42, 96, 96, '#c9a860', { don: 90 }), ksS('kose', 462, 702, 96, 96, '#c9a860', { don: 180 }), ksS('kose', 42, 702, 96, 96, '#c9a860', { don: -90 }),
  ksY(ust, 90, 170, 420, 30, 15, { hz: 'orta', r: '#c9a860' }),
  ksY(ad, 70, 216, 460, 170, 46, { hz: 'orta', dk: 'orta', kal: true, f: 'palatino', r: '#f3e2b9', sa: 1.15 }),
  ksS('ayrac', 150, 408, 300, 30, '#c9a860'),
  ksY(alt, 90, 462, 420, 90, 20, { hz: 'orta', ita: true, r: '#d8c594', sa: 1.4 }),
], { zemin, doku: 'deri' });
const ksUst = no => [ksS('cizgi', 60, 786, 480, 1, KS_ALTIN), ksY(String(no), 270, 794, 60, 24, 13, { hz: 'orta', r: KS_SOLUK })];

/* bütün kitap */
const KS_KITAP = {
  bos: ['Boş kitap', 'Tek boş sayfayla başla', () => ({ ad: '', sayfalar: [ksP('', [])] })],
  ornek: ['Örnek kitap', 'Kapak, içindekiler, bölüm, yaratık kaydı ve notlar', () => {
    const bol = KS_SAYFA.bolum[1](), yar = KS_SAYFA.yaratik[1](), not = KS_SAYFA.not[1]();
    bol.og[1].m = 'BİRİNCİ BÖLÜM'; bol.og[2].m = 'Tünelin ağzı'; bol.ad = 'Tünelin ağzı';
    bol.og[3].m = 'Köylüler madenden söz ederken hep fısıldıyordu. Üç gece önce kuyudan gelen suyun rengi değişmiş, ardından fenerler tek tek sönmüştü.\n\nSabah olunca ip merdiveni kontrol ettik. Basamaklarda taze çizikler vardı; ama aşağıdan yukarı değil, yukarıdan aşağı doğru. Biri ya da bir şey, bizden önce inmişti.\n\nBu satırları inmeden önce yazıyorum. Defteri bulan olursa, ikinci kattaki kapıyı açmasın.'; bol.og[3].h = 490; bol.og.push(...ksUst(3));
    yar.ad = 'Mağara gölgesi'; yar.og[0].m = 'Mağara gölgesi'; yar.og.push(...ksUst(4));
    return { ad: 'Madenin Günlüğü', yazar: 'Adsız bir gezgin', sayfalar: [
      ksKapak('BİR GEZGİNİN KAYITLARI', 'Madenin\nGünlüğü', 'Bulana: lütfen yerine geri koyun.', '#3b1f17'),
      ksP('İçindekiler', [ksY('İçindekiler', 60, 76, 480, 52, 34, { kal: true, f: 'palatino', hz: 'orta', sa: 1.2 }), ksS('ayrac', 150, 138, 300, 30, KS_ALTIN), ksY('Tünelin ağzı', 70, 220, 400, 34, 20), ksY('3', 480, 220, 50, 34, 20, { hz: 'sag' }), ksY('Mağara gölgesi', 70, 268, 400, 34, 20), ksY('4', 480, 268, 50, 34, 20, { hz: 'sag' }), ksY('Notlar', 70, 316, 400, 34, 20), ksY('5', 480, 316, 50, 34, 20, { hz: 'sag' }), ...ksUst(2)]),
      bol, yar, not] };
  }],
  mektup: ['Mühürlü mektup', 'Tek sayfa, el yazısı ve mum mühür', () => ({ ad: 'Mühürlü mektup', sayfalar: [ksP('', [
    ksY('Eski dostum,', 76, 96, 440, 44, 22, { f: 'elyazi' }),
    ksY('Bu mektup eline ulaştıysa vaktim daralmış demektir. Sana anlattığım kapıyı buldular. Anahtarın yarısı hâlâ bende, diğer yarısını nerede sakladığımı yalnızca sen bilirsin.\n\nAyın ilk gecesi eski köprüde ol. Yalnız gel ve kimseye güvenme.', 76, 158, 448, 400, 19, { f: 'elyazi', sa: 1.75 }),
    ksY('R.', 330, 580, 180, 70, 38, { f: 'imza', hz: 'sag' }), ksS('muhur', 78, 650, 120, 120, '#8f1f1b'),
  ], { zemin: '#e3cf9f', doku: 'eski' })] })],
  ilan: ['Görev ilanı', 'Panoya asılan aranıyor ilanı', () => ({ ad: 'Aranıyor', sayfalar: [ksP('', [
    ksY('ARANIYOR', 50, 62, 500, 100, 78, { hz: 'orta', f: 'afis', r: '#4a1d12', sa: 1.1 }), ksS('cizgi', 60, 172, 480, 4, '#4a1d12'), ksY('ÖLÜ YA DA DİRİ', 60, 186, 480, 36, 22, { hz: 'orta', kal: true, r: '#4a1d12' }),
    { t: 'gorsel', g: '', x: 150, y: 240, w: 300, h: 300, kk: 5, kr: '#4a1d12', sep: 70 },
    ksY('“Tek Göz” Harn', 60, 558, 480, 46, 32, { hz: 'orta', kal: true, f: 'palatino', sa: 1.2 }), ksY('Kervan soygunu ve kundakçılık', 60, 606, 480, 32, 18, { hz: 'orta', ita: true }),
    ksS('cizgi', 60, 654, 480, 4, '#4a1d12'), ksY('ÖDÜL: 200 ALTIN', 60, 672, 480, 56, 38, { hz: 'orta', kal: true, r: '#4a1d12', sa: 1.2 }), ksY('Muhafız komutanına başvurun', 60, 736, 480, 30, 16, { hz: 'orta' }),
  ], { zemin: '#d9bd86', doku: 'eski' })] })],
  gunluk: ['Boş günlük', 'Kapak ve altı çizgili sayfa', () => ({ ad: 'Günlük', sayfalar: [ksKapak('', 'Günlük', 'Sahibinin adı', '#1d3330'), ...Array.from({ length: 6 }, () => { const p = KS_SAYFA.not[1](); p.ad = ''; p.og[0].m = 'Tarih:'; p.og[0].b = 18; p.og[1].m = ''; return p; })] })],
};
/* 600 × 840 ölçüsünü kitabın boyuna taşır */
function ksOlcekle(p, w, h) {
  const a = w / 600, b = h / 840, c = Math.min(a, b); if (a === 1 && b === 1) return p;
  p.og.forEach(o => { const kare = o.s === 'kose' || o.s === 'muhur', ow = o.w, oh = o.h; o.w = ow * (kare ? c : a); o.h = oh * (kare ? c : b); o.x = (o.x + ow / 2) * a - o.w / 2; o.y = (o.y + oh / 2) * b - o.h / 2; if (o.b) o.b = Math.round(o.b * c); });
  return p;
}
