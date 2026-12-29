/* Envanterden kuşanma: zırh (ch.zirh), kalkan (ch.kalkan) ve silahlar (ch.silahlar) kuşanılanlardır;
   çantadakiler ch.ekipman satırlarıdır. Kuşanınca satır çantadan çıkar, çıkarınca geri döner. */
'use strict';

const kuKucuk = t => String(t || '').toLocaleLowerCase('tr-TR').replace(/\s*\([^)]*\)\s*$/, '').trim();
/* çanta satırı kuşanılabilir mi → { tur: 'zirh' | 'kalkan' | 'silah', v, adet } */
function ksBul(ch, satir) {
  const o = ozTur(satir) && ozKendi(satir);
  if (o) { const adet = satirAdet(satir).adet, v = o.t === 'silah' ? SILAHLAR.find(w => w.id === 'oz:' + o.ad) : o.t === 'zirh' ? ZIRHLAR.find(z => z.id === 'oz:' + o.ad) : o; return ['silah', 'zirh', 'kalkan', 'taki'].includes(o.t) && v ? { tur: o.t, v, adet } : null; }
  if (/^[✨+]/.test(String(satir).trim())) return null;
  const a = satirAdet(satir), ad = kuKucuk(a.ad), es = x => kuKucuk(x.ad) === ad || kuKucuk(x.id) === ad;
  if (ad === 'kalkan' || ad === 'shield') return { tur: 'kalkan', adet: a.adet };
  const z = ZIRHLAR.find(x => x.id !== 'none' && es(x)); if (z) return { tur: 'zirh', v: z, adet: a.adet };
  const w = SILAHLAR.find(x => (!x.k24 || K24(ch)) && es(x)); return w ? { tur: 'silah', v: w, adet: a.adet } : null;
}
/* fırlatılan ve hafif silahlarda "4 Cirit" / "2 Hançer" satırı elde kaç tane olduğunu söyler; kuşanınca durur */
const ksSayili = (w, adet) => adet > 1 && (w.ozl || []).some(o => /^(thrown|light)/.test(o));
const ksCantadaSayili = (ch, w) => ozEkipmanSatirlari(ch).some(x => { const a = satirAdet(x); return kuKucuk(a.ad) === kuKucuk(w.ad) && ksSayili(w, a.adet); });
function ksCantaya(ch, ad) {
  const L = ozEkipmanSatirlari(ch), i = L.findIndex(x => kuKucuk(satirAdet(x).ad) === kuKucuk(ad));
  if (i < 0) L.push(ad); else { const a = satirAdet(L[i]); L[i] = `${a.adet + 1} ${a.ad}`; }
  ch.ekipman = L.join('\n');
}
/* zaten kuşanılı mı (aynısından ikinci kez kuşanılmaz) */
const ksVar = (ch, b) => (b.tur === 'kalkan' && !!ch.kalkan) || (b.tur === 'silah' && (ch.silahlar || []).includes(b.v.id)) || (b.tur === 'taki' && (ch.takili || []).includes(b.v.ad));
/* savaşta kalkan bir eylemdir, zırh dakikalar sürer; silah serbesttir. Vazgeçilirse false */
const KS_SURE = { light: ['1 dakika', '1 dakika'], medium: ['5 dakika', '1 dakika'], heavy: ['10 dakika', '5 dakika'] };
function ksIzin(tur, zirh, cikar) {
  const c = typeof dm === 'undefined' && typeof tpBaglam === 'function' ? tpBaglam() : null; if (!c || typeof ekoZorunlu !== 'function' || !ekoZorunlu()) return true;
  if (tur === 'kalkan') { const ne = cikar ? 'kalkanı bırakma' : 'kalkanı takma'; if (!ekoIzin(c, 'e', ne)) return false; ekoHarca(c, 'e', ne); return true; }
  if (tur === 'zirh') return confirm(`${zirh.ad} ${cikar ? 'çıkarmak' : 'giymek'} ${KS_SURE[zirh.tur][cikar ? 1 : 0]} sürer, savaşın ortasında yetişmez.\nDM izin verdiyse Tamam'a bas.`);
  return true;
}
/* lanetli eşya: oyuncu çıkaramaz; DM çıkarınca lanet kalkmış sayılır. Oturum dışında DM'in izni sorulur */
const ksAdi = (ch, ne) => (ne === 'zirh' ? String(ch.zirh || '').replace(/^oz:/, '') : ne === 'kalkan' ? ch.kalkanOz || '' : ne.startsWith('silah:') ? ne.slice(6).replace(/^oz:/, '') : ne.startsWith('taki:') ? ne.slice(5) : '');
function ksLanet(ch, ne) {
  const ad = ksAdi(ch, ne), x = ad && ozKendi(ad); if (!x || !x.lanet) return true;
  if (typeof dm !== 'undefined') return confirm(`${x.ad} lanetli.\nLaneti kaldırıp eşyayı çantaya koymak istiyor musun?`);
  if (typeof gnBagli === 'function' && gnBagli()) { alert(`🔒 ${x.ad} lanetli: çıkarmaya çalışıyorsun ama elinden ya da üstünden ayrılmıyor.\nLaneti ancak DM kaldırabilir.`); return false; }
  return confirm(`🔒 ${x.ad} lanetli: çıkarmaya çalışıyorsun ama elinden ya da üstünden ayrılmıyor.\nDM laneti kaldırdıysa Tamam'a bas.`);
}
function ksKusan(ch, i) {
  const L = ozEkipmanSatirlari(ch), b = L[i] !== undefined && ksBul(ch, L[i]); if (!b) return false;
  if (ksVar(ch, b)) return false;
  if (b.tur === 'zirh' && ch.zirh && ch.zirh !== 'none' && !ksLanet(ch, 'zirh')) return false;
  if (!ksIzin(b.tur, b.v)) return false;
  if (!(b.tur === 'silah' && ksSayili(b.v, b.adet))) ozSatirAzalt(ch, i);
  if (b.tur === 'kalkan') { ch.kalkan = true; if (b.v) ch.kalkanOz = b.v.ad; else delete ch.kalkanOz; }
  else if (b.tur === 'taki') ch.takili = [...(ch.takili || []), b.v.ad];
  else if (b.tur === 'silah') ch.silahlar = [...(ch.silahlar || []), b.v.id];
  else { const eski = ZIRHLAR.find(z => z.id === ch.zirh && z.id !== 'none'); ch.zirh = b.v.id; if (eski) ksCantaya(ch, eski.ad); }
  return true;
}
/* ne: 'zirh' | 'kalkan' | 'silah:<id>' | 'taki:<ad>' */
function ksCikar(ch, ne) {
  if (!ksLanet(ch, ne)) return false;
  if (ne === 'kalkan') { if (!ch.kalkan || !ksIzin('kalkan', null, true)) return false; ch.kalkan = false; ksCantaya(ch, ch.kalkanOz || 'Kalkan'); delete ch.kalkanOz; return true; }
  if (ne.startsWith('taki:')) { const ad = ne.slice(5); if (!(ch.takili || []).includes(ad)) return false; ch.takili = ch.takili.filter(x => x !== ad); ksCantaya(ch, ad); return true; }
  if (ne === 'zirh') { const z = ZIRHLAR.find(x => x.id === ch.zirh && x.id !== 'none'); if (!z || !ksIzin('zirh', z, true)) return false; ch.zirh = 'none'; ksCantaya(ch, z.ad); return true; }
  const id = ne.slice(6), w = SILAHLAR.find(x => x.id === id); if (!w || !(ch.silahlar || []).includes(id)) return false;
  ch.silahlar = ch.silahlar.filter(x => x !== id);
  if (!ksCantadaSayili(ch, w)) ksCantaya(ch, w.ad);
  return true;
}
/* şarjlı eşyanın "Kullan" düğmesi (kuşanılıyken) */
function ksGucDugme(ch, s, ne) {
  if (typeof dm !== 'undefined') return '';
  const ad = ne === 'zirh' ? (String(ch.zirh).startsWith('oz:') ? ch.zirh.slice(3) : '') : ne === 'kalkan' ? ch.kalkanOz : ne.startsWith('silah:oz:') ? ne.slice(9) : ne.startsWith('taki:') ? ne.slice(5) : '', r = ad && (s.kaynaklar || []).find(x => x.esya === ad); if (!r) return '';
  const k = ykKalan({ ch }, r); return ` <button type="button" class="oyun-only s-sarf" data-yk="kullan:${r.id}" data-ad="${esc(ad)}" data-kalan="${k}/${r.max}"${k < 1 ? ' disabled' : ''} title="${esc(r.aciklama)}">⚡ Kullan ${k}/${r.max}</button>`;
}
/* sayfadaki ekipman listesinin düğmeleri; k: { cikar: 'zirh' } ya da { satir: i, ad } */
function ksDugme(ch, s, k) {
  if (k.cikar) return ksGucDugme(ch, s, k.cikar) + ` <button type="button" class="oyun-only s-sarf s-kusanili" data-ks-cikar="${esc(k.cikar)}" title="Kuşanılı. Tıkla: çıkar, çantaya koy">✓ Çıkar</button>`;
  const b = ksBul(ch, k.ad); if (!b) return '';
  if (ksVar(ch, b)) return '';
  const yet = b.tur === 'silah' || b.tur === 'taki' || !s.zirhP || s.zirhP.has(b.tur === 'kalkan' ? 'shield' : b.v.tur) ? '' : ' ⚠ yeterliliğin yok';
  return ` <button type="button" class="oyun-only s-sarf s-kusan" data-ks-kusan="${k.satir}" title="${b.tur === 'silah' ? 'Eline al: saldırılarına eklenir' : b.tur === 'kalkan' ? 'Tak: ZS +' + (2 + ((b.v && b.v.art) || 0)) : b.tur === 'taki' ? 'Tak: ' + esc(icTurYazi(b.v)) + '. Zırhın üstünde kalır' : 'Giy: ' + (ch.zirh && ch.zirh !== 'none' ? 'üstündeki zırh çantaya döner' : 'ZS değişir')}${yet}">Kuşan</button>`;
}
/* iki elli silahla saldırırken kalkan takılı olamaz; oyuncu yine de derse o silah için bir daha sorulmaz */
const KS_IKI = new Set();
function ksIkiEl(c, ad) {
  if (!c.ch.kalkan) { KS_IKI.clear(); return true; }
  const a = (hesapla(c.ch).saldirilar || []).find(x => x.ad === ad), w = a && SILAHLAR.find(x => x.id === a.en);
  if (!w || !w.ozl.includes('two-handed') || KS_IKI.has(w.id)) return true;
  if (!confirm(`${w.ad} iki el ister ama kalkanın takılı.\nKalkanı Ekipman bölümündeki "Çıkar" ile bırakabilirsin (savaşta 1 eylem).\n\nYine de saldırılsın mı?`)) return false;
  KS_IKI.add(w.id); return true;
}
/* yeterliliksiz zırhla büyü yapılamaz; DM izin verdiyse o zırh için bir daha sorulmaz */
let ksBuyuOk = '';
function ksBuyuIzin(c) {
  const z = c ? hesapla(c.ch).zirhCeza || '' : ''; if (!z) { ksBuyuOk = ''; return true; } const anah = z + '|' + (c.ch.esId || c.ch.ad || ''); if (ksBuyuOk === anah) return true;
  if (!confirm(`${z} için yeterliliğin yok: bunu taşırken büyü yapamazsın.\nEkipman bölümündeki "Çıkar" ile çıkarabilirsin.\n\nDM izin verdiyse Tamam'a bas.`)) return false;
  ksBuyuOk = anah; return true;
}
/* sayfadaki tıklama; değişiklik olduysa true */
function ksTik(ch, t) {
  ksBuyuOk = '';
  const a = t.closest && t.closest('[data-ks-kusan]'), b = t.closest && t.closest('[data-ks-cikar]');
  return a ? ksKusan(ch, +a.dataset.ksKusan) : b ? ksCikar(ch, b.dataset.ksCikar) : false;
}
