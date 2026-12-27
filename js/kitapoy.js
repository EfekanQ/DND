/* DM'in verdiği kitaplar. Karakterde yalnızca kaydı durur: ch.kitaplar = [{ id, ad, z, yer: 'envanter' | 'bilgi' }];
   'envanter' olanın çantada "📖 Ad" satırı da vardır (satır silinirse kitap da gider). Kitabın içeriği ve görselleri
   oyuncunun tarayıcısına iner, oturum kapalıyken de okunur. İçerik bu cihazda yoksa DM'den istenir. */
'use strict';

const KP = { depo: kdKur('dnd5e-alinan-kitaplar'), bellek: {}, istek: {}, kuyruk: [], ac: '', zam: 0 };
const kpSatir = x => '📖 ' + x.ad;
const kpAdTemiz = ad => String(ad || '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Adsız kitap';
const kpDmMi = () => typeof dm !== 'undefined';
const kpListe = c => (Array.isArray(c && c.kitaplar) ? c.kitaplar : []).filter(x => x && typeof x.id === 'string' && typeof x.ad === 'string');
const kpVar = (c, x) => x.yer !== 'envanter' || ozEkipmanSatirlari(c).includes(kpSatir(x));
const kpBul = (c, satir) => { const s = String(satir || '').trim(); return s.startsWith('📖 ') ? kpListe(c).find(x => x.yer === 'envanter' && kpSatir(x) === s) || null : null; };
const kpBilgi = c => kpListe(c).filter(x => x.yer === 'bilgi');

/* DM: karakterden al / karaktere ver */
function kpAl(c, id) {
  const x = kpListe(c).find(y => y.id === id); if (!x) return;
  if (x.yer === 'envanter') { const L = ozEkipmanSatirlari(c), i = L.indexOf(kpSatir(x)); if (i >= 0) { L.splice(i, 1); c.ekipman = L.join('\n'); } }
  c.kitaplar = kpListe(c).filter(y => y !== x);
}
function kpVer(c, k, yer) {
  kpAl(c, k.id); const L = kpListe(c), taban = kpAdTemiz(k.ad); let ad = taban, n = 2; while (L.some(x => x.ad === ad)) ad = `${taban} (cilt ${n++})`;
  const x = { id: k.id, ad, z: k.z || 0, yer }; c.kitaplar = [...L, x];
  if (yer === 'envanter') c.ekipman = [...ozEkipmanSatirlari(c), kpSatir(x)].join('\n');
}

/* ---------- oyuncu: içeriği sakla, görselleri sırayla indir */
async function kpOku(id) { let x = null; try { x = await KP.depo.al(id); } catch (e) { /* depo yok */ } return x || KP.bellek[id] || null; }
async function kpGorseller(k) { let g = {}; const L = KitapOku.gorselleri(k); try { g = await KP.depo.gorseller(L); } catch (e) { /* depo yok */ } L.forEach(id => { if (!g[id] && GR.depo[id]) g[id] = GR.depo[id]; }); return g; }
async function kpSakla(k) {
  KP.bellek[k.id] = k; delete KP.istek[k.id]; try { await KP.depo.yaz(k); } catch (e) { console.warn('Kitap bu cihaza yazılamadı', e); }
  const g = await kpGorseller(k); KitapOku.gorselleri(k).forEach(id => { if (!g[id] && !KP.kuyruk.includes(id)) KP.kuyruk.push(id); else if (g[id]) kpGorselYaz(id, g[id]); }); kpSiradaki();
}
function kpGorselYaz(id, v) { KP.depo.gorselYaz({ [id]: v }).catch(() => {}); }
/* aynı anda tek görsel istenir: harita ve savaş mesajları beklemesin */
function kpSiradaki() {
  clearTimeout(KP.zam); while (KP.kuyruk.length && GR.depo[KP.kuyruk[0]]) { const id = KP.kuyruk.shift(); kpGorselYaz(id, GR.depo[id]); }
  if (!KP.kuyruk.length || !kpBagli()) return; const id = KP.kuyruk[0]; grIste(id);
  KP.zam = setTimeout(() => { const n = GR.istenen[id]; if (KP.kuyruk[0] === id && n && n.n >= 3) KP.kuyruk.shift(); kpSiradaki(); }, 12500);
}
const kpBagli = () => typeof ES !== 'undefined' && !ES.dmMi && ES.durum === 'acik' && ES.conn && ES.conn.open;
function kpIste(id) { const z = KP.istek[id]; if (!kpBagli() || (z && Date.now() - z < 15000)) return; KP.istek[id] = Date.now(); esGonder(ES.conn, { t: 'kitapIste', id }); }
/* karakterinde olup bu cihazda bulunmayan ya da eskimiş kitapları iste (başka cihaz, sonradan bağlanma) */
async function kpEsitle() { if (kpDmMi() || !kpBagli()) return; for (const x of kpListe(ch)) { if (!kpVar(ch, x)) continue; const k = await kpOku(x.id); if (!k || (x.z || 0) > (k.z || 0)) kpIste(x.id); else { const g = await kpGorseller(k); if (KitapOku.gorselleri(k).some(id => !g[id])) kpIste(x.id); } } }

async function kpAc(id) {
  if (kpDmMi()) { const x = await kdAl(id).catch(() => null); if (!x) { alert('Bu kitap bu tarayıcının kitap yapıcısında yok.'); return; } const k = KitapOku.duzelt(x), g = await kdGorseller(KitapOku.gorselleri(k)); KitapOku.ac(k, { gorsel: y => g[y] || '', kapat: () => {} }); return; }
  const x = await kpOku(id);
  if (!x) { if (kpBagli()) { KP.ac = id; kpIste(id); esBildirimGoster('📖 Kitap DM\'den isteniyor…'); } else alert('Bu kitap henüz bu cihaza inmedi. DM oturumuna bağlanınca kendiliğinden iner.'); return; }
  KP.ac = ''; const k = KitapOku.duzelt(x), g = await kpGorseller(k); if (KitapOku.gorselleri(k).some(y => !g[y])) kpIste(id);
  KitapOku.ac(k, { gorsel: y => g[y] || GR.depo[y] || (grIste(y), ''), kapat: () => {} });
}
/* oyuncu: DM'den gelen kitap mesajları */
function kpOyMesaj(m) {
  if (m.t === 'kitapYok') { const id = String(m.id || ''); KP.istek[id] = Date.now() + 3e5; if (KP.ac === id) { KP.ac = ''; alert('DM bu kitabı silmiş, artık açılamıyor.'); } return; }
  if (!m.k) return; const k = KitapOku.duzelt(m.k);
  if (m.t === 'kitapVer') { const ac = KP.ac === k.id; kpSakla(k).then(() => { if (ac) kpAc(k.id); }); return; }
  esEldenKapat(); if (m.yer) { ES.eller = (ES.eller || []).filter(y => y.id !== k.id); kpSakla(k); } else { KP.bellek[k.id] = k; ES.eller = [{ id: k.id, baslik: k.ad || 'Kitap', metin: '', g: '', kitap: true }, ...(ES.eller || []).filter(y => y.id !== k.id)].slice(0, 30); }
  KitapOku.ac(k, { gorsel: y => GR.depo[y] || (grIste(y), ''), kapat: () => { if (m.yer) esBildirimGoster(m.yer === 'envanter' ? `🎒 "${kpAdTemiz(k.ad)}" çantanda. Eşyalarından açıp okuyabilirsin.` : `📖 "${kpAdTemiz(k.ad)}" Bildiklerimiz'de. İstediğinde oradan okuyabilirsin.`); } });
  ES.masa.unshift({ kim: 'DM', ne: '📖 ' + (k.ad || 'Bir kitap gösteriyor'), detay: m.yer === 'envanter' ? 'çantana eklendi' : m.yer ? 'Bildiklerimiz\'e eklendi' : '', toplam: '' }); ES.masa = ES.masa.slice(0, 40); esArayuz();
}
if (typeof esOyuncuMesaj === 'function' && !kpDmMi()) {
  const _em = esOyuncuMesaj;
  // eslint-disable-next-line no-global-assign
  esOyuncuMesaj = function (m) { const r = _em.apply(this, arguments); if (m.t === 'ch' || m.t === 'hosgeldin') setTimeout(kpEsitle, 1500); else if (m.t === 'gorsel' && KP.kuyruk.includes(m.id)) kpSiradaki(); return r; };
}

/* ---------- çantada: "📖 Oku" düğmesi (sayfada ve eylem çubuğundaki Eşyalar'da) */
{ const _st = ozSarfTur; ozSarfTur = function (x) { return String(x).startsWith('📖 ') ? 'kitap' : _st.apply(this, arguments); }; }
{ const _sk = ozSarfKullan; ozSarfKullan = function (i) { const c = OZ.baglam && OZ.baglam(), s = c && ozEkipmanSatirlari(c.ch)[i]; if (!s || !s.startsWith('📖 ')) return _sk.apply(this, arguments); const x = kpBul(c.ch, s); if (x) kpAc(x.id); else alert('Bu satıra bağlı bir kitap yok. Kitabı DM verir.'); }; }
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-kitap-ac], [data-esya^="📖 "]'); if (!t) return;
  if (t.dataset.kitapAc) { e.preventDefault(); e.stopPropagation(); kpAc(t.dataset.kitapAc); return; }
  const c = kpDmMi() ? (acikSayfa && (kBul(acikSayfa) || {}).ch) : ch, x = c && kpBul(c, t.dataset.esya); if (x) { e.preventDefault(); e.stopPropagation(); kpAc(x.id); }
}, true);
const kpDugmeler = L => L.map(x => `<div class="es-df"><b>${esc(x.ad)}</b> <button type="button" class="dugme kucuk" data-kitap-ac="${esc(x.id)}">📖 Oku</button></div>`).join('');
/* Notlarım: Bildiklerimiz'deki kitaplar oturum kapalıyken de buradan okunur */
if (typeof onHTML === 'function' && !kpDmMi()) {
  const _on = onHTML;
  // eslint-disable-next-line no-global-assign
  onHTML = function () { const L = kpBilgi(ch), h = _on.apply(this, arguments); return L.length ? h.replace('<div class="on-ust">', () => `<details class="kp-not" open><summary>📖 Kitaplarım (${L.length})</summary>${kpDugmeler(L)}</details><div class="on-ust">`) : h; };
}
