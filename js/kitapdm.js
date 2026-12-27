/* DM paneli: kitap yapıcıda hazırlanan kitabı seçilen oyunculara gösterir, isterse envanterlerine ya da Bildiklerimiz'e
   ekler (Araçlar → 📺 Oyunculara göster). Görselleri oyuncu ister (js/harita2.js 'gorselIste'). */
'use strict';

/* disi: kutusu kaldırılan oyuncular (sonradan bağlanan seçili gelir) */
const KDM = { liste: null, sec: '', imza: '', disi: new Set(), yer: 'envanter' };
const KDM_YER = [['envanter', '🎒 Çantasına koy', 'Eşyalarında "📖" ile durur, oradan açıp okur'], ['bilgi', '📖 Bildiklerimiz\'e ekle', 'Bildiklerimiz\'den ve Notlarım\'dan okur'], ['', '👁 Yalnızca göster', 'Ekranında açılır, kaydedilmez']];
const kdmBagli = () => { if (!elCevrimici()) return []; const S = new Set([...ES.baglantilar.values()].filter(b => b.conn && b.conn.open && b.esId).map(b => b.esId)); return dm.karakterler.filter(k => S.has(k.ch.esId)); };
const kdmSecili = () => kdmBagli().filter(k => !KDM.disi.has(k.ch.esId));
const kdmCiz = () => { const e = document.querySelector('#kdm'); if (e) e.outerHTML = kdmHTML(); };
function kdmYukle() {
  return kdListe().then(L => L.filter(x => !x.sablon).map(x => KitapOku.duzelt(x))).catch(() => []).then(L => {
    const im = L.map(x => x.id + x.z).join(); if (KDM.liste && im === KDM.imza) return; KDM.liste = L; KDM.imza = im; if (!L.some(x => x.id === KDM.sec)) KDM.sec = L.length ? L[0].id : ''; kdmCiz();
  });
}
function kdmHTML() {
  const L = KDM.liste || []; if (!L.length) return '<div id="kdm" class="kdm"><h3>📖 Kitap göster</h3><p class="bilgi">Mektup, günlük ya da kitap hazırlayın; oyuncular sayfalarını çevirerek okur.</p><a class="dugme" href="kitap.html" target="_blank" rel="noopener">📖 Kitap hazırla</a></div>';
  const B = kdmBagli(), S = kdmSecili(), sahip = dm.karakterler.map(k => [k, kpListe(k.ch).find(x => x.id === KDM.sec && kpVar(k.ch, x))]).filter(x => x[1]);
  return `<div id="kdm" class="kdm"><h3>📖 Kitap göster</h3>
    <div class="ar-satir"><label>Kitap: <select data-kdm="sec">${L.map(k => `<option value="${esc(k.id)}"${k.id === KDM.sec ? ' selected' : ''}>${esc(k.ad || 'Adsız kitap')} (${k.sayfalar.length} sayfa)</option>`).join('')}</select></label>
      <button type="button" class="dugme" data-kdm-is="oku">Oku</button><a class="dugme" href="kitap.html#${esc(KDM.sec)}" target="_blank" rel="noopener">✏ Düzenle</a><a class="dugme" href="kitap.html" target="_blank" rel="noopener">Kitap yapıcı</a></div>
    <fieldset class="kdm-alan"><legend>Kime?</legend>${B.length ? `${B.length > 1 ? `<label><input type="checkbox" data-kdm="herkes"${S.length === B.length ? ' checked' : ''}> <b>Herkes</b></label>` : ''}${B.map(k => `<label><input type="checkbox" data-kdm="kisi" value="${esc(k.ch.esId)}"${KDM.disi.has(k.ch.esId) ? '' : ' checked'}> ${esc(k.ch.ad || 'Karakter')}</label>`).join('')}` : '<span class="bilgi">Bağlı oyuncu yok. "🌐 Çevrimiçi oturum" ile oyuncular bağlanınca burada çıkar.</span>'}</fieldset>
    <fieldset class="kdm-alan"><legend>Sonra ne olsun?</legend>${KDM_YER.map(([v, ad, acik]) => `<label title="${esc(acik)}"><input type="radio" name="kdm-yer" data-kdm="yer" value="${v}"${KDM.yer === v ? ' checked' : ''}> ${esc(ad)}</label>`).join('')}</fieldset>
    <div class="ar-satir"><button type="button" class="dugme ana" data-kdm-is="goster"${S.length ? '' : ' disabled'}>📺 ${S.length === 1 ? esc(S[0].ch.ad || 'Oyuncu') + ' için aç' : S.length && S.length === B.length ? 'Herkese göster' : S.length ? S.length + ' kişiye göster' : 'Göster'}</button></div>
    ${sahip.length ? `<p class="kdm-sahip">Bu kitap kimde: ${sahip.map(([k, x]) => `<span>${x.yer === 'envanter' ? '🎒' : '📖'} ${esc(k.ch.ad || 'Karakter')} <button type="button" data-kdm-is="geriAl" data-id="${esc(k.id)}" title="Kitabı geri al" aria-label="${esc(k.ch.ad || 'Karakter')}: kitabı geri al">×</button></span>`).join('')}</p>` : ''}</div>`;
}
/* oturumdaki görsel kimliği içerikten hesaplanır; kitabın kimlikleri ona çevrilir */
async function kdmHazirla(id) {
  const x = await kdAl(id); if (!x) return null; const k = KitapOku.duzelt(x), g = await kdGorseller(KitapOku.gorselleri(k)), kim = {}; Object.entries(g).forEach(([a, v]) => { kim[a] = hxPaylas(v); });
  k.sayfalar.forEach(p => { p.zg = kim[p.zg] || ''; p.og.forEach(o => { if (o.t === 'gorsel') o.g = kim[o.g] || ''; }); }); return k;
}
async function kdmGonder(id) {
  const S = kdmSecili(), yer = KDM.yer; if (!S.length) return; const k = await kdmHazirla(id); if (!k) { alert('Kitap bulunamadı.'); return; }
  if (JSON.stringify(k).length > 3900000) { alert('Bu kitabın yazısı oturumda gönderilemeyecek kadar uzun. Kitabı bölün ya da indirip dosya olarak gönderin.'); return; }
  const kim = new Set(S.map(c => c.ch.esId)); ES.baglantilar.forEach(b => { if (kim.has(b.esId)) esGonder(b.conn, { t: 'kitap', k, yer }); });
  if (yer) S.forEach(c => kpVer(c.ch, k, yer)); // kayıt karakterle birlikte oyuncuya gider
  const kime = S.length === kdmBagli().length && S.length > 1 ? 'herkes' : S.map(c => c.ch.ad || 'oyuncu').join(', ');
  kayitEkle({ kim: 'DM', ne: `📺 Oyunculara gösterdi: ${k.ad || 'kitap'}`, detay: `${kime} · ${k.sayfalar.length} sayfalık kitap${yer === 'envanter' ? ' · çantaya eklendi' : yer ? ' · Bildiklerimiz\'e eklendi' : ''}`, toplam: '📖' }); dmKaydet(); ciz();
}
/* oyuncunun karakterinde olup cihazında bulunmayan kitap */
async function kdmIste(b, id) {
  const c = esDmKarakter(b.esId); if (!c || !kpListe(c.ch).some(x => x.id === id)) return;
  const k = await kdmHazirla(id).catch(() => null); esGonder(b.conn, k ? { t: 'kitapVer', k } : { t: 'kitapYok', id });
}
if (typeof elKutuHTML === 'function' && window.indexedDB) {
  const _ek = elKutuHTML;
  // eslint-disable-next-line no-global-assign
  elKutuHTML = function () { if (!KDM.liste) kdmYukle(); return _ek.apply(this, arguments).replace(/<\/section>\s*$/, () => kdmHTML() + '</section>'); };
  document.addEventListener('change', e => {
    const t = e.target; if (!t.matches || !t.matches('[data-kdm]')) return; const a = t.dataset.kdm;
    if (a === 'sec') KDM.sec = t.value; else if (a === 'yer') KDM.yer = t.value; else if (a === 'herkes') KDM.disi = new Set(t.checked ? [] : kdmBagli().map(k => k.ch.esId)); else if (t.checked) KDM.disi.delete(t.value); else KDM.disi.add(t.value);
    const v = t.value; kdmCiz(); const y = [...document.querySelectorAll(`#kdm [data-kdm="${a}"]`)].find(x => a === 'sec' || x.value === v); if (y) y.focus();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-kdm-is]'); if (!b || !KDM.sec) return; const is = b.dataset.kdmIs;
    if (is === 'goster') { b.disabled = true; kdmGonder(KDM.sec).catch(er => alert('Kitap gönderilemedi: ' + er.message)).then(kdmCiz); }
    else if (is === 'oku') kpAc(KDM.sec);
    else if (is === 'geriAl') { const k = kBul(b.dataset.id); if (k) { kpAl(k.ch, KDM.sec); dmKaydet(); ciz(); } }
  });
  window.addEventListener('focus', () => { if (KDM.liste) kdmYukle(); }); // başka sekmede düzenlenen kitap
}
