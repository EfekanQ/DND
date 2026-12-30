/* =====================================================================
   1) aynı adlı karakterleri ayırma   2) 🙈 gizli DM atışı
   3) 🎨 zar rengi   4) 👣 hareket ölçer   5) 😲 sürpriz kontrolü
   6) 🔊 haritada bir noktadan gelen ses   7) Foundry / Universal VTT haritası
   DM ve oyuncu sayfası ortak; ekler5.js'ten sonra yüklenir.
   ===================================================================== */
'use strict';

/* ======================= 1) aynı adlı karakterler ======================= */
/* Hedef, jeton ve inisiyatif ada göre bulunur: DM tarafında her ad tek olmalı. İkinci "Elara" → "Elara (2)" */
const adSade = a => String(a || '').trim().toLocaleLowerCase('tr-TR');
function adAyir(ad, haricK) {
  ad = String(ad || '').trim(); if (!ad) return ad; const H = hrDm();
  const dolu = new Set([
    ...dm.karakterler.filter(k => k !== haricK && k.ch).map(k => k.ch.ad),
    ...(dm.ini.liste || []).filter(x => !x.kid).map(x => x.ad),
    ...(H.bekleyen || []).map(x => x && x.ad), ...(H.npcJeton || []).map(x => x && x.ad),
  ].map(adSade));
  if (!dolu.has(adSade(ad))) return ad;
  const kok = ad.replace(/ \(\d+\)$/, ''); let n = 2; while (dolu.has(adSade(`${kok} (${n})`))) n++;
  return `${kok} (${n})`;
}
/* aynı oyuncu başka cihazdan mı geldi, yoksa aynı adlı başka bir karakter mi? */
function adAyniKisi(a, b) {
  const o1 = adSade(a.oyuncu), o2 = adSade(b.oyuncu);
  return a.sinif === b.sinif && a.irk === b.irk && (!o1 || !o2 || o1 === o2);
}
/* ad değişince inisiyatif satırı, jeton yeri, boyu ve ışığı yeni ada taşınır */
function adDegisti(k, eski, yeni) {
  if (!eski || eski === yeni) return;
  (dm.ini.liste || []).forEach(x => { if (x.kid === k.id) x.ad = yeni; });
  if (dm.karakterler.some(z => z !== k && z.ch && z.ch.ad === eski)) return; // eski ad başkasının: onun jetonuna dokunma
  [dm.harita, ...(Array.isArray(dm.sahneler) ? dm.sahneler.map(s => s.h) : [])].forEach(H => {
    if (H) ['konum', 'boyEk', 'jetonIsik', 'jetonIsikA', 'yuksek', 'jetonAura'].forEach(a => { const o = H[a]; if (o && o[eski] !== undefined) { if (o[yeni] === undefined) o[yeni] = o[eski]; delete o[eski]; } });
  });
}

/* ======================= 2) gizli DM atışı ======================= */
if (E5_DM) {
  const _ke6 = kayitEkle;
  kayitEkle = function (x) {
    if (dm.gizliAt && x && !x.oyuncu && !ZG.uzak && /d\d+\s*\[/.test(String(x.detay || ''))) { x.gizliZar = true; x.ne = '🙈 ' + String(x.ne || ''); }
    return _ke6.apply(this, arguments);
  };
  const _ks6 = esKayitSatir;
  esKayitSatir = function (x) { return x.gizliZar ? { kim: 'DM', ne: '🙈 Gizli zar attı', detay: '', toplam: '?', nat: null, zaman: x.zaman } : _ks6.apply(this, arguments); };
  const _kc6 = kayitCiz;
  kayitCiz = function () {
    const r = _kc6.apply(this, arguments); const m = document.querySelector('#zar-kaydi .dm-mod');
    if (m) m.insertAdjacentHTML('afterend', `<button type="button" class="gz-d${dm.gizliAt ? ' acik' : ''}" data-gz aria-pressed="${!!dm.gizliAt}" title="Açıkken attığınız zarların ne olduğunu ve sonucunu oyuncular görmez; en fazla &quot;Gizli zar attı&quot; yazar. Oyuncuya isabet eden saldırının hasarı yine işler.">🙈 Gizli atış: <b>${dm.gizliAt ? 'AÇIK' : 'kapalı'}</b></button>`);
    try { zgAyarDugmeleri(); } catch (e) { /* yok */ }
    return r;
  };
  document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('[data-gz]')) return; dm.gizliAt = !dm.gizliAt; dmKaydet(); kayitCiz(); });
}

/* ======================= 3) zar rengi ======================= */
const ZR_RENK = ['#8e1c1c', '#c2410c', '#c9a227', '#2e7d32', '#0f766e', '#1e4a9e', '#6a3fb5', '#b03a7a', '#222222', '#f2ead8'];
const zrGecerli = v => /^#[0-9a-f]{6}$/i.test(v || '') ? v : '';
/* açık renkli zarda yazı koyu olsun */
function zrStil(v) {
  if (!zrGecerli(v)) return ''; const [r, g, b] = [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)); const acik = r * 0.299 + g * 0.587 + b * 0.114 > 150;
  return ` style="--zr:${v};--zy:${acik ? '#2a1a0c' : '#fff6e2'};--zk:${acik ? '#7a5a22' : '#f1c76b'}"`;
}
function zrPopKapat() { const p = document.getElementById('zr-pop'); if (p) p.remove(); }
function zrPopAc(b) {
  zrPopKapat(); const p = document.createElement('div'); p.id = 'zr-pop'; const s = ZG.ayar.renk || '';
  p.innerHTML = `<b>🎨 Zar rengi</b><div class="zr-liste">${ZR_RENK.map(r => `<button type="button" data-zr="${r}" class="${r === s ? 'aktif' : ''}" style="background:${r}" title="${r}" aria-label="Renk ${r}"></button>`).join('')}<label title="Başka renk">＋<input type="color" data-zr-ozel value="${s || '#8e1c1c'}"></label></div>
    <div class="zr-ornek zg-kart"${zrStil(s)}>${zgSvg(20, 20)}${zgSvg(6, 6)}</div><button type="button" class="dugme kucuk" data-zr="">Varsayılan</button><small>Oturumdaki herkes zarlarınızı bu renkte görür.</small>`;
  document.body.appendChild(p);
  popYerles(p, b); p._b = b;
}
function zrSec(v) {
  ZG.ayar.renk = zrGecerli(v); zgAyarKaydet(); const p = document.getElementById('zr-pop'); if (!p) return;
  p.querySelectorAll('[data-zr]').forEach(b => b.classList.toggle('aktif', !!b.dataset.zr && b.dataset.zr === ZG.ayar.renk));
  const o = p.querySelector('.zr-ornek'); const y = document.createElement('div'); y.innerHTML = `<i${zrStil(ZG.ayar.renk)}></i>`; o.setAttribute('style', y.firstChild.getAttribute('style') || '');
}
{
  const _zd = zgAyarDugmeleri;
  zgAyarDugmeleri = function () { const r = _zd.apply(this, arguments); document.querySelectorAll('.zg-ayar').forEach(b => { if (!b.parentNode.querySelector('[data-zr-ac]')) b.insertAdjacentHTML('afterend', b.closest('.acilir-ic') ? '<button type="button" class="zr-ac" data-zr-ac>🎨 Zar rengi</button>' : '<button type="button" class="dugme kucuk zr-ac" data-zr-ac title="Zar rengi">🎨</button>'); }); return r; };
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-zr-ac],[data-zr]');
  if (!t) { if (!(e.target.closest && e.target.closest('#zr-pop'))) zrPopKapat(); return; }
  e.preventDefault(); e.stopPropagation();
  if (t.dataset.zrAc !== undefined) { if (document.getElementById('zr-pop')) zrPopKapat(); else zrPopAc(t); } else zrSec(t.dataset.zr);
}, true);
document.addEventListener('input', e => { if (e.target.matches && e.target.matches('[data-zr-ozel]')) zrSec(e.target.value); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') zrPopKapat(); });

/* ======================= 4) hareket ölçer ======================= */
/* yaratığın en yüksek hızı (yürüme, uçma, yüzme…); kıpırdayamıyorsa 0 */
function yurHiz(x) {
  if ((x.durumlar || []).some(d => /Yakalanmış|Kısıtlanmış|Felçli|Taşlaşmış|Bilinçsiz|Etkisiz/.test(d))) return 0;
  const y = x.yad && yaratikBul(x.yad); const L = y ? [...String(y.hiz || '').matchAll(/(\d+)\s*ft/g)].map(m => +m[1]) : []; const E = etkiL({ oyun: x }); return etkiHiz(Math.max(L.length ? Math.max(...L) : 30, E.some(e => e.ad === 'Fly') ? 60 : 0), E);
}
/* sırası gelen jetonun bu turki hareketi: { ft, hiz, uzak: oyuncunun kendi sayacı } */
function yurBilgi() {
  const I = dm.ini; const x = I && I.liste[I.sira]; if (!x) return null;
  const Y = I.yur && I.yur.a === `${I.tur}:${x.ad}` ? I.yur : { ft: 0, ek: 0 }; const k = x.kid && kBul(x.kid);
  if (k) {
    const bagli = typeof ziBagli === 'function' && ziBagli().has(k.ch.esId); const h = hareketHizi(k.ch, hesaplaK(k)); const E = (k.ch.oyun || {}).eko || {};
    return bagli ? { ad: x.ad, ft: +E.ft || 0, hiz: h ? h + (+E.ftEk || 0) : 0, uzak: true } : { ad: x.ad, ft: Y.ft, hiz: h * (1 + Y.ek) };
  }
  return { ad: x.ad, ft: Y.ft, hiz: yurHiz(x) * (1 + Y.ek) };
}
function yurYaz(f) {
  const I = dm.ini; const x = I && I.liste[I.sira]; if (!x) return; const a = `${I.tur}:${x.ad}`;
  if (!I.yur || I.yur.a !== a) I.yur = { a, ft: 0, ek: 0 }; f(I.yur); dmKaydet(); hrDmYenile();
  const el = document.querySelectorAll('.yur-sat'); if (el.length) { const h = yurHTML(); el.forEach(z => { z.outerHTML = h; }); }
}
function yurHTML() {
  const B = yurBilgi(); if (!B) return ''; const as = B.ft > B.hiz;
  return `<div class="sp-satir yur-sat${as ? ' asim' : ''}">👣 Hareket: <b>${B.ft}</b> / ${B.hiz} ft${as ? ' <b>hız aşıldı</b>' : ''}${B.uzak ? ' <small>(oyuncunun kendi sayacı)</small>' : ` <button type="button" class="dugme kucuk" data-yur="atil" title="Atılma (Dash): bu tur hızı kadar daha yürüyebilir">🏃 Atıl</button>${B.ft ? '<button type="button" class="dugme kucuk" data-yur="sifir" title="Bu turun hareketini sıfırla (yanlış taşıdıysanız)">↺</button>' : ''}`}</div>`;
}
if (E5_DM) {
  const _sp6 = siradakiPanel;
  siradakiPanel = function () { return yurHTML() + _sp6.apply(this, arguments); };
  const _br6 = hrDmSec.birak;
  hrDmSec.birak = function (j, x, y) {
    const e = hrDm().konum[j.ad]; const ft = e ? agU(e[0], e[1], x, y, agT(hrDm())) * 5 : 0; const B = yurBilgi();
    const r = _br6.apply(this, arguments);
    if (ft && B && B.ad === j.ad && !B.uzak) yurYaz(Y => { Y.ft += ft; });
    return r;
  };
  hrDmSec.yur = j => { const B = yurBilgi(); return B && B.ad === j.ad ? B : null; };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-yur]'); if (!b) return; if (b.dataset.yur === 'atil') yurYaz(Y => { Y.ek += 1; }); else yurYaz(Y => { Y.ft = 0; Y.ek = 0; }); });
} else {
  hrOySec.yur = j => {
    if (!j.ben || typeof tpBaglam !== 'function') return null; const c = tpBaglam(); if (!c || !ekoSiram(c)) return null;
    const E = ekoAl(c), h = hareketHizi(c.ch); return { ad: j.ad, ft: E.ft || 0, hiz: h ? h + (E.ftEk || 0) : 0 };
  };
}
{
  const _jc6 = hrJetonCiz;
  hrJetonCiz = function (k) {
    const r = _jc6.apply(this, arguments);
    try {
      const J = (k._d && k._d.jetonlar) || [];
      k.querySelectorAll('.hr-jetonlar .hr-jeton').forEach(el => { const j = J[+el.dataset.i]; const B = j && k._sec && k._sec.yur && k._sec.yur(j); if (B && B.ft) el.insertAdjacentHTML('beforeend', `<span class="hr-yur${B.ft > B.hiz ? ' asim' : ''}" title="Bu tur yürüdüğü / hızı (ft)">${B.ft}/${B.hiz}</span>`); });
    } catch (e) { /* yok */ }
    return r;
  };
}

/* ======================= 5) sürpriz kontrolü ======================= */
const SRP = { taraf: 'c', S: null };
function srpGizlilik(x) {
  const k = x.kid && kBul(x.kid); if (k) return +hesaplaK(k).beceri.stealth.bonus || 0;
  const y = x.yad && yaratikBul(x.yad); if (!y) return 0; const m = /Gizlilik\s*([+−-]\s*\d+)/.exec(y.beceri || ''); return m ? parseInt(m[1].replace('−', '-').replace(/\s/g, '')) : yMod(y.puan[1]);
}
function srpPasif(x) {
  const k = x.kid && kBul(x.kid); if (k) return +hesaplaK(k).pasifAlgi || 10;
  const y = x.yad && yaratikBul(x.yad); if (!y) return 10; const m = /pasif Algı\s*(\d+)/i.exec(y.duyu || ''); return m ? +m[1] : 10 + yMod(y.puan[4]);
}
function srpAt() {
  const L = dm.ini.liste.filter(x => x.kid || x.hp !== 0); const cT = SRP.taraf === 'c'; const giz = L.filter(x => !!x.kid !== cT), goz = L.filter(x => !!x.kid === cT);
  SRP.S = { giz: giz.map(x => { const k = x.kid && kBul(x.kid), dz = !!k && durumEtkisi(ozDurumlar(k.ch), 'kontrol', 'stealth'), z1 = zarAt(20), z = dz && dz.dez.length && !dz.av.length ? Math.min(z1, zarAt(20)) : z1, b = srpGizlilik(x); return { ad: x.ad, z, b, t: z + b }; }), goz: goz.map(x => ({ ad: x.ad, p: srpPasif(x) })) };
  /* gizlenenlerden birini bile fark eden sürprize uğramaz */
  const en = Math.min(...SRP.S.giz.map(g => g.t)); SRP.S.goz.forEach(g => { g.s = SRP.S.giz.length > 0 && en > g.p; });
}
function srpCiz() {
  const S = SRP.S, k24 = dm24();
  modalAc(`<h3>😲 Sürpriz kontrolü</h3><p class="bilgi">Gizlenen tarafın Gizlilik zarı, karşı tarafın pasif Algı'sıyla karşılaştırılır. Gizlenenlerden birini bile fark eden sürprize uğramaz. Zarları yalnızca siz görürsünüz.</p>
    <div class="srp-taraf">${[['c', '👹 Yaratıklar pusuda'], ['o', '🧑 Oyuncular pusuda']].map(([v, a]) => `<button type="button" class="dugme${SRP.taraf === v ? ' ana' : ''}" data-srp-t="${v}">${a}</button>`).join('')} <button type="button" class="dugme" data-srp="at">🎲 Yeniden at</button></div>
    <div class="srp-iki"><section><h4>Gizlenenler (Gizlilik)</h4>${S.giz.length ? `<ul>${S.giz.map(g => `<li><span>${esc(g.ad)}</span><b>${g.t}</b><small>d20[${g.z}] ${isaret(g.b)}</small></li>`).join('')}</ul>` : '<p class="bilgi">Bu tarafta kimse yok.</p>'}</section>
    <section><h4>Fark etmeye çalışanlar</h4>${S.goz.length ? `<ul>${S.goz.map((g, i) => `<li><label><input type="checkbox" data-srp-g="${i}"${g.s ? ' checked' : ''}> <span>${esc(g.ad)}</span></label><small>pasif Algı ${g.p}</small></li>`).join('')}</ul><small>İşaretliler sürprize uğrar; elle değiştirebilirsiniz.</small>` : '<p class="bilgi">Bu tarafta kimse yok.</p>'}</section></div>
    <p class="bilgi">${k24 ? '<b>5.5:</b> sürprize uğrayan inisiyatifi dezavantajla atar. Uygulayınca bir zar daha atılır ve düşük olanı kalır.' : '<b>2014:</b> sürprize uğrayan ilk turunda hareket edemez, eylem yapamaz; o turu bitene kadar tepki de kullanamaz.'}</p>
    <p class="zi-alt"><button type="button" class="dugme ana" data-srp="uygula"${S.goz.length && S.giz.length ? '' : ' disabled'}>✔ Uygula</button> <button type="button" class="dugme" data-eylem="kapat">Vazgeç</button></p>`);
}
function srpAc() { if (!dm.ini.liste.some(x => x.kid) || !dm.ini.liste.some(x => !x.kid)) { alert('Sürpriz kontrolü için inisiyatif listesinde hem oyuncu hem yaratık olmalı.'); return; } srpAt(); srpCiz(); }
function srpUygula() {
  const I = dm.ini; const adlar = new Set(SRP.S.goz.filter(g => g.s).map(g => g.ad)); const k24 = dm24(); const not = [];
  I.liste.forEach(x => { delete x.sasir; });
  if (!k24 && (I.tur || 1) <= 1) I.liste.slice(0, I.sira).forEach(x => adlar.delete(x.ad)); // ilk turunu zaten oynamış
  I.liste.forEach(x => { if (!adlar.has(x.ad)) return; if (k24) { const y = zarAt(20) + (+x.bonus || 0), e = +x.deger || 0; x.deger = Math.min(e, y); not.push(`${x.ad} ${e}→${x.deger}`); } else { x.sasir = true; not.push(x.ad); } });
  if (k24) { const s = I.liste[I.sira]; iniSirala(); I.sira = (I.tur || 1) <= 1 ? 0 : Math.max(0, I.liste.indexOf(s)); }
  kayitEkle({ kim: 'DM', ne: '😲 Sürpriz kontrolü', detay: `Gizlilik: ${SRP.S.giz.map(g => `${g.ad} ${g.t}`).join(', ')}`, toplam: adlar.size, dmOzel: true });
  if (adlar.size) kayitEkle({ kim: 'DM', ne: k24 ? '😲 Sürpriz: inisiyatif dezavantajlı' : '😲 Sürprize uğradı', detay: not.join(', '), toplam: '😲', oyuncu: true });
  document.getElementById('modal').hidden = true; dmKaydet(); ciz();
}
const SRP_ETIKET = 'Sürprize uğradı';
if (E5_DM) {
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-srp],[data-srp-t]'); if (!b) return;
    if (b.dataset.srpT) { SRP.taraf = b.dataset.srpT; srpAt(); srpCiz(); return; }
    const a = b.dataset.srp; if (a === 'ac') srpAc(); else if (a === 'at') { srpAt(); srpCiz(); } else if (a === 'uygula') srpUygula();
  });
  document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.srpG !== undefined && SRP.S) SRP.S.goz[+e.target.dataset.srpG].s = e.target.checked; });
  const dug = '<button type="button" class="dugme kucuk" data-srp="ac" title="Gizlilik zarını pasif Algı ile karşılaştırır, fark etmeyenleri sürprize uğratır">😲 Sürpriz</button>';
  const _mh6 = masaHTML; masaHTML = function () { const h = _mh6.apply(this, arguments); return dm.ini.liste.length ? h.replace('<div class="masa-alt">', '<div class="masa-alt">' + dug + ' ') : h; };
  /* 2014: sürprize uğrayanın ilk turu bitince etki kalkar */
  const _ii6 = iniIlerle;
  iniIlerle = function () {
    const x = dm.ini.liste[dm.ini.sira]; const r = _ii6.apply(this, arguments);
    if (x && x.sasir) { delete x.sasir; kayitEkle({ kim: x.ad, ne: 'Sürpriz etkisi geçti', detay: '', toplam: '✔', oyuncu: true }); }
    return r;
  };
  const _ig6 = esIniGorunum;
  esIniGorunum = function () { const r = _ig6.apply(this, arguments); if (r) dm.ini.liste.forEach((x, i) => { if (x.sasir && r.liste[i]) { r.liste[i].sasir = true; r.liste[i].durumlar = [SRP_ETIKET, ...r.liste[i].durumlar]; } }); return r; };
  const _sp7 = siradakiPanel;
  siradakiPanel = function () { const x = dm.ini.liste[dm.ini.sira]; return (x && x.sasir ? `<div class="sp-satir srp-uyari">😲 <b>${esc(x.ad)} sürprize uğradı:</b> bu tur hareket edemez, eylem yapamaz.</div>` : '') + _sp7.apply(this, arguments); };
  const _fk6 = tpFirsatKontrol;
  tpFirsatKontrol = function (J, ad, eski) { const S = new Set(dm.ini.liste.filter(x => x.sasir && x.ad !== ad).map(x => x.ad)); return _fk6.call(this, J.filter(z => z.ad === ad || (!z.bekle && !S.has(z.ad))), ad, eski); }; // bekleyen yaratık savaşta değil
  /* gizli jetonun fırsat saldırısı satırı adını oyunculara belli etmesin */
  const _eh6 = esHerkese; esHerkese = function (x) { return x.firsat && hrDm().gizli[x.firsat.y] ? false : _eh6.apply(this, arguments); };
} else {
  const sasirdim = () => { const c = typeof tpBaglam === 'function' && tpBaglam(); return !!c && ekoZorunlu() && ES.ini.liste.some(x => x.sasir && (x.esId ? x.esId === c.ch.esId : x.ad === c.ch.ad)); };
  const _iz6 = ekoIzin; ekoIzin = function (c, tur, ne) { return sasirdim() ? ekoUyar('😲 Sürprize uğradın: ilk turun bitene kadar hareket edemez, eylem ve tepki kullanamazsın.') : _iz6.apply(this, arguments); };
  const _mf6 = hrOySec.maxFt; hrOySec.maxFt = function (j) { return j.ben && sasirdim() ? 0 : _mf6 ? _mf6.apply(this, arguments) : null; };
  const _om6 = esOyuncuMesaj;
  esOyuncuMesaj = function (m) { const once = sasirdim(); const r = _om6.apply(this, arguments); if (m && m.t === 'ini' && !once && sasirdim()) esBildirimGoster('😲 Sürprize uğradın! İlk turun bitene kadar hareket edemez, eylem ve tepki kullanamazsın.'); return r; };
}

/* ======================= 6) haritada bir noktadan gelen ses ======================= */
/* eşyada x.ses = { t: tür, r: duyulma ft, v: seviye %, kapali }. Jeton yaklaştıkça ses artar. */
const SN_VARS = { t: 'dere', r: 40, v: 80 }; const SN = { C: new Map(), id: null };
const SN_TUR = Object.keys(OS_TUR).filter(t => t !== 'kapali' && t !== 'oto');
function snTam(s) { s = s || {}; return { t: SN_TUR.includes(s.t) ? s.t : 'dere', r: e5Say(s.r, 5, 200, 40), v: e5Say(s.v, 5, 100, 80), kapali: !!s.kapali }; }
const snEsya = x => x.ses || x.t === 'ses' ? snTam(x.ses || SN_VARS) : null;
function osNoktaListe() {
  if (E5_DM) return (hrDm().esyalar || []).map(x => { const s = snEsya(x), q = agEsya(x, agT(hrDm())); return s && !s.kapali ? { id: x.id, x: q[0] + q[2] / 2, y: q[1] + q[3] / 2, t: s.t, r: s.r, v: s.v } : null; }).filter(Boolean);
  const h = ES.harita; return h && Array.isArray(h.sesNokta) ? h.sesNokta.slice(0, 40).map((n, i) => Object.assign(snTam(n), { id: String(n.id || i), x: +n.x || 0, y: +n.y || 0 })) : [];
}
/* kulak: oyuncuda kendi jetonu, DM'de oyuncu jetonlarının en yakını */
function snKulak() {
  const J = E5_DM ? hrDmJetonlar().filter(j => j.oyuncu) : ((ES.harita || {}).jetonlar || []).filter(j => j.esId && j.esId === ch.esId);
  return J.map(j => agOrta(j, agT()));
}
function snDuzey(n, K) {
  if (!K.length) return E5_DM ? n.v / 100 * 0.5 : 0;
  const u = Math.min(...K.map(([x, y]) => Math.max(Math.abs(x - n.x), Math.abs(y - n.y)) * 5)); return u >= n.r ? 0 : n.v / 100 * Math.pow(1 - u / n.r, 1.4);
}
function snDenetle() {
  const ac = OS.ayar.acik && OS.ctx; let L = [];
  if (ac) { const N = osNoktaListe(); if (N.length) { const K = snKulak(); L = N.map(n => [n, snDuzey(n, K)]).filter(z => z[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4); } }
  const kal = new Set();
  L.forEach(([n, d]) => {
    const a = n.id + ':' + n.t; kal.add(a); let M = SN.C.get(a);
    if (!M) { M = { ctx: OS.ctx, ana: OS.ctx.createGain(), tur: '', dugum: [], zaman: [] }; M.ana.gain.value = 0.0001; M.ana.connect(OS.ana); SN.C.set(a, M); osMotor(n.t, M); }
    M.duzey = d; M.ana.gain.setTargetAtTime(d, OS.ctx.currentTime, 0.25);
  });
  SN.C.forEach((M, a) => { if (kal.has(a)) return; SN.C.delete(a); try { M.ana.gain.setTargetAtTime(0.0001, M.ctx.currentTime, 0.15); } catch (e) { /* yok */ } setTimeout(() => { osDurdur(M); try { M.ana.disconnect(); } catch (e) { /* yok */ } }, 700); });
}
setInterval(() => { try { snDenetle(); } catch (e) { console.error(e); } }, 400);
if (E5_DM) {
  const _hg6 = haritaGorunum;
  haritaGorunum = function () { const a = arguments, t = this; return shYayinIle(() => { const d = _hg6.apply(t, a); if (d) { const L = osNoktaListe(); if (L.length) d.sesNokta = L; } return d; }); };
  const snPanel = () => {
    const x = (hrDm().esyalar || []).find(z => z.id === SN.id); if (!x) return ''; const s = snEsya(x); const ad = heAd(x);
    const kay = (key, et, en, cok, adim, bir) => `<label class="isk-sat"><span>${et}</span><input type="range" data-sn="${key}" min="${en}" max="${cok}" step="${adim}" value="${s[key]}"><b>${s[key]}${bir}</b></label>`;
    return `<div class="hx-p-bas"><b>🔊 Ses: ${esc(ad)}</b><button type="button" data-hx="kapat" title="Kapat">×</button></div>
      <div class="hx-p-hava">${SN_TUR.map(t => `<button type="button" class="dugme kucuk${s && s.t === t ? ' ana' : ''}" data-sn-tur="${t}">${OS_TUR[t].ikon} ${esc(OS_TUR[t].ad)}</button>`).join('')}</div>
      ${s ? `${kay('r', 'Duyulma uzaklığı', 5, 200, 5, ' ft')}${kay('v', 'Seviye', 5, 100, 5, '%')}
      <div class="hx-p-sat"><button type="button" class="dugme kucuk" data-sn-is="kapa">${s.kapali ? '🔊 Sesi aç' : '🔇 Sustur'}</button>${x.t === 'ses' ? '' : '<button type="button" class="dugme kucuk" data-sn-is="sil">✕ Sesi kaldır</button>'}</div>` : '<p class="hx-p-not">Bu eşyadan ses gelmiyor. Bir ses seçin.</p>'}
      <p class="hx-p-not">Her oyuncu sesi kendi jetonunun uzaklığına göre duyar: yaklaştıkça artar. Siz en yakındaki oyuncunun duyduğunu duyarsınız. Oyuncuların harita üstündeki 🔇 düğmesiyle sesi bir kez açması gerekir.</p>`;
  };
  const snYaz = (f, ciz6) => { const H = hrDm(); const x = (H.esyalar || []).find(z => z.id === SN.id); if (!x) return; f(x); hrDmYenile(); clearTimeout(SN.zaman); SN.zaman = setTimeout(dmKaydet, 250); if (ciz6) hxPanelYaz(HR.dmKok, 'sesn', snPanel()); };
  const _ei6 = hxEsyaIslem;
  hxEsyaIslem = function (ne) {
    if (ne === 'ses') { SN.id = HX.secEsya; const h = snPanel(); if (h) hxPanelYaz(HR.dmKok, 'sesn', h); return; }
    const r = _ei6.apply(this, arguments); if (ne === 'sil' && HR.dmKok) { const p = HR.dmKok.querySelector('.hx-panel'); if (!p.hidden && p.dataset.tur === 'sesn') p.hidden = true; } return r;
  };
  document.addEventListener('input', e => { const t = e.target; if (!t.dataset || !t.dataset.sn) return; snYaz(x => { x.ses = Object.assign(snEsya(x), { [t.dataset.sn]: +t.value }); }); const b = t.parentNode.querySelector('b'); if (b) b.textContent = t.value + (t.dataset.sn === 'r' ? ' ft' : '%'); });
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-sn-tur],[data-sn-is]'); if (!b) return;
    if (b.dataset.snTur) { snYaz(x => { const s = snTam(x.ses || SN_VARS); s.t = b.dataset.snTur; delete s.kapali; x.ses = s; }, true); if (!OS.ayar.acik) osAc(); }
    else if (b.dataset.snIs === 'kapa') snYaz(x => { const s = snEsya(x); s.kapali = !s.kapali; if (!s.kapali) delete s.kapali; x.ses = s; }, true);
    else snYaz(x => { delete x.ses; }, true);
  });
}

/* ======================= 7) Foundry / Universal VTT haritası ======================= */
/* duvarlar kare birimine çevrilir; dönen: { ad, gen, yuk (kaynak px), hucre (kaynak px), ox, oy, duvarlar, isiklar, sesler, igneler, resim } */
const FV_SES = [[/water|river|stream|creek|fall|fountain|brook|ocean|sea|wave/i, 'dere'], [/thunder|storm/i, 'firtina'], [/rain/i, 'yagmur'], [/snow|blizzard/i, 'kar'], [/wind/i, 'ruzgar'], [/fire|torch|flame|camp|hearth/i, 'ates'], [/tavern|inn|crowd|pub/i, 'meyhane'], [/forge|smith|anvil/i, 'demirci'], [/cave|dungeon|drip|cavern/i, 'zindan'], [/forest|bird|jungle|wood/i, 'orman']];
const fvRenk = c => { if (typeof c === 'number' && c >= 0) return '#' + Math.round(c).toString(16).padStart(6, '0').slice(-6); const m = /^#?([0-9a-f]{6}|[0-9a-f]{8})$/i.exec(String(c || '')); return m ? '#' + m[1].slice(-6).toLowerCase() : '#ffd9a0'; };
function fvFoundry(o) {
  const G = o.grid && typeof o.grid === 'object' ? o.grid : { size: o.grid, distance: o.gridDistance, type: o.gridType }; const S0 = +G.size || 100, uz = +G.distance || 5, ft = !/^\s*(m|mt|metre|meter|km|mi|mil)/i.test(String(G.units ?? o.gridUnits ?? '')); const W = +o.width, H = +o.height;
  /* bir kare 10, 15… ft ise 5 ft'lik karelere bölünür */
  const gt = +G.type || 0, alti0 = { 2: 'R', 3: 'r', 4: 'Q', 5: 'q' }[gt] || '', cs = parseInt(((o._stats || {}).coreVersion) || '0', 10) || 0;
  /* altıgende ölçü iki düz kenarın arası; eski sürümler köşeden köşeyi yazar */
  /* Foundry'nin "tek" ızgarasında ilk satır yarım altıgenle başlar: bizde 'R' / 'Q' */
  let alti = alti0; const eskiAlti = alti && (((o.flags || {}).core || {}).legacyHex === true || (cs > 0 && cs < 11)), S1 = eskiAlti ? S0 * AG_K : S0;
  const bol = !alti && ft && uz > 5 && uz <= 50 && uz % 5 === 0 && S0 / (uz / 5) >= 10 ? uz / 5 : 1, S = S1 / bol; if (!(W > 0) || !(H > 0) || S < 10) throw new Error('Sahne boyutu okunamadı.');
  const pd = Number.isFinite(+o.padding) && o.padding !== null ? +o.padding : 0.25; const ax_ = alti && !agSatir(alti) ? AG_K * S : alti ? S : S0, ay_ = agSatir(alti) ? AG_K * S : alti ? S : S0, nx_ = Math.ceil(pd * W / ax_), ny_ = Math.ceil(pd * H / ay_); let px = nx_ * ax_, py = ny_ * ay_;
  /* kayık yönde tek sayıda sıra: v12 kenar payını yarım altıgen kaydırır, eskisinde ızgaranın kendisi kayar */
  if (alti && (agSatir(alti) ? ny_ : nx_) % 2) { if (cs && cs < 12) alti = { r: 'R', R: 'r', q: 'Q', Q: 'q' }[alti]; else if (agSatir(alti)) px += S / 2; else py += S / 2; } const kx = v => (v - px) / S, ky = v => (v - py) / S;
  const LV = fvKatlar(o), ilkBg = LV.find(l => l.bg && l.bg.src), bg = o.background && o.background.src ? o.background : (ilkBg || {}).bg || o.background || {}; if (LV.length === 1 && !(LV[0].bg || {}).src) LV[0].bg = bg; const sx = +(bg.offsetX ?? o.shiftX) || 0, sy = +(bg.offsetY ?? o.shiftY) || 0; const bir = 5 * bol / uz;
  const duvarOku = (w, L) => {
    if (!w || !Array.isArray(w.c) || w.c.length < 4) return null; const d = { x1: kx(w.c[0]), y1: ky(w.c[1]), x2: kx(w.c[2]), y2: ky(w.c[3]) }, yt = fvYt(w, L, bir); if (yt) d.yt = yt;
    if (+w.door > 0) return Object.assign(d, { k: true, a: +w.ds === 1 }, +w.door === 2 ? { gz: true } : {}, +w.ds === 2 ? { kl: true } : {});
    const eskiS = w.sight === undefined; const g = +(eskiS ? w.sense ?? 1 : w.sight), h = +(w.move ?? 1); // eski sürüm: 0 yok, 1 tam, 2 sınırlı · yeni: 0, 10 sınırlı, 20 tam, 30/40 uzaklığa bağlı
    if (!g && !h) return null;
    d.t = !g ? 'gorunmez' : (eskiS ? g === 2 : g === 10) ? 'agac' : !eskiS && g >= 30 ? 'pencere' : !h ? 'sahte' : +w.dir > 0 ? 'tekyon' : '';
    if (d.t === 'tekyon' && +w.dir === 2) return Object.assign({}, d, { x1: d.x2, y1: d.y2, x2: d.x1, y2: d.y1 }); return d;
  };
  const eksi = l => { const c = l.config || l; return !!c.negative || (c.negative === undefined && +c.luminosity < 0) || +l.t === 2; }, isik0 = (o.lights || []).filter(Boolean);
  const karanlikOku = L => isik0.filter(l => fvKatta(l, L, LV)).filter(l => eksi(l) && !l.hidden).map(l => { const c = l.config || l; return { x: kx(+l.x), y: ky(+l.y), r: Math.max(+c.bright || 0, +c.dim || 0) * bir / 5 }; }).filter(l => l.r > 0);
  const isikOku = L => isik0.filter(l => fvKatta(l, L, LV) && !eksi(l)).map(l => { const c = l.config || l; const p = (+c.bright || 0) * bir, t = Math.max(p, (+c.dim || 0) * bir); const an = String((c.animation || l.lightAnimation || {}).type || ''); return { x: kx(+l.x), y: ky(+l.y), r: p, l: t - p, c: fvRenk(c.color ?? l.tintColor), aci: +c.angle || 360, yon: (((+l.rotation || 0) + 90) % 360 + 360) % 360, yk: Number.isFinite(+l.elevation) && l.elevation !== null && (+l.elevation - L.alt) > 0 ? Math.round((+l.elevation - L.alt) * bir) : 5, kapali: !!l.hidden, s: /torch|flame|fire|flicker/i.test(an) ? 'titreme' : /pulse|wave|energy|ghost/i.test(an) ? 'nabiz' : '' }; });
  const sesOku = L => (o.sounds || []).filter(s => fvKatta(s, L, LV)).map(s => { const t = s && !s.hidden && FV_SES.find(([re]) => re.test(decodeURIComponent(String(s.path || '').replace(/%(?![0-9a-f]{2})/gi, '')).split('/').pop())); return t ? { x: kx(+s.x), y: ky(+s.y), t: t[1], r: (+s.radius || 8) * bir, v: Math.round((+s.volume || 0.5) * 100) } : null; });
  const igneOku = L => (o.notes || []).filter(n => n && n.text && fvKatta(n, L, LV)).map(n => ({ x: kx(+n.x), y: ky(+n.y), ad: String(n.text).slice(0, 80) }));
  const hv = [[/blizzard/i, 'tipi'], [/snow/i, 'kar'], [/storm|thunder/i, 'firtina'], [/rain/i, 'yagmur'], [/fog|mist/i, 'sis']].find(([re]) => re.test(String(o.weather || ''))), kr = +((o.environment || {}).darknessLevel ?? o.darkness) || 0;
  const surum = parseInt(((o._stats || {}).coreVersion) || '0', 10) || 0, karolar = (o.tiles || []).filter(q => q && ((q.texture || {}).src || q.img) && +q.width > 0 && +q.height > 0 && !q.hidden), BG = fvBolgeler(o, LV, kx, ky, S, bir, alti);
  const katlar = LV.map(L => {
    const K = karolar.filter(q => fvKatta(q, L, LV)).map(q => {
      const e = fvSayi(q.elevation) ?? fvSayi(((q.flags || {}).levels || {}).rangeBottom), cok = LV.length > 1 && e != null, ax = surum >= 14 && Number.isFinite(+q.anchorX) ? +q.anchorX : 0, ay = surum >= 14 && Number.isFinite(+q.anchorY) ? +q.anchorY : 0, oc = q.occlusion || {}, md = Array.isArray(oc.modes) ? Math.max(0, ...oc.modes) : +oc.mode || 0;
      return { x: kx(+q.x - ax * q.width), y: ky(+q.y - ay * q.height), w: q.width / S, h: q.height / S, r: +q.rotation || 0, ust: (!cok && q.overhead === true) || (e != null && e - L.alt >= Math.min(8, (L.ust - L.alt) * 0.8)) || (!cok && surum >= 12 && md > 0 && e !== 0), agac: md === 3 || md === 4 || /tree|foliage|canopy|leaves|branch/i.test((q.texture || {}).src || q.img), z: +(q.sort ?? q.z) || 0, saydam: +(q.alpha ?? 1), yol: fvDosya((q.texture || {}).src || q.img) };
    }).sort((x, y) => x.z - y.z);
    return { id: L.id, ad: LV.length > 1 ? `${o.name || 'Harita'} · ${L.ad}` : o.name, alt: L.alt, altigen: alti, gen: W, yuk: H, hucre: S, ox: sx, oy: sy, duvarlar: (o.walls || []).filter(w => fvKatta(w, L, LV)).map(w => duvarOku(w, L)), isiklar: isikOku(L), sesler: sesOku(L), igneler: igneOku(L), karanlik: karanlikOku(L), hava: hv ? hv[1] : '', kr, bol, karolar: K, bolgeler: BG.L.filter(q => q.kat === L.id), resim: '', resimYol: fvDosya((L.bg || {}).src || (LV.length === 1 ? o.img : '') || '') };
  });
  const dis = [[(o.tokens || []).length, 'jeton'], [(o.drawings || []).length, 'çizim'], [BG.dis, 'bölge davranışı (makro vb.)']].filter(x => x[0] > 0).map(x => x.join(' '));
  return Object.assign({}, katlar[0], { katlar, kf: bir, bol, dis, ilk: o.initialLevel || (LV.find(l => l.alt === 0) || LV[0]).id });
}
const fvDosya = y => { let s = String(y || '').replace(/%(?![0-9a-f]{2})/gi, ''); try { s = decodeURIComponent(s); } catch (e) { /* olduğu gibi */ } return s.split(/[\\/?#]/).filter(Boolean).pop() || ''; };
const fvSayi = v => (v === null || v === undefined || v === '' || !Number.isFinite(+v) ? null : +v);
/* katlar: v14 levels ya da Levels eklentisi; yoksa tek kat. Aşağıdan yukarıya */
function fvKatlar(o) {
  let L = (Array.isArray(o.levels) ? o.levels : Object.values(o.levels || {})).filter(Boolean).map((l, i) => ({ id: String(l._id || 'k' + i), ad: String(l.name || `${i + 1}. kat`).slice(0, 40), alt: fvSayi((l.elevation || {}).bottom), ust: fvSayi((l.elevation || {}).top), bg: l.background, sira: +l.sort || 0 }));
  const E = ((o.flags || {}).levels || {}).sceneLevels; if (!L.length && Array.isArray(E)) L = E.filter(Array.isArray).map((l, i) => ({ id: 'k' + i, ad: String(l[2] || `${i + 1}. kat`).slice(0, 40), alt: fvSayi(l[0]), ust: fvSayi(l[1]), eklenti: true }));
  if (!L.length) return [{ id: '', ad: '', alt: 0, ust: Infinity, tek: true, bg: o.background }];
  L.forEach((l, i) => { if (l.alt == null) l.alt = i * 10; }); L.sort((a, b) => a.alt - b.alt || a.sira - b.sira); L.forEach((l, i) => { if (l.ust == null) l.ust = L[i + 1] && L[i + 1].alt > l.alt ? L[i + 1].alt : l.alt + 10; });
  if (o.background && o.background.src && !L.some(l => (l.bg || {}).src)) { const z = [...L].reverse().find(l => l.alt <= 0) || L[0]; z.bg = o.background; } if (L.length === 1) L[0].tek = true; return L.slice(0, 12);
}
/* öğe bu katta mı: kat listesi › yükseklik aralığı › yükseklik; hiçbiri yoksa bütün katlar (duvar) */
function fvKatta(q, L, LV) {
  if (!q) return false; if (LV.length < 2) return true; const v = q.levels && (Array.isArray(q.levels) ? q.levels : Object.values(q.levels)); if (v && v.length) return v.map(String).includes(L.id);
  const f = q.flags || {}, wh = f['wall-height'], lf = f.levels || {}; if (wh && (fvSayi(wh.bottom) != null || fvSayi(wh.top) != null)) return (fvSayi(wh.bottom) ?? -Infinity) < L.ust && (fvSayi(wh.top) ?? Infinity) > L.alt;
  const e = fvSayi(q.elevation && typeof q.elevation === 'object' ? q.elevation.bottom : q.elevation) ?? fvSayi(lf.rangeBottom); if (e == null) return !!q.c || L === (LV.find(l => l.alt <= 0 && l.ust > 0) || LV[0]);
  return LV.find((l, i) => e < l.ust || i === LV.length - 1) === L;
}
/* duvarın kata göre yükseklik sınırı (Wall Height eklentisi) */
function fvYt(w, L, bir) {
  const f = (w.flags || {})['wall-height']; if (!f) return null; const a = fvSayi(f.bottom), u = fvSayi(f.top), y = [a != null && a > L.alt ? Math.round((a - L.alt) * bir) : null, u != null && u < L.ust ? Math.round((u - L.alt) * bir) : null]; return y[0] == null && y[1] == null ? null : y;
}
/* bölgeler: kareler ve anlaşılan davranışlar */
function fvBolgeler(o, LV, kx, ky, S, bir, T) {
  const RG = (o.regions || []).filter(Boolean), L = []; let dis = 0; const katlari = r => LV.filter(l => { const v = r.levels && (Array.isArray(r.levels) ? r.levels : Object.values(r.levels)); if (v && v.length) return v.map(String).includes(l.id); const e = r.elevation || {}; return LV.length < 2 || ((fvSayi(e.bottom) ?? -Infinity) < l.ust && (fvSayi(e.top) ?? Infinity) > l.alt); });
  const kare = r => {
    const C = new Set(); [...(r.shapes || [])].sort((a, b) => !!a.hole - !!b.hole).forEach(s => {
      let P = null, ic; const x = +s.x || 0, y = +s.y || 0, q = -(+s.rotation || 0) * Math.PI / 180, don = (X, Y) => { const a = X - x, b = Y - y; return [a * Math.cos(q) - b * Math.sin(q), a * Math.sin(q) + b * Math.cos(q)]; };
      if (Array.isArray(s.points) && s.points.length >= 6) { P = []; for (let i = 0; i + 1 < s.points.length; i += 2) P.push([+s.points[i], +s.points[i + 1]]); ic = (X, Y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > Y) !== (P[j][1] > Y) && X < (P[j][0] - P[i][0]) * (Y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }; }
      else if (+s.width > 0 && +s.height > 0) { const ax = +s.anchorX || 0, ay = +s.anchorY || 0; ic = (X, Y) => { const [a, b] = don(X, Y); return a >= -ax * s.width && b >= -ay * s.height && a < (1 - ax) * s.width && b < (1 - ay) * s.height; }; const R = Math.hypot(s.width, s.height); P = [[x - R, y - R], [x + R, y + R]]; }
      else if (+s.radius > 0 || +s.radiusX > 0) { const a0 = +s.radiusX || +s.radius, b0 = +s.radiusY || +s.radius || a0; ic = (X, Y) => { const [a, b] = don(X, Y); return (a / a0) ** 2 + (b / b0) ** 2 <= 1; }; const R = Math.max(a0, b0); P = [[x - R, y - R], [x + R, y + R]]; }
      if (!P) return; const X0 = Math.max(0, Math.floor(kx(Math.min(...P.map(p => p[0]))))), X1 = Math.min(998, Math.ceil(kx(Math.max(...P.map(p => p[0]))))), Y0 = Math.max(0, Math.floor(ky(Math.min(...P.map(p => p[1]))))), Y1 = Math.min(998, Math.ceil(ky(Math.max(...P.map(p => p[1]))))); const sx = v => v * S - kx(0) * S, sy = v => v * S - ky(0) * S, [aX, aY, aW, aH] = agAralik(X0, Y0, X1 - X0, Y1 - Y0, T);
      for (let b = aY; b <= Math.min(998, aY + aH); b++) for (let a = aX; a <= Math.min(998, aX + aW); a++) if (ic(...(m => [sx(m[0]), sy(m[1])])(agM(a, b, T)))) { if (s.hole) C.delete(b * 1000 + a); else C.add(b * 1000 + a); }
    }); return C;
  };
  const M = new Map(RG.map(r => [String(r._id), { r, C: kare(r), kat: katlari(r) }])), orta = C => { let x = 0, y = 0; C.forEach(n => { x += n % 1000; y += Math.floor(n / 1000); }); x = Math.round(x / C.size); y = Math.round(y / C.size); return C.has(y * 1000 + x) ? [x, y] : (n => [n % 1000, Math.floor(n / 1000)])([...C][Math.floor(C.size / 2)]); };
  M.forEach(({ r, C, kat }) => {
    if (!C.size || !kat.length) return; (r.behaviors || []).filter(b => b && !b.disabled).forEach(b => {
      const s = b.system || {}, t = String(b.type || ''), olay = is => kat.forEach(l => L.push({ kat: l.id, C, t: 'bolge', ad: r.name, is: [is] }));
      if (t === 'suppressWeather') kat.forEach(l => L.push({ kat: l.id, C, t: 'ic' })); else if (t === 'modifyMovementCost') { const v = s.difficulties ? Object.values(s.difficulties) : []; if (!v.length || v.some(z => +z > 1)) kat.forEach(l => L.push({ kat: l.id, C, t: 'zor' })); }
      else if (t === 'adjustDarknessLevel' && (+s.mode === 1 || +s.modifier > 0)) kat.forEach(l => L.push({ kat: l.id, C, t: 'karanlik' })); else if (t === 'displayScrollingText' && s.text) olay({ t: 'mesaj', metin: String(s.text).slice(0, 300), kime: 'giren' });
      else if (t === 'teleportToken') { const d = [s.destination, ...(Array.isArray(s.destinations) ? s.destinations : [])].filter(Boolean).map(z => M.get(String(z).split('.').pop())).find(z => z && z.C.size && z.kat.length); if (d) olay({ t: 'isin', kat: d.kat[0].id, p: orta(d.C) }); else dis++; }
      else if (t === 'changeLevel' && kat.length > 1) L.push({ kat: kat[0].id, t: 'merdiven', p: orta(C), katlar: kat.map(l => l.id), ad: r.name }); else dis++;
    });
  }); return { L, dis };
}
function fvUvtt(o) {
  const R = o.resolution || {}, b = R.map_size || {}, u = R.map_origin || { x: 0, y: 0 }, S = +R.pixels_per_grid || 70; if (!(+b.x > 0) || !(+b.y > 0)) throw new Error('Harita boyutu okunamadı.');
  const kx = p => (+p.x || 0) - (+u.x || 0), ky = p => (+p.y || 0) - (+u.y || 0);
  const zincir = (L, t) => (L || []).flatMap(P => (Array.isArray(P) ? P : []).slice(1).map((q, i) => ({ x1: kx(P[i]), y1: ky(P[i]), x2: kx(q), y2: ky(q), t })));
  return { ad: '', gen: b.x * S, yuk: b.y * S, hucre: S, ox: 0, oy: 0,
    duvarlar: [...zincir(o.line_of_sight, ''), ...zincir(o.objects_line_of_sight, 'agac'), ...(o.portals || []).filter(p => p && Array.isArray(p.bounds) && p.bounds.length > 1).map(p => ({ x1: kx(p.bounds[0]), y1: ky(p.bounds[0]), x2: kx(p.bounds[1]), y2: ky(p.bounds[1]), k: true, a: p.closed === false }))],
    isiklar: (o.lights || []).filter(l => l && l.position).map(l => { const r = (+l.range || 4) * 5; return { x: kx(l.position), y: ky(l.position), r: r / 2, l: r / 2, c: fvRenk(l.color), aci: 360, yon: 0, s: '' }; }),
    sesler: [], igneler: [], resim: o.image ? `data:image/${/^UklGR/.test(o.image) ? 'webp' : /^\/9j/.test(o.image) ? 'jpeg' : 'png'};base64,${o.image}` : '' };
}
function fvCoz(o) {
  if (o && o.resolution && o.line_of_sight) return fvUvtt(o);
  if (o && Array.isArray(o.walls) && o.width) return fvFoundry(o);
  throw new Error('Bu dosya bir Foundry sahnesi ya da Universal VTT haritası değil. Foundry\'de sahneye sağ tıklayıp "Export Data" ile alınan .json dosyasını seçin.');
}
/* resmi yükle: ölçü en çok 2000 birim, dosya daha net (hrNetVeri) */
async function fvResim(url) { const im = await fvIm(url), o = Math.min(1, HR_OLCU / Math.max(im.width, im.height)); return { veri: hrNetVeri(im.width, im.height, false, (g, W, Y) => g.drawImage(im, 0, 0, W, Y)), gen: Math.round(im.width * o), yuk: Math.round(im.height * o) }; }
const fvIm = url => new Promise((ok, red) => { const im = new Image(); im.onerror = () => red(new Error('Harita resmi açılamadı.')); im.onload = () => ok(im); im.src = url; });
/* arka plan + zemindeki karolar tek resim olur; saydam yer korunur */
async function fvBirles(M, bul) {
  const im = M.resimYol && bul(M.resimYol) ? await fvIm(await fvOku(bul(M.resimYol))) : null, K = M.karolar.filter(q => !q.ust && bul(q.yol)); if (!im && !K.length) return null;
  const W = im ? im.width : Math.max(M.gen, 1), H = im ? im.height : Math.max(M.yuk, 1), o = Math.min(1, HR_OLCU / Math.max(W, H)), KR = []; for (const q of K) KR.push([q, await fvIm(await fvOku(bul(q.yol)))]);
  const ciz_ = (g, w, y) => {
    if (im) g.drawImage(im, 0, 0, w, y); const h = M.hucre * w / M.gen;
    KR.forEach(([q, t]) => { g.save(); g.globalAlpha = Math.max(0, Math.min(1, q.saydam)); g.translate((q.x + q.w / 2) * h, (q.y + q.h / 2) * h); g.rotate(q.r * Math.PI / 180); g.drawImage(t, -q.w * h / 2, -q.h * h / 2, q.w * h, q.h * h); g.restore(); });
  };
  const c = document.createElement('canvas'), ko = Math.min(1, 640 / Math.max(W, H)); c.width = Math.max(1, Math.round(W * ko)); c.height = Math.max(1, Math.round(H * ko)); ciz_(c.getContext('2d'), c.width, c.height); const alfa = ktAlfa(c), R = { veri: hrNetVeri(W, H, !!alfa, ciz_), gen: Math.round(W * o), yuk: Math.round(H * o) }; if (alfa) R.alfa = alfa; return R;
}
const fvOku = (f, metin) => new Promise((ok, red) => { const r = new FileReader(); r.onerror = () => red(new Error(f.name + ' okunamadı.')); r.onload = () => ok(r.result); if (metin) r.readAsText(f); else r.readAsDataURL(f); });
function fvUygula(M, R, sis) {
  shYeniBos(); const s = shAktif(); const H = hrDm(); const o = R.gen / M.gen; const id = Date.now().toString(36);
  if (s) s.ad = String(M.ad || 'Aktarılan harita').slice(0, 60);
  HR.resim = R.veri; HR.resimId = id; Object.assign(H, { resimId: id, gen: R.gen, yuk: R.yuk, hucre: Math.max(10, Math.round(M.hucre * o * 1000) / 1000), ox: Math.round(M.ox * o * 100) / 100, oy: Math.round(M.oy * o * 100) / 100 }); const T = AG_TUR[M.altigen] ? M.altigen : ''; if (T) H.altigen = T;
  const cx = M.gen / M.hucre, cy = M.yuk / M.hucre; const ic = (v, u) => Math.round(Math.max(0, Math.min(u, v)) * 100) / 100; const icte = p => p.x >= 0 && p.y >= 0 && p.x < cx && p.y < cy; let n = 0; const yid = t => t + id + (n++).toString(36);
  H.duvarlar = M.duvarlar.filter(d => d && [d.x1, d.y1, d.x2, d.y2].every(Number.isFinite) && Math.max(d.x1, d.x2) >= 0 && Math.max(d.y1, d.y2) >= 0 && Math.min(d.x1, d.x2) <= cx && Math.min(d.y1, d.y2) <= cy).slice(0, 4000)
    .map(d => { const y = { id: yid('f'), x1: ic(d.x1, cx), y1: ic(d.y1, cy), x2: ic(d.x2, cx), y2: ic(d.y2, cy), k: !!d.k, a: !!d.a }; if (d.t) y.t = d.t; if (d.yt) y.yt = d.yt; if (d.gz) y.gz = true; if (d.kl) y.kl = true; return y; }).filter(d => d.x1 !== d.x2 || d.y1 !== d.y2);
  const esya = (p, t, ek) => Object.assign({ id: yid('e'), t, x: Math.max(0, agH(p.x, p.y, T)[0]), y: Math.max(0, agH(p.x, p.y, T)[1]), w: 1, h: 1, r: 0 }, ek);
  const I = M.isiklar.filter(l => icte(l) && l.r + l.l > 0).slice(0, 80), S = M.sesler.filter(z => z && icte(z)).slice(0, 40), N = M.igneler.filter(icte).slice(0, 200);
  H.esyalar = [...I.map(l => esya(l, 'isik', { isik: iskTam({ r: Math.round(l.r), l: Math.round(l.l), c: l.c, aci: l.aci, yon: l.yon, s: l.s, yk: l.yk, kapali: l.kapali }) })), ...S.map(z => esya(z, 'ses', { ses: snTam(z) }))];
  H.igneler = N.map(z => ({ id: yid('n'), x: Math.round(z.x * 100) / 100, y: Math.round(z.y * 100) / 100, ad: z.ad, not: '', acik: '', ikon: '📌', renk: '#d32f2f', gizli: true }));
  const K = (M.karanlik || []).map(l => { if (T) { const [kc, kr] = agBoyut(H), q = agAralik(l.x - l.r, l.y - l.r, 2 * l.r, 2 * l.r, T); return { id: yid('k'), t: 'karanlik', x: q[0], y: q[1], w: Math.min(kc, q[0] + q[2]) - q[0], h: Math.min(kr, q[1] + q[3]) - q[1], gizli: false, not: '' }; } const x = Math.max(0, Math.floor(l.x - l.r)), y = Math.max(0, Math.floor(l.y - l.r)); return { id: yid('k'), t: 'karanlik', x, y, w: Math.min(Math.ceil(cx), Math.ceil(l.x + l.r)) - x, h: Math.min(Math.ceil(cy), Math.ceil(l.y + l.r)) - y, gizli: false, not: '' }; }).filter(m => m.w > 0 && m.h > 0).slice(0, 40); if (K.length) H.isaretler = K;
  if (R.alfa) H.alfa = Object.assign(R.alfa, { id }); fvBolgeKoy(H, M, yid, ...(T ? agBoyut(H) : [Math.ceil(cx), Math.ceil(cy)]));
  if (M.hava && HV_HAVA[M.hava]) H.hava = M.hava; if (M.kr >= 0.25) H.zaman = { gun: (H.zaman && H.zaman.gun) || 1, dk: M.kr >= 0.7 ? 23 * 60 : 20 * 60 };
  H.duvarSurum = (H.duvarSurum || 0) + 1; if (sis) { H.sis = true; H.gorusModu = 'hat'; }
  if (HR.dmKok) HR.dmKok._g = null; if (typeof HS !== 'undefined') { HS.sonKonum = ''; HS.gorA = ''; HS.arr = null; }
  try { hrResimSakla(id, R.veri); } catch (e) { alert('Resim tarayıcı belleğine sığmadı: sayfa yenilenince kaybolur. Eski sahneleri silip yeniden aktarın.'); }
  if (s) { shKaydet(s); grKaydet(); }
  dmKaydet(); ciz();
  return { duvar: H.duvarlar.filter(d => !d.k).length, kapi: H.duvarlar.filter(d => d.k).length, isik: I.length, ses: S.length, igne: N.length, karanlik: K.length, hava: M.hava && HV_HAVA[M.hava] ? HV_HAVA[M.hava].ad : '' };
}
/* bölgeleri işaretlere çevir */
function fvBolgeKoy(H, M, yid, W, Y) {
  (M.bolgeler || []).forEach(q => {
    if (!q.C) return; const C = new Set([...q.C].filter(n => n % 1000 < W && Math.floor(n / 1000) < Y)); if (!C.size) return; if (q.t === 'ic') { const S = hsCoz(H.ic); C.forEach(n => S.add(n)); H.ic = hsSar(S); return; }
    const x = Math.min(...[...C].map(n => n % 1000)), y = Math.floor(Math.min(...C) / 1000), x2 = Math.max(...[...C].map(n => n % 1000)), y2 = Math.floor(Math.max(...C) / 1000), w = x2 - x + 1, h = y2 - y + 1;
    if (q.t === 'bolge') { const m = { id: yid('b'), t: 'bolge', x, y, w, h, gizli: true, ad: String(q.ad || '').slice(0, 40), b: { ne: 'gir', kim: 'oyuncu', is: q.is.map(z => Object.assign({}, z)) } }; if (C.size !== w * h) m.k = hsSar(C); H.isaretler.push(m); return; }
    for (let b = y; b <= y2; b++) for (let a = x; a <= x2; a++) { if (!C.has(b * 1000 + a)) continue; let u = 1, z = 1; while (C.has(b * 1000 + a + u)) u++; const dolu = r => { for (let i = 0; i < u; i++) if (!C.has(r * 1000 + a + i)) return false; return true; }; while (dolu(b + z)) z++; for (let r = 0; r < z; r++) for (let i = 0; i < u; i++) C.delete((b + r) * 1000 + a + i); H.isaretler.push({ id: yid('z'), t: q.t, x: a, y: b, w: u, h: z, gizli: false, not: '' }); }
  }); H.isaretler = H.isaretler.slice(0, 200);
}
/* üstteki karolar: çatı ve ağaç tepesi */
async function fvUstKoy(H, M, bul) {
  let n = 0; for (const q of M.karolar.filter(z => z.ust && bul(z.yol)).slice(0, 60)) { try { const o = await ktUstOku(bul(q.yol)), g = grEkle(o.v); if (!g) continue; const r = ((Math.round(q.r / 90) % 4) + 4) % 4, d = r % 2 ? { w: q.h, h: q.w, x: q.x + (q.w - q.h) / 2, y: q.y + (q.h - q.w) / 2 } : q; H.ustler = H.ustler || []; H.ustler.push({ id: hxYeniId(), g, ad: q.yol.replace(/\.[^.]+$/, '').slice(0, 40), x: d.x, y: d.y, w: d.w, h: d.h, r, tur: q.agac ? 'agac' : 'cati' }); n++; } catch (e) { console.warn(e); } } return n;
}
/* katları sahne sahne kur, üst üste bağla */
async function fvKatKur(M, L, sis, bul) {
  const T = { duvar: 0, kapi: 0, isik: 0, ses: 0, igne: 0, karanlik: 0, hava: '', cati: 0, bosluk: 0, bolge: 0, resimsiz: 0 }, S = new Map(); let once = null;
  for (const [m, R0] of L) {
    const R = R0 || { veri: '', gen: Math.round(M.gen * 0.5), yuk: Math.round(M.yuk * 0.5) }; if (!R0) T.resimsiz++; const s = fvUygula(m, R, sis); ['duvar', 'kapi', 'isik', 'ses', 'igne', 'karanlik'].forEach(a => { T[a] += s[a]; }); T.hava = T.hava || s.hava; const A = shAktif(), H = hrDm(); S.set(m.id, A.id); T.cati += await fvUstKoy(H, m, bul); T.bolge += (H.isaretler || []).filter(z => z.t === 'bolge').length;
    if (once) { H.altKat = { s: once.id, dx: 0, dy: 0, ft: Math.max(5, Math.round((m.alt - once.alt) * M.kf) || 10) }; T.bosluk += ktSaydamUygula(H); } once = { id: A.id, alt: m.alt }; shKaydet(A); grKaydet(); dmKaydet();
  }
  /* bölgelerin katlar arası bağları */
  for (const [m] of L) { shSahneIle(shListe().find(s => s.id === S.get(m.id)), () => { (hrDm().isaretler || []).forEach(z => { if (z.t === 'bolge') z.b.is.forEach(o => { if (o.t === 'isin') { o.s = o.kat === m.id ? '' : S.get(o.kat) || ''; delete o.kat; } }); }); }); }
  for (const [m] of L) for (const q of m.bolgeler.filter(z => z.t === 'merdiven')) { const s = shListe().find(z => z.id === S.get(m.id)); if (s.id !== dm.sahneAktif) shGec(s); const n = { id: hxYeniId() + 'm', x: agM(q.p[0], q.p[1], agT(hrDm()))[0], y: agM(q.p[0], q.p[1], agT(hrDm()))[1], ad: String(q.ad || 'Merdiven').slice(0, 40), not: '', acik: '', ikon: '🪜', renk: '#d32f2f', gizli: false, df: '' }; hrDm().igneler = ignListe(hrDm()).concat(n); q.katlar.slice(1).forEach((k, i) => { if (S.get(k)) katBagla(n, S.get(k), i > 0); }); }
  const ilk = shListe().find(s => s.id === (S.get(M.ilk) || [...S.values()][0])); const hep = [...S.values()].map(id => shListe().find(s => s.id === id)).filter(Boolean); if (ilk && hep.length > 1) { hep.forEach(s => { delete s.klasor; }); shKatKlasor(ilk, M.ad, hep.filter(s => s !== ilk)); } if (ilk && ilk.id !== dm.sahneAktif) shGec(ilk); dmKaydet(); ciz(); return T;
}
function fvAc() {
  modalAc(`<h3>📥 Foundry haritası aktar</h3>
    <p class="bilgi">Harita; duvarları, kapıları, ışıkları ve not iğneleriyle <b>yeni bir sahne</b> olarak açılır. Açık bir haritanız varsa kendi sahnesinde kalır ve oyuncular siz gösterene kadar onu görür.</p>
    <ol class="fv-adim"><li><b>Foundry:</b> Scenes sekmesinde sahneye sağ tıklayıp <b>Export Data</b> deyin, inen <b>.json</b> dosyasını seçin. Resimler bu dosyanın içinde olmaz: aynı anda <b>resim dosyalarını da</b> seçin (çok katlı sahnede her katın resmi, varsa çatı ve karo resimleri). Adlarından kendiliğinden eşleşirler.</li>
    <li><b>Universal VTT</b> (Dungeondraft vb.: .dd2vtt, .uvtt, .df2vtt): yalnızca o dosyayı seçin, resim içindedir.</li></ol>
    <p><label class="dugme ana">📂 Dosyaları seç<input type="file" id="fv-dosya" multiple accept=".json,.dd2vtt,.uvtt,.df2vtt,image/*" hidden></label></p>
    <label class="fv-sis"><input type="checkbox" id="fv-sis" checked> Savaş sisini ve görüş hattını aç (duvarlar görüşü kessin)</label>
    <p id="fv-durum" class="bilgi" role="status"></p>`);
  fvAc.json = null; fvAc.resim = null; fvAc.dosya = [];
}
/* Foundry: seçilen resimler adlarıyla eşleşir; tek kat tek resimse ad aranmaz */
async function fvFoundrySec(M, yaz, eksikle) {
  const sade = s => fvDosya(s).toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[\s_%-]+/g, ''), D = fvAc.dosya, L = M.katlar, tek = L.length === 1; if (!D.length && !eksikle) { const v = /\.(webm|mp4|m4v)$/i.test(M.resimYol); const ad = L.filter(m => m.resimYol).map(m => m.resimYol); yaz(`Harita dosyası okundu${tek ? '' : ` (${L.length} kat)`}. Şimdi ${ad.length > 1 ? 'kat resimlerini' : 'harita resmini'} seçin${ad.length ? ': ' + ad.join(', ') : ''}${v ? ' (bu sahnenin arka planı video; aynı haritanın durağan resmini seçin)' : ''}.`); return; }
  const kullan = new Map(); const bul = y => { if (!y) return null; if (kullan.has(y)) return kullan.get(y); const f = D.find(z => sade(z.name) === sade(y)) || null; kullan.set(y, f); return f; };
  if (tek && L[0].resimYol && !bul(L[0].resimYol)) { const karo = new Set(L[0].karolar.map(q => sade(q.yol))); kullan.set(L[0].resimYol, D.find(f => !karo.has(sade(f.name))) || null); } if (tek && !L[0].resimYol && D.length) { L[0].resimYol = D[0].name; }
  const eksik = L.filter(m => m.resimYol && !bul(m.resimYol)).map(m => m.resimYol);
  if (eksik.length && !eksikle) { yaz(`Eksik kat resmi: ${eksik.join(', ')}. Bu dosyaları da seçin.`); const el = document.getElementById('fv-durum'); el.insertAdjacentHTML('beforeend', ' <button type="button" class="dugme kucuk" data-fv-eksik>Eksiklerle aktar</button>'); return; }
  yaz('Resimler hazırlanıyor…'); const R = []; for (const m of L) { const r = await fvBirles(m, bul); if (r && Math.abs((r.gen / r.yuk) / (M.gen / M.yuk) - 1) > 0.03 && !confirm(`${m.resimYol}: resmin en-boy oranı haritaya uymuyor; duvarlar kayabilir. Doğru resim olduğundan emin misiniz?`)) { fvAc.dosya = []; fvAc.resim = null; yaz('Doğru harita resmini seçin.'); return; } R.push([m, r]); }
  const S = await fvKatKur(M, R, (document.getElementById('fv-sis') || {}).checked, bul), karoYok = new Set(L.flatMap(m => m.karolar).filter(q => !bul(q.yol)).map(q => q.yol)); const dis = [...(M.dis || []), ...(karoYok.size ? [`${karoYok.size} karo görseli (dosyası seçilmedi: ${[...karoYok].slice(0, 4).join(', ')}${karoYok.size > 4 ? '…' : ''})`] : [])];
  modalAc(`<h3>✔ Harita aktarıldı</h3><p><b>${esc(tek ? M.ad || 'Harita' : String(M.ad).split(' · ')[0])}</b> ${tek ? 'yeni sahne' : `${L.length} katıyla, üst üste bağlı sahneler`} olarak açıldı: ${S.duvar} duvar, ${S.kapi} kapı, ${S.isik} ışık${S.ses ? `, ${S.ses} ses` : ''}${S.igne ? `, ${S.igne} not iğnesi (gizli)` : ''}${S.karanlik ? `, ${S.karanlik} karanlık alan` : ''}${S.cati ? `, ${S.cati} çatı / üst görsel` : ''}${S.bolge ? `, ${S.bolge} tetikli bölge` : ''}${S.hava ? `, hava: ${esc(S.hava)}` : ''}.</p>${tek ? '' : `<p class="bilgi">${S.bosluk ? `Resimlerin saydam yerlerinden ${S.bosluk} kare boşluk açıldı.` : 'Kat resimlerinde saydam yer yok: alt katın görüneceği boşlukları 👁 Görüş → 🏢 Katlar ve boşluk ile çizin.'}${S.resimsiz ? ` ${S.resimsiz} kat resimsiz kuruldu.` : ''}</p>`}${M.bol > 1 ? `<p class="bilgi">Foundry'de bir kare ${M.bol * 5} ft idi; burada 5 ft'lik karelere bölündü.</p>` : ''}${dis.length ? `<p class="bilgi">Alınmayanlar: ${esc(dis.join(', '))}.</p>` : ''}<p class="bilgi">Kareler resme tam oturmuyorsa 🗺 Harita penceresinden ızgarayı ayarlayın. ${shYayinda() ? 'Hazır olunca 📺 ile oyunculara gösterin.' : 'Oyuncular bu haritayı şu an görüyor.'}</p>`);
}
async function fvSecildi(L) {
  const el = document.getElementById('fv-durum'); if (!el) return; const yaz = t => { el.textContent = t; };
  try {
    for (const f of L) { if (/^image\//.test(f.type)) { fvAc.resim = f; fvAc.dosya.push(f); } else if (/^video\//.test(f.type) || /\.(webm|mp4|m4v)$/i.test(f.name)) throw new Error('Hareketli (video) haritalar desteklenmiyor. Aynı haritanın durağan resmini (.jpg, .png, .webp) seçin; çoğu paket ikisini de verir.'); else { yaz(f.name + ' okunuyor…'); let o; try { o = JSON.parse(await fvOku(f, true)); } catch (e) { throw new Error(f.name + ' geçerli bir harita dosyası değil.'); } fvAc.json = fvCoz(o); if (!fvAc.json.ad) fvAc.json.ad = f.name.replace(/\.[^.]+$/, ''); } }
    const M = fvAc.json; if (M && M.katlar) { await fvFoundrySec(M, yaz); return; } if (!M) { yaz('Resim alındı. Şimdi harita dosyasını (.json / .dd2vtt) seçin.'); return; }
    if (!M.resim && !fvAc.resim) { yaz(`Harita dosyası okundu (${M.duvarlar.filter(Boolean).length} duvar). Şimdi harita resmini seçin${/\.(webm|mp4|m4v)$/i.test(M.resimYol || '') ? ': bu sahnenin arka planı video (' + M.resimYol + '); aynı haritanın durağan resmini seçin' : M.resimYol ? ': ' + M.resimYol : ''}.`); return; }
    yaz('Resim hazırlanıyor…'); const R = await fvResim(fvAc.resim ? await fvOku(fvAc.resim) : M.resim);
    const oran = Math.abs((R.gen / R.yuk) / (M.gen / M.yuk) - 1); if (oran > 0.03 && !confirm('Resmin en-boy oranı haritaya uymuyor; duvarlar kayabilir. Doğru resim olduğundan emin misiniz?')) { fvAc.resim = null; yaz('Doğru harita resmini seçin.'); return; }
    const sis = (document.getElementById('fv-sis') || {}).checked; const S = fvUygula(M, R, sis);
    modalAc(`<h3>✔ Harita aktarıldı</h3><p><b>${esc(M.ad)}</b> yeni sahne olarak açıldı: ${S.duvar} duvar, ${S.kapi} kapı, ${S.isik} ışık${S.ses ? `, ${S.ses} ses` : ''}${S.igne ? `, ${S.igne} not iğnesi (gizli)` : ''}${S.karanlik ? `, ${S.karanlik} karanlık alan` : ''}${S.hava ? `, hava: ${esc(S.hava)}` : ''}.</p>${M.bol > 1 ? `<p class="bilgi">Foundry'de bir kare ${M.bol * 5} ft idi; burada 5 ft'lik karelere bölündü.</p>` : ''}${(M.dis || []).length ? `<p class="bilgi">Alınmayanlar: ${esc(M.dis.join(', '))}. Çatı ve ağaç tepesi görsellerini 📦 Yerleştir → 🏠 Çatı ve üst görsel ile, katları 👁 Görüş → 🏢 Katlar ve boşluk ile ekleyebilirsiniz.</p>` : ''}<p class="bilgi">Kareler resme tam oturmuyorsa 🗺 Harita penceresinden ızgarayı ayarlayın. ${shYayinda() ? 'Hazır olunca 📺 ile oyunculara gösterin.' : 'Oyuncular bu haritayı şu an görüyor.'}</p>`);
  } catch (e) { console.error(e); yaz('⚠ ' + e.message); }
}
if (E5_DM) {
  const fd = '<button type="button" class="dugme" data-fv title="Foundry sahnesi ya da Dungeondraft (Universal VTT) haritasını duvarları ve ışıklarıyla alır">📥 Foundry haritası aktar</button>';
  const _hh6 = haritaDmHTML; haritaDmHTML = function () { return _hh6.apply(this, arguments).replace(/(<button[^>]*data-zn-ac)/, fd + ' $1'); };
  const _sh6 = shPanelHTML; shPanelHTML = function () { return _sh6.apply(this, arguments).replace(/(data-sh="bos">[^<]*<\/button>)/, '$1' + fd); };
  document.addEventListener('click', e => { if (!e.target.closest) return; if (e.target.closest('[data-fv]')) fvAc(); else if (e.target.closest('[data-fv-eksik]') && fvAc.json) { const el = document.getElementById('fv-durum'); fvFoundrySec(fvAc.json, t => { if (el) el.textContent = t; }, true).catch(er => { console.error(er); if (el) el.textContent = '⚠ ' + er.message; }); } });
  document.addEventListener('change', e => { if (e.target.id === 'fv-dosya') { fvSecildi([...e.target.files]); e.target.value = ''; } });
}
