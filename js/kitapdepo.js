/* Kitapların tarayıcıdaki deposu (IndexedDB). Kitap yapıcı yazar, DM paneli "Oyunculara göster" için okur.
   Görseller ayrı durur: kitap kaydı küçük kalır, aynı görsel birden çok kitapta bir kez saklanır. */
'use strict';

const KD = { ad: 'dnd5e-kitaplar', soz: null };
function kdAc() {
  if (KD.soz) return KD.soz;
  KD.soz = new Promise((ok, red) => {
    if (!window.indexedDB) { red(new Error('Tarayıcı deposu yok')); return; }
    const r = indexedDB.open(KD.ad, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('kitaplar', { keyPath: 'id' }); r.result.createObjectStore('gorseller'); };
    r.onsuccess = () => { const d = r.result; d.onversionchange = () => { d.close(); KD.soz = null; }; d.onclose = () => { KD.soz = null; }; ok(d); };
    r.onerror = () => red(r.error); r.onblocked = () => red(new Error('Depo başka sekmede meşgul'));
  });
  KD.soz.catch(() => { KD.soz = null; });
  return KD.soz;
}
/* is(depolar) içindeki istekler tek işlemde yapılır; sonuç: döndürdüğü isteğin sonucu */
function kdIslem(yaz, is) {
  return kdAc().then(d => new Promise((ok, red) => {
    const t = d.transaction(['kitaplar', 'gorseller'], yaz ? 'readwrite' : 'readonly'); let r;
    t.oncomplete = () => ok(Array.isArray(r) ? r.map(x => x.result) : r && r.result); t.onerror = t.onabort = () => red(t.error || new Error('Depo hatası'));
    r = is(t.objectStore('kitaplar'), t.objectStore('gorseller'));
  }));
}
const kdListe = () => kdIslem(false, k => k.getAll()).then(L => L.sort((a, b) => (b.z || 0) - (a.z || 0)));
const kdAl = id => kdIslem(false, k => k.get(id));
function kdGorseller(L) { return L.length ? kdIslem(false, (k, g) => L.map(id => g.get(id))).then(S => { const o = {}; L.forEach((id, i) => { if (S[i]) o[id] = S[i]; }); return o; }) : Promise.resolve({}); }
/* gorseller: { kimlik: veri } yalnızca yeni eklenenler */
const kdYaz = (kitap, gorseller) => kdIslem(true, (k, g) => { Object.entries(gorseller || {}).forEach(([id, v]) => g.put(v, id)); return k.put(kitap); });
/* siler ve hiçbir kitapta kalmayan görselleri temizler; koru: açık kitabın kimlikleri */
async function kdSil(id, koru) {
  await kdIslem(true, k => k.delete(id));
  const L = await kdListe(), kul = new Set(koru || []); L.forEach(x => KitapOku.gorselleri(KitapOku.duzelt(x)).forEach(g => kul.add(g)));
  const T = await kdIslem(false, (k, g) => g.getAllKeys());
  await kdIslem(true, (k, g) => { let r = null; T.forEach(x => { if (!kul.has(x)) r = g.delete(x); }); return r; });
}
