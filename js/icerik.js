/* Kendi içeriğin: kendi büyülerin, eşyaların, silahların (iki sayfada) ve rastgele tabloların (DM).
   - DM'inkiler dm.ozel = { b, e, t, paylas } içinde; oturumda oyunculara gönderilir.
   - Oyuncununkiler tarayıcıda (IC_ANAHTAR); karakterin kullandıkları ch.ozelIcerik ile karakterle birlikte gider, böylece DM'de de çalışır.
   Kayıtlar sitenin kendi listelerine (BUYULER, ESYA_KATALOG, SILAHLAR) eklenir; hazır bir kaydın yerine geçemez. */
'use strict';

const IC_ANAHTAR = 'dnd5e-icerik-v1';
const IC_DM = typeof dm !== 'undefined';
const IC = { kendi: { b: [], e: [] }, dmden: { b: [], e: [] }, b: new Map(), e: new Map(), gorulen: new WeakSet(), sekme: 'b', duzen: null, sonuc: {} };
const IC_YET = [['STR', 'Güç', 'GÜÇ'], ['DEX', 'Çeviklik', 'ÇEV'], ['CON', 'Dayanıklılık', 'DAY'], ['INT', 'Zekâ', 'ZEK'], ['WIS', 'Bilgelik', 'BİL'], ['CHA', 'Karizma', 'KAR']];
const IC_HASAR = ['ateş', 'soğuk', 'yıldırım', 'gök gürültüsü', 'asit', 'zehir', 'nekrotik', 'ışıma', 'psişik', 'güç', 'kesme', 'delme', 'ezme'];
const IC_DURUM = [['', '— yok —'], ['felç olur', 'Felçli'], ['korkar', 'Korkmuş'], ['büyülenir', 'Büyülenmiş'], ['yere düşer', 'Yerde'], ['kör olur', 'Kör'], ['sağır olur', 'Sağır'], ['sersemler', 'Sersemlemiş'], ['bilinçsiz kalır', 'Bilinçsiz'], ['zehirlenir', 'Zehirlenmiş'], ['kısıtlanır', 'Kısıtlanmış']];
const IC_SINIF = [['B', 'Ozan'], ['C', 'Ruhban'], ['D', 'Druid'], ['P', 'Paladin'], ['R', 'Korucu'], ['S', 'Efsuncu'], ['K', 'Warlock'], ['W', 'Büyücü']];
const IC_OZL = Object.keys(OZELLIK_AD).filter(k => k !== 'versatile');
const icAdS = a => String(a || '').trim().toLocaleLowerCase('tr-TR');
/* hazır adlar: üstlerine yazılamaz */
const IC_HAZIR = { b: new Set(Object.keys(BUYU_BUL).map(icAdS)), e: new Set([...(typeof ESYA14 !== 'undefined' ? ESYA14 : ESYA_KATALOG), ...(typeof ESYA24 !== 'undefined' ? ESYA24 : []), ...ZIRHLAR].map(x => icAdS(x.ad)).concat(SILAHLAR.flatMap(w => [icAdS(w.ad), icAdS(w.id)]), ['kalkan'])) };

/* ------------------------------------------------------------ temizlik: dosyadan ya da oturumdan gelen kayıt da buradan geçer */
const icMetin = (v, n) => String(v ?? '').replace(/[<>]/g, m => (m === '<' ? '‹' : '›')).replace(/"/g, '”').slice(0, n).trim();
const icSec = (v, L, d) => (L.includes(v) ? v : d);
const icZar = v => { const z = String(v || '').replace(/\s+/g, '').toLowerCase().replace(/^d/, '1d').replace('−', '-'); return /^\d{1,2}d\d{1,3}([+-]\d{1,3})?$/.test(z) ? z : ''; };
function icTemizB(x) {
  if (!x || typeof x !== 'object') return null; const ad = icMetin(x.ad, 60); if (!ad || IC_HAZIR.b.has(icAdS(ad))) return null;
  return { ad, sv: Math.max(0, Math.min(9, parseInt(x.sv) || 0)), okul: icSec(x.okul, Object.keys(OKUL_AD), 'Ev'), sn: IC_SINIF.map(s => s[0]).filter(h => String(x.sn || '').includes(h)).join('') || 'W', rit: !!x.rit, kons: !!x.kons,
    y: icMetin(x.y, 40) || '1 eylem', m: icMetin(x.m, 60) || '60 ft', bi: icMetin(x.bi, 80) || 'V, S', su: icMetin(x.su, 60) || (x.kons ? 'Konsantrasyon, 1 dakika' : 'Anlık'),
    tip: icSec(x.tip, ['yok', 'atak', 'kurtarma', 'sifa'], 'yok'), yet: icSec(x.yet, IC_YET.map(z => z[0]), 'DEX'), zar: icZar(x.zar), tur: icSec(x.tur, IC_HASAR, 'ateş'), yari: x.yari !== false, dz: icSec(x.dz, IC_DURUM.map(z => z[0]), ''), yuk: icZar(x.yuk), metin: icMetin(x.metin, 1500) };
}
const IC_TUR = [['esya', 'Genel eşya'], ['silah', 'Silah'], ['zirh', 'Zırh'], ['kalkan', 'Kalkan'], ['taki', 'Takı / büyülü eşya'], ['iksir', 'İksir / içecek'], ['firlat', 'Fırlatılan şişe, bomba…'], ['sarf', 'Kullandıkça azalan']];
const icSayi = (v, a, b, d) => { const n = parseInt(String(v ?? '').replace('−', '-')); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : d; };
/* çoklu seçim: "stealth perception" ya da "hepsi" */
const icCok = (v, L) => { const S = String(v || '').split(' '), y = L.filter(k => S.includes(k)); return S.includes('hepsi') || y.length === L.length ? 'hepsi' : y.join(' '); };
const icCokVar = (v, k) => { const S = String(v || '').split(' '); return S.includes('hepsi') || S.includes(k); };
/* avantaj ve direnç: kuşanılan her türde ve iksirde olabilir. dir anahtarında boşluk yerine _ durur */
const IC_AVN = [['zehir', 'Zehre karşı kurtarma'], ['buyu', 'Büyülere karşı kurtarma'], ['korku', 'Korkuya karşı kurtarma'], ['buyulenme', 'Büyülenmeye karşı kurtarma'], ['ini', 'İnisiyatif']];
const IC_DIR = IC_HASAR.map(h => [h.replace(/ /g, '_'), h]);
const IC_ETKI = [['avB', () => Object.keys(BECERILER)], ['avK', () => IC_YET.map(z => z[0])], ['avN', () => IC_AVN.map(z => z[0])], ['dir', () => IC_DIR.map(z => z[0])]];
function icEtkiAl(o, x) { IC_ETKI.forEach(([k, L]) => { const v = icCok(x[k], L()); if (v) o[k] = v; }); return o; }
const icEtkiVar = o => IC_ETKI.some(([k]) => o[k]);
function icEtkiYazi(x) {
  const av = [...(x.avB ? [x.avB === 'hepsi' ? 'tüm beceriler' : x.avB.split(' ').map(b => BECERILER[b].ad).join(', ')] : []), ...(x.avK ? [x.avK === 'hepsi' ? 'tüm kurtarmalar' : IC_YET.filter(([y]) => icCokVar(x.avK, y)).map(z => z[2]).join(', ') + ' kurtarması'] : []), ...IC_AVN.filter(([k]) => icCokVar(x.avN, k)).map(([, a]) => a.toLocaleLowerCase('tr-TR'))];
  return [av.length ? 'avantaj: ' + av.join(', ') : '', x.dir ? (x.dir === 'hepsi' ? 'her hasara' : IC_DIR.filter(([k]) => icCokVar(x.dir, k)).map(z => z[1]).join(', ')) + ' direnci' : ''].filter(Boolean).join(' · ');
}
/* takının takılıyken, iksirin içince verdiği bonuslar */
function icBonusAl(o, x) { o.yet = {}; IC_YET.forEach(([k]) => { const n = icSayi((x.yet || {})[k], -10, 20, 0); if (n) o.yet[k] = n; }); IC_TAKI.forEach(([k, , a, b]) => { const n = icSayi(x[k], a, b, 0); if (n) o[k] = n; }); const s = icCok(x.bec, Object.keys(BECERILER)), n = icSayi(x.becN, -20, 20, 0), kr = icCok(x.krtY || 'hepsi', IC_YET.map(z => z[0])); if (s && n) Object.assign(o, { bec: s, becN: n }); if (o.krt && kr && kr !== 'hepsi') o.krtY = kr; const sb = {}; IC_YET.forEach(([k]) => { const m = icSayi((x.sab || {})[k], 0, 30, 0); if (m) sb[k] = m; }); if (Object.keys(sb).length) o.sab = sb; return icEtkiAl(o, x); }
const icBonusVar = o => !!(Object.keys(o.yet || {}).length || o.sab || icEtkiVar(o) || o.bec || IC_TAKI.some(([k]) => o[k]));
const icBonusYazi = x => [...IC_YET.filter(([k]) => (x.sab || {})[k]).map(([k, , a]) => `${a} en az ${x.sab[k]}`), ...IC_YET.filter(([k]) => (x.yet || {})[k]).map(([k, , a]) => `${a} ${icArti(x.yet[k])}`), ...IC_TAKI.filter(([k]) => x[k]).map(([k, a]) => `${k !== 'krt' ? a : x.krtY ? IC_YET.filter(([y]) => icCokVar(x.krtY, y)).map(z => z[2]).join(', ') + ' kurtarması' : 'tüm kurtarmalar'} ${icArti(x[k])}`), ...(x.bec ? [`${x.bec === 'hepsi' ? 'tüm beceriler' : x.bec.split(' ').map(b => BECERILER[b].ad).join(', ')} ${icArti(x.becN)}`] : []), ...(icEtkiVar(x) ? [icEtkiYazi(x)] : [])].join(', ');
const IC_SURE = [['10', '1 dakika (10 tur)'], ['100', '10 dakika'], ['600', '1 saat'], ['4800', '8 saat'], ['uzun', 'Uzun dinlenmeye kadar']], icSureYazi = v => (IC_SURE.find(z => z[0] === String(v)) || IC_SURE[2])[1].replace(/ \(.*/, '');
/* içilmiş ve hâlâ süren iksirler (ch.oyun.etkiler içinde iksir: true) */
const iksirL = c => { const L = ((c && c.oyun) || {}).etkiler; return Array.isArray(L) ? L.filter(e => e && e.iksir && e.b).map(e => Object.assign(icBonusAl({}, e.b), { ad: String(e.ad || '') })) : []; };
/* türe özgü alanlar (silah dışı) */
function icTurAlani(o, x) {
  if (IC_KUSAN.includes(o.t)) icKusanAl(o, x);
  if (o.t === 'zirh') Object.assign(o, { zt: icSec(x.zt, ['light', 'medium', 'heavy'], 'light'), zs: icSayi(x.zs, 8, 30, 11), guc: icSayi(x.guc, 0, 30, 0), giz: !!x.giz });
  else if (o.t === 'kalkan') o.art = icSayi(x.art, 0, 5, 0);
  else if (o.t === 'sarf') { const n = icSayi(x.kul, 1, 100, 1); if (n > 1) o.kul = n; }
  else if (o.t === 'iksir') { o.zar = icZar(x.zar); icBonusAl(o, x); if (icBonusVar(o)) o.sure = icSec(String(x.sure), IC_SURE.map(z => z[0]), '600'); }
  else if (o.t === 'firlat') Object.assign(o, { zar: icZar(x.zar) || '1d6', tur: icSec(x.tur, IC_HASAR, 'ateş'), atis: icSayi(x.atis, 5, 300, 20) });
  else if (o.t === 'taki') { icBonusAl(o, x); o.bag = !!x.bag; }
  return o;
}
const IC_TAKI = [['zsN', 'Zırh Sınıfı', -5, 10], ['krt', 'Kurtarma', -10, 10], ['atk', 'Silah saldırısı', -10, 10], ['hsr', 'Silah hasarı', -10, 20], ['byu', 'Büyü saldırısı', -10, 10], ['hiz', 'Hız (ft)', -30, 60]];
/* şarj ve güç: kuşanılan her türde olabilir. yen: 'uzun' | 'kisa' | 'zar' (uzun dinlenmede yenZar kadar) | 'hic' */
const IC_KUSAN = ['silah', 'zirh', 'kalkan', 'taki'];
const IC_YEN = [['uzun', 'Uzun dinlenmede, tümü'], ['kisa', 'Kısa dinlenmede, tümü'], ['zar', 'Uzun dinlenmede, zar kadar'], ['hic', 'Dolmaz']];
const IC_EKO = [['e', 'Eylem'], ['b', 'Bonus eylem'], ['t', 'Tepki'], ['', 'Eylem istemez']];
const icBuyuAd = t => { const a = icAdS(t); return a ? Object.keys(BUYU_BUL).find(k => icAdS(k) === a) || '' : ''; };
/* kuşanılan her tür: şarj, lanet; zırh, kalkan ve silahta avantaj ile direnç (takıda bonuslarla birlikte) */
function icKusanAl(o, x) { icSarjAl(o, x); if (o.t !== 'taki') icEtkiAl(o, x); if (x.lanet) o.lanet = true; }
function icSarjAl(o, x) {
  const n = icSayi(x.sarj, 0, 50, 0); if (!n) return;
  Object.assign(o, { sarj: n, yen: icSec(x.yen, IC_YEN.map(z => z[0]), 'uzun'), sarfi: icSayi(x.sarfi, 1, n, 1), eko: icSec(x.eko, IC_EKO.map(z => z[0]), 'e'), gucAd: icMetin(x.gucAd, 60) });
  if (o.yen === 'zar') o.yenZar = icZar(x.yenZar) || '1d3';
  const b = icMetin(x.buyu, 60); if (b) Object.assign(o, { buyu: icBuyuAd(b) || b, bsv: icSayi(x.bsv, 0, 9, 0), kz: icSayi(x.kz, 0, 30, 0) });
}
const icSarjYazi = x => (x.sarj ? `${x.sarj} şarj (${x.yen === 'zar' ? 'uzun dinlenmede ' + x.yenZar + ' döner' : { uzun: 'uzun dinlenmede dolar', kisa: 'kısa dinlenmede dolar', hic: 'dolmaz' }[x.yen]})${x.gucAd || x.buyu ? ': ' + [x.gucAd, x.buyu].filter(Boolean).join(' · ') : ''}` : '');
const icArti = n => (n > 0 ? '+' : '−') + Math.abs(n);
/* türün tek satırlık özeti */
function icTurYazi(x) { return [icTurYazi0(x), ['silah', 'zirh', 'kalkan'].includes(x.t) ? icEtkiYazi(x) : '', IC_DM && x.lanet ? '🔒 lanetli' : ''].filter(Boolean).join(' · '); }
function icTurYazi0(x) {
  if (x.t === 'silah') return `${x.zar}${x.art ? '+' + x.art : ''} ${x.tur} hasarı${x.ekZ ? ` +${x.ekZ} ${x.ekT}` : ''}`;
  if (x.t === 'zirh') return `${ZIRH_TUR_AD[x.zt]}: ZS ${x.zs}${x.zt === 'light' ? ' + ÇEV' : x.zt === 'medium' ? ' + ÇEV (en çok 2)' : ''}${x.guc ? `, GÜÇ ${x.guc} ister` : ''}${x.giz ? ', Gizlilikte dezavantaj' : ''}`;
  if (x.t === 'kalkan') return `Takılıyken ZS +${2 + (x.art || 0)}`;
  if (x.t === 'iksir') return [x.zar ? `İçince ${x.zar} CP iyileştirir` : '', icBonusVar(x) ? `İçince ${x.sure === 'uzun' ? 'uzun dinlenmeye kadar' : icSureYazi(x.sure)}: ${icBonusYazi(x)}` : ''].filter(Boolean).join(' · ') || 'İçilir, adedi azalır';
  if (x.t === 'firlat') return `${x.atis} ft'e kadar fırlatılır: ${x.zar} ${x.tur} hasarı`;
  if (x.t === 'sarf') return x.kul > 1 ? `Bir tanesi ${x.kul} kullanımlık` : 'Kullandıkça adedi azalır';
  if (x.t === 'taki') return 'Takılıyken ' + (icBonusYazi(x) || (x.sarj ? 'gücünü kullanabilirsin' : 'bonus vermez')) + (x.bag ? ' · bağlanma ister' : '');
  return '';
}
function icTemizE(x) {
  if (!x || typeof x !== 'object') return null; const ad = icMetin(x.ad, 60); if (!ad || IC_HAZIR.e.has(icAdS(ad))) return null; const silah = x.t === 'silah';
  const o = { t: icSec(x.t, IC_TUR.map(z => z[0]), 'esya'), ad, fiyat: icMetin(x.fiyat, 20) || '—', kg: Math.max(0, Math.min(2000, parseFloat(String(x.kg ?? '').replace(',', '.')) || 0)), metin: icMetin(x.metin, 1000) };
  if (silah) Object.assign(o, { kat: icSec(x.kat, ['simple', 'martial'], 'martial'), st: icSec(x.st, ['melee', 'ranged'], 'melee'), zar: icZar(x.zar).replace(/[+-]\d+$/, '') || '1d8', tur: icSec(x.tur, IC_HASAR, 'kesme'), ozl: (Array.isArray(x.ozl) ? x.ozl : []).filter(z => IC_OZL.includes(z)), iki: icZar(x.iki).replace(/[+-]\d+$/, ''), menzil: /^\d{1,4}\/\d{1,4}$/.test(String(x.menzil || '').trim()) ? String(x.menzil).trim() : '', art: icSayi(x.art, 0, 5, 0), baz: icSec(x.baz, SILAHLAR.filter(w => !w.ozel).map(w => w.id), '') }, icZar(x.ekZ) ? { ekZ: icZar(x.ekZ), ekT: icSec(x.ekT, IC_HASAR, 'ateş') } : null), icKusanAl(o, x); else icTurAlani(o, x);
  if (silah && !o.menzil && (o.st === 'ranged' || o.ozl.includes('thrown'))) o.menzil = o.st === 'ranged' ? '80/320' : '20/60';
  return o;
}
const icTemizL = (L, f) => { const g = new Set(); return (Array.isArray(L) ? L : []).slice(0, 200).map(f).filter(x => x && !g.has(icAdS(x.ad)) && g.add(icAdS(x.ad))); };

/* ------------------------------------------------------------ site kayıtlarına çevirme */
const icKisa = k => (IC_YET.find(z => z[0] === k) || IC_YET[1])[2];
/* zar paneli hasarı, kurtarmayı ve durumu bu cümlelerden okur */
function icBuyuMetin(x) {
  const h = x.zar ? `${x.zar} ${x.tur} hasarı` : '', dz = x.dz; let t = '';
  if (x.tip === 'atak') t = `Büyü saldırısı yap${h ? `; isabet ederse ${h} verir` : ''}.`;
  else if (x.tip === 'kurtarma') t = `Hedef ${icKisa(x.yet)} kurtarması yapar${h || dz ? `; başarısızsa ${[h && h + ' alır', dz && dz].filter(Boolean).join(' ve ')}${h ? (x.yari ? ', başarılıysa hasarın yarısını alır' : '') : ''}` : ''}.`;
  else if (x.tip === 'sifa' && x.zar) t = `Bir yaratık ${x.zar} + büyü yeteneği değiştiricin kadar CP kazanır.`;
  else if (h) t = `${h} verir.`;
  return [t, x.metin, x.yuk && x.sv > 0 ? `Yüksek seviye: yuva her seviye arttığında +${x.yuk}.` : ''].filter(Boolean).join(' ');
}
function icUygula() {
  for (let i = BUYULER.length - 1; i >= 0; i--) if (BUYULER[i].ozel) BUYULER.splice(i, 1);
  Object.keys(BUYU_BUL).forEach(a => { if (BUYU_BUL[a].ozel) { delete BUYU_BUL[a]; delete BUYU_DETAY[a]; delete CANTRIP_SALDIRI[a]; if (typeof TP_SIFA !== 'undefined') delete TP_SIFA[a]; } });
  IC.b.forEach(x => {
    const b = { ad: x.ad, seviye: x.sv, okul: x.okul, siniflar: x.sn, ritual: x.rit, kons: x.kons, ozel: true }; BUYULER.push(b); BUYU_BUL[x.ad] = b; BUYU_DETAY[x.ad] = [x.y, x.m, x.bi, x.su, icBuyuMetin(x)];
    if (x.sv === 0 && x.zar && (x.tip === 'atak' || x.tip === 'kurtarma')) CANTRIP_SALDIRI[x.ad] = { tip: x.tip === 'atak' ? 'atak' : x.yet, zar: 'd' + x.zar.split('d')[1].replace(/[+-].*/, ''), tur: x.tur, menzil: x.m };
    if (x.tip === 'sifa' && x.zar && typeof TP_SIFA !== 'undefined') { const [n, d] = x.zar.split(/d|[+-]/).map(Number); TP_SIFA[x.ad] = { n, zar: d, mod: true, max: 1, yukZar: x.yuk ? +x.yuk.split('d')[0] : 0 }; }
  });
  for (let i = ESYA_KATALOG.length - 1; i >= 0; i--) if (ESYA_KATALOG[i].ozel) ESYA_KATALOG.splice(i, 1);
  for (let i = SILAHLAR.length - 1; i >= 0; i--) if (SILAHLAR[i].ozel) { delete SILAH_EK[SILAHLAR[i].id]; delete SILAH_USTALIK[SILAHLAR[i].id]; SILAHLAR.splice(i, 1); }
  for (let i = ZIRHLAR.length - 1; i >= 0; i--) if (ZIRHLAR[i].ozel) { delete ZIRH_EK[ZIRHLAR[i].id]; ZIRHLAR.splice(i, 1); }
  IC.e.forEach(x => {
    if (x.t === 'silah') { const id = 'oz:' + x.ad; SILAHLAR.push({ id, ad: x.ad, kat: x.kat, tur: x.st, zar: x.zar, hasarTuru: x.tur, ozl: [...x.ozl, ...(x.iki ? ['versatile:' + x.iki] : [])], menzil: x.menzil, ozel: true, not: x.metin, art: x.art || 0, baz: x.baz || '', ekZ: x.ekZ || '', ekT: x.ekT || '' }); SILAH_EK[id] = [x.fiyat, x.kg]; SILAH_USTALIK[id] = SILAH_USTALIK[x.baz] || 'sap'; }
    else if (x.t === 'zirh') { const id = 'oz:' + x.ad; ZIRHLAR.push({ id, ad: x.ad, tur: x.zt, zs: x.zs, cevSinir: { light: null, medium: 2, heavy: 0 }[x.zt], guc: x.guc, gizlilikDez: x.giz, ozel: true }); ZIRH_EK[id] = [x.fiyat, x.kg]; }
    else ESYA_KATALOG.push({ ad: x.ad, anahtarlar: [icAdS(x.ad)], fiyat: x.fiyat, agirlik: x.kg, aciklama: [icTurYazi(x) && icTurYazi(x) + '.', icSarjYazi(x) && icSarjYazi(x) + '.', x.metin].filter(Boolean).join(' ') || 'Kendi eşyan.', ozel: true });
  });
}
function icEkle(L) { let d = false; ['b', 'e'].forEach(t => icTemizL(L && L[t], t === 'b' ? icTemizB : icTemizE).forEach(x => { const a = icAdS(x.ad); if (!IC[t].has(a)) { IC[t].set(a, x); d = true; } })); return d; }
/* sıra: kendi kayıtların, DM'in paylaştıkları, karakterlerin yanında gelenler */
function icKur() {
  IC.b.clear(); IC.e.clear(); IC.gorulen = new WeakSet();
  icEkle(IC_DM ? dm.ozel : IC.kendi); if (!IC_DM) icEkle(IC.dmden);
  (IC_DM ? dm.karakterler.map(k => k.ch) : [ch]).forEach(c => { if (c && c.ozelIcerik) { icEkle(c.ozelIcerik); IC.gorulen.add(c.ozelIcerik); } });
  icUygula();
}
{ const _s = surum24; surum24 = function () { const e = SURUM24.k24; const r = _s.apply(this, arguments); if (e !== SURUM24.k24) icUygula(); return r; }; }
/* karakter kendi içeriğini yanında getirir (dosyadan açılan, oturumla gelen) */
/* karakterin yanında getirdiği eşya tanımı, aynı adlı başka bir tanımdan önce gelir (kendi listen ve DM'in listesi hariç) */
const IC_TEMIZ = new WeakMap();
function icUyar(o) {
  if (!Array.isArray(o.e) || !o.e.length) return; let T = IC_TEMIZ.get(o); if (!T) { T = icTemizL(o.e, icTemizE); IC_TEMIZ.set(o, T); }
  let d = false; T.forEach(x => { const a = icAdS(x.ad), v = IC.e.get(a); if (v === x || icSabit(a)) return; if (!v || JSON.stringify(v) !== JSON.stringify(x)) { IC.e.set(a, x); d = true; } }); if (d) icUygula();
}
const icSabit = a => (IC_DM ? (dm.ozel || {}).e || [] : [...IC.kendi.e, ...IC.dmden.e]).some(x => icAdS(x.ad) === a);
{ const _h = hesapla; hesapla = function (c) {
  if (!IC_DM && c === ch && IC.ch !== ch) { IC.ch = ch; icKur(); } // karakter değişti: öncekinin eşya türleri kalmasın
  const o = c && c.ozelIcerik; if (o && typeof o === 'object' && !IC.gorulen.has(o)) { IC.gorulen.add(o); if (icEkle(o)) icUygula(); } if (o && typeof o === 'object') icUyar(o); return _h.apply(this, arguments); }; }
/* karakterin kullandığı kayıtları karakterin içine koy */
function icGom(c) {
  if (!c || (!IC.b.size && !IC.e.size && !c.ozelIcerik)) return; const { ozelIcerik, ...k } = c; const m = icAdS(JSON.stringify(k)); const al = M => [...M.values()].filter(x => m.includes(icAdS(JSON.stringify(x.ad).slice(1, -1)))); const b = al(IC.b), e = al(IC.e);
  if (!b.length && !e.length) { delete c.ozelIcerik; return; } if (JSON.stringify({ b, e }) !== JSON.stringify(c.ozelIcerik)) { c.ozelIcerik = JSON.parse(JSON.stringify({ b, e })); IC.gorulen.add(c.ozelIcerik); }
}
if (!IC_DM) {
  try { const v = JSON.parse(localStorage.getItem(IC_ANAHTAR) || 'null'); if (v) { IC.kendi = { b: icTemizL(v.b, icTemizB), e: icTemizL(v.e, icTemizE) }; const d = v.dm || {}; IC.dmden = { b: icTemizL(d.b, icTemizB), e: icTemizL(d.e, icTemizE) }; } } catch (e) { /* yok */ }
  const _k = kaydet; kaydet = function () { try { icGom(ch); } catch (e) { console.error(e); } return _k.apply(this, arguments); };
}
function icSakla() {
  if (IC_DM) dmKaydet(); else try { localStorage.setItem(IC_ANAHTAR, JSON.stringify({ b: IC.kendi.b, e: IC.kendi.e, dm: IC.dmden })); } catch (e) { alert('Tarayıcı belleği dolu: içerik kaydedilemedi.'); }
  icKur(); if (IC_DM) ciz(); else ciz(true);
}
const icL = t => (IC_DM ? (dm.ozel = dm.ozel || { b: [], e: [], t: [] }) : IC.kendi)[t] || ((IC_DM ? dm.ozel : IC.kendi)[t] = []);

/* ------------------------------------------------------------ oturum: DM → oyuncular */
if (IC_DM) {
  const _t = esDmTik;
  esDmTik = function () {
    const r = _t.apply(this, arguments);
    if (ES.peer && ES.durum === 'acik') {
      const o = dm.ozel || {}; const v = o.paylas === false ? { b: [], e: [] } : { b: o.b || [], e: o.e || [] }; const j = JSON.stringify(v);
      ES.baglantilar.forEach(b => { if (!b.esId || b._ic === j || (b._ic === undefined && !v.b.length && !v.e.length)) return; b._ic = j; esGonder(b.conn, { t: 'icerik', v: JSON.parse(j) }); });
    }
    return r;
  };
} else {
  const _m = esOyuncuMesaj;
  esOyuncuMesaj = function (m) {
    if (!m || m.t !== 'icerik') return _m.apply(this, arguments);
    const v = { b: icTemizL((m.v || {}).b, icTemizB), e: icTemizL((m.v || {}).e, icTemizE) }; if (JSON.stringify(v) === JSON.stringify(IC.dmden)) return; const n = v.b.length + v.e.length; IC.dmden = v; icSakla(); if (n) esBildirimGoster(`📚 DM'in ${n} özel büyü / eşyası listelerine eklendi`);
  };
}

/* ------------------------------------------------------------ rastgele tablolar (DM) */
function icTabloCoz(metin) {
  const L = String(metin || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean); const re = /^(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?\s*[:.)]\s*(.+)$/;
  const M = L.map(x => re.exec(x)); if (L.length && M.every(Boolean)) { const S = M.map(m => { const a = +m[1], b = m[2] ? +m[2] : a; return { a: Math.min(a, b), b: Math.max(a, b), m: m[3] }; }); return { zar: Math.max(...S.map(s => s.b)), S }; }
  return { zar: L.length, S: L.map((m, i) => ({ a: i + 1, b: i + 1, m })) };
}
function icTabloAt(t, derin = 0) {
  const T = icTabloCoz(t.metin); if (!T.zar) return { n: 0, zar: 0, m: 'Tablo boş.' }; const n = zarAt(T.zar); const s = T.S.find(x => n >= x.a && n <= x.b);
  const m = (s ? s.m : 'Bu zara karşılık yok.').replace(/\[\[([^\]]+)\]\]/g, (_, ad) => { const u = icL('t').find(x => icAdS(x.ad) === icAdS(ad)); return u && derin < 5 ? icTabloAt(u, derin + 1).m : ad; }).replace(/\[(\d*d\d+(?:\s*[+-]\s*\d+)?)\]/gi, (h, z) => { const r = ifadeAt(z); return r ? r.toplam : h; });
  return { n, zar: T.zar, m };
}

/* ------------------------------------------------------------ pencere */
const icOps = (L, v) => L.map(([k, a]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(a)}</option>`).join('');
const icAl = (et, ic, tam) => `<label class="ic-al${tam ? ' tam' : ''}"><span>${et}</span>${ic}</label>`;
const icGir = (n, v, yer, n2) => `<input type="text" data-ic-a="${n}" value="${esc(v ?? '')}" placeholder="${esc(yer || '')}" maxlength="${n2 || 80}">`;
const icKutu = (n, v, et) => `<label class="kutu"><input type="checkbox" data-ic-a="${n}"${v ? ' checked' : ''}> ${et}</label>`;
function icFormB(x) {
  return `<div class="ic-form" data-ic-form="b"><div class="ic-izgara">${icAl('Büyünün adı', icGir('ad', x.ad, 'ör. Kum Fırtınası', 60))}${icAl('Seviye', `<select data-ic-a="sv" data-ic-yenile>${icOps([['0', 'Cantrip'], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => [String(n), n + '. seviye'])], String(x.sv ?? 1))}</select>`)}${icAl('Okul', `<select data-ic-a="okul">${icOps(Object.entries(OKUL_AD), x.okul || 'Ev')}</select>`)}
    ${icAl('Yapılış', icGir('y', x.y, '1 eylem'))}${icAl('Menzil', icGir('m', x.m, '60 ft'))}${icAl('Bileşenler', icGir('bi', x.bi, 'V, S'))}${icAl('Süre', icGir('su', x.su, 'Anlık'))}</div>
    <div class="ic-sinif"><span>Kimler öğrenebilir</span>${IC_SINIF.map(([h, a]) => `<label class="kutu"><input type="checkbox" data-ic-sn="${h}"${String(x.sn ?? 'W').includes(h) ? ' checked' : ''}> ${a}</label>`).join('')}</div>
    <div class="ic-sinif">${icKutu('kons', x.kons, 'Konsantrasyon ister')}${icKutu('rit', x.rit, 'Ritüel olarak yapılabilir')}</div>
    <div class="ic-izgara">${icAl('Etkisi', `<select data-ic-a="tip" data-ic-yenile>${icOps([['yok', 'Yalnızca açıklama'], ['atak', 'Büyü saldırısı'], ['kurtarma', 'Hedef kurtarma atar'], ['sifa', 'İyileştirir']], x.tip || 'yok')}</select>`)}
      ${x.tip === 'kurtarma' ? icAl('Kurtarma', `<select data-ic-a="yet">${icOps(IC_YET, x.yet || 'DEX')}</select>`) : ''}${x.tip && x.tip !== 'yok' ? icAl(x.tip === 'sifa' ? 'İyileştirme zarı' : 'Hasar zarı', icGir('zar', x.zar, '2d6', 12)) : ''}${x.tip === 'atak' || x.tip === 'kurtarma' ? icAl('Hasar türü', `<select data-ic-a="tur">${icOps(IC_HASAR.map(h => [h, h]), x.tur || 'ateş')}</select>`) : ''}
      ${x.tip === 'kurtarma' ? icAl('Kurtaramayan', `<select data-ic-a="dz">${icOps(IC_DURUM, x.dz || '')}</select>`) : ''}${x.tip && x.tip !== 'yok' && String(x.sv ?? 1) !== '0' ? icAl('Yuva seviyesi başına +', icGir('yuk', x.yuk, '1d6', 12)) : ''}</div>
    ${x.tip === 'kurtarma' ? icKutu('yari', x.yari !== false, 'Başarılı kurtarma yarı hasar alır') : ''}
    ${icAl('Açıklama', `<textarea data-ic-a="metin" rows="4" maxlength="1500" placeholder="Ne yapar?">${esc(x.metin || '')}</textarea>`, 1)}${icFormAlt()}</div>`;
}
/* ------------------------------------------------------------ eşya formu: önce tür, sonra birkaç temel alan; bonuslar istenince açılan bölümlerdedir */
const IC_TUR_KISA = { esya: ['🎒', 'Genel', 'Yalnızca adı ve açıklaması olur.'], silah: ['⚔', 'Silah', 'Kuşanınca saldırılarına eklenir.'], zirh: ['🥋', 'Zırh', 'Kuşanınca üstündeki zırhın yerine geçer.'], kalkan: ['🛡', 'Kalkan', 'Takılınca ZS +2 verir.'], taki: ['💍', 'Takı', 'Yüzük, kolye, kemer, pelerin… Zırhınla birlikte takılır, birden fazlası olabilir.'], iksir: ['🧪', 'İksir', 'İçince etki eder, adedi azalır.'], firlat: ['💣', 'Şişe / bomba', 'Hedef seçip fırlatılır.'], sarf: ['🔁', 'Kullanımlık', 'Kullandıkça azalır.'] };
const icSayiGir = (n, v, d) => `<input type="number" data-ic-a="${n}" value="${esc(v ?? '')}" placeholder="${d}">`;
/* yan yana düğmeli seçim; değer gizli select'te durur */
const icSeg = (n, et, L, v, ek) => `<div class="ic-seg" role="group" aria-label="${et}"><select ${n} hidden>${icOps(L, v)}</select>${L.map(([k, a]) => `<button type="button" data-ic-seg="${esc(k)}" aria-pressed="${k === v}">${ek ? ek(k) : esc(a)}</button>`).join('')}</div>`;
const icTurSec = (x, ek) => icSeg(`data-ic-a="t" ${ek}`, 'Eşyanın türü', IC_TUR, x.t || 'esya', k => `<i aria-hidden="true">${IC_TUR_KISA[k][0]}</i>${IC_TUR_KISA[k][1]}`).replace('ic-seg', 'ic-seg ic-turler') + `<p class="ic-ipucu">${IC_TUR_KISA[x.t || 'esya'][2]}</p>`;
/* bonus + nereye: "Hepsi" ile tek tek seçim birbirini kapatır */
const icCokForm = (n, baslik, giris, hepsi, L, v) => `<div class="ic-cok">${giris ? icAl(baslik, giris) : baslik ? `<b class="ic-cok-ad">${baslik}</b>` : ''}<div class="ic-sinif" data-ic-cok="${n}" role="group" aria-label="${baslik || 'Seçenekler'}"><label class="kutu"><input type="checkbox" value="hepsi"${icCokVar(v, 'hepsi') ? ' checked' : ''}> <b>${hepsi}</b></label>${L.map(([k, a]) => `<label class="kutu"><input type="checkbox" value="${k}"${!icCokVar(v, 'hepsi') && icCokVar(v, k) ? ' checked' : ''}> ${a}</label>`).join('')}</div></div>`;
document.addEventListener('change', e => {
  const t = e.target, g = t.closest && t.closest('[data-ic-cok]'); if (!g || !t.checked) return;
  g.querySelectorAll('input').forEach(i => { if (i !== t && (t.value === 'hepsi' || i.value === 'hepsi')) i.checked = false; });
});
/* istenince açılan bölümler: [anahtar, düğme yazısı, dolu mu, içerik] */
function icBloklar(x) {
  const dolu = o => Object.values(o || {}).some(v => +v), bec = Object.entries(BECERILER).map(([k, b]) => [k, b.ad]), dar = h => `<div class="ic-izgara ic-dar">${h}</div>`, alti = (n, yer) => dar(IC_YET.map(([k, , a]) => icAl(a, icSayiGir(`${n}.${k}`, (x[n] || {})[k], yer))).join('')), ek = k => { const t = IC_TAKI.find(z => z[0] === k); return icAl(t[1], icSayiGir(k, x[k], '+0')); }, B = [];
  if (x.t === 'taki' || x.t === 'iksir') B.push(['yet', '💪 Yetenek artışı', dolu(x.yet), alti('yet', '+0')], ['sab', '🎯 Yeteneği sabitle', dolu(x.sab), `<p class="ic-ipucu">Yetenek bu değere çıkar (ör. GÜÇ 19). Zaten yüksekse değişmez.</p>${alti('sab', '—')}`],
    ['zs', '🥋 Zırh Sınıfı', !!+x.zsN, dar(ek('zsN'))], ['krt', '🎲 Kurtarma bonusu', !!+x.krt, icCokForm('krtY', 'Bonus', icSayiGir('krt', x.krt, '+0'), 'Tüm kurtarmalar', IC_YET, x.krtY || 'hepsi')], ['bec', '🧠 Beceri bonusu', !!(+x.becN || x.bec), icCokForm('bec', 'Bonus', icSayiGir('becN', x.becN, '+0'), 'Tüm beceriler', bec, x.bec)],
    ['sal', '⚔ Saldırı ve hasar', !!(+x.atk || +x.hsr || +x.byu), dar(ek('atk') + ek('hsr') + ek('byu'))], ['hiz', '👢 Hız', !!+x.hiz, dar(ek('hiz'))]);
  if (x.t === 'silah') B.push(['art', '✨ Büyülü bonus', !!+x.art, `<p class="ic-ipucu">İsabete ve hasara eklenir (+1, +2 silah).</p>${dar(icAl('Bonus', icSayiGir('art', x.art || '', '+0')))}`],
    ['ek', '🔥 Ek hasar', !!x.ekZ, `<p class="ic-ipucu">İsabet edince birlikte atılır, kritikte ikiye katlanır.</p><div class="ic-izgara">${icAl('Zar', icGir('ekZ', x.ekZ, 'ör. 1d6', 12))}${icAl('Türü', `<select data-ic-a="ekT">${icOps(IC_HASAR.map(h => [h, h]), x.ekT || 'ateş')}</select>`)}</div>`],
    ['oz', '🗡 Silah özellikleri', (x.ozl || []).some(o => !/^(thrown|two-handed)$/.test(o)), `<div class="ic-sinif">${IC_OZL.filter(o => !/^(thrown|two-handed)$/.test(o)).map(o => `<label class="kutu"><input type="checkbox" data-ic-ozl="${o}"${(x.ozl || []).includes(o) ? ' checked' : ''}> ${OZELLIK_AD[o]}</label>`).join('')}</div><div class="ic-izgara">${icAl('Yeterlilik', `<select data-ic-a="kat">${icOps([['simple', 'Basit silah'], ['martial', 'Savaş silahı']], x.kat || 'martial')}</select>`)}</div>`]);
  if (IC_KUSAN.includes(x.t) || x.t === 'iksir') B.push(['av', '⬆ Avantaj', !!(x.avB || x.avK || x.avN), icCokForm('avB', 'Beceri kontrolleri', '', 'Tüm beceriler', bec, x.avB) + icCokForm('avK', 'Kurtarma zarları', '', 'Tüm kurtarmalar', IC_YET, x.avK) + icCokForm('avN', 'Özel durumlar', '', 'Hepsi', IC_AVN, x.avN)],
    ['dir', '🛡 Hasar direnci', !!x.dir, `<p class="ic-ipucu">Seçilen türden gelen hasar yarıya iner.</p>${icCokForm('dir', '', '', 'Her hasar', IC_DIR, x.dir)}`]);
  if (IC_KUSAN.includes(x.t)) B.push(['sarj', '⚡ Şarjlı güç', !!+x.sarj, icSarjForm(x)]);
  return B;
}
function icSarjForm(x) {
  const sy = (n, v, d) => `<input type="number" min="0" data-ic-a="${n}" value="${esc(v || '')}" placeholder="${d}">`;
  return `<p class="ic-ipucu">Kuşanınca eşyanın yanında “Kullan” düğmesi çıkar.</p>
    <div class="ic-izgara">${icAl('Gücün adı', icGir('gucAd', x.gucAd, 'ör. Hayvanlarla konuşma', 60))}${icAl('Kaç şarjı var?', sy('sarj', x.sarj, 'ör. 3'))}${icAl('Ne zaman dolar?', `<select data-ic-a="yen">${icOps(IC_YEN, x.yen || 'uzun')}</select>`)}${icAl('Zarla dolarsa', icGir('yenZar', x.yenZar, 'ör. 1d3', 12))}${icAl('Bir kullanımda gider', sy('sarfi', x.sarfi, 1))}${icAl('Kullanması', `<select data-ic-a="eko">${icOps(IC_EKO, x.eko ?? 'e')}</select>`)}</div>
    <div class="ic-izgara">${icAl('Bir büyü yapıyorsa', `<input type="text" list="ic-buyuler" data-ic-a="buyu" value="${esc(x.buyu || '')}" placeholder="ör. Speak with Animals" maxlength="60">`)}${icAl('Büyü seviyesi', sy('bsv', x.bsv, 'kendi seviyesi'))}${icAl('Büyünün KZ’si', sy('kz', x.kz, 'seninki'))}</div>
    <datalist id="ic-buyuler">${Object.keys(BUYU_BUL).sort().map(a => `<option value="${esc(a)}">`).join('')}</datalist>`;
}
const icTutus = x => ((x.ozl || []).includes('two-handed') ? 'iki' : x.iki ? 'ikisi' : 'tek'), icGizli = b => (b ? ' hidden' : '');
/* türün her zaman görünen birkaç alanı; dol: "hazırdan doldur" seçimi (eşya penceresinde) */
function icTemelForm(x, dol) {
  const tur = v => `<select data-ic-a="tur">${icOps(IC_HASAR.map(h => [h, h]), v)}</select>`;
  if (x.t === 'silah') { const at = (x.ozl || []).includes('thrown'), tu = icTutus(x); return `<div class="ic-izgara">${dol || ''}${icAl('Hasar zarı', icGir('zar', x.zar ?? '1d8', '1d8', 12))}${icAl('Hasar türü', tur(x.tur || 'kesme'))}</div>
    <div class="ic-satir">${icSeg('data-ic-a="st"', 'Kullanımı', [['melee', 'Yakın dövüş'], ['ranged', 'Menzilli']], x.st || 'melee')}${icSeg('data-ic-tutus', 'Tutuş', [['tek', 'Tek elli'], ['iki', 'İki elli'], ['ikisi', 'İkisi de']], tu)}<label class="kutu"><input type="checkbox" data-ic-ozl="thrown"${at ? ' checked' : ''}> Fırlatılabilir</label><input type="checkbox" data-ic-ozl="two-handed"${tu === 'iki' ? ' checked' : ''} hidden></div>
    <div class="ic-izgara"><div data-ic-gor="iki"${icGizli(tu !== 'ikisi')}>${icAl('İki elle tutunca hasar', icGir('iki', x.iki, 'ör. 1d10', 12))}</div><div data-ic-gor="menzil"${icGizli(!at && x.st !== 'ranged')}>${icAl('Menzil: normal/uzun (ft)', icGir('menzil', x.menzil, x.st === 'ranged' ? '80/320' : '20/60', 12))}</div></div>`; }
  if (x.t === 'zirh') return `<div class="ic-izgara">${dol || ''}${icAl('Zırh türü', `<select data-ic-a="zt">${icOps([['light', 'Hafif (+ ÇEV)'], ['medium', 'Orta (+ ÇEV, en çok 2)'], ['heavy', 'Ağır (ÇEV eklenmez)']], x.zt || 'light')}</select>`)}${icAl('Zırh Sınıfı', icSayiGir('zs', x.zs, 11))}${icAl('GÜÇ gereksinimi', icSayiGir('guc', x.guc || '', 'yok'))}</div><div class="ic-sinif">${icKutu('giz', x.giz, 'Gizlilikte dezavantaj verir')}</div>`;
  if (x.t === 'kalkan') return `<div class="ic-izgara">${icAl('Büyülü bonus (+2’ye eklenir)', icSayiGir('art', x.art || '', '+0'))}</div>`;
  if (x.t === 'iksir') return `<div class="ic-izgara">${icAl('İyileştirme zarı', icGir('zar', x.zar, 'yoksa boş bırak', 12))}<div data-ic-gor="sure"${icGizli(!icBloklar(x).some(b => b[2]))}>${icAl('Etkisi ne kadar sürer?', `<select data-ic-a="sure">${icOps(IC_SURE, String(x.sure || '600'))}</select>`)}</div></div>`;
  if (x.t === 'sarf') return `<div class="ic-izgara">${icAl('Bir tanesi kaç kullanımlık?', icSayiGir('kul', x.kul, 1))}</div>`;
  if (x.t === 'firlat') return `<div class="ic-izgara">${icAl('Hasar zarı', icGir('zar', x.zar ?? '1d6', '2d6', 12))}${icAl('Hasar türü', tur(x.tur || 'ateş'))}${icAl('Menzil (ft)', icSayiGir('atis', x.atis ?? 20, 20))}</div>`;
  return '';
}
/* eşyanın ne yaptığını tek satırda söyler; yazdıkça yenilenir */
function icOzet(x) {
  if (!x.t || x.t === 'esya') return ''; const y = icTemizE(Object.assign({}, x, { ad: '§ özet' })); if (!y) return '';
  if (y.t === 'taki' && !icBonusVar(y) && !y.sarj) return 'Ne verdiğini yukarıdaki düğmelerden ekle.';
  return [icTurYazi(y), y.t === 'silah' ? [...y.ozl.map(o => OZELLIK_AD[o]), y.iki ? `iki elle ${y.iki}` : '', y.menzil && (y.st === 'ranged' || y.ozl.includes('thrown')) ? y.menzil + ' ft' : ''].filter(Boolean).join(', ') : '', y.sarj ? '⚡ ' + icSarjYazi(y) : ''].filter(Boolean).join(' · ');
}
const IC_BAG = 'Güçlü büyülü eşyalar içindir: karakter eşyayla kısa bir dinlenme (1 saat) geçirip bağ kurar, sonra gücünü kullanır. Aynı anda en çok 3 eşyaya bağlanılır; site sınırı aşınca uyarır. Emin değilsen DM\'e sor ya da boş bırak.';
function icOzForm(x, dol) {
  const B = icBloklar(x), ac = b => b[2] || (x._ac || []).includes(b[0]), oz = icOzet(x);
  return `<div class="ic-oz" data-ic-oz>${icTemelForm(x, dol)}
    ${B.map(b => `<section class="ic-blok" data-ic-blok="${b[0]}"${icGizli(!ac(b))}><header><b>${b[1]}</b><button type="button" data-ic-blok-sil="${b[0]}" title="Kaldır" aria-label="${b[1]}: kaldır">✕</button></header>${b[3]}</section>`).join('')}
    ${B.length ? `<div class="ic-ekle" role="group" aria-label="Özellik ekle"><span>Özellik ekle</span>${B.map(b => `<button type="button" data-ic-blok-ac="${b[0]}"${icGizli(ac(b))}>${b[1]}</button>`).join('')}</div>` : ''}
    ${IC_KUSAN.includes(x.t) && (x.t === 'taki' || IC_DM) ? `<div class="ic-sinif">${x.t === 'taki' ? icKutu('bag', x.bag, 'Bağlanma ister <span aria-hidden="true">ⓘ</span>') : ''}${IC_DM ? icKutu('lanet', x.lanet, '🔒 Lanetli: oyuncu kuşanınca çıkaramaz, sen çıkarırsın') : ''}</div>${x.t === 'taki' ? `<p class="ic-ipucu ic-bag-not">${IC_BAG}</p>` : ''}` : ''}
    <p class="ic-ozet" aria-live="polite"${icGizli(!oz)}>${esc(oz)}</p></div>`;
}
/* görünen alanları ve özeti seçime göre yeniler */
function icTazele(f, t) {
  const q = s => f.querySelector(s), gor = (n, v) => { const g = q(`[data-ic-gor="${n}"]`); if (g) g.hidden = !v; }, tu = q('[data-ic-tutus]');
  if (tu) {
    q('[data-ic-ozl="two-handed"]').checked = tu.value === 'iki'; gor('iki', tu.value === 'ikisi'); const i = q('[data-ic-a="iki"]'), st = q('[data-ic-a="st"]').value;
    if (t === tu) { if (tu.value !== 'ikisi') i.value = ''; else if (!i.value) { const m = /^(\d*)d(\d+)$/.exec(icZar(q('[data-ic-a="zar"]').value)), b = m && { 4: 6, 6: 8, 8: 10, 10: 12 }[m[2]]; i.value = b ? `${m[1]}d${b}` : '1d10'; } }
    gor('menzil', st === 'ranged' || q('[data-ic-ozl="thrown"]').checked);
  }
  gor('sure', !!q('[data-ic-blok]:not([hidden])'));
  const k = f.closest('.en-kutu, .ic-form') || f, o = icOzet(icOku(k, {})), p = q('.ic-ozet'); p.textContent = o; p.hidden = !o;
}
['input', 'change'].forEach(tur => document.addEventListener(tur, e => { const f = e.target.closest && e.target.closest('[data-ic-oz]'); if (f && f.isConnected) icTazele(f, e.target); }));
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-ic-seg], [data-ic-blok-ac], [data-ic-blok-sil]'); if (!b) return; const f = b.closest('[data-ic-oz]');
  if (b.dataset.icSeg !== undefined) {
    const g = b.closest('.ic-seg'), s = g.querySelector('select'), tur = s.dataset.icA === 't'; if (s.value === b.dataset.icSeg) return; s.value = b.dataset.icSeg;
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); s.dispatchEvent(new Event('change', { bubbles: true }));
    if (tur) { const y = document.querySelector('.ic-turler [aria-pressed="true"]'); if (y) y.focus(); } return;
  }
  const n = b.dataset.icBlokAc || b.dataset.icBlokSil, sec = f.querySelector(`[data-ic-blok="${n}"]`), d = f.querySelector(`[data-ic-blok-ac="${n}"]`), ac = !!b.dataset.icBlokAc; sec.hidden = !ac; d.hidden = ac;
  if (!ac) { sec.querySelectorAll('input').forEach(i => { if (i.type === 'checkbox') i.checked = !!i.closest('[data-ic-cok="krtY"]') && i.value === 'hepsi'; else i.value = ''; }); d.focus(); } else { const i = sec.querySelector('input, select'); if (i) i.focus({ preventScroll: true }); sec.scrollIntoView({ block: 'nearest' }); }
  icTazele(f, b);
});
function icFormE(x) {
  return `<div class="ic-form" data-ic-form="e">${icAl('Eşyanın adı', icGir('ad', x.ad, 'ör. Gümüş kanca', 60), 1)}${icTurSec(x, 'data-ic-yenile')}${icOzForm(x)}
    ${icAl('Açıklama', `<textarea data-ic-a="metin" rows="3" maxlength="1000" placeholder="Ne işe yarar?">${esc(x.metin || '')}</textarea>`, 1)}<div class="ic-izgara">${icAl('Fiyat', icGir('fiyat', x.fiyat, '5 ap', 20))}${icAl('Ağırlık (lb)', icGir('kg', x.kg, '1', 8))}</div>${icFormAlt()}</div>`;
}
function icFormT(x) {
  return `<div class="ic-form" data-ic-form="t">${icAl('Tablonun adı', icGir('ad', x.ad, 'ör. Köyde olanlar', 60), 1)}${icAl('Satırlar', `<textarea data-ic-a="metin" rows="9" maxlength="8000" placeholder="Her satıra bir sonuç">${esc(x.metin || '')}</textarea>`, 1)}
    <p class="bilgi">Her satır eşit olasılıktadır. Olasılık vermek için bütün satırları <b>1-3: metin</b> gibi numaralandırın. Metne <b>[2d6]</b> yazarsanız zar atılır, <b>[[Başka tablo]]</b> yazarsanız o tablodan sonuç gelir.</p>${icFormAlt()}</div>`;
}
const icFormAlt = () => `<p class="ic-hata" role="alert"></p><p class="ic-alt"><button type="button" class="dugme ana" data-ic="kaydet">Kaydet</button> <button type="button" class="dugme" data-ic="vazgec">Vazgeç</button></p>`;
function icSatir(t, x, i, dmden) {
  const D = (is, a, b, s) => `<button type="button" class="dugme kucuk${s || ''}" data-ic="${is}" data-i="${i}"${b ? ` title="${b}"` : ''}>${a}</button>`; const son = dmden ? '' : D('duzenle', '✏ Düzenle') + D('sil', '✕', 'Sil');
  if (t === 't') { const s = IC.sonuc[x.id]; return `<li><div class="ic-ust"><b>${esc(x.ad)}</b><small>d${icTabloCoz(x.metin).zar}</small><span></span>${D('at', '🎲 At', '', ' ana')}${son}</div>${s ? `<div class="ic-sonuc"><b>${s.n}</b><span>${esc(s.m)}</span><button type="button" class="dugme kucuk" data-ic="gunluk" data-i="${i}">📜 Günlüğe</button><button type="button" class="dugme kucuk" data-ic="goster" data-i="${i}">👁 Oyunculara göster</button></div>` : ''}</li>`; }
  const alt = t === 'b' ? `${x.sv ? x.sv + '. seviye' : 'Cantrip'} · ${OKUL_AD[x.okul]}${x.kons ? ' · konsantrasyon' : ''}` : x.t !== 'esya' ? `${IC_TUR.find(z => z[0] === x.t)[1]} · ${icTurYazi(x)}` : `Eşya · ${x.fiyat}`;
  const al = IC_DM ? (t === 'e' && dm.karakterler.length ? `<select data-ic-kime aria-label="Kime">${dm.karakterler.map(k => `<option value="${k.id}">${esc(k.ch.ad || 'Karakter')}</option>`).join('')}</select>` + D('ver', 'Ver', 'Seçili karaktere ver') : '') : D('ekle', '＋ Karakterime ekle', '', ' ana');
  return `<li data-dm="${dmden ? 1 : ''}"><div class="ic-ust"><b>${esc(x.ad)}</b><small>${esc(alt)}${dmden ? ' · DM\'den' : ''}</small><span></span>${al}${son}</div></li>`;
}
function icHTML() {
  const t = IC.sekme; const S = [['b', '✨ Büyüler'], ['e', '⚔ Eşya ve silahlar'], ...(IC_DM ? [['t', '🎲 Rastgele tablolar']] : [])];
  const bas = `<h3>📚 Kendi içeriğin</h3><p class="modal-alt">${IC_DM ? 'Yazdıklarınız sitenin listelerine eklenir; oturumdaki oyuncular da seçebilir.' : 'Yazdıkların bu tarayıcıda saklanır ve sitenin listelerine eklenir. Karakterinin kullandıkları karakter dosyasıyla birlikte gider.'}</p><div class="ic-sekme" role="tablist">${S.map(([k, a]) => `<button type="button" role="tab" class="dugme${k === t ? ' ana' : ''}" aria-selected="${k === t}" data-ic-sekme="${k}">${a} <small>${icL(k).length || ''}</small></button>`).join('')}</div>`;
  if (IC.duzen) return bas + { b: icFormB, e: icFormE, t: icFormT }[t](IC.duzen);
  const L = icL(t), D = !IC_DM && t !== 't' ? IC.dmden[t] : []; const yeni = { b: '＋ Yeni büyü', e: '＋ Yeni eşya ya da silah', t: '＋ Yeni tablo' }[t];
  return `${bas}<p><button type="button" class="dugme ana" data-ic="yeni">${yeni}</button>${t === 't' && !L.length ? ' <button type="button" class="dugme" data-ic="ornek">Örnek tablo ekle</button>' : ''}</p>
    ${L.length || D.length ? `<ul class="ic-liste">${L.map((x, i) => icSatir(t, x, i)).join('')}${D.map((x, i) => icSatir(t, x, i, true)).join('')}</ul>` : '<p class="bilgi">Henüz bir şey yok.</p>'}
    <p class="ic-alt">${IC_DM && t !== 't' ? `<label class="kutu"><input type="checkbox" data-ic-paylas${(dm.ozel || {}).paylas === false ? '' : ' checked'}> Oturumdaki oyuncularla paylaş</label>` : ''}<button type="button" class="dugme kucuk" data-ic="ver-dosya">⬇ Dosyaya kaydet</button> <label class="dugme kucuk">📂 Dosyadan ekle<input type="file" accept=".json,application/json" data-ic-dosya hidden></label></p>`;
}
function icAc(sekme) { if (sekme) { IC.sekme = sekme; IC.duzen = null; } if (IC_DM) modalAc(icHTML()); else { document.getElementById('modal-icerik').innerHTML = icHTML(); document.getElementById('modal').hidden = false; } }
function icOku(f = document.querySelector('[data-ic-form]'), taban = IC.duzen) {
  const x = Object.assign({}, taban); x._ac = [...f.querySelectorAll('[data-ic-blok]:not([hidden])')].map(b => b.dataset.icBlok); x.yet = x.yet && typeof x.yet === 'object' ? Object.assign({}, x.yet) : x.yet; x.sab = Object.assign({}, x.sab); f.querySelectorAll('[data-ic-a]').forEach(i => { const v = i.type === 'checkbox' ? i.checked : i.value, k = i.dataset.icA; if (k.startsWith('yet.')) { if (!x.yet || typeof x.yet !== 'object') x.yet = {}; x.yet[k.slice(4)] = v; } else if (k.startsWith('sab.')) x.sab[k.slice(4)] = v; else x[k] = v; });
  f.querySelectorAll('[data-ic-cok]').forEach(g => { x[g.dataset.icCok] = [...g.querySelectorAll('input:checked')].map(i => i.value).join(' ') || (g.dataset.icCok === 'krtY' ? 'yok' : ''); });
  const sn = f.querySelectorAll('[data-ic-sn]'); if (sn.length) x.sn = [...sn].filter(i => i.checked).map(i => i.dataset.icSn).join(''); const oz = f.querySelectorAll('[data-ic-ozl]'); if (oz.length) x.ozl = [...oz].filter(i => i.checked).map(i => i.dataset.icOzl); return x;
}
/* kaydetmeden önce: anlaşılır hata */
function icDenetle(t, x, yer) {
  const ad = icMetin(x.ad, 60); if (!ad) return 'Bir ad yazın.'; if (icL(t).some((z, i) => i !== yer && icAdS(z.ad) === icAdS(ad))) return `"${ad}" adlı bir kaydınız zaten var.`;
  if (t === 't') return icTabloCoz(x.metin).zar ? '' : 'En az bir satır yazın.'; if (IC_HAZIR[t].has(icAdS(ad))) return `"${ad}" sitede hazır var; başka bir ad seçin.`;
  if (t === 'b') { if (!x.sn) return 'Büyüyü öğrenebilecek en az bir sınıf seçin.'; if (x.tip === 'sifa' && !icZar(x.zar)) return 'İyileştirme zarını 2d8 gibi yazın.'; if (x.zar && !icZar(x.zar)) return 'Hasar zarını 2d6 gibi yazın.'; if (x.yuk && !icZar(x.yuk)) return 'Yuva seviyesi başına artışı 1d6 gibi yazın.'; }
  if (t === 'e') { const h = icTurDenetle(x); if (h) return h; }
  return '';
}
function icTurDenetle(x) {
  if (IC_KUSAN.includes(x.t) && (String(x.buyu || '').trim() || String(x.gucAd || '').trim()) && !(parseInt(x.sarj) > 0)) return 'Gücün kaç şarjı olduğunu yazın.';
  if (IC_KUSAN.includes(x.t) && parseInt(x.sarj) > 0) { if (x.yen === 'zar' && !icZar(x.yenZar)) return 'Dolan şarjın zarını 1d3 gibi yazın.'; if (String(x.buyu || '').trim() && !icBuyuAd(x.buyu)) return `"${icMetin(x.buyu, 60)}" adında bir büyü yok; listeden seçin ya da boş bırakıp "Gücün adı"nı yazın.`; }
  if (x.t === 'taki' || x.t === 'iksir') { if (parseInt(x.krt) && x.krtY === 'yok') return 'Kurtarma bonusunun hangi yeteneklere olduğunu ya da "Tüm kurtarmalar"ı seçin.'; if (parseInt(x.becN) && !x.bec) return 'Beceri bonusunun hangi becerilere olduğunu ya da "Tüm beceriler"i seçin.'; if (x.bec && !parseInt(x.becN)) return 'Seçtiğin beceriler için bonusu yazın (ör. 2).'; }
  if (x.t === 'iksir' && String(x.zar || '').trim() && !icZar(x.zar)) return 'İyileştirme zarını 2d4+2 gibi yazın.';
  if (x.t === 'firlat' && !icZar(x.zar)) return 'Hasar zarını 2d6 gibi yazın.';
  if (x.t === 'silah' && String(x.ekZ || '').trim() && !icZar(x.ekZ)) return 'Ek hasarı 1d6 gibi yazın.';
  if (x.t === 'silah') { if (!icZar(x.zar)) return 'Hasar zarını 1d8 gibi yazın.'; if (x.iki && !icZar(x.iki)) return 'İki elle hasarı 1d10 gibi yazın.'; if (x.menzil && !/^\s*\d{1,4}\/\d{1,4}\s*$/.test(x.menzil)) return 'Menzili 20/60 gibi yazın.'; }
  return '';
}
function icKarakterEkle(c, t, x) {
  if (t === 'b') { if (IC_DM) return ''; const s = hesapla(c); const B = s.buyu && !s.buyu.sadeceIrk ? s.buyu : null; if (!B) return 'Karakterinin büyü listesi yok.'; if (x.sv > 0 && x.sv > B.maxSeviye) return `Karakterin henüz ${x.sv}. seviye büyü yapamıyor.`; c.buyuler = c.buyuler || {}; c.buyuler[x.ad] = { s: true, h: true }; if (!x.sn.includes(B.liste)) return `${x.ad} eklendi (sınıfının listesinde değil, "diğer liste" olarak görünür).`; }
  else if (x.t === 'silah') { c.silahlar = c.silahlar || []; if (!c.silahlar.includes('oz:' + x.ad)) c.silahlar.push('oz:' + x.ad); }
  else c.ekipman = ((c.ekipman || '').trim() ? c.ekipman.trim() + '\n' : '') + x.ad;
  icGom(c); return '';
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-ic], [data-ic-sekme], [data-ic-ac]'); if (!b) return;
  if (b.dataset.icAc) { icAc(b.dataset.icAc); return; } if (b.dataset.icSekme) { icAc(b.dataset.icSekme); return; }
  const t = IC.sekme, i = +b.dataset.i, is = b.dataset.ic; const dmden = !!(b.closest('li') && b.closest('li').dataset.dm); const x = (dmden ? IC.dmden[t] : icL(t))[i];
  if (is === 'yeni') { IC.duzen = {}; IC.yer = -1; } else if (is === 'vazgec') IC.duzen = null;
  else if (is === 'duzenle') { IC.duzen = JSON.parse(JSON.stringify(x)); IC.yer = i; }
  else if (is === 'sil') { if (!confirm(`"${x.ad}" silinsin mi?`)) return; icL(t).splice(i, 1); icSakla(); }
  else if (is === 'ornek') { icL('t').push({ id: 't' + Date.now().toString(36), ad: 'Yolda karşılaşılanlar', metin: '1-3: Sakin bir gün, bir şey olmaz.\n4-5: [1d4] yorgun tüccar ve bozulmuş arabaları.\n6: Yağmur başlar; [2d6] saat sürer.\n7: Terk edilmiş bir kamp, külleri hâlâ sıcak.\n8: Uzaktan gelen bir kurt uluması.' }); icSakla(); }
  else if (is === 'kaydet') {
    const y = icOku(); const h = icDenetle(t, y, IC.yer); if (h) { IC.duzen = y; document.querySelector('.ic-hata').textContent = '⚠ ' + h; return; }
    const z = t === 'b' ? icTemizB(y) : t === 'e' ? icTemizE(y) : { id: y.id || 't' + Date.now().toString(36), ad: icMetin(y.ad, 60), metin: String(y.metin || '').slice(0, 8000) }; if (!z) return; if (IC.yer >= 0) icL(t)[IC.yer] = z; else icL(t).push(z); IC.duzen = null; icSakla();
  } else if (is === 'at') { IC.sonuc[x.id] = icTabloAt(x); }
  else if (is === 'gunluk') { gunlukEkle(`${x.ad}: ${IC.sonuc[x.id].m}`, 'not'); dmKaydet(); b.textContent = 'Eklendi ✓'; b.disabled = true; return; }
  else if (is === 'goster') { if (elGonder({ id: 'tb' + Date.now().toString(36), baslik: x.ad, metin: IC.sonuc[x.id].m }) !== false) { b.textContent = 'Gösterildi ✓'; b.disabled = true; } return; }
  else if (is === 'ekle') { const m = icKarakterEkle(ch, t, x); kaydet(); ciz(true); b.textContent = m ? b.textContent : 'Eklendi ✓'; if (m) alert(m); return; }
  else if (is === 'ver') { const k = kBul(b.parentNode.querySelector('[data-ic-kime]').value); if (!k) return; icKarakterEkle(k.ch, t, x); kayitEkle({ kim: k.ch.ad, ne: 'Eşya aldı', detay: x.ad, toplam: '💎' }); esBildir(k, `💎 Yeni eşya: ${x.ad}`); dmKaydet(); ciz(); b.textContent = 'Verildi ✓'; return; }
  else if (is === 'ver-dosya') { const o = IC_DM ? { b: icL('b'), e: icL('e'), t: icL('t') } : { b: icL('b'), e: icL('e') }; const u = document.createElement('a'); u.href = URL.createObjectURL(new Blob([JSON.stringify({ dndIcerik: 1, ...o }, null, 1)], { type: 'application/json' })); u.download = 'kendi_icerigim.json'; u.click(); setTimeout(() => URL.revokeObjectURL(u.href), 1000); return; }
  icAc();
});
document.addEventListener('change', e => {
  const t = e.target; if (!t.matches) return;
  if (t.matches('[data-ic-yenile]')) { IC.duzen = icOku(); icAc(); }
  else if (t.matches('[data-ic-paylas]')) { dm.ozel = dm.ozel || { b: [], e: [], t: [] }; dm.ozel.paylas = t.checked; dmKaydet(); }
  else if (t.matches('[data-ic-dosya]')) {
    const f = t.files && t.files[0]; t.value = ''; if (!f) return; const r = new FileReader();
    r.onload = () => { let v = null; try { v = JSON.parse(r.result); } catch (er) { /* aşağıda */ } if (!v || !v.dndIcerik) { alert('Bu dosya "Kendi içeriğin" dosyası değil.'); return; } let n = 0; [['b', icTemizB], ['e', icTemizE], ...(IC_DM ? [['t', x => (x && icMetin(x.ad, 60) ? { id: 't' + Math.random().toString(36).slice(2, 9), ad: icMetin(x.ad, 60), metin: String(x.metin || '').slice(0, 8000) } : null)]] : [])].forEach(([k, g]) => icTemizL(v[k], g).forEach(x => { if (!icL(k).some(z => icAdS(z.ad) === icAdS(x.ad))) { icL(k).push(x); n++; } })); icSakla(); icAc(); alert(n ? `${n} kayıt eklendi.` : 'Dosyadaki kayıtların hepsi zaten vardı.'); };
    r.readAsText(f);
  }
});
/* düğmeler */
if (IC_DM) {
  const _ah = araclarHTML;
  araclarHTML = function () {
    const n = ['b', 'e', 't'].map(k => icL(k).length);
    return _ah.apply(this, arguments).replace(/<\/div>\s*$/, `<section class="ar-kutu ic-kutu"><h2>📚 Kendi içeriğin</h2><p class="bilgi">Kendi büyülerinizi, eşya ve silahlarınızı, rastgele tablolarınızı yazın.</p><div class="ar-satir"><button class="dugme" data-ic-ac="b">✨ Büyüler${n[0] ? ` (${n[0]})` : ''}</button><button class="dugme" data-ic-ac="e">⚔ Eşya ve silahlar${n[1] ? ` (${n[1]})` : ''}</button><button class="dugme ana" data-ic-ac="t">🎲 Rastgele tablolar${n[2] ? ` (${n[2]})` : ''}</button></div></section></div>`);
  };
} else {
  if (typeof buyuBolumu === 'function') { const _bb = buyuBolumu; buyuBolumu = function (s, bEk) { const h = _bb.apply(this, arguments); return h && !bEk ? h.replace(/<\/section>\s*$/, '<p><button type="button" class="dugme kucuk" data-ic-ac="b">✨ Kendi büyünü yaz</button></p></section>') : h; }; }
  if (typeof buyuluEsyaBolumu === 'function') { const _be = buyuluEsyaBolumu; buyuluEsyaBolumu = function () { return '<p><button type="button" class="dugme kucuk" data-ic-ac="e">⚔ Kendi eşyanı ya da silahını yaz</button></p>' + _be.apply(this, arguments); }; }
}
window.addEventListener('DOMContentLoaded', () => { try { icKur(); if (IC_DM) { if (dm.sekme === 'araclar') ciz(); } else if (IC.b.size || IC.e.size) ciz(true); } catch (e) { console.error(e); } });
