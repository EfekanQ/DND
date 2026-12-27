/* DM paneli: kitap yapıcıda hazırlanan kitabı oyuncuların ekranında açar (Araçlar → 📺 Oyunculara göster).
   Kitap metniyle birlikte gider; görselleri oyuncu, sayfayı açtıkça ister (js/harita2.js 'gorselIste'). */
'use strict';

const KDM = { liste: null, sec: '', imza: '' };
function kdmYukle() {
  return kdListe().then(L => L.filter(x => !x.sablon).map(x => KitapOku.duzelt(x))).catch(() => []).then(L => {
    const im = L.map(x => x.id + x.z).join(); if (KDM.liste && im === KDM.imza) return; KDM.liste = L; KDM.imza = im; if (!L.some(x => x.id === KDM.sec)) KDM.sec = L.length ? L[0].id : '';
    const e = document.querySelector('#kdm'); if (e) e.outerHTML = kdmHTML();
  });
}
function kdmHTML() {
  const L = KDM.liste || [];
  return `<div id="kdm" class="kdm"><h3>📖 Kitap göster</h3>${L.length ? `<div class="ar-satir"><label>Kitap: <select data-kdm="sec">${L.map(k => `<option value="${esc(k.id)}"${k.id === KDM.sec ? ' selected' : ''}>${esc(k.ad || 'Adsız kitap')} (${k.sayfalar.length} sayfa)</option>`).join('')}</select></label>
    <button type="button" class="dugme ana" data-kdm-is="goster">📺 Kitabı göster</button><button type="button" class="dugme" data-kdm-is="oku">Oku</button><a class="dugme" href="kitap.html#${esc(KDM.sec)}" target="_blank" rel="noopener">✏ Düzenle</a></div>`
    : '<p class="bilgi">Mektup, günlük ya da kitap hazırlayın; oyuncular sayfalarını çevirerek okur.</p>'}<a class="dugme" href="kitap.html" target="_blank" rel="noopener">${L.length ? 'Kitap yapıcıyı aç' : '📖 Kitap hazırla'}</a></div>`;
}
async function kdmGonder(id) {
  const x = await kdAl(id); if (!x) { alert('Kitap bulunamadı.'); return; } const k = KitapOku.duzelt(x), g = await kdGorseller(KitapOku.gorselleri(k));
  if (dm.deneme) { KitapOku.ac(k, { gorsel: y => g[y] || '', kapat: () => {} }); return; }
  if (!elCevrimici()) { alert('Çevrimiçi oturum açık değil ya da bağlı oyuncu yok. Önce "🌐 Çevrimiçi oturum" ile oyuncuları bağlayın.'); return; }
  const kim = {}; Object.entries(g).forEach(([a, v]) => { kim[a] = hxPaylas(v); }); // oturumdaki görsel kimliği içerikten hesaplanır
  k.sayfalar.forEach(p => { p.zg = kim[p.zg] || ''; p.og.forEach(o => { if (o.t === 'gorsel') o.g = kim[o.g] || ''; }); });
  if (JSON.stringify(k).length > 3900000) { alert('Bu kitabın yazısı oturumda gönderilemeyecek kadar uzun. Kitabı bölün ya da indirip dosya olarak gönderin.'); return; }
  ES.baglantilar.forEach(b => { if (!EL.kime || b.esId === EL.kime) esGonder(b.conn, { t: 'kitap', k }); });
  const kime = EL.kime ? ((dm.karakterler.find(c => c.ch.esId === EL.kime) || { ch: {} }).ch.ad || 'oyuncu') : 'herkes';
  kayitEkle({ kim: 'DM', ne: `📺 Oyunculara gösterdi: ${k.ad || 'kitap'}`, detay: `${kime} · ${k.sayfalar.length} sayfalık kitap`, toplam: '📖' }); dmKaydet(); ciz();
}
if (typeof elKutuHTML === 'function' && window.indexedDB) {
  const _ek = elKutuHTML;
  // eslint-disable-next-line no-global-assign
  elKutuHTML = function () { if (!KDM.liste) kdmYukle(); return _ek.apply(this, arguments).replace(/<\/section>\s*$/, kdmHTML() + '</section>'); };
  document.addEventListener('change', e => { if (e.target.matches && e.target.matches('[data-kdm=sec]')) { KDM.sec = e.target.value; document.querySelector('#kdm').outerHTML = kdmHTML(); } });
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-kdm-is]'); if (!b || !KDM.sec) return;
    if (b.dataset.kdmIs === 'goster') { b.disabled = true; kdmGonder(KDM.sec).catch(er => alert('Kitap gönderilemedi: ' + er.message)).then(() => { b.disabled = false; }); }
    else kdAl(KDM.sec).then(async x => { if (!x) return; const k = KitapOku.duzelt(x), g = await kdGorseller(KitapOku.gorselleri(k)); KitapOku.ac(k, { gorsel: y => g[y] || '', kapat: () => {} }); });
  });
  window.addEventListener('focus', () => { if (KDM.liste) kdmYukle(); }); // başka sekmede düzenlenen kitap
}
