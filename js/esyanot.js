/* Eşyaya tür ve kendi açıklamanı vermek. Türün bilgisi ch.ozelIcerik.e içindedir (icerik.js): silah, zırh, kalkan ve takı
   kuşanılır, iksir içilir, şişe fırlatılır; hazır eşyalarla aynı kod çalışır. Açıklama: ch.esyaNot = { "eşyanın adı (adetsiz, küçük harf)": "metin" }.
   Katalogda olmayan eşyada açıklamanın kendisidir; katalogdakinde hazır bilginin altında durur. Adet değişince kaybolmaz. */
'use strict';

const EN = { sayfadan: false };
const enAnahtar = metin => trKucuk(satirAdet(String(metin || '').trim().replace(/ \(Gizlilikte dezavantaj\)$/, '')).ad).replace(/\s+/g, ' ').trim();
const enKisi = () => (typeof dm !== 'undefined' ? (typeof acikSayfa !== 'undefined' && acikSayfa && (kBul(acikSayfa) || {}).ch) || null : typeof ch !== 'undefined' ? ch : null);
function esyaNotu(c, metin) { const N = c && c.esyaNot, k = enAnahtar(metin); return N && typeof N === 'object' && Object.prototype.hasOwnProperty.call(N, k) && typeof N[k] === 'string' ? N[k].slice(0, 1000) : ''; }
function esyaNotYaz(c, metin, not) {
  const k = enAnahtar(metin), v = String(not || '').replace(/\r/g, '').trim().slice(0, 1000); if (!c || !k) return;
  const N = Object.assign({}, c.esyaNot); if (v) N[k] = v; else delete N[k]; if (Object.keys(N).length) c.esyaNot = N; else delete c.esyaNot;
}
/* sayfadaki "Ekipman Açıklamaları" kartı */
function esyaOzetNotlu(c, metin) {
  const o = esyaOzet(metin), n = esyaNotu(c, metin); if (!n) return o;
  return o ? Object.assign({}, o, { metin: `${o.metin} ${n}` }) : { ad: metin, alt: 'kendi açıklaman', metin: n };
}
const enMetinHTML = t => esc(t).replace(/\n/g, '<br>');
/* ---------- tür */
const enAd = metin => { const o = ozKendi(metin); return o ? o.ad : satirAdet(String(metin || '').trim()).ad; };
/* katalogdakinin aynısı mı: "ok" = "Ok (20)", "günlük erzak" = "Erzak" */
const enHazir = ad => { const a = kuKucuk(ad).replace(/^günlük /, ''); return ESYA_KATALOG.some(x => !x.ozel && (kuKucuk(x.ad) === a || x.anahtarlar.includes(a))); };
/* tür seçilebilir mi: sitede hazır olanın, kitabın ve DM'in tanımladığı eşyanın türü zaten bellidir */
function enTurOlur(c, metin) {
  if (!IC_DM && (ozKendi(metin) || {}).lanet) return false; // lanetliyi yalnızca DM değiştirir
  const ad = enAd(metin), k = icAdS(ad); if (!k || /^📖 /.test(ad) || IC_HAZIR.e.has(k) || ksBul(c, metin) && !ozKendi(metin) || enHazir(ad) && !ozKendi(metin)) return false;
  if (!IC_DM && !IC.kendi.e.some(x => icAdS(x.ad) === k) && IC.dmden.e.some(x => icAdS(x.ad) === k)) return false;
  return !!ozKendi(metin) || ozEkipmanSatirlari(c).includes(String(metin).trim());
}
/* tür değişirse kuşanılı olan önce çantaya döner */
function enCikar(c, o) {
  const id = 'oz:' + o.ad;
  if ((c.silahlar || []).includes(id)) { c.silahlar = c.silahlar.filter(x => x !== id); if (!ozEkipmanSatirlari(c).some(x => satirAdet(x).ad === o.ad)) ksCantaya(c, o.ad); }
  if (c.zirh === id) { c.zirh = 'none'; ksCantaya(c, o.ad); }
  if (c.kalkan && c.kalkanOz === o.ad) { c.kalkan = false; delete c.kalkanOz; ksCantaya(c, o.ad); }
  if ((c.takili || []).includes(o.ad)) { c.takili = c.takili.filter(x => x !== o.ad); ksCantaya(c, o.ad); }
}
/* türü karaktere yazar; eşyanın son adını döndürür */
function enTurYaz(c, metin, x) {
  const eski = ozKendi(metin), ad = eski ? eski.ad : icMetin(enAd(metin), 60), k = icAdS(ad); if (!k) return metin;
  if (!eski && x.t === 'esya') return metin;
  if (!eski && ad !== enAd(metin)) c.ekipman = ozEkipmanSatirlari(c).map(s => (s === String(metin).trim() ? s.replace(satirAdet(s).ad, () => ad) : s)).join('\n'); // < > " gibi işaretler ada giremez
  if (eski && eski.t !== x.t) enCikar(c, eski);
  const y = icTemizE(Object.assign({}, x, { ad, fiyat: (eski || {}).fiyat, metin: (eski || {}).metin })), L = icL('e'), i = L.findIndex(z => icAdS(z.ad) === k);
  if (i >= 0) { L[i] = y; if (!IC_DM) try { localStorage.setItem(IC_ANAHTAR, JSON.stringify({ b: IC.kendi.b, e: IC.kendi.e, dm: IC.dmden })); } catch (e) { /* bellek dolu */ } }
  const o = c.ozelIcerik || {}, e = (Array.isArray(o.e) ? o.e : []).filter(z => z && icAdS(z.ad) !== k); if (x.t !== 'esya' || i >= 0) e.push(y);
  const b = Array.isArray(o.b) ? o.b : []; if (b.length || e.length) c.ozelIcerik = { b, e }; else delete c.ozelIcerik;
  icKur(); return ad;
}
/* hazır silah ya da zırhın değerleriyle doldur */
const enSilahtan = (c, w0) => { const w = silahKural(w0, c), v = w.ozl.find(o => o.startsWith('versatile')); return { baz: w0.id, kat: w.kat, st: w.tur, zar: w.zar, tur: w.hasarTuru, ozl: w.ozl.filter(o => !o.startsWith('versatile')), iki: v ? v.split(':')[1] : '', menzil: w.menzil || '', kg: (SILAH_EK[w0.id] || [0, 0])[1] }; };
const enZirhtan = z => ({ zt: z.tur, zs: z.zs, guc: z.guc, giz: z.gizlilikDez, kg: (ZIRH_EK[z.id] || [0, 0])[1], zbaz: z.id });
function enDoldur(c, metin, x) {
  const L = x.t === 'silah' ? SILAHLAR : x.t === 'zirh' ? ZIRHLAR : null; if (!L) return x; const m = trKucuk(metin);
  const v = L.filter(z => !z.ozel && z.id !== 'none' && (!z.k24 || K24(c)) && m.includes(trKucuk(z.ad))).sort((a, b) => b.ad.length - a.ad.length)[0] || L.find(z => z.id === (x.t === 'silah' ? 'Longsword' : 'Leather'));
  return Object.assign({}, x, x.t === 'silah' ? enSilahtan(c, v) : enZirhtan(v));
}
function enForm(c, metin, x, not, turlu) {
  const dol = x.t === 'silah' ? icAl('Hazır silahtan doldur', `<select data-ic-a="baz" data-en-baz>${icOps(SILAHLAR.filter(w => !w.ozel && (!w.k24 || K24(c))).map(w => [w.id, w.ad]), x.baz)}</select>`) : x.t === 'zirh' ? icAl('Hazır zırhtan doldur', `<select data-ic-a="zbaz" data-en-baz>${icOps([['', '— seç —'], ...ZIRHLAR.filter(z => !z.ozel && z.id !== 'none').map(z => [z.id, z.ad])], x.zbaz || '')}</select>`) : '';
  return `${EN.yeni ? icAl('Eşyanın adı', `<input type="text" data-en-ad value="${esc(EN.yeniAd || '')}" placeholder="ör. Kurt dişi kolye" maxlength="60">`, 1) : ''}${turlu ? icTurSec(x, 'data-en-tur') + icOzForm(x, dol) : ''}<label class="en-al">Açıklama<textarea rows="3" maxlength="1000" placeholder="Ne işe yarar, nereden geldi, özel bir etkisi var mı?">${esc(not)}</textarea></label>
    ${turlu && x.t !== 'esya' ? `<div class="ic-izgara">${icAl('Ağırlık (lb)', icGir('kg', x.kg, '0', 8))}</div>` : ''}<p class="ic-hata" role="alert"></p>
    <div class="en-alt"><button type="button" class="dugme ana" data-en-is="kaydet">${EN.yeni ? 'Çantaya ekle' : 'Kaydet'}</button> <button type="button" class="dugme" data-en-is="vazgec">Vazgeç</button></div>`;
}
/* adı, türü ve özellikleri tek pencerede: yeni eşya */
function enYeniAc(ad) {
  const c = enKisi(); if (!c) return; Object.assign(EN, { yeni: true, yeniAd: String(ad || '').slice(0, 60), turlu: true, x: { t: 'esya' } });
  document.getElementById('modal-icerik').innerHTML = `<h3>Yeni eşya</h3><div class="en-kutu" data-en="">${enForm(c, '', EN.x, '', true)}</div>`; document.getElementById('modal').hidden = false; document.querySelector('[data-en-ad]').focus();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-en-yeni]'); if (!b) return; const g = b.closest('.s-yeni') && b.closest('.s-yeni').querySelector('[data-yeni-esya]'); enYeniAc(b.dataset.enYeni || (g && g.value.trim()) || ''); });
const EN_NOT = { silah: 'Kuşanınca saldırılarına eklenir.', zirh: 'Kuşanınca üstündeki zırhın yerine geçer.', kalkan: '', taki: 'Zırhınla birlikte takılır.', iksir: '', firlat: 'Hedef seçip “Fırlat”a bas.', sarf: '' };
{
  const _html = esyaDetayHTML;
  esyaDetayHTML = function (metin) {
    const c = enKisi(), o = ozKendi(metin), n = esyaNotu(c, metin), sahip = !!c && (EN.sayfadan || !!n || !!(c.ozelIcerik && o) || ozEkipmanSatirlari(c).includes(String(metin).trim())), tur = o && o.t !== 'esya' ? o : null;
    const h = tur ? `<h3>${esc(metin)}</h3><p class="modal-alt"><b>${esc(IC_TUR.find(z => z[0] === o.t)[1])}</b> · ${esc(icTurYazi(o))}</p>${o.sarj ? `<p class="modal-alt">⚡ ${esc(icSarjYazi(o))}</p>` : ''}${EN_NOT[o.t] ? `<p class="modal-not">${EN_NOT[o.t]}</p>` : ''}${o.metin ? `<p class="modal-metin">${enMetinHTML(o.metin)}</p>` : ''}` : esyaBul(metin) || !sahip ? _html(metin) : `<h3>${esc(metin)}</h3>${n ? '' : '<p class="modal-alt">Bu eşyanın henüz bir açıklaması yok. Silah, zırh, yüzük ya da iksir gibi bir şeyse türünü de seçebilirsin.</p>'}`;
    if (!sahip) return h;
    const T = enTurOlur(c, metin), g = T && !tur && esyaBul(metin) ? `<h3>${esc(metin)}</h3><p class="modal-alt">Adı buna benziyor:</p>${h.replace('<h3>', '<h4>').replace('</h3>', '</h4>')}` : h;
    const K = ozEkipmanSatirlari(c).includes(String(metin).trim()) && kulBilgi(c, metin), son = !T && !tur && esyaBul(metin) && satirAdet(metin).adet > 1 ? g.replace(/<h3>[^]*?<\/h3>/, () => `<h3>${esc(metin)}</h3>`) : g;
    const kal = K ? `<div class="en-kul" data-en="${esc(metin)}"><span>Kalan kullanım: <b>${K.max - K.kul}</b> / ${K.max}</span><button type="button" class="dugme kucuk" data-en-kul="1" title="Bir kullanım düş"${K.max - K.kul <= 1 ? ' disabled' : ''}>−1</button><button type="button" class="dugme kucuk" data-en-kul="-1" title="Bir kullanım geri ekle"${K.kul < 1 ? ' disabled' : ''}>+1</button></div>` : '';
    return `${son}${kal}<div class="en-kutu" data-en="${esc(metin)}">${n ? `<p class="modal-metin">${enMetinHTML(n)}</p>` : ''}<button type="button" class="dugme kucuk" data-en-is="ac">✎ ${T ? 'Türünü ve açıklamasını düzenle' : n ? 'Açıklamayı düzenle' : esyaBul(metin) ? 'Kendi notunu ekle' : 'Açıklama yaz'}</button></div>`;
  };
}
/* bonus veren iksir içildi: etki süresi dolunca, dinlenince ya da × ile kalkar; aynı iksir üst üste binmez */
function iksirIc(c, x) {
  if (!icBonusVar(x)) return ''; const o = c.oyun = c.oyun || {}, ad = '🧪 ' + x.ad, n = parseInt(x.sure);
  o.etkiler = (Array.isArray(o.etkiler) ? o.etkiler : []).filter(e => e.ad !== ad).concat([{ id: tpId(), iksir: true, ad, b: icBonusAl({}, x), sure: x.sure, zar: '', turler: [], kons: false, kalanTur: n || undefined, kimden: c.ad || 'Ben', kaynakEsId: c.esId || 'ben' }]);
  return esc(`${icBonusYazi(x)} (${x.sure === 'uzun' ? 'uzun dinlenmeye kadar' : icSureYazi(x.sure)})`);
}
if (typeof kaynakYenile === 'function') {
  const _ky = kaynakYenile; kaynakYenile = function (c, s, tur) {
    const r = _ky.apply(this, arguments), o = c && c.oyun; if (o && Array.isArray(o.etkiler)) o.etkiler = o.etkiler.filter(e => !e.iksir || (tur !== 'uzun' && (e.kalanTur == null || (e.kalanTur -= 600) > 0))); if (o) hesapla(c); return r;
  };
}
/* DM saati ilerletince (yolculuk ya da haritanın saati) iksirlerin süresi de azalır; 1 dakika = 10 tur */
function iksirZaman(dk) {
  if (!(dk > 0) || typeof dm === 'undefined') return 0; let say = 0;
  dm.karakterler.forEach(k => {
    const o = k.ch && k.ch.oyun; if (!o || !Array.isArray(o.etkiler)) return; const biten = [];
    o.etkiler = o.etkiler.filter(e => { if (!e.iksir || e.kalanTur == null) return true; e.kalanTur -= dk * 10; if (e.kalanTur > 0) return true; biten.push(e.ad); return false; });
    if (biten.length) { say++; hesapla(k.ch); kayitEkle({ kim: k.ch.ad, ne: `⏱ ${biten.join(', ')} sona erdi`, detay: 'saat ilerledi, süresi doldu', toplam: '⏱', oyuncu: true }); }
  });
  return say;
}
const iksirKalan = e => { const n = +e.kalanTur; return e.sure === 'uzun' || !(n > 0) ? '' : n >= 600 ? `${Math.round(n / 60) / 10} saat`.replace('.', ',') : n > 10 ? `${Math.ceil(n / 10)} dakika` : `${n} tur`; };
/* DAY veren iksirin etkisi bitince can yeni üst sınırı aşmaz */
{ const _h = hesapla; hesapla = function (c) {
  const s = _h.apply(this, arguments), o = c && c.oyun; if (!s || !o) return s;
  const v = iksirL(c).some(b => (b.yet || {}).CON || (b.sab || {}).CON); if (o.iksirDay && !v && typeof o.hp === 'number') o.hp = Math.min(o.hp, s.hp); if (v) o.iksirDay = 1; else delete o.iksirDay; return s;
}; }
/* ---------- avantaj, direnç, ek hasar: takılı eşyalar ve içilmiş iksirler */
function esyaEtkiL(c) {
  if (!c) return []; const ad = [String(c.zirh || '').startsWith('oz:') ? c.zirh.slice(3) : '', c.kalkan ? c.kalkanOz : '', ...(c.silahlar || []).filter(i => String(i).startsWith('oz:')).map(i => i.slice(3)), ...(c.takili || [])];
  return [...ad.filter(Boolean).map(a => ozKendi(a)).filter(x => x && IC_KUSAN.includes(x.t)), ...iksirL(c)].filter(icEtkiVar);
}
const esyaAv = (c, k, v) => { const x = esyaEtkiL(c).find(z => icCokVar(z[k], v)); return x ? x.ad : ''; };
{ const _de = durumEtkisi; durumEtkisi = function (dz, tur, yet) {
  const r = _de.apply(this, arguments), c = dz && dz.ch; if (!c) return r; let n = '';
  if (tur === 'kurtarma' && yet) n = esyaAv(c, 'avK', yet); else if (tur === 'kontrol') { const A = OZ._zirhAt && OZ._zirhAt.tur === tur ? OZ._zirhAt : null, k = krBec(tur, yet || '', A ? A.ad : '').k; if (k) n = esyaAv(c, 'avB', k); }
  if (n && !r.av.includes(n)) r.av = [...r.av, n]; return r;
}; }
{ const _ia = krIrkAv; krIrkAv = function (c, s, v) {
  const r = _ia.apply(this, arguments); if (r || !esyaEtkiL(c).some(x => x.avN)) return r; const D = [...(v.durumlar || []), ...(v.tekrarD || [])];
  return ((D.includes('Zehirlenmiş') || /zehir/i.test(v.tip || '')) && esyaAv(c, 'avN', 'zehir')) || ((v.buyu || /^🔁/.test(v.ne || '')) && esyaAv(c, 'avN', 'buyu')) || (D.includes('Korkmuş') && esyaAv(c, 'avN', 'korku')) || (D.includes('Büyülenmiş') && esyaAv(c, 'avN', 'buyulenme')) || '';
}; }
{ const _ie = iniEtki24; iniEtki24 = function (c) { const r = _ie.apply(this, arguments), n = esyaAv(c, 'avN', 'ini'); return n ? { av: [...r.av, n], dez: r.dez } : r; }; }
/* avantajlı beceride pasif değer +5 */
{ const _h = hesapla; hesapla = function (c) { const s = _h.apply(this, arguments); if (s && !s.esyaPasif && c) { s.esyaPasif = true; [['perception', 'pasifAlgi'], ['insight', 'pasifSezgi'], ['investigation', 'pasifAras']].forEach(([b, p]) => { if (typeof s[p] === 'number' && esyaAv(c, 'avB', b)) s[p] += 5; }); } return s; }; }
if (typeof oyuncuDirencleri === 'function' && IC_DM) { const _od = oyuncuDirencleri; oyuncuDirencleri = function (k) {
  return _od.apply(this, arguments).concat(esyaEtkiL(k.ch).filter(x => x.dir).map(x => ({ t: x.dir === 'hepsi' ? ['hepsi'] : [...new Set(IC_DIR.filter(([d]) => icCokVar(x.dir, d)).flatMap(z => hasarTurleri(z[1])))], ad: x.ad })));
}; }
/* silahın ek hasar zarı: isabet edince hasarla birlikte atılır, kritikte iki katı */
const ekZarli = (c, ad) => { const a = ad && typeof yanSatir === 'function' ? yanSatir(hesapla(c.ch), ad) : null; return a && a.ekZ ? a : null; };
if (typeof kritikEkler === 'function') { const _ke = kritikEkler; kritikEkler = function (c, ifade, sald, kritik) {
  const L = _ke.apply(this, arguments), a = (sald === 'melee' || sald === 'ranged') && ekZarli(c, OZ._hasarAd); if (!a) return L; const r = ozIfade(a.ekZ, kritik); return [...L, { ad: '✨', tur: a.ekT, toplam: r.toplam, detay: r.detay }];
}; }
if (typeof silahBuyulu === 'function') { const _sb = silahBuyulu; silahBuyulu = function (c, ad) { return _sb.apply(this, arguments) || !!ekZarli(c, ad); }; }
/* ---------- iksiri yanındakine içirme: 2014'te eylem, 5.5'te bonus eylem */
const IV_HAZIR = [[/panzehir|antitoxin/i, 'Panzehir'], [/ateş direnci|fire resistance/i, 'Ateş Direnci İksiri']];
const ivHazir = ad => (ozTur(ad) ? '' : (IV_HAZIR.find(x => x[0].test(ad)) || [])[1] || '');
const iksirMi = x => ozSarfTur(x) === 'iksir' || !!ivHazir(satirAdet(x).ad) && !!ozSarfTur(x);
function iksirVer(i) {
  const c = tpBaglam(), satir = c && ozEkipmanSatirlari(c.ch)[i]; if (!satir || !iksirMi(satir)) return; const ad = satirAdet(satir).ad, tur = K24(c.ch) ? 'b' : 'e', x = ozTur(satir) === 'iksir' ? ozKendi(satir) : null, zar = iyilesmeIksiri(ad) ? IKSIR_ZAR(ad) : '', hz = ivHazir(ad);
  if (!ekoIzin(c, tur, 'İksir içirme')) return;
  tpKisiSec({ baslik: `🧪 ${ad}: kime içiriyorsun?`, aciklama: `${tur === 'b' ? 'Bonus eylem' : 'Eylem'}: 5 ft yakınındaki, yerde yatan ya da ayakta birine.`, benDahil: false, disi: true }, sec => {
    const c2 = tpBaglam() || c, kim = sec[0]; if (!kim) return;
    if (mzAktif()) { const a = mzBen(c2), b = mzJeton(kim), u = a && b ? mzMesafe(a, b) : 0; if (u > 5) { ekoUyar(`📏 ${kim} ${u} ft uzakta: iksiri içirmek için yanına git (5 ft).`); return; } }
    if (!ekoIzin(c2, tur, 'İksir içirme')) return;
    const L = ozEkipmanSatirlari(c2.ch), j = L[i] === satir ? i : L.indexOf(satir); if (j < 0) return;
    const r = zar ? ozIfade(zar) : null, d = [], bag = gnBagli();
    if (r) { if (bag) gnYolla({ tur: 'iyiles', miktar: r.toplam, enCok: koEnCok(zar), hedef: [kim], ad: '🧪 ' + ad }); d.push(r.detay); }
    if (x && icBonusVar(x)) { if (bag) gnYolla({ tur: 'iksirVer', x, hedef: [kim] }); d.push(icBonusYazi(x)); }
    if (hz) { if (bag) gnYolla({ tur: 'iksirVer', hz, hedef: [kim] }); d.push((YETENEK_ETKI[hz].yazi || (() => ''))({})); }
    if (x && x.metin) d.push(x.metin); d.push(bag ? 'DM\'e gitti' : 'oturum dışı: karşı taraf kendi sayfasına elle ekler', kulAzalt(c2.ch, j)); ekoHarca(c2, tur, 'İksir içirme');
    const g = { ad: `🧪 ${ad} → ${kim}`, toplam: r ? '+' + r.toplam : '✓', detay: esc(d.filter(Boolean).join(' · ')) }; ykBitir(c2, g); if (c2.kayit) c2.kayit(g.ad, g);
  });
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-iksir-ver]'); if (b && !IC_DM) { e.stopPropagation(); iksirVer(+b.dataset.iksirVer); } });
/* DM: içirilen iksirin etkisini hedefin karakterine yaz */
if (IC_DM) { const _ev = tpDmEtkiVer; tpDmEtkiVer = function (b, m) {
  if (!m || m.tur !== 'iksirVer') return _ev.apply(this, arguments); const k = esDmKarakter(b.esId), h = hedefAdla(String((Array.isArray(m.hedef) ? m.hedef : [])[0] || '')); if (!k || !h) return undefined;
  const yaz = (ne, detay) => { kayitEkle({ kim: k.ch.ad || 'Oyuncu', ne, detay, toplam: '🧪', oyuncu: true }); ES.cizBekle = true; };
  const x = m.x && icTemizE(Object.assign({}, m.x, { t: 'iksir' })), hz = IV_HAZIR.some(z => z[1] === m.hz) ? m.hz : ''; if (!x && !hz) return undefined; const ad = x ? x.ad : hz;
  if (!h.k) { yaz(`🧪 ${ad} → ${h.ad}`, 'etkisi yalnızca oyuncu karakterlerine kendiliğinden işlenir'); return undefined; }
  if (x) { if (!icBonusVar(x)) return undefined; iksirIc(h.k.ch, x); } else etkiKurH(h, { id: tpId(), etki: true, ad: hz, n: 0, zar: '', turler: [], kons: false, kalanTur: YETENEK_ETKI[hz].sure, kimden: k.ch.ad || 'Oyuncu', kaynakEsId: b.esId });
  yaz(`🧪 ${ad} → ${h.ad}`, x ? icBonusYazi(x) : ''); return undefined;
}; }
/* kalan kullanımı elle düzeltmek (eylem harcamaz) */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-en-kul]'); if (!b) return; const ad = b.closest('.en-kul').dataset.en, c = enKisi(), K = c && kulBilgi(c, ad); if (!K) return;
  kulAyarla(c, ad, Math.max(0, Math.min(K.max - 1, K.kul + +b.dataset.enKul)));
  if (IC_DM) { document.getElementById('sayfa').innerHTML = sayfaOlustur(c, hesapla(c)); dmKaydet(); } else ciz(false);
  document.getElementById('modal-icerik').innerHTML = esyaDetayHTML(ad);
});
/* eşya karakter sayfasından mı açıldı (mağaza ve başlangıç seti düğmelerinde düzenleme çıkmaz) */
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-esya]'); if (t) EN.sayfadan = !!t.closest('#sayfa'); }, true);
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-en-is]'); if (!b) return; const k = b.closest('.en-kutu'), c = enKisi(); let ad = k.dataset.en; if (!c) return;
  if (b.dataset.enIs === 'ac') {
    const o = ozKendi(ad); EN.yeni = false; EN.turlu = enTurOlur(c, ad); EN.x = o ? JSON.parse(JSON.stringify(o)) : { t: 'esya' };
    k.innerHTML = enForm(c, ad, EN.x, esyaNotu(c, ad), EN.turlu); (k.querySelector('.ic-turler [aria-pressed="true"]') || k.querySelector('textarea')).focus(); return;
  }
  if (b.dataset.enIs === 'kaydet') {
    const not = k.querySelector('textarea').value, hata = m => { k.querySelector('.ic-hata').textContent = '⚠ ' + m; };
    if (EN.turlu) {
      const x = icOku(k, EN.x), h = icTurDenetle(x); if (EN.yeni) {
        const y = icMetin(satirAdet(k.querySelector('[data-en-ad]').value.trim()).ad, 60), n = satirAdet(k.querySelector('[data-en-ad]').value.trim()).adet; if (!y) { hata('Eşyaya bir ad yazın.'); return; }
        if (x.t !== 'esya' && (IC_HAZIR.e.has(icAdS(y)) || ozKendi(y))) { hata(`"${y}" adında bir eşya zaten var; başka bir ad yazın.`); return; } if (h) { hata(h); return; }
        ad = n > 1 ? `${n} ${y}` : y; c.ekipman = [...ozEkipmanSatirlari(c), ad].join('\n'); EN.yeni = false;
      }
      if (h) { hata(h); return; } const yeni = enTurYaz(c, ad, x); if (enAnahtar(yeni) !== enAnahtar(ad)) { esyaNotYaz(c, ad, ''); ad = yeni; }
    }
    esyaNotYaz(c, ad, not);
    if (IC_DM) { document.getElementById('sayfa').innerHTML = sayfaOlustur(c, hesapla(c)); dmKaydet(); } else ciz(true);
  }
  if (!ad) { EN.yeni = false; document.getElementById('modal').hidden = true; return; } // yeni eşyadan vazgeçildi
  EN.sayfadan = true; document.getElementById('modal-icerik').innerHTML = esyaDetayHTML(ad);
});
/* tür ya da "neye benziyor" değişince alanlar yenilenir */
document.addEventListener('change', e => {
  const t = e.target; if (!t.matches || !t.matches('[data-en-tur], [data-en-baz]')) return; const k = t.closest('.en-kutu'), c = enKisi(), not = k.querySelector('textarea').value, ad = k.querySelector('[data-en-ad]'); if (!c) return; if (ad) EN.yeniAd = ad.value;
  let x = icOku(k, EN.x);
  if (t.matches('[data-en-tur]')) { const o = ozKendi(k.dataset.en); x = o && o.t === x.t ? JSON.parse(JSON.stringify(o)) : enDoldur(c, ad ? ad.value : k.dataset.en, { t: x.t }); }
  else if (x.t === 'silah') { x._ac = (x._ac || []).filter(b => b !== 'oz'); Object.assign(x, enSilahtan(c, SILAHLAR.find(w => w.id === t.value))); }
  else { const z = ZIRHLAR.find(w => w.id === t.value); if (z) Object.assign(x, enZirhtan(z)); }
  EN.x = x; const s = t.matches('[data-en-tur]') ? '[data-en-tur]' : '[data-en-baz]'; k.innerHTML = enForm(c, k.dataset.en, x, not, EN.turlu); const o2 = k.querySelector(s); if (!o2.hidden) o2.focus();
});
/* ---------- şarjlı eşyanın gücü: "Kullan" (eşya listesi, eylem çubuğu ve zar paneli) */
function enGuc(c, s, r) {
  const x = ozKendi(r.esya); if (!x || !x.sarj) return; const kl = ykKalan(c, r);
  if (kl < x.sarfi) { alert(kl > 0 ? `Yeterli şarj yok (${x.sarfi} gerekir, ${kl} kaldı).` : `${x.ad}: şarjı bitti.${x.yen === 'hic' ? '' : x.yen === 'kisa' ? ' Kısa dinlenmede dolar.' : ' Uzun dinlenmede dolar.'}`); return; }
  const kalan = () => `kalan şarj ${ykKalan(c, r)}/${r.max}`, b = x.buyu && icBuyuAd(x.buyu);
  if (b) {
    const tur = x.eko || ekoBuyuTur(b); if (tur && !ekoIzin(c, tur, x.ad)) return;
    const ek = {}; if (x.eko) ek.tur = x.eko; if (x.kz) Object.assign(ek, { gnKz: x.kz, gnAtak: x.kz - 8 }); else if (!s.buyu) Object.assign(ek, { gnKz: 13, gnAtak: 5 });
    const sv = Math.max(BUYU_BUL[b].seviye, x.bsv || 0); if (sv) ek.sv = sv;
    buyuHakla(b, sv, () => { ykHarca(c, r, x.sarfi); const g = OZ.gecmis[0]; if (g) g.detay = (g.detay || '') + `<br><small>⚡ ${esc(x.ad)} · ${kalan()}</small>`; c.kaydet(); c.yenile(); ozPanel(); }, ek);
    return;
  }
  if (x.eko && !ekoIzin(c, x.eko, x.ad)) return;
  ykHarca(c, r, x.sarfi); if (x.eko) ekoHarca(c, x.eko, x.ad);
  const g = { ad: `⚡ ${x.gucAd || x.ad}`, toplam: '✓', detay: esc([x.gucAd ? x.ad : '', x.metin, esyaNotu(c.ch, x.ad), kalan()].filter(Boolean).join(' · ')) };
  ykBitir(c, g); if (c.kayit) c.kayit(g.ad, g);
}
if (typeof ykTik === 'function') {
  const _yk = ykTik; ykTik = function (v) {
    const c = /^kullan:oe/.test(v) ? tpBaglam() : null; if (!c) return _yk.apply(this, arguments);
    const s = hesapla(c.ch), r = (s.kaynaklar || []).find(x => 'kullan:' + x.id === v); if (r && r.esya) enGuc(c, s, r);
  };
}
if (typeof scPanelHTML === 'function') {
  const _sp = scPanelHTML; scPanelHTML = function (c, s, d) {
    const h = _sp.apply(this, arguments), L = (s.kaynaklar || []).filter(r => r.esya); if (!L.length) return h;
    return h + '<span class="zp-yk-grup zp-yk-esya">⚡ Şarjlı eşyalar</span>' + L.map(r => d('kullan:' + r.id, `${esc(r.ad)} <small>${ykKalan(c, r)}/${r.max}</small>`, r.aciklama, ykKalan(c, r) < 1)).join('');
  };
}
