/* Kitapların tarayıcıdaki depoları (IndexedDB). 'dnd5e-kitaplar': kitap yapıcı yazar, DM paneli okur.
   Oyuncuya verilen kitaplar ayrı depoda durur (js/kitapoy.js). Görseller kitaptan ayrı saklanır: kayıt küçük kalır,
   aynı görsel birden çok kitapta bir kez durur. */
'use strict';

function kdKur(ad) {
  let soz = null;
  const ac = () => {
    if (soz) return soz;
    soz = new Promise((ok, red) => {
      if (!window.indexedDB) { red(new Error('Tarayıcı deposu yok')); return; }
      const r = indexedDB.open(ad, 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('kitaplar', { keyPath: 'id' }); r.result.createObjectStore('gorseller'); };
      r.onsuccess = () => { const d = r.result; d.onversionchange = () => { d.close(); soz = null; }; d.onclose = () => { soz = null; }; ok(d); };
      r.onerror = () => red(r.error); r.onblocked = () => red(new Error('Depo başka sekmede meşgul'));
    });
    soz.catch(() => { soz = null; });
    return soz;
  };
  /* is(depolar) içindeki istekler tek işlemde yapılır; sonuç: döndürdüğü isteğin sonucu */
  const islem = (yaz, is) => ac().then(d => new Promise((ok, red) => {
    const t = d.transaction(['kitaplar', 'gorseller'], yaz ? 'readwrite' : 'readonly'); let r;
    t.oncomplete = () => ok(Array.isArray(r) ? r.map(x => x.result) : r && r.result); t.onerror = t.onabort = () => red(t.error || new Error('Depo hatası'));
    r = is(t.objectStore('kitaplar'), t.objectStore('gorseller'));
  }));
  const D = {
    islem,
    liste: () => islem(false, k => k.getAll()).then(L => L.sort((a, b) => (b.z || 0) - (a.z || 0))),
    al: id => islem(false, k => k.get(id)),
    gorseller: L => L.length ? islem(false, (k, g) => L.map(id => g.get(id))).then(S => { const o = {}; L.forEach((id, i) => { if (S[i]) o[id] = S[i]; }); return o; }) : Promise.resolve({}),
    /* g: { kimlik: veri } yalnızca yeni eklenenler */
    yaz: (kitap, g_) => islem(true, (k, g) => { Object.entries(g_ || {}).forEach(([id, v]) => g.put(v, id)); return k.put(kitap); }),
    gorselYaz: g_ => islem(true, (k, g) => Object.entries(g_).map(([id, v]) => g.put(v, id))),
    /* siler ve hiçbir kitapta kalmayan görselleri temizler; koru: açık kitabın kimlikleri */
    sil: async (id, koru) => {
      await islem(true, k => k.delete(id));
      const L = await D.liste(), kul = new Set(koru || []); L.forEach(x => KitapOku.gorselleri(KitapOku.duzelt(x)).forEach(g => kul.add(g)));
      const T = await islem(false, (k, g) => g.getAllKeys());
      await islem(true, (k, g) => { let r = null; T.forEach(x => { if (!kul.has(x)) r = g.delete(x); }); return r; });
    },
  };
  return D;
}
const KD = kdKur('dnd5e-kitaplar');
const kdListe = () => KD.liste(), kdAl = id => KD.al(id), kdGorseller = L => KD.gorseller(L), kdYaz = (k, g) => KD.yaz(k, g), kdSil = (id, koru) => KD.sil(id, koru);
