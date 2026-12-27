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
/* kapalı aracın ya da menünün içindeki düğme aranınca önce onu açan düğme döner (öğretici işaretleri) */
function dsAcan(e) {
  const d = e.closest('details.acilir:not([open])'); if (d && !e.matches('summary')) return d.querySelector('summary');
  const k = e.closest('.ar-kutu[hidden]'); if (k) return document.querySelector(`[data-ar-ac="${k.dataset.arKutu}"]`);
  const m = e.closest('.jt-diger[hidden]'); return m ? m.previousElementSibling : null;
}
