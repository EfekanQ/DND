/* DM panelinin sade hâli: jeton satırındaki "⋯" menüsü, Araçlar sekmesinin kartları */
'use strict';

/* ------------------------------------------------------------ JETONLAR: satırda gizle + savaş, gerisi yazılı menüde */
const JT = { acik: '' };
const JT_ETIKET = [
  ['data-hx-jg', () => '🖼 Görsel'], ['data-jt-isik', b => b.classList.contains('gr-var') ? `Işık: ${(b.title.match(/^Taşıdığı ışık: ([^.]*)/) || [])[1]}` : '🔦 Işık ver'], ['data-isk-jt', () => '💡 Işık ayarı'],
  ['data-jk="kilit"', b => b.getAttribute('aria-pressed') === 'true' ? '🔒 Kilidi aç' : '🔒 Kilitle'], ['data-jk="cogalt"', () => '⧉ Çoğalt'], ['data-npcj-sil', () => '✕ Haritadan kaldır'], ['data-yj="dmKaldir"', () => '✕ Haritadan kaldır'],
];
function jtSatir(j) {
  const ad = esc(j.ad), i = HR_BOYLAR.findIndex(b => b[0] === (j.boy || 1)), t = document.createElement('template'); t.innerHTML = typeof hxGorselDugme === 'function' ? hxGorselDugme(j) : '';
  let sav = ''; const diger = [];
  t.content.querySelectorAll('button').forEach(b => {
    if (b.dataset.bkSok !== undefined) { b.textContent = '⚔ Savaşa sok'; sav = b.outerHTML; return; }
    if (b.dataset.bkBeklet !== undefined) { b.textContent = '⏸ Beklet'; sav = b.outerHTML; return; }
    const E = JT_ETIKET.find(([q]) => b.matches(`[${q}]`)); if (E) b.textContent = E[1](b); diger.push(b.outerHTML);
  });
  const boy = `<span class="hr-boy"><span>Boyut</span><button type="button" class="dugme kucuk" data-hr="boy" data-ad="${ad}" data-yon="-1" title="Küçült" aria-label="${ad}: küçült"${i <= 0 ? ' disabled' : ''}>−</button><small>${esc((HR_BOYLAR[i] || [0, (j.boy || 1) + 'x'])[1])}</small><button type="button" class="dugme kucuk" data-hr="boy" data-ad="${ad}" data-yon="1" title="Büyüt" aria-label="${ad}: büyüt"${i >= HR_BOYLAR.length - 1 ? ' disabled' : ''}>+</button></span>`;
  const gizle = j.oyuncu ? '' : `<button type="button" class="dugme kucuk${j.gizli ? ' ana' : ''}" data-hr="gizle" data-ad="${ad}" aria-pressed="${!!j.gizli}" title="${j.gizli ? 'Oyuncular göremiyor. Tıkla: göster' : 'Oyuncular görebilir. Tıkla: gizle'}">${j.gizli ? '🚫 Gizli' : '👁 Görünür'}</button>`, acik = JT.acik === j.ad;
  return `${gizle}${sav}<button type="button" class="dugme kucuk jt-dug${acik ? ' aktif' : ''}" data-jt-menu="${ad}" aria-expanded="${acik}" title="Boyut, görsel, ışık, kilit…" aria-label="${ad}: diğer işlemler">⋯</button><div class="jt-diger"${acik ? '' : ' hidden'}>${boy}${diger.join('')}</div>`;
}
/* liste bölümlere ayrılır: oyuncular, savaştakiler, sonra bekleyenler ve NPC'ler; üretilmiş mekânda bunlar oda oda durur. Üç ve daha çok aynı tür tek satırdır */
JT.kapali = new Set(); JT.tur = new Set();
const jtAdlar = L => esc(JSON.stringify(L.map(j => j.ad)));
function jtSira(j) { return `<li class="${j.sirada ? 'sirada' : ''}${j.dustu ? ' dustu' : ''}"><span class="hr-nokta ${j.oyuncu ? 'oyuncu' : j.yoldas ? 'yoldas' : j.npc ? 'npc' : 'canavar'}"></span><span class="hr-yan-ad">${esc(j.ad)}${j.can ? ` <small>${j.can[0]}/${j.can[1]}</small>` : ''}</span>${jtSatir(j)}</li>`; }
function jtTurler(L, bol) {
  const G = new Map(); L.forEach(j => { const t = j.oyuncu || j.yoldas || j.npc ? '' : j.yad || hxKok(j.ad); if (t) G.set(t, (G.get(t) || []).concat(j)); });
  const yapilan = new Set();
  return L.map(j => {
    const t = [...G].find(([, M]) => M.length > 2 && M.includes(j)); if (!t) return jtSira(j); if (yapilan.has(t[0])) return ''; yapilan.add(t[0]);
    const M = t[1], k = bol + '|' + t[0], gz = M.every(x => x.gizli), bek = M.filter(x => x.bekle), olu = M.filter(x => x.dustu).length;
    return `<li class="jt-tur${M.some(x => x.sirada) ? ' sirada' : ''}"><details data-jt-ac="${esc(k)}"${JT.ara || JT.tur.has(k) ? ' open' : ''}><summary><span class="hr-nokta canavar"></span><span class="hr-yan-ad">${esc(t[0])} ×${M.length}${olu ? ` <small>${olu} düştü</small>` : ''}</span><button type="button" class="dugme kucuk${gz ? ' ana' : ''}" data-hr="gizleHep" data-adlar="${jtAdlar(M)}" title="${gz ? 'Hiçbirini oyuncular göremiyor. Tıkla: hepsini göster' : 'Tıkla: hepsini gizle'}">${gz ? '🚫 Gizli' : '👁 Görünür'}</button>${bek.length ? `<button type="button" class="dugme kucuk ana" data-jt-sok="${jtAdlar(bek)}" title="Hepsine inisiyatif atılır, sıraya girerler">⚔ Savaşa sok</button>` : ''}</summary><ul>${M.map(jtSira).join('')}</ul></details></li>`;
  }).join('');
}
/* üstte arama: ad, tür ya da oda adı; ararken bölümler ve aynı tür grupları açık durur */
JT.ara = '';
const jtKucuk = s => String(s || '').toLocaleLowerCase('tr-TR');
const jtKutu = J => `<div class="jt-ara"><input type="search" data-jt-ara value="${esc(JT.ara)}" placeholder="🔍 Jeton ara: ad, tür ya da oda" aria-label="Jetonlarda ara" autocomplete="off"></div><div class="jt-govde">${jtListe(J)}</div>`;
document.addEventListener('input', e => { if (!e.target.dataset || e.target.dataset.jtAra === undefined) return; JT.ara = e.target.value; const g = document.querySelector('.jt-govde'); if (g) g.innerHTML = jtListe(hrDmJetonlar()); });
/* oyunculardan gelen olay masayı yeniden çizerken yazılan arama ya da NPC adı ve imleç kaybolmaz */
{ const _c = ciz; ciz = function () { // eslint-disable-line no-global-assign
  const a = document.activeElement, s = a && a.matches && ['[data-jt-ara]', '[data-npcj-ad]'].find(q => a.matches('.masa-pop ' + q)), v = s && [a.value, a.selectionStart], r = _c.apply(this, arguments), y = s && dm.masaPop === 'jeton' && document.querySelector('.masa-pop ' + s);
  if (y && !y.closest('[hidden]')) { if (!JT.koydu) y.value = v[0]; y.focus({ preventScroll: true }); try { y.setSelectionRange(v[1], v[1]); } catch (x) { /* yok */ } } JT.koydu = false; return r; }; }
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-npcj="yeni"]')) { JT.koydu = true; setTimeout(() => { JT.koydu = false; }, 0); } }, true);
/* yeni konan NPC süzgecin arkasında kalmasın */
{ const _n = npcJetonKoy; npcJetonKoy = function () { JT.ara = ''; return _n.apply(this, arguments); }; } // eslint-disable-line no-global-assign
function jtListe(J) {
  const H = hrDm(), Z = H.zindan, B = [], ekle = (k, ad, L) => { if (L.length) B.push([k, ad, L]); };
  ekle('o', '👤 Oyuncular', J.filter(j => j.oyuncu || j.yoldas)); const K = J.filter(j => !j.oyuncu && !j.yoldas);
  ekle('s', '⚔ Savaşta', K.filter(j => !j.bekle && !j.npc)); const D = K.filter(j => j.bekle || j.npc);
  if (Z && Z.oda && Z.oda.length && (!H.resimId || Z.resimId === H.resimId)) {
    const yer = new Map(); Z.oda.forEach((o, i) => o.forEach(n => { if (!yer.has(n)) yer.set(n, i); })); const R = new Map();
    D.forEach(j => { const p = H.konum[j.ad], x = j.bekle && (H.bekleyen || []).find(z => z.ad === j.ad), n = p ? yer.get(p[1] * 1000 + p[0]) : undefined, i = n !== undefined ? n : x && x.oda !== undefined && Z.oda[x.oda] ? x.oda : 1e6; R.set(i, (R.get(i) || []).concat(j)); });
    [...R].sort((a, b) => a[0] - b[0]).forEach(([i, L]) => { const m = i < 1e6 ? (t => /^\d+\s*[×x]/.test(t) || yaratikBul(t) ? '' : t)(String(((Z.icerik || [])[i] || {}).metin || '').split(/[:.·\n(]/)[0].trim()) : ''; ekle('r' + i, i < 1e6 ? `<i class="jt-no">${i || 'G'}</i> ${esc(m.length > 34 ? m.slice(0, 33) + '…' : m || (i ? 'Oda ' + i : 'Giriş'))}` : '🚪 Odaların dışında', L); });
  } else { ekle('b', '⏸ Bekleyenler', D.filter(j => j.bekle)); ekle('n', '🧍 NPC\'ler', D.filter(j => j.npc)); }
  const q = jtKucuk(JT.ara).trim();
  if (q) { const duz = ad => jtKucuk(ad.replace(/<[^>]*>/g, ' ')); for (let i = B.length - 1; i >= 0; i--) { if (!duz(B[i][1]).includes(q)) B[i][2] = B[i][2].filter(j => jtKucuk(j.ad + ' ' + (j.yad || '')).includes(q)); if (!B[i][2].length) B.splice(i, 1); } if (!B.length) return '<p class="es-not">Bu ada uyan jeton yok.</p>'; }
  else if (B.length < 2) return `<ul>${B.map(([k, , L]) => jtTurler(L, k)).join('')}</ul>`;
  return B.map(([k, ad, L]) => { const bek = L.filter(j => j.bekle); return `<details class="jt-bol" data-jt-bol="${k}"${!JT.ara && JT.kapali.has(k) ? '' : ' open'}><summary><b>${ad}</b><small>${L.length}</small>${bek.length > 1 ? `<button type="button" class="dugme kucuk" data-jt-sok="${jtAdlar(bek)}" title="${esc(bek.map(j => j.ad).join(', '))}: inisiyatif atılır, sıraya girerler">⚔ Hepsini sok</button>` : ''}</summary><ul>${jtTurler(L, k)}</ul></details>`; }).join('');
}
document.addEventListener('toggle', e => { const D = e.target.dataset || {}; if (JT.ara) return; if (D.jtBol) JT.kapali[e.target.open ? 'delete' : 'add'](D.jtBol); else if (D.jtAc) JT.tur[e.target.open ? 'add' : 'delete'](D.jtAc); }, true);
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-jt-sok]'); if (b) { e.preventDefault(); bkSok(JSON.parse(b.dataset.jtSok)); } });
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-jt-menu]'); if (!b) return; const ad = b.dataset.jtMenu; JT.acik = JT.acik === ad ? '' : ad;
  document.querySelectorAll('[data-jt-menu]').forEach(x => { const a = x.dataset.jtMenu === JT.acik; x.classList.toggle('aktif', a); x.setAttribute('aria-expanded', a); x.nextElementSibling.hidden = !a; });
});

/* ------------------------------------------------------------ ARAÇLAR: önce ne yapılacağı seçilir, yalnızca o araç açılır */
const AR = { acik: '' };
const AR_KART = [
  ['npc', '🧑', 'NPC ya da isim üret', 'Kişilik, sır ve karakter sayfası; isim listesi, han adı', 'NPC üretici'],
  ['ganimet', '🎁', 'Ganimet üret', 'Para ve eşya; gruba buradan dağıtırsınız', 'Ganimet üretici'],
  ['goster', '📺', 'Oyunculara bir şey göster', 'Mektup, resim ya da ipucu ekranlarında açılır', 'Oyunculara göster'],
  ['yolculuk', '🧭', 'Yolculuk yaptır', 'Saat ilerler, hava değişir, karşılaşma çıkabilir', 'Yolculuk'],
  ['gunluk', '📜', 'Oturumu not et', 'Günlük, zar özeti ve oturum özeti', 'Oturum günlüğü'],
  ['icerik', '📚', 'Kendi içeriğini yaz', 'Büyü, eşya, silah ve rastgele tablolar', 'Kendi içeriğin'],
];
const arAnahtar = k => k.querySelector('[data-arac="ganimet"]') ? 'ganimet' : k.querySelector('[data-arac="npc"]') ? 'npc' : k.classList.contains('el-dm') ? 'goster' : k.classList.contains('yol-kutu') ? 'yolculuk' : k.classList.contains('ar-gunluk') ? 'gunluk' : k.classList.contains('ic-kutu') ? 'icerik' : '';
{
  const _a = araclarHTML;
  // eslint-disable-next-line no-global-assign
  araclarHTML = function () {
    const t = document.createElement('template'); t.innerHTML = _a.apply(this, arguments);
    t.content.querySelectorAll('.ar-kutu').forEach(k => { const a = arAnahtar(k); if (!a) return; k.dataset.arKutu = a; if (a !== AR.acik) k.setAttribute('hidden', ''); });
    const kart = `<nav class="ar-kartlar${AR.acik ? ' dar' : ''}" aria-label="Araçlar">${AR.acik ? '' : '<h2>Ne yapmak istiyorsunuz?</h2>'}${AR_KART.map(([k, ik, ad, alt, kisa]) => `<button type="button" class="ar-kart${AR.acik === k ? ' aktif' : ''}" data-ar-ac="${k}" aria-pressed="${AR.acik === k}"><i aria-hidden="true">${ik}</i><span><b>${AR.acik ? kisa : ad}</b>${AR.acik ? '' : `<small>${alt}</small>`}</span></button>`).join('')}</nav>`;
    return kart + t.innerHTML;
  };
}
function arAc(k) { AR.acik = k; if (dm.sekme !== 'araclar') dm.sekme = 'araclar'; ciz(); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ar-ac]'); if (b) arAc(AR.acik === b.dataset.arAc ? '' : b.dataset.arAc); });
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#sekmeler [data-sekme="araclar"]') && dm.sekme === 'araclar' && AR.acik) arAc(''); }, true);
/* ------------------------------------------------------------ SAVAŞ MASASI: solda açılıp kapanan araç kısayolları; araç aynı yerde açılır */
const AK = { sec: '', tik: false };
const AK_AD = { npc: 'NPC', ganimet: 'Ganimet', goster: 'Göster', yolculuk: 'Yolculuk', gunluk: 'Günlük', icerik: 'İçerik' };
const akAcik = () => !!(dm.katlar || {}).kestirme;
function akHTML() {
  const acik = akAcik(); let ic = '';
  if (acik && AK.sec) { const t = document.createElement('template'); t.innerHTML = araclarHTML(); const k = t.content.querySelector(`[data-ar-kutu="${AK.sec}"]`); if (k) { k.removeAttribute('hidden'); ic = `<div class="ak-ic">${k.outerHTML}</div>`; } }
  const serit = acik ? `<nav class="ak-serit" aria-label="Araçlar">${AR_KART.map(([k, ik, ad]) => `<button type="button" class="${AK.sec === k ? 'aktif' : ''}" data-ak="${k}" aria-pressed="${AK.sec === k}" title="${ad}"><i aria-hidden="true">${ik}</i><span>${AK_AD[k]}</span></button>`).join('')}</nav>` : '';
  return `<div class="ak-kutu"><button type="button" class="ak-bas" data-ak="" aria-expanded="${acik}" aria-label="Araçlar" title="${acik ? 'Araçları gizle' : 'NPC, ganimet, yolculuk… masadan ayrılmadan'}"><span>📜 Araçlar</span></button>${serit}${ic}</div>`;
}
/* yer varsa sıra listesi açılan aracın yanına kayar; dar masada araç onun üstüne açılır */
const akYer = () => { const m = document.querySelector('.masa'); if (m) m.classList.toggle('ak-genis', m.offsetWidth >= 1380); };
window.addEventListener('resize', akYer);
/* araç başlığından tutulup taşındıysa artık şeride yapışık değildir: soldaki yeri boşalır, harita oraya yayılır */
const akKopuk = () => tasGenis() && !!TAS.yer['.masa .ak-ic'];
function akAyir() {
  const m = document.querySelector('.masa.ak-acik'); if (!m || !AK.sec) return; const y = !akKopuk(); if (m.classList.contains('ak-sec') === y) return;
  m.classList.toggle('ak-sec', y); if (HR.dmKok && !HR.dmKok._elle) { HR.dmKok._g = null; requestAnimationFrame(() => hrDmYenile()); }
}
{
  const _m = masaHTML;
  // eslint-disable-next-line no-global-assign
  masaHTML = function () {
    const h = _m.apply(this, arguments), a = h.indexOf('<aside class="masa-sol">'), son = h.indexOf('</aside>', a) + 8; if (a < 0 || son < 8) return h;
    return h.slice(0, son).replace('<div class="masa">', `<div class="masa${akAcik() ? ' ak-acik' + (AK.sec && !akKopuk() ? ' ak-sec' : '') : ''}${document.getElementById('icerik').offsetWidth >= 1380 ? ' ak-genis' : ''}">`) + akHTML() + h.slice(son);
  };
  /* oyuncudan gelen her olay masayı yeniden çizer: araçta yazılmakta olan metin ve seçim kaybolmasın */
  const alan = () => [...document.querySelectorAll('.ak-ic :is(input:not([type=file]), textarea, select)')], _c = ciz;
  // eslint-disable-next-line no-global-assign
  ciz = function () {
    const S = dm.sekme === 'masa' && !AK.tik ? alan().map(e => [e.id + '|' + e.placeholder + '|' + e.type, e.value, e.checked, e === document.activeElement, e.selectionStart]) : [], sec = AK.sec, sol = document.querySelector('.ak-ic'), st = sol && AK.son === sec ? sol.scrollTop : 0, r = _c.apply(this, arguments); AK.son = sec; akYer();
    const y = document.querySelector('.ak-ic'); if (y && st) y.scrollTop = st;
    if (S.length && sec === AK.sec) { const Y = alan(); if (Y.length === S.length) Y.forEach((e, i) => { const [k, v, c, o, p] = S[i]; if (k !== e.id + '|' + e.placeholder + '|' + e.type) return; if (e.value !== v) e.value = v; if (e.checked !== c) e.checked = c; if (o) { e.focus({ preventScroll: true }); try { e.setSelectionRange(p, p); } catch (x) { /* sayı, seçim kutusu */ } } }); }
    return r;
  };
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.ak-ic')) { AK.tik = true; setTimeout(() => { AK.tik = false; }, 0); } }, true); // araçtaki düğme sonucu kendisi yazar
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-ak]'); if (!b) return; const k = b.dataset.ak;
  if (k) AK.sec = AK.sec === k ? '' : k; else { dm.katlar = Object.assign({}, dm.katlar, { kestirme: !akAcik() }); }
  if (HR.dmKok && !HR.dmKok._elle) HR.dmKok._g = null; // elle kaydırılmadıysa harita görünen alana yeniden sığar
  ciz(); const y = document.querySelector(`.ak-kutu [data-ak="${k}"]`); if (y) y.focus({ preventScroll: true });
});
/* kapalı aracın ya da menünün içindeki düğme aranınca önce onu açan düğme döner (öğretici işaretleri) */
function dsAcan(e) {
  if (e.closest('.masa-sol.sv-kapali > section')) return document.querySelector('.masa-sol > .sv-ac');
  const g = e.closest('[data-jt-bol]:not([open]), [data-jt-ac]:not([open])'); if (g && !e.closest('summary')) return g.querySelector('summary');
  const d = e.closest('details.acilir:not([open])'); if (d && !e.matches('summary')) return d.querySelector('summary');
  const k = e.closest('.ar-kutu[hidden]'); if (k) return document.querySelector(`[data-ar-ac="${k.dataset.arKutu}"]`);
  const m = e.closest('.jt-diger[hidden]'); return m ? m.previousElementSibling : null;
}
