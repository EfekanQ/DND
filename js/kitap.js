/* Kitap yapıcı (kitap.html). Sayfaya yazı, görsel ve şekil konur; taşınır, boyutlanır, döndürülür.
   Okuma ve dosyaya aktarma js/kitapoku.js ile, saklama js/kitapdepo.js ile yapılır. */
'use strict';

const KO = KitapOku;
const KT = {
  k: null, g: {}, sf: 0, sec: '', geri: [], ileri: [], sonAnahtar: '', sonZaman: 0, z: 1, zm: 'sig', sek: 'sayfa',
  yeniG: new Set(), kirli: false, kayitZ: 0, kayitDurum: '', depoYok: false, pano: null, yaz: null, sur: null, modal: '',
};
const $k = q => document.querySelector(q);
const ke = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const kGor = id => KT.g[id] || '';
const kSayfa = () => KT.k.sayfalar[KT.sf];
const kSec = () => KT.sec ? kSayfa().og.find(o => o.id === KT.sec) || null : null;
const kSin = (v, a, b) => Math.max(a, Math.min(b, v));
const K_TUR = { yazi: 'Yazı', gorsel: 'Görsel' };
const kOgAd = o => o.t === 'yazi' ? (o.m.trim().split('\n')[0].slice(0, 34) || 'Boş yazı') : o.t === 'gorsel' ? 'Görsel' : KO.SEKIL[o.s];
const kOgIk = o => o.t === 'yazi' ? 'T' : o.t === 'gorsel' ? '🖼' : { daire: '●', cizgi: '―', elmas: '◆', ayrac: '❦', kose: '◤', muhur: '✪' }[o.s] || '■';

let kBildZ = 0;
function kBildir(m, hata) { const e = $k('#k-bildir'); e.textContent = m; e.className = hata ? 'hata' : ''; e.hidden = false; clearTimeout(kBildZ); kBildZ = setTimeout(() => { e.hidden = true; }, hata ? 6000 : 3000); }

/* ---------- geri al: her değişiklikten önceki sayfalar; aynı alanda art arda yazmak tek adım sayılır */
const kFoto = () => JSON.stringify({ s: KT.k.sayfalar, i: KT.sf, w: KT.k.w, h: KT.k.h });
function kHazirla(anahtar) {
  const t = Date.now(); if (anahtar && anahtar === KT.sonAnahtar && t - KT.sonZaman < 1200) { KT.sonZaman = t; return; }
  KT.sonAnahtar = anahtar || ''; KT.sonZaman = t; KT.geri.push(kFoto()); if (KT.geri.length > 80) KT.geri.shift(); KT.ileri = [];
}
function kDonus(a, b) { kYaziBitir(); if (!a.length) return; b.push(kFoto()); const d = JSON.parse(a.pop()); Object.assign(KT.k, { sayfalar: d.s, w: d.w, h: d.h }); KT.sf = Math.min(d.i, d.s.length - 1); KT.sonAnahtar = ''; if (!kSec()) KT.sec = ''; kDegisti(); kCiz(); }
const kGeri = () => kDonus(KT.geri, KT.ileri), kIleri = () => kDonus(KT.ileri, KT.geri);

/* ---------- kendiliğinden kayıt */
let kKayZ = 0;
function kDurum(m, hata) { KT.kayitDurum = m; const e = $k('#k-durum'); e.textContent = m; e.classList.toggle('hata', !!hata); }
function kDegisti() { KT.kirli = true; if (!KT.depoYok) kDurum('Kaydediliyor…'); clearTimeout(kKayZ); kKayZ = setTimeout(kKaydet, 700); const g = $k('[data-k=geri]'), i = $k('[data-k=ileri]'); g.disabled = !KT.geri.length; i.disabled = !KT.ileri.length; }
let kKayit = Promise.resolve();
function kKaydet(zorla) { clearTimeout(kKayZ); kKayit = kKayit.then(() => kKaydetIc(zorla)); return kKayit; }
async function kKaydetIc(zorla) {
  if (!KT.k || !KT.kirli || (KT.cakisma && zorla !== true)) return;
  const k = KT.k, z = Date.now(), yeni = {}; KT.yeniG.forEach(id => { if (KT.g[id]) yeni[id] = KT.g[id]; });
  try {
    const eski = await kdAl(k.id);
    if (eski && eski.z !== KT.kayitZ && zorla !== true) { KT.cakisma = true; kDurum('Kaydedilmedi', true); kCakisma(); return; }
    KT.kirli = false; k.z = z; await kdYaz(k, yeni); Object.keys(yeni).forEach(id => KT.yeniG.delete(id)); KT.kayitZ = z; KT.cakisma = false; KT.depoYok = false;
    try { localStorage.setItem('dnd_kitap_son', k.id); } catch (e) { /* yok */ }
    if (!KT.kirli) kDurum('Kaydedildi');
  } catch (e) { console.error(e); KT.kirli = true; KT.depoYok = true; kDurum('Tarayıcıya kaydedilemedi: ☰ menüsünden taslak indirin', true); }
}
function kCakisma() { kModal(`<h2>Bu kitap başka sekmede değişti</h2><p>Hangisi kalsın? Diğeri silinir.</p><div class="k-sat"><button type="button" class="k-d ana" data-k="cakBu">Buradaki kalsın</button><button type="button" class="k-d" data-k="cakO">Diğer sekmedeki kalsın</button></div>`, 'cakisma'); }

/* ---------- görsel ekleme: küçültülür, saydamlık korunur */
function kGid(v) { let a = 5381, b = 52711; for (let i = 0; i < v.length; i++) { const c = v.charCodeAt(i); a = ((a * 33) ^ c) | 1 | 0; b = (b * 31) ^ c; b |= 0; } return 'g' + (a >>> 0).toString(36) + (b >>> 0).toString(36) + v.length.toString(36); }
async function kGorselAl(dosya) {
  if (!dosya || !/^image\//.test(dosya.type)) throw new Error('resim değil');
  const u = URL.createObjectURL(dosya);
  try {
    const img = await new Promise((ok, red) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => red(new Error('okunamadı')); i.src = u; });
    const W = img.naturalWidth || 800, H = img.naturalHeight || 800; let en = 1600, kal = 0.88, v = '';
    for (let t = 0; t < 12; t++) { // çevrimiçi oturumda gönderilebilsin diye en çok ~600 KB
      const o = Math.min(1, en / Math.max(W, H)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * o)); c.height = Math.max(1, Math.round(H * o));
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height); v = c.toDataURL('image/webp', kal);
      if (!v.startsWith('data:image/webp')) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); v = c.toDataURL('image/jpeg', kal); }
      if (v.length < 590000) break; if (kal > 0.7) kal -= 0.09; else en = Math.round(en * 0.85);
    }
    const id = kGid(v); KT.g[id] = v; KT.yeniG.add(id); return { id, w: W, h: H };
  } finally { URL.revokeObjectURL(u); }
}
function kDosyaSec(kabul, coklu) { return new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = kabul; i.multiple = !!coklu; i.onchange = () => ok([...i.files]); i.oncancel = () => ok([]); i.click(); }); }
async function kGorselEkle(dosyalar, x, y) {
  for (const d of dosyalar) {
    try { const r = await kGorselAl(d), k = KT.k, o = Math.min(1, k.w * .7 / r.w, k.h * .5 / r.h), w = Math.max(20, Math.round(r.w * o)), h = Math.max(20, Math.round(r.h * o)); kOgEkle({ t: 'gorsel', g: r.id, w, h, x: Math.round((x == null ? k.w / 2 : x) - w / 2), y: Math.round((y == null ? k.h / 2 : y) - h / 2) }); }
    catch (e) { kBildir(`"${d.name || 'Görsel'}" açılamadı. PNG, JPG ya da WEBP seçin.`, true); }
  }
}
/* her görsel bir sayfa: boş kitapta sayfa boyu ilk görsele uyar */
async function kGorselSayfa(dosyalar) {
  dosyalar = dosyalar.filter(d => /^image\//.test(d.type)).sort((a, b) => a.name.localeCompare(b.name, 'tr', { numeric: true })); if (!dosyalar.length) return;
  const S = []; for (const [i, d] of dosyalar.entries()) { kBildir(`Görseller hazırlanıyor: ${i + 1} / ${dosyalar.length}`); try { S.push(await kGorselAl(d)); } catch (e) { kBildir(`"${d.name}" açılamadı, atlandı.`, true); } }
  if (!S.length) return; kYaziBitir(); kHazirla(); const k = KT.k, bos = k.sayfalar.length === 1 && !k.sayfalar[0].og.length && !k.sayfalar[0].zg, yer = KO.SAYFA_EN - (bos ? 0 : k.sayfalar.length);
  const Y = S.slice(0, yer).map(r => ({ ad: '', zemin: '#ffffff', doku: 'yok', zg: r.id, zs: 'sigdir', og: [] }));
  if (bos) { k.h = 840; k.w = Math.round(kSin(840 * S[0].w / S[0].h, 420, 1300)); k.sayfalar = []; }
  const at = bos ? 0 : KT.sf + 1; k.sayfalar.splice(at, 0, ...Y); k.sayfalar = KO.duzelt(k).sayfalar; KT.sf = at; KT.sec = ''; kDegisti(); kCiz(); kSig();
  kBildir(S.length > yer ? `En fazla ${KO.SAYFA_EN} sayfa olabilir: ${Y.length} görsel eklendi.` : `${Y.length} sayfa eklendi.`, S.length > yer);
}

/* ---------- öğe ve sayfa işlemleri */
function kOgEkle(e, sessiz) {
  const p = kSayfa(); if (p.og.length >= KO.OGE_EN) { kBildir(`Bir sayfada en fazla ${KO.OGE_EN} öğe olabilir.`, true); return null; }
  kYaziBitir(); if (!sessiz) kHazirla(); const o = KO.duzeltOge(Object.assign({}, e, { id: KO.yeniId('o') }), KT.k.w, KT.k.h); p.og.push(o); KT.sec = o.id; kDegisti(); kCiz(); return o;
}
function kYaziEkle(baslik) { const w = KT.k.w - 120, o = kOgEkle({ t: 'yazi', m: baslik ? 'Yeni başlık' : 'Metninizi buraya yazın.', x: 60, y: baslik ? 70 : Math.round(KT.k.h * .3), w, h: baslik ? 60 : 200, b: baslik ? 36 : 18, kal: baslik, f: baslik ? 'palatino' : 'georgia', hz: baslik ? 'orta' : 'sol', sa: baslik ? 1.2 : 1.5 }); if (o) kYaziBasla(o.id, true); }
function kSekilEkle(s) { const B = { cizgi: [360, 4], ayrac: [300, 30], kose: [100, 100], muhur: [120, 120] }[s] || [200, 200]; kOgEkle({ t: 'sekil', s, w: B[0], h: B[1], x: Math.round((KT.k.w - B[0]) / 2), y: Math.round((KT.k.h - B[1]) / 2), r: s === 'muhur' ? '#8f1f1b' : s === 'dikdortgen' || s === 'daire' ? '#d2bf92' : '#7a5a2c' }); }
function kSayfaEkle(p) { if (KT.k.sayfalar.length >= KO.SAYFA_EN) { kBildir(`En fazla ${KO.SAYFA_EN} sayfa olabilir.`, true); return false; } kYaziBitir(); kHazirla(); KT.k.sayfalar.splice(KT.sf + 1, 0, p); KT.sf++; KT.sec = ''; kDegisti(); kCiz(); return true; }
function kYeniSayfa() { const e = kSayfa(); kSayfaEkle(KO.duzelt({ sayfalar: [{ zemin: e.zg ? '#eadbb7' : e.zemin, doku: e.doku === 'deri' ? 'parsomen' : e.doku === 'yok' && e.zg ? 'parsomen' : e.doku }] }).sayfalar[0]); }
function kKopyaSayfa(p) { const y = JSON.parse(JSON.stringify(p)); y.id = KO.yeniId('s'); y.og.forEach(o => { o.id = KO.yeniId('o'); }); return y; }
function kHazirSayfa(t) {
  const p = kSayfa(), y = KO.duzelt({ w: KT.k.w, h: KT.k.h, sayfalar: [ksOlcekle(KS_SAYFA[t][1](), KT.k.w, KT.k.h)] }).sayfalar[0];
  if (!p.og.length && !p.zg) { kHazirla(); y.id = p.id; KT.k.sayfalar[KT.sf] = y; KT.sec = ''; kDegisti(); kCiz(); } else kSayfaEkle(y);
}
function kSayfaTasi(i, j) { if (j < 0 || j >= KT.k.sayfalar.length || i === j) return; kYaziBitir(); kHazirla(); const [p] = KT.k.sayfalar.splice(i, 1); KT.k.sayfalar.splice(j, 0, p); KT.sf = j; KT.sec = ''; kDegisti(); kCiz(); }
function kSayfaSil(i) { if (KT.k.sayfalar.length < 2) { kBildir('Kitapta en az bir sayfa kalmalı.', true); return; } kYaziBitir(); kHazirla(); KT.k.sayfalar.splice(i, 1); KT.sf = Math.min(KT.sf > i ? KT.sf - 1 : KT.sf, KT.k.sayfalar.length - 1); KT.sec = ''; kDegisti(); kCiz(); kBildir('Sayfa silindi. Geri almak için Ctrl+Z.'); }
function kOgSil() { const o = kSec(); if (!o) return; if (o.kilit) { kBildir('Öğe kilitli. Önce sağ panelden kilidi açın.', true); return; } kHazirla(); kSayfa().og = kSayfa().og.filter(x => x !== o); KT.sec = ''; kDegisti(); kCiz(); }
function kOgKopya(o, kay) { const y = Object.assign(JSON.parse(JSON.stringify(o)), { x: o.x + (kay ? 16 : 0), y: o.y + (kay ? 16 : 0) }); delete y.kilit; kOgEkle(y); }
function kKatman(d) { const o = kSec(), L = kSayfa().og; if (!o) return; const i = L.indexOf(o), j = d === 'ust' ? L.length - 1 : d === 'alt' ? 0 : kSin(i + d, 0, L.length - 1); if (i === j) return; kHazirla(); L.splice(i, 1); L.splice(j, 0, o); kDegisti(); kCiz(); }

/* ---------- uzun yazıyı sonraki sayfalara aktar */
function kOlc(o, m) { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:-9999px;top:0;visibility:hidden;width:${o.w - (o.zr ? 28 : 0)}px`; d.innerHTML = KO.ogIc(Object.assign({}, o, { m }), kGor); document.body.appendChild(d); const h = d.firstElementChild.offsetHeight; d.remove(); return h; }
const kTasar = o => o.t === 'yazi' && kOlc(o, o.m) > o.h - (o.zr ? 24 : 0) + 2;
function kAktar() {
  const o = kSec(); if (!o || !kTasar(o)) return; kYaziBitir(); kHazirla();
  const k = KT.k, kalip = kSayfa(); let kutu = o, kalan = o.m, at = KT.sf, n = 0;
  for (;;) {
    const P = kalan.split(/(\s+)/), ic = kutu.h - (kutu.zr ? 24 : 0) + 2; let a = 0, b = P.length;
    while (a < b) { const c = (a + b + 1) >> 1; if (kOlc(kutu, P.slice(0, c).join('').trimEnd()) <= ic) a = c; else b = c - 1; }
    if (!a) a = 1; kutu.m = P.slice(0, a).join('').trimEnd(); kalan = P.slice(a).join('').trimStart();
    if (!kalan) break;
    if (k.sayfalar.length >= KO.SAYFA_EN) { kutu.m += ' ' + kalan; kBildir(`En fazla ${KO.SAYFA_EN} sayfa olabilir; kalan yazı son sayfada bırakıldı.`, true); break; }
    const y = Object.assign(JSON.parse(JSON.stringify(o)), { id: KO.yeniId('o'), ilk: false, don: 0, y: 60, h: k.h - 130, dk: 'ust' }); delete y.kilit;
    k.sayfalar.splice(++at, 0, { id: KO.yeniId('s'), ad: '', zemin: kalip.zemin, doku: kalip.doku, zg: kalip.zg, zs: kalip.zs, og: [y] }); kutu = y; n++;
  }
  kDegisti(); kCiz(); if (n) kBildir(`Yazının devamı ${n} yeni sayfaya aktarıldı.`);
}

/* ---------- ekran */
function kCiz() { kCizSol(); kCizTuval(); kCizDenet(); const b = $k('#k-ad'); if (document.activeElement !== b) b.value = KT.k.ad; const y = $k('#k-yazar'); if (document.activeElement !== y) y.value = KT.k.yazar; document.title = (KT.k.ad || 'Adsız kitap') + ' — Kitap yapıcı'; $k('[data-k=geri]').disabled = !KT.geri.length; $k('[data-k=ileri]').disabled = !KT.ileri.length; }
function kKucuk(p, k, gor, en) { const o = en / k.w; return `<span class="k-kucuk" style="width:${en}px;height:${Math.round(k.h * o)}px">${KO.sayfa(p, k, gor).replace('style="', `style="transform:scale(${o});`)}</span>`; }
function kCizSol() {
  document.querySelectorAll('[data-sek]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sek === KT.sek)); const e = $k('#k-sol-ic'), kay = e.scrollTop, k = KT.k; let h = '';
  if (KT.sek === 'sayfa') h = `<div class="k-sat"><button type="button" class="k-d ana gen" data-k="sayfaYeni">+ Yeni sayfa</button><button type="button" class="k-d" data-k="cokGorsel" title="Seçtiğin her görsel ayrı bir sayfa olur">🖼 Görsellerden</button></div><ol class="k-sayfalar">${k.sayfalar.map((p, i) => `<li class="${i === KT.sf ? 'acik' : ''}" draggable="true" data-sf="${i}"><button type="button" class="k-sf" data-k="sayfaAc" data-i="${i}" aria-label="Sayfa ${i + 1}" ${i === KT.sf ? 'aria-current="page"' : ''}>${kKucuk(p, k, kGor, 92)}</button><div><b>${i + 1}</b><span>${ke(p.ad)}</span><div class="k-sf-is"><button type="button" data-k="sayfaYukari" data-i="${i}" title="Yukarı al" aria-label="Yukarı al"${i ? '' : ' disabled'}>↑</button><button type="button" data-k="sayfaAsagi" data-i="${i}" title="Aşağı al" aria-label="Aşağı al"${i < k.sayfalar.length - 1 ? '' : ' disabled'}>↓</button><button type="button" data-k="sayfaKopya" data-i="${i}" title="Çoğalt" aria-label="Çoğalt">⧉</button><button type="button" data-k="sayfaSil" data-i="${i}" title="Sil" aria-label="Sil"${k.sayfalar.length > 1 ? '' : ' disabled'}>✕</button></div></div></li>`).join('')}</ol>`;
  else if (KT.sek === 'ekle') h = `<h3>Yazı</h3><div class="k-izgara"><button type="button" class="k-kart" data-k="baslik"><b style="font:700 22px Georgia">Aa</b>Başlık</button><button type="button" class="k-kart" data-k="metin"><b style="font:16px Georgia">Aa</b>Metin</button></div>
    <h3>Görsel</h3><button type="button" class="k-d gen" data-k="gorsel">🖼 Bilgisayardan seç</button><p class="k-ipucu">Görseli sayfanın üstüne sürükleyebilir ya da kopyalayıp Ctrl+V ile yapıştırabilirsin.</p>
    <h3>Şekil ve süs</h3><div class="k-izgara">${Object.entries(KO.SEKIL).map(([s, ad]) => `<button type="button" class="k-kart" data-k="sekil" data-s="${s}"><span class="k-orn">${s === 'dikdortgen' ? '<i style="width:34px;height:22px"></i>' : s === 'daire' ? '<i style="width:26px;height:26px;border-radius:50%"></i>' : s === 'cizgi' ? '<i style="width:44px;height:3px"></i>' : KO.ogIc({ t: 'sekil', s, r: s === 'muhur' ? '#b03a30' : '#b28a45' }, kGor)}</span>${ad}</button>`).join('')}</div>`;
  else if (KT.sek === 'sablon') h = `<h3>Hazır sayfa</h3><p class="k-ipucu">Boş sayfadaysan oraya gelir, değilse yeni sayfa eklenir.</p><div class="k-izgara">${Object.entries(KS_SAYFA).map(([t, [ad, f]]) => `<button type="button" class="k-kart" data-k="hazir" data-t="${t}">${kKucuk(KO.duzelt({ sayfalar: [f()] }).sayfalar[0], { w: 600, h: 840 }, kGor, 84)}${ad}</button>`).join('')}</div><h3>Bütün kitap</h3><button type="button" class="k-d gen" data-k="yeni">Hazır kitaplara bak</button><button type="button" class="k-d gen" data-k="sablonYap">Bu kitabı şablon olarak sakla</button>`;
  else { const L = kSayfa().og; h = L.length ? `<p class="k-ipucu">En üstteki satır en öndedir.</p><ol class="k-katman">${L.slice().reverse().map(o => `<li class="${o.id === KT.sec ? 'acik' : ''}"><button type="button" data-k="ogSec" data-id="${o.id}"><i>${kOgIk(o)}</i><span>${ke(kOgAd(o))}</span>${o.kilit ? '🔒' : ''}</button></li>`).join('')}</ol>` : '<p class="k-ipucu">Bu sayfada henüz öğe yok.</p>'; }
  e.innerHTML = h; e.scrollTop = kay; const a = KT.sek === 'sayfa' && e.querySelector('li.acik'); if (a && KT.solSf !== KT.sf) { KT.solSf = KT.sf; a.scrollIntoView({ block: 'nearest' }); }
}
function kCizTuval() {
  const k = KT.k, t = $k('#k-tuval'); t.style.width = k.w * KT.z + 'px'; t.style.height = k.h * KT.z + 'px'; const y = $k('#k-sayfa'); y.style.transform = `scale(${KT.z})`; y.innerHTML = KO.sayfa(kSayfa(), k, kGor); kSecim();
  $k('#k-alt-no').textContent = `Sayfa ${KT.sf + 1} / ${k.sayfalar.length}`; $k('[data-k=onceki]').disabled = !KT.sf; $k('[data-k=sonraki]').disabled = KT.sf >= k.sayfalar.length - 1;
}
function kSecim() {
  const o = kSec(), s = $k('#k-secim'); if (!o || KT.yaz) { s.innerHTML = ''; return; } const z = KT.z;
  s.innerHTML = `<div class="k-kutu${o.kilit ? ' kilitli' : ''}" style="left:${o.x * z}px;top:${o.y * z}px;width:${o.w * z}px;height:${o.h * z}px;transform:rotate(${o.don}deg)">${o.kilit ? '' : '<i data-tut="don" title="Döndür (Shift: 15°)"></i>' + ['-1,-1', '0,-1', '1,-1', '1,0', '1,1', '0,1', '-1,1', '-1,0'].map(t => `<i data-tut="${t}"></i>`).join('')}</div>`;
}
/* yalnızca bir öğeyi yenile (sürüklerken ve sağ panelden değiştirirken) */
function kOgYenile(o, ic) { const e = $k(`#k-sayfa [data-og="${o.id}"]`); if (!e) return; e.style.cssText = KO.ogStil(o); if (ic) e.innerHTML = KO.ogIc(o, kGor); kSecim(); }
let kSolZ = 0; const kSolSonra = () => { clearTimeout(kSolZ); kSolZ = setTimeout(() => { if (KT.sek === 'sayfa' || KT.sek === 'katman') kCizSol(); }, 350); };

const kSayi = (a, ad, v, min, max, adim, birim) => `<label class="k-al"><span>${ad}</span><input type="number" data-a="${a}" value="${Math.round(v * 100) / 100}" min="${min}" max="${max}" step="${adim || 1}">${birim ? `<em>${birim}</em>` : ''}</label>`;
const kKay = (a, ad, v, min, max, adim) => `<label class="k-al gen"><span>${ad}</span><input type="range" data-a="${a}" value="${v}" min="${min}" max="${max}" step="${adim || 1}"></label>`;
const kRen = (a, ad, v) => `<label class="k-al"><span>${ad}</span><input type="color" data-a="${a}" value="${v}"></label>`;
const kTik = (a, ad, v) => `<label class="k-tik"><input type="checkbox" data-a="${a}"${v ? ' checked' : ''}> ${ad}</label>`;
const kSecK = (a, ad, L, v) => `<label class="k-al gen"><span>${ad}</span><select data-a="${a}">${L.map(([k, m]) => `<option value="${k}"${k === v ? ' selected' : ''}>${m}</option>`).join('')}</select></label>`;
const kGrup = (a, L, v) => `<div class="k-grup" role="group">${L.map(([k, ik, ad]) => `<button type="button" data-b="${a}" data-v="${k}" title="${ad}" aria-label="${ad}" aria-pressed="${String(v) === String(k)}">${ik}</button>`).join('')}</div>`;
const kAc = (b, yon) => `<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><path stroke="currentColor" stroke-width="1.6" d="${b}"/></svg>`;
const K_HZ = [['sol', kAc('M1 2H17M1 7H11M1 12H14'), 'Sola yasla'], ['orta', kAc('M1 2H17M4 7H14M3 12H15'), 'Ortala'], ['sag', kAc('M1 2H17M7 7H17M4 12H17'), 'Sağa yasla'], ['yasla', kAc('M1 2H17M1 7H17M1 12H17'), 'İki yana yasla']];
const K_DK = [['ust', kAc('M1 1H17M5 5H13M5 8H13'), 'Yazı kutunun üstünde'], ['orta', kAc('M1 7H4M14 7H17M5 5H13M5 9H13'), 'Yazı kutunun ortasında'], ['alt', kAc('M1 13H17M5 6H13M5 9H13'), 'Yazı kutunun altında']];
function kCizDenet() {
  const o = kSec(), p = kSayfa(), e = $k('#k-denet'), k = KT.k;
  if (!o) {
    e.innerHTML = `<h2>Sayfa ${KT.sf + 1}</h2><label class="k-al gen"><span>Adı</span><input type="text" data-p="ad" value="${ke(p.ad)}" maxlength="80" placeholder="İçindekiler için (isteğe bağlı)"></label>
      <h3>Zemin</h3><label class="k-al"><span>Renk</span><input type="color" data-p="zemin" value="${p.zemin}"></label><div class="k-renkler">${['#eadbb7', '#f1eee5', '#d9bd86', '#e3cf9f', '#ffffff', '#3b1f17', '#1d3330', '#22263d', '#4a1420'].map(r => `<button type="button" data-k="zeminRenk" data-r="${r}" style="background:${r}" aria-label="Zemin rengi ${r}"></button>`).join('')}</div>
      <label class="k-al gen"><span>Doku</span><select data-p="doku">${Object.entries(KO.DOKU).map(([a, b]) => `<option value="${a}"${a === p.doku ? ' selected' : ''}>${b}</option>`).join('')}</select></label>
      ${p.zg ? `<label class="k-al gen"><span>Zemin görseli</span><select data-p="zs"><option value="doldur"${p.zs === 'doldur' ? ' selected' : ''}>Sayfayı doldursun</option><option value="sigdir"${p.zs === 'sigdir' ? ' selected' : ''}>Tamamı görünsün</option></select></label><div class="k-sat"><button type="button" class="k-d" data-k="zeminGorsel">Değiştir</button><button type="button" class="k-d" data-k="zeminGorselSil">Kaldır</button></div>` : '<button type="button" class="k-d gen" data-k="zeminGorsel">🖼 Zemine görsel koy</button>'}
      <button type="button" class="k-d gen" data-k="zeminHepsi">Bu zemini bütün sayfalara uygula</button>
      <h3>Kitap boyu</h3>${kGrup('boy', [['600x840', 'Dikey', 'Dikey sayfa'], ['720x720', 'Kare', 'Kare sayfa'], ['960x680', 'Yatay', 'Yatay sayfa']], k.w + 'x' + k.h)}
      <p class="k-ipucu">Bir öğeye tıklayınca ayarları burada açılır. Yazıyı değiştirmek için çift tıkla.</p>`; return;
  }
  let h = `<h2>${o.t === 'sekil' ? KO.SEKIL[o.s] : K_TUR[o.t]}</h2>`;
  if (o.t === 'yazi') h += `<div id="k-tasma"></div><textarea data-a="m" rows="5" aria-label="Yazı">${ke(o.m)}</textarea>
    ${kSecK('f', 'Yazı tipi', Object.entries(KO.FONT).map(([a, b]) => [a, b[0]]), o.f)}<div class="k-iki">${kSayi('b', 'Boyut', o.b, 6, 200)}${kSayi('sa', 'Satır arası', o.sa, .8, 3, .05)}</div>
    <div class="k-sat"><div class="k-grup"><button type="button" data-t="kal" aria-pressed="${o.kal}" title="Kalın (Ctrl+B)"><b>K</b></button><button type="button" data-t="ita" aria-pressed="${o.ita}" title="Eğik (Ctrl+I)"><i>E</i></button><button type="button" data-t="alt" aria-pressed="${o.alt}" title="Altı çizili (Ctrl+U)"><u>A</u></button></div>${kGrup('hz', K_HZ, o.hz)}</div>
    <div class="k-sat">${kGrup('dk', K_DK, o.dk)}${kRen('r', 'Renk', o.r)}</div>${kTik('ilk', 'Süslü ilk harf', o.ilk)}${kTik('zrVar', 'Kutunun zemini olsun', !!o.zr)}${o.zr ? kRen('zr', 'Zemin rengi', o.zr) : ''}`;
  else if (o.t === 'gorsel') h += `<div class="k-sat"><button type="button" class="k-d gen${o.g ? '' : ' ana'}" data-k="gorselDegis">🖼 ${o.g ? 'Görseli değiştir' : 'Görsel seç'}</button></div>
    ${kSecK('sg', 'Kutuya', [['doldur', 'Doldursun (kırpılır)'], ['sigdir', 'Tamamı sığsın']], o.sg)}${kKay('yak', 'Yakınlaştır', o.yak, 1, 5, .05)}${kKay('px', 'Yatay kaydır', o.px, 0, 100)}${kKay('py', 'Dikey kaydır', o.py, 0, 100)}${kTik('ters', 'Aynala', o.ters)}
    <h3>Görünüm</h3>${kKay('par', 'Parlaklık', o.par, 20, 200)}${kKay('kon', 'Kontrast', o.kon, 20, 200)}${kKay('sep', 'Eskitme', o.sep, 0, 100)}${kKay('gri', 'Siyah beyaz', o.gri, 0, 100)}`;
  else h += `<div class="k-sat">${o.bos ? '' : kRen('r', 'Renk', o.r)}</div>${o.s === 'dikdortgen' || o.s === 'daire' ? kTik('bos', 'İçi boş (yalnızca çerçeve)', o.bos) : ''}`;
  if (o.t === 'gorsel' || o.s === 'dikdortgen' || o.s === 'daire') h += `<h3>Çerçeve</h3><div class="k-iki">${kSayi('kk', 'Kalınlık', o.kk, 0, 40)}${kRen('kr', 'Renk', o.kr)}</div>${o.s === 'daire' ? '' : kKay('yr', 'Köşe yuvarlaklığı', o.yr, 0, 200)}${kTik('gol', 'Gölge', o.gol)}`;
  h += `<h3>Yer ve sıra</h3><div class="k-iki">${kSayi('x', 'X', o.x, -2000, 3000)}${kSayi('y', 'Y', o.y, -2000, 3000)}${kSayi('w', 'En', o.w, 1, 4000)}${kSayi('h', 'Boy', o.h, 1, 4000)}</div>${kKay('don', 'Döndür', o.don, -180, 180)}${kKay('op', 'Görünürlük', o.op, .05, 1, .05)}
    <div class="k-sat"><button type="button" class="k-d" data-k="ortaX" title="Sayfada yatay ortala">Yatay ortala</button><button type="button" class="k-d" data-k="ortaY" title="Sayfada dikey ortala">Dikey ortala</button></div>
    <div class="k-sat"><button type="button" class="k-d" data-k="one" title="Öne getir (Ctrl+])">Öne</button><button type="button" class="k-d" data-k="arka" title="Arkaya gönder (Ctrl+[)">Arkaya</button><button type="button" class="k-d" data-k="kilit" aria-pressed="${!!o.kilit}">${o.kilit ? '🔓 Kilidi aç' : '🔒 Kilitle'}</button></div>
    <div class="k-sat"><button type="button" class="k-d" data-k="cogalt" title="Ctrl+D">⧉ Çoğalt</button><button type="button" class="k-d kotu" data-k="ogSil" title="Delete">Sil</button></div>`;
  const kay = KT.denetId === o.id ? e.scrollTop : 0; KT.denetId = o.id; e.innerHTML = h; e.scrollTop = kay; kTasma();
}
function kTasma() { const o = kSec(), e = $k('#k-tasma'); if (!e) return; const v = !!(o && kTasar(o)); if (v === (e.childElementCount > 0)) return; e.innerHTML = v ? '<div class="k-uyari">Yazı kutuya sığmıyor.<button type="button" class="k-d" data-k="aktar">Devamını yeni sayfalara aktar</button><button type="button" class="k-d" data-k="uzat">Kutuyu uzat</button></div>' : ''; }

/* ---------- yakınlık */
function kSig() { const a = $k('#k-alan'); if (KT.zm === 'sig') KT.z = kSin(Math.min((a.clientWidth - 56) / KT.k.w, (a.clientHeight - 64) / KT.k.h), .15, 2); kCizTuval(); $k('#k-zoom').value = KT.zm; if (!$k('#k-zoom').value) $k('#k-zoom').value = 'sig'; }
function kZoom(v) { KT.zm = v; if (v !== 'sig') KT.z = +v; kSig(); }

/* ---------- yerinde yazma */
function kYaziBasla(id, hepsi) {
  kYaziBitir(); const o = kSayfa().og.find(x => x.id === id); if (!o || o.t !== 'yazi' || o.kilit) return; KT.sec = id; const d = $k(`#k-sayfa [data-og="${id}"] .ko-yz`); if (!d) return;
  KT.yaz = { o, d }; kSecim(); d.parentNode.classList.add('k-yaziliyor'); try { d.contentEditable = 'plaintext-only'; } catch (e) { d.contentEditable = 'true'; } d.spellcheck = false; d.focus();
  const s = getSelection(), r = document.createRange(); r.selectNodeContents(d); if (!hepsi) r.collapse(false); s.removeAllRanges(); s.addRange(r); kCizDenet();
}
function kYaziBitir() { const y = KT.yaz; if (!y) return; KT.yaz = null; y.d.contentEditable = 'false'; y.d.blur(); y.d.parentNode.classList.remove('k-yaziliyor'); KT.sonAnahtar = ''; kOgYenile(y.o, true); kSolSonra(); }

/* ---------- fare: seç, taşı, boyutlandır, döndür */
const kNokta = e => { const r = $k('#k-tuval').getBoundingClientRect(); return { x: (e.clientX - r.left) / KT.z, y: (e.clientY - r.top) / KT.z }; };
function kCizgiler(L) { $k('#k-kilavuz').innerHTML = L.map(([y, v]) => `<i class="${y}" style="${y === 'x' ? 'left' : 'top'}:${v * KT.z}px"></i>`).join(''); }
/* kenarlar ve ortalar yakın çizgiye yapışır (Alt: yapışmasın) */
function kYapis(o, x, y) {
  const k = KT.k, es_ = 6 / KT.z, X = [0, k.w / 2, k.w, 60, k.w - 60], Y = [0, k.h / 2, k.h, 60, k.h - 60], C = [];
  kSayfa().og.forEach(a => { if (a !== o && !a.don) { X.push(a.x, a.x + a.w / 2, a.x + a.w); Y.push(a.y, a.y + a.h / 2, a.y + a.h); } });
  const bul = (v, w, L, yon) => { let en = es_, d = 0, c = null; [0, w / 2, w].forEach(p => L.forEach(l => { const f = l - (v + p); if (Math.abs(f) < en) { en = Math.abs(f); d = f; c = l; } })); if (c != null) C.push([yon, c]); return v + d; };
  if (!o.don) { x = bul(x, o.w, X, 'x'); y = bul(y, o.h, Y, 'y'); } kCizgiler(C); return [x, y];
}
document.addEventListener('pointerdown', e => {
  if (!KT.k || e.button || !e.target.closest('#k-alan')) return; const tut = e.target.closest('[data-tut]'), n = kNokta(e);
  if (tut) { const o = kSec(); KT.sur = { id: e.pointerId, tut: tut.dataset.tut, o, bas: Object.assign({}, o), n }; }
  else {
    const g = e.target.closest('#k-sayfa [data-og]'); if (KT.yaz && g && g.dataset.og === KT.yaz.o.id) return; kYaziBitir();
    const id = g ? g.dataset.og : ''; if (id !== KT.sec) { KT.sec = id; kSecim(); kCizDenet(); if (KT.sek === 'katman') kCizSol(); }
    const o = kSec(); if (!o || o.kilit) return; KT.sur = { id: e.pointerId, tut: '', o, bas: Object.assign({}, o), n };
  }
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); e.preventDefault();
});
document.addEventListener('pointermove', e => {
  const S = KT.sur; if (!S || e.pointerId !== S.id) return; const n = kNokta(e), dx = n.x - S.n.x, dy = n.y - S.n.y, o = S.o, b = S.bas;
  if (!S.oldu) { if (Math.hypot(dx, dy) * KT.z < 3) return; S.oldu = true; kHazirla(); }
  if (S.tut === '') { let x = b.x + dx, y = b.y + dy; if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) y = b.y; else x = b.x; } if (e.altKey) kCizgiler([]); else [x, y] = kYapis(o, x, y); o.x = kSin(Math.round(x), -o.w + 12, KT.k.w - 12); o.y = kSin(Math.round(y), -o.h + 12, KT.k.h - 12); kOgYenile(o); return; }
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  if (S.tut === 'don') { let a = Math.atan2(n.y - cy, n.x - cx) * 180 / Math.PI + 90; if (e.shiftKey) a = Math.round(a / 15) * 15; else if (Math.abs(a - Math.round(a / 90) * 90) < 3) a = Math.round(a / 90) * 90; a = Math.round(a); o.don = a > 180 ? a - 360 : a; kOgYenile(o); return; }
  const [hx, hy] = S.tut.split(',').map(Number), t = b.don * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), lx = dx * c + dy * s, ly = -dx * s + dy * c; let w = Math.max(6, b.w + hx * lx), h = Math.max(2, b.h + hy * ly);
  if (hx && hy && (o.t === 'gorsel' || ['kose', 'muhur', 'ayrac'].includes(o.s)) !== e.shiftKey) { const r = Math.max(w / b.w, h / b.h); w = b.w * r; h = b.h * r; }
  const kx = hx * (w - b.w) / 2, ky = hy * (h - b.h) / 2; o.w = Math.round(w); o.h = Math.round(h); o.x = Math.round(cx + kx * c - ky * s - w / 2); o.y = Math.round(cy + kx * s + ky * c - h / 2); kOgYenile(o); if (o.t === 'yazi') kTasma();
});
function kSurBit(e) { const S = KT.sur; if (!S || e.pointerId !== S.id) return; KT.sur = null; kCizgiler([]); if (S.oldu) { KT.sonAnahtar = ''; kDegisti(); kCizDenet(); kSolSonra(); } }
document.addEventListener('pointerup', kSurBit); document.addEventListener('pointercancel', kSurBit);
document.addEventListener('dblclick', e => { const g = e.target.closest && e.target.closest('#k-sayfa [data-og], #k-secim .k-kutu'); if (!g || KT.yaz) return; const o = g.dataset.og ? kSayfa().og.find(x => x.id === g.dataset.og) : kSec(); if (!o) return; if (o.t === 'yazi') kYaziBasla(o.id); else if (o.t === 'gorsel' && !o.g) kIs.gorselDegis(); });
/* tekerlek + Ctrl: yakınlaştır */
document.addEventListener('wheel', e => { if (!e.ctrlKey || !KT.k || !e.target.closest || !e.target.closest('#k-alan')) return; e.preventDefault(); KT.zm = String(Math.round(kSin(KT.z * (e.deltaY < 0 ? 1.1 : 1 / 1.1), .2, 3) * 100) / 100); KT.z = +KT.zm; kSig(); }, { passive: false });

/* ---------- alanlar */
document.addEventListener('input', e => {
  const t = e.target; if (!KT.k) return;
  if (KT.yaz && t === KT.yaz.d) { kHazirla('yaz' + KT.yaz.o.id); KT.yaz.o.m = t.innerText.replace(/\r/g, '').replace(/\n$/, ''); const a = $k('#k-denet [data-a=m]'); if (a) a.value = KT.yaz.o.m; kTasma(); kDegisti(); kSolSonra(); return; }
  if (t.id === 'k-ad') { KT.k.ad = t.value; document.title = (t.value || 'Adsız kitap') + ' — Kitap yapıcı'; kDegisti(); return; } if (t.id === 'k-yazar') { KT.k.yazar = t.value; kDegisti(); return; }
  if (t.dataset.p) { const p = kSayfa(); kHazirla('p' + t.dataset.p + p.id); p[t.dataset.p] = t.value; kDegisti(); if (t.dataset.p !== 'ad') kCizTuval(); kSolSonra(); return; }
  const a = t.dataset.a, o = kSec(); if (!a || !o) return; if (KT.yaz && a !== 'm') kYaziBitir(); if (t.type === 'number' && (t.value === '' || !Number.isFinite(+t.value))) return;
  kHazirla('a' + a + o.id); const v = t.type === 'checkbox' ? t.checked : t.type === 'number' || t.type === 'range' ? kSin(+t.value, +t.min, +t.max) : t.value;
  if (a === 'zrVar') o.zr = v ? '#f6ecd2' : ''; else o[a] = v; if (KT.yaz) KT.yaz = null; // sağdaki kutudan yazılıyor
  kOgYenile(o, !['x', 'y', 'w', 'h', 'don', 'op', 'kk', 'kr', 'yr', 'gol'].includes(a)); if (o.t === 'yazi') kTasma(); kDegisti(); kSolSonra(); if (['zrVar', 'bos'].includes(a)) kCizDenet();
});
document.addEventListener('focusout', e => { if (KT.yaz && e.target === KT.yaz.d) setTimeout(() => { if (KT.yaz && document.activeElement !== KT.yaz.d && document.hasFocus()) kYaziBitir(); }, 0); });
document.addEventListener('change', e => { if (e.target.id === 'k-zoom') kZoom(e.target.value); });

/* ---------- pencereler */
function kModal(h, ad) { KT.modal = ad || 'x'; const m = $k('#k-modal'); m.innerHTML = `<div class="k-m-kutu" role="dialog" aria-modal="true">${ad === 'cakisma' || (ad === 'yeni' && !KT.k) ? '' : '<button type="button" class="k-m-kapat" data-k="modalKapat" aria-label="Kapat">×</button>'}${h}</div>`; m.hidden = false; }
function kModalKapat() { KT.modal = ''; $k('#k-modal').hidden = true; $k('#k-modal').innerHTML = ''; }
const kSor = (m, dugme) => new Promise(ok => { KT.soruBit = ok; kModal(`<h2>${ke(m)}</h2><div class="k-sat"><button type="button" class="k-d ana" data-k="soruEvet">${ke(dugme)}</button><button type="button" class="k-d" data-k="modalKapat">Vazgeç</button></div>`, 'soru'); });
async function kYeniPencere() {
  let S = []; try { S = (await kdListe()).filter(x => x.sablon); } catch (e) { /* depo yok */ }
  const G = {}; for (const s of S) Object.assign(G, await kdGorseller(KO.gorselleri({ sayfalar: s.sayfalar.slice(0, 1) })).catch(() => ({})));
  kModal(`<h2>Yeni kitap</h2><p class="k-ipucu">Hazır kitapların bütün yazıları ve süsleri sonradan değişir. Yüklediğin görselleri kullanma hakkının sende olduğundan emin ol. <a href="kilavuz.html#yasal" target="_blank" rel="noopener">Yasal bilgiler ve kaynaklar</a></p><div class="k-kitaplar">${Object.entries(KS_KITAP).map(([t, [ad, alt, f]]) => { const k = KO.duzelt(f()); return `<button type="button" class="k-kitap" data-k="yeniAc" data-t="${t}">${kKucuk(k.sayfalar[0], k, kGor, 120)}<b>${ad}</b><small>${alt}</small></button>`; }).join('')}<button type="button" class="k-kitap" data-k="yeniGorsel"><span class="k-kucuk bos" style="width:120px;height:168px">🖼</span><b>Görsellerden kitap</b><small>Seçtiğin her görsel bir sayfa olur</small></button></div>${S.length ? `<h3>Şablonlarım</h3><div class="k-kitaplar">${S.map(x => { const k = KO.duzelt(x); return `<div class="k-kitap"><button type="button" data-k="sablonAc" data-id="${k.id}">${kKucuk(k.sayfalar[0], k, id => G[id] || '', 120)}<b>${ke(k.ad || 'Adsız')}</b></button><button type="button" class="k-d" data-k="kitapSil" data-id="${k.id}">Sil</button></div>`; }).join('')}</div>` : ''}`, 'yeni');
}
async function kKitaplar() {
  await kKaydet(); let L; try { L = (await kdListe()).filter(x => !x.sablon); } catch (e) { kBildir('Tarayıcı deposu açılamadı. Taslak dosyasıyla çalışabilirsin.', true); return; }
  const G = {}; for (const s of L) Object.assign(G, await kdGorseller(KO.gorselleri({ sayfalar: s.sayfalar.slice(0, 1) })).catch(() => ({})));
  kModal(`<h2>Kitaplarım</h2><p class="k-ipucu">Kitaplar bu tarayıcıda saklanır. Başka cihaza taşımak için taslak dosyası indir.</p><div class="k-sat"><button type="button" class="k-d ana" data-k="yeni">+ Yeni kitap</button><button type="button" class="k-d" data-k="taslakAc">📂 Taslak dosyası aç</button></div><div class="k-kitaplar">${L.map(x => { const k = KO.duzelt(x); return `<div class="k-kitap${KT.k && k.id === KT.k.id ? ' acik' : ''}"><button type="button" data-k="kitapAc" data-id="${k.id}">${kKucuk(k.sayfalar[0], k, id => G[id] || '', 120)}<b>${ke(k.ad || 'Adsız kitap')}</b><small>${k.sayfalar.length} sayfa · ${new Date(k.z || 0).toLocaleDateString('tr-TR')}</small></button><div class="k-sat"><button type="button" class="k-d" data-k="kitapKopya" data-id="${k.id}">Çoğalt</button><button type="button" class="k-d" data-k="kitapSil" data-id="${k.id}">Sil</button></div></div>`; }).join('') || '<p>Henüz kitap yok.</p>'}</div>`, 'kitaplar');
}
function kKitapKur(k, g, kayitli) {
  kYaziBitir(); KT.k = KO.duzelt(k); if (!kayitli) { KT.k.id = KO.yeniId('k'); KT.k.sablon = false; } Object.assign(KT, { g: g || {}, sf: 0, sec: '', geri: [], ileri: [], sonAnahtar: '', kirli: false, kayitZ: kayitli ? KT.k.z : 0, cakisma: false, zm: 'sig', sek: 'sayfa', yeniG: new Set(kayitli ? [] : Object.keys(g || {})) });
  kModalKapat(); document.body.classList.add('hazir'); kDurum(kayitli ? 'Kaydedildi' : ''); kCiz(); kSig(); if (!kayitli) kDegisti(); else try { localStorage.setItem('dnd_kitap_son', KT.k.id); } catch (e) { /* yok */ }
}
async function kKitapAc(id, kopya) {
  await kKaydet(); const x = await kdAl(id); if (!x) { kBildir('Kitap bulunamadı.', true); return false; } const k = KO.duzelt(x), g = await kdGorseller(KO.gorselleri(k));
  if (kopya === 'kopya') k.ad = (k.ad || 'Adsız kitap') + ' (kopya)'; kKitapKur(k, g, !kopya); return true;
}

/* ---------- dosyalar */
const kDosyaAd = () => (KT.k.ad || 'kitap').replace(/[\\/:*?"<>|\x00-\x1f]/g, '').trim().slice(0, 60) || 'kitap';
function kIndir(ad, icerik, tur) { const u = URL.createObjectURL(new Blob([icerik], { type: tur })), a = document.createElement('a'); a.href = u; a.download = ad; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
const kKullanilan = () => { const g = {}; KO.gorselleri(KT.k).forEach(id => { if (KT.g[id]) g[id] = KT.g[id]; }); return g; };
/* tek dosya: okuyucu ve bütün görseller içinde, internet gerekmez */
function kDosyaHTML() {
  const j = x => JSON.stringify(x).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return `<!DOCTYPE html>\n<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${ke(KT.k.ad || 'Kitap')}</title><style>html,body{margin:0;height:100%;background:#17141b}</style></head><body>\n<script>'use strict';\n${kitapOkuFabrika.toString()}\nconst G=${j(kKullanilan())};\nconst O=kitapOkuFabrika();O.ac(O.duzelt(${j(KT.k)}),{kapat:false,gorsel:id=>G[id]||''});\n</scr` + `ipt></body></html>\n`;
}
async function kTaslakAc(d) {
  try {
    const j = JSON.parse(await d.text()); if (!j || j.tur !== 'dnd-kitap' || !j.kitap) throw new Error('tür'); const k = KO.duzelt(j.kitap), g = {};
    KO.gorselleri(k).forEach(id => { const v = j.gorseller && j.gorseller[id]; if (typeof v === 'string' && v.length < 3000000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)) g[id] = v; }); await kKaydet(); kKitapKur(k, g, false); kBildir('Taslak açıldı.');
  } catch (e) { kBildir('Bu dosya bir kitap taslağı değil. "Taslağı indir" ile kaydedilen .json dosyasını seçin.', true); }
}

/* ---------- düğmeler */
const kIs = {
  geri: kGeri, ileri: kIleri, modalKapat: () => { const b = KT.soruBit; KT.soruBit = null; if (!KT.k) return; kModalKapat(); if (b) b(false); }, soruEvet: () => { const b = KT.soruBit; KT.soruBit = null; kModalKapat(); if (b) b(true); },
  onizle: () => { kYaziBitir(); KO.ac(KO.duzelt(KT.k), { gorsel: kGor, sayfa: KT.sf, kapat: () => {} }); },
  indir: () => { kYaziBitir(); kIndir(kDosyaAd() + '.html', kDosyaHTML(), 'text/html'); kBildir('Kitap indirildi. Dosyaya çift tıklayınca açılır, internet gerekmez.'); },
  taslak: () => { kYaziBitir(); kIndir(kDosyaAd() + '.kitap.json', JSON.stringify({ tur: 'dnd-kitap', kitap: KT.k, gorseller: kKullanilan() }), 'application/json'); },
  taslakAc: async () => { const [d] = await kDosyaSec('.json,application/json'); if (d) kTaslakAc(d); },
  kitaplar: kKitaplar, yeni: async () => { if (KT.k) await kKaydet(); kYeniPencere(); }, yeniAc: b => kKitapKur(KS_KITAP[b.dataset.t][2](), {}, false),
  yeniGorsel: async () => { const L = await kDosyaSec('image/*', true); if (!L.length) return; kKitapKur({ sayfalar: [{}] }, {}, false); await kGorselSayfa(L); },
  kitapAc: b => kKitapAc(b.dataset.id), sablonAc: b => kKitapAc(b.dataset.id, 'sablon'), kitapKopya: b => kKitapAc(b.dataset.id, 'kopya'),
  kitapSil: async b => {
    const id = b.dataset.id, x = await kdAl(id); if (!x || !await kSor(`"${x.ad || 'Adsız kitap'}" silinsin mi? Bu geri alınamaz.`, 'Sil')) return; const acik = KT.k && KT.k.id === id; if (acik) { clearTimeout(kKayZ); KT.kirli = false; await kKayit; }
    await kdSil(id, KT.k && !acik ? KO.gorselleri(KT.k) : []); if (!acik) { kBildir('Silindi.'); if (x.sablon) kYeniPencere(); else kKitaplar(); return; }
    const L = (await kdListe()).filter(y => !y.sablon); if (L.length) { await kKitapAc(L[0].id); kKitaplar(); } else { KT.k = null; document.title = 'Kitap yapıcı'; document.body.classList.remove('hazir'); kYeniPencere(); }
  },
  sablonYap: async () => { kYaziBitir(); const k = JSON.parse(JSON.stringify(KT.k)); k.id = KO.yeniId('k'); k.sablon = true; k.z = Date.now(); try { await kdYaz(k, kKullanilan()); kBildir('Şablonlarına eklendi. Yeni kitap penceresinde bulursun.'); } catch (e) { kBildir('Şablon kaydedilemedi.', true); } },
  cakBu: () => { kModalKapat(); KT.kirli = true; kKaydet(true); }, cakO: async () => { KT.kirli = false; KT.cakisma = false; await kKitapAc(KT.k.id); },
  sayfaYeni: kYeniSayfa, cokGorsel: async () => { kGorselSayfa(await kDosyaSec('image/*', true)); },
  sayfaAc: b => { kYaziBitir(); KT.sf = +b.dataset.i; KT.sec = ''; kCiz(); }, sayfaYukari: b => kSayfaTasi(+b.dataset.i, +b.dataset.i - 1), sayfaAsagi: b => kSayfaTasi(+b.dataset.i, +b.dataset.i + 1), sayfaSil: b => kSayfaSil(+b.dataset.i),
  sayfaKopya: b => { KT.sf = +b.dataset.i; kSayfaEkle(kKopyaSayfa(kSayfa())); }, onceki: () => { if (KT.sf) { kYaziBitir(); KT.sf--; KT.sec = ''; kCiz(); } }, sonraki: () => { if (KT.sf < KT.k.sayfalar.length - 1) { kYaziBitir(); KT.sf++; KT.sec = ''; kCiz(); } },
  baslik: () => kYaziEkle(true), metin: () => kYaziEkle(false), sekil: b => kSekilEkle(b.dataset.s), gorsel: async () => { kGorselEkle(await kDosyaSec('image/*', true)); }, hazir: b => kHazirSayfa(b.dataset.t),
  gorselDegis: async () => { const o = kSec(), [d] = await kDosyaSec('image/*'); if (!d || !o) return; try { const r = await kGorselAl(d); kHazirla(); o.g = r.id; kDegisti(); kCiz(); } catch (e) { kBildir('Görsel açılamadı. PNG, JPG ya da WEBP seçin.', true); } },
  ogSec: b => { kYaziBitir(); KT.sec = b.dataset.id; kCiz(); }, ogSil: kOgSil, cogalt: () => { const o = kSec(); if (o) kOgKopya(o, true); }, one: () => kKatman('ust'), arka: () => kKatman('alt'),
  kilit: () => { const o = kSec(); kYaziBitir(); kHazirla(); if (o.kilit) delete o.kilit; else o.kilit = true; kDegisti(); kCiz(); },
  ortaX: () => { const o = kSec(); kHazirla(); o.x = Math.round((KT.k.w - o.w) / 2); kDegisti(); kCiz(); }, ortaY: () => { const o = kSec(); kHazirla(); o.y = Math.round((KT.k.h - o.h) / 2); kDegisti(); kCiz(); },
  aktar: kAktar, uzat: () => { const o = kSec(); kYaziBitir(); kHazirla(); o.h = Math.min(kOlc(o, o.m) + (o.zr ? 24 : 0) + 2, KT.k.h - 30); o.y = Math.min(o.y, KT.k.h - o.h - 20); kDegisti(); kCiz(); if (kTasar(o)) kBildir('Bir sayfaya sığmıyor. "Devamını yeni sayfalara aktar" düğmesini kullan.', true); },
  zeminRenk: b => { kHazirla(); kSayfa().zemin = b.dataset.r; kDegisti(); kCiz(); }, zeminGorsel: async () => { const [d] = await kDosyaSec('image/*'); if (!d) return; try { const r = await kGorselAl(d); kHazirla(); Object.assign(kSayfa(), { zg: r.id, doku: 'yok' }); kDegisti(); kCiz(); } catch (e) { kBildir('Görsel açılamadı. PNG, JPG ya da WEBP seçin.', true); } },
  zeminGorselSil: () => { kHazirla(); kSayfa().zg = ''; kDegisti(); kCiz(); }, zeminHepsi: () => { const s = kSayfa(); kHazirla(); KT.k.sayfalar.forEach(p => Object.assign(p, { zemin: s.zemin, doku: s.doku, zg: s.zg, zs: s.zs })); kDegisti(); kCiz(); kBildir('Bütün sayfalara uygulandı.'); },
};
document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return;
  const mn = $k('#k-menu'); if (mn.open && !t.closest('#k-menu summary')) mn.open = false;
  const s = t.closest('[data-sek]'); if (s) { KT.sek = s.dataset.sek; $k('#k-sol-ic').scrollTop = 0; kCizSol(); return; }
  const o = KT.k && kSec(), d = t.closest('[data-t]:not([data-k])'), b = t.closest('[data-b]');
  if (d && o) { kStilDegis(d.dataset.t); return; }
  if (b) { if (b.dataset.b === 'boy') { const [w, h] = b.dataset.v.split('x').map(Number); if (w === KT.k.w && h === KT.k.h) return; kHazirla(); const a = w / KT.k.w, c = h / KT.k.h; KT.k.sayfalar.forEach(p => p.og.forEach(q => { const m = Math.min(a, c), kr = q.s === 'kose' || q.s === 'muhur' || q.t === 'gorsel', ow = q.w, oh = q.h; q.w = Math.round(ow * (kr ? m : a)); q.h = Math.round(oh * (kr ? m : c)); q.x = Math.round((q.x + ow / 2) * a - q.w / 2); q.y = Math.round((q.y + oh / 2) * c - q.h / 2); })); Object.assign(KT.k, { w, h }); kDegisti(); kCiz(); kSig(); } else if (o) { kYaziBitir(); kHazirla(); o[b.dataset.b] = b.dataset.v; kDegisti(); kCizTuval(); kCizDenet(); kSolSonra(); } return; }
  const k = t.closest('[data-k]'); if (k && kIs[k.dataset.k]) { Promise.resolve(kIs[k.dataset.k](k)).catch(er => { console.error(er); kBildir('İşlem tamamlanamadı: ' + er.message, true); }); return; }
  if (t.id === 'k-modal' && KT.modal !== 'cakisma') kIs.modalKapat();
});
function kStilDegis(a) { const o = kSec(); if (!o || o.t !== 'yazi') return; kYaziBitir(); kHazirla(); o[a] = !o[a]; kDegisti(); kCizTuval(); kCizDenet(); kSolSonra(); }

/* sayfaları sürükleyerek sırala */
document.addEventListener('dragstart', e => { const l = e.target.closest && e.target.closest('[data-sf]'); if (!l) return; KT.surSf = +l.dataset.sf; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); });
document.addEventListener('dragover', e => { const l = e.target.closest && e.target.closest('[data-sf]'); if (KT.surSf != null) { document.querySelectorAll('.k-hedef').forEach(x => x.classList.remove('k-hedef')); if (l) { e.preventDefault(); l.classList.add('k-hedef'); } return; } if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
document.addEventListener('dragend', () => { KT.surSf = null; document.querySelectorAll('.k-hedef').forEach(x => x.classList.remove('k-hedef')); });
document.addEventListener('drop', e => {
  if (KT.surSf != null) { const l = e.target.closest('[data-sf]'); if (l) { e.preventDefault(); const i = KT.surSf; KT.surSf = null; kSayfaTasi(i, +l.dataset.sf); } return; }
  const D = e.dataTransfer ? [...e.dataTransfer.files] : []; if (!D.length) return; e.preventDefault(); const j = D.find(d => /\.json$/i.test(d.name)); if (j) { kTaslakAc(j); return; } if (!KT.k) return;
  const R = D.filter(d => /^image\//.test(d.type)); if (!R.length) { kBildir('Buraya görsel ya da kitap taslağı bırakabilirsin.', true); return; } if (e.target.closest('#k-sol')) kGorselSayfa(R); else { const n = e.target.closest('#k-tuval') ? kNokta(e) : {}; kGorselEkle(R, n.x, n.y); }
});
document.addEventListener('paste', e => {
  if (!KT.k || KT.modal || KO.acik) return; const yaz = e.target.closest && e.target.closest('input, textarea, [contenteditable]:not([contenteditable=false])'), R = [...(e.clipboardData ? e.clipboardData.files : [])].filter(d => /^image\//.test(d.type));
  if (yaz && !R.length) { if (KT.yaz && KT.yaz.d.contentEditable === 'true') { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); } return; }
  if (R.length) { e.preventDefault(); kGorselEkle(R); return; } const m = e.clipboardData.getData('text/plain'); if (m === '\u2063kitap' && KT.pano) kOgKopya(KT.pano, KT.pano.sf === kSayfa().id); else if (m.trim()) kOgEkle({ t: 'yazi', m: m.replace(/\r/g, ''), x: 60, y: 60, w: KT.k.w - 120, h: KT.k.h - 130, b: 18, sa: 1.5 });
});
document.addEventListener('copy', e => { const o = KT.k && kSec(); if (!o || KT.yaz || KT.modal || KO.acik || (e.target.closest && e.target.closest('input, textarea'))) return; e.preventDefault(); KT.pano = Object.assign(JSON.parse(JSON.stringify(o)), { sf: kSayfa().id }); e.clipboardData.setData('text/plain', '\u2063kitap'); });
document.addEventListener('cut', e => { const o = KT.k && kSec(); if (!o || KT.yaz || KT.modal || KO.acik || (e.target.closest && e.target.closest('input, textarea'))) return; e.preventDefault(); KT.pano = Object.assign(JSON.parse(JSON.stringify(o)), { sf: '' }); e.clipboardData.setData('text/plain', '\u2063kitap'); kOgSil(); });
document.addEventListener('keydown', e => {
  if (KO.acik) return; const K = e.key, c = e.ctrlKey || e.metaKey; if (KT.modal) { if (K === 'Escape' && KT.modal !== 'cakisma') kIs.modalKapat(); return; } if (!KT.k) return;
  if (KT.yaz) { if (K === 'Escape') { e.preventDefault(); kYaziBitir(); kCizDenet(); } return; }
  const alan = e.target.closest && e.target.closest('input, textarea, select'); if (alan && !(c && /^[zy]$/i.test(K) && !/^(text|)$/.test(alan.type || '') && alan.tagName !== 'TEXTAREA')) { if (K === 'Escape') alan.blur(); return; }
  const o = kSec(), k = K.toLowerCase(); let ok = true;
  if (c && k === 'z') { if (e.shiftKey) kIleri(); else kGeri(); } else if (c && k === 'y') kIleri(); else if (c && k === 'd' && o) kOgKopya(o, true); else if (c && k === 's') kKaydet(); else if (c && k === 'b' && o) kStilDegis('kal'); else if (c && k === 'i' && o) kStilDegis('ita'); else if (c && k === 'u' && o) kStilDegis('alt'); else if (c && K === ']') kKatman(1); else if (c && K === '[') kKatman(-1);
  else if (c || e.altKey) ok = false; else if ((K === 'Delete' || K === 'Backspace') && o) kOgSil(); else if (K === 'Escape' && o) { KT.sec = ''; kCiz(); } else if (K === 'Enter' && o && o.t === 'yazi' && !(e.target.closest && e.target.closest('button'))) kYaziBasla(o.id);
  else if (/^Arrow/.test(K) && o && !o.kilit) { kHazirla('ok' + o.id); const d = e.shiftKey ? 10 : 1; if (K === 'ArrowLeft') o.x -= d; if (K === 'ArrowRight') o.x += d; if (K === 'ArrowUp') o.y -= d; if (K === 'ArrowDown') o.y += d; kOgYenile(o); kDegisti(); kSolSonra(); ['x', 'y'].forEach(a => { const i = $k(`#k-denet [data-a=${a}]`); if (i) i.value = o[a]; }); }
  else if (K === 'PageDown') kIs.sonraki(); else if (K === 'PageUp') kIs.onceki(); else ok = false;
  if (ok) e.preventDefault();
});
window.addEventListener('resize', () => { if (KT.k && !KT.yaz) kSig(); });
window.addEventListener('beforeunload', e => { if (KT.kirli) { kKaydet(); e.preventDefault(); e.returnValue = ''; } });
document.addEventListener('visibilitychange', () => { if (document.hidden && KT.kirli) kKaydet(); });

/* ---------- açılış: adresteki kitap, yoksa son kitap, o da yoksa yeni kitap penceresi */
(async () => {
  KO.stilEkle(); let id = /^#([a-z0-9]{1,40})$/i.exec(location.hash); id = id ? id[1] : ''; if (id) history.replaceState(null, '', location.pathname + location.search); if (!id) try { id = localStorage.getItem('dnd_kitap_son') || ''; } catch (e) { /* yok */ }
  try { if (id && await kdAl(id)) { await kKitapAc(id); return; } const L = (await kdListe()).filter(x => !x.sablon); if (L.length) { await kKitapAc(L[0].id); return; } } catch (e) { console.warn('Kitap deposu açılamadı', e); }
  kYeniPencere();
})();
