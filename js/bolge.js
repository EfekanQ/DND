/* =====================================================================
   Tetikli bölgeler (yalnızca DM sayfası)
   İşaret: { t: 'bolge', x, y, w, h, k: kareler (dikdörtgen değilse), ad, b }
   b = { ne: 'gir' | 'cik' | 'bitir', kim: 'oyuncu' | 'hepsi', bir: tek seferlik, kapali, is: [olaylar] }
   olay: mesaj { metin, kime } · hasar { zar, tur, yet, kz, yari, durum } · hedef { h: [{ k, id }], y } · isin { s, p } · etki { e }
   ===================================================================== */
'use strict';
const BL = { sec: null };
const BL_NE = { gir: 'girince', cik: 'çıkınca', bitir: 'turunu içeride bitirince' };
const BL_IS = {
  mesaj: ['💬', 'Yazı göster', { metin: '', kime: 'giren' }], hasar: ['💥', 'Hasar / durum', { zar: '2d6', tur: 'ateş', yet: 'DEX', kz: 13, yari: true, durum: '' }],
  hedef: ['🔗', 'Kapı, ışık, gizli şey', { h: [], y: 'degis' }], isin: ['🌀', 'Işınla', { s: '', p: null }], etki: ['🎬', 'Ekran etkisi', { e: 'sars' }]
};
const BL_HEDEF = { kapi: '🚪 kapı', isik: '💡 ışık', ses: '🔊 ses', jeton: '👤', isaret: '📍 işaret' };
HR_ISARET.bolge = { ad: 'Tetikli bölge', ikon: '🎯', renk: 'rgba(120,95,255,.22)', not: 'Biri girince, çıkınca ya da turunu içeride bitirince seçtiğiniz olay olur. Oyuncular bölgeyi görmez.' };
const blB = m => { m.b = m.b || { ne: 'gir', kim: 'oyuncu', is: [] }; return m.b; };
const blAd = m => m.ad || 'Bölge';
const blBul = (sid, id) => { const H = ktHar(sid), m = H && (H.isaretler || []).find(z => z.id === id); return m ? { H, m } : null; };

/* ======================= çalıştırma ======================= */
function blHedefIs(H, o) {
  const N = [], ac = v => (o.y === 'ac' ? true : o.y === 'kapat' ? false : !v);
  (o.h || []).forEach(q => {
    if (q.k === 'kapi') { const d = (H.duvarlar || []).find(z => z.id === q.id); if (d) { d.a = ac(!!d.a); if (d.a) delete d.kl; N.push(d.a ? 'kapı açıldı' : 'kapı kapandı'); } }
    else if (q.k === 'isik') { const x = (H.esyalar || []).find(z => z.id === q.id), a = x && iskEsya(x); if (a) { a.kapali = !ac(!a.kapali); if (!a.kapali) delete a.kapali; x.isik = a; N.push(a.kapali ? 'ışık söndü' : 'ışık yandı'); } }
    else if (q.k === 'ses') { const x = (H.esyalar || []).find(z => z.id === q.id); if (x && x.ses) { x.ses.kapali = !ac(!x.ses.kapali); if (!x.ses.kapali) delete x.ses.kapali; N.push(x.ses.kapali ? 'ses sustu' : 'ses başladı'); } }
    else if (q.k === 'jeton') { H.gizli = H.gizli || {}; if (ac(!H.gizli[q.id])) { if (H.gizli[q.id]) N.push(`${q.id} ortaya çıktı`); delete H.gizli[q.id]; } else { H.gizli[q.id] = true; N.push(`${q.id} gizlendi`); } }
    else if (q.k === 'isaret') { const x = (H.isaretler || []).find(z => z.id === q.id); if (x && x.t !== 'bolge') { x.gizli = !ac(!x.gizli); N.push(`${(HR_ISARET[x.t] || {}).ad || 'işaret'} ${x.gizli ? 'gizlendi' : 'göründü'}`); } }
  });
  H.duvarSurum = (H.duvarSurum || 0) + 1; return N.join(', ');
}
function blCalistir(sid, id, ad, dene) {
  const Q = blBul(sid, id); if (!Q) return; const { H, m } = Q, b = blB(m); if (!dene && b.kapali) return; const N = [];
  const j = ad && ktSahnede(sid, () => hrDmJetonlar().find(z => z.ad === ad));
  b.is.forEach(o => {
    if (o.t === 'mesaj' && o.metin) { if (ES.baglantilar) ES.baglantilar.forEach(z => { if (z.esId && (o.kime === 'herkes' || (j && j.oyuncu && z.esId === j.esId))) esGonder(z.conn, { t: 'bildirim', metin: o.metin.slice(0, 300) }); }); N.push(`💬 ${o.metin.slice(0, 60)}`); }
    else if (o.t === 'hasar') { if (j) { ktTetUygula({ ad, sid, m: id }, o, false); N.push('💥 hasar / kurtarma'); } }
    else if (o.t === 'hedef') { const y = blHedefIs(H, o); if (y) N.push(`🔗 ${y}`); }
    else if (o.t === 'etki' && KT_EFEKT[o.e]) { if (HR.dmKok) ktEfekt(HR.dmKok, o.e === 'karart' ? '' : o.e); if (ES.baglantilar) ES.baglantilar.forEach(z => { if (z.esId) esGonder(z.conn, { t: 'ktEfekt', e: o.e }); }); N.push(KT_EFEKT[o.e].join(' ')); }
    else if (o.t === 'isin' && o.p && j) { const s = o.s || sid; if (ktHar(s) && ktGec(ad, sid, { s, p: o.p.slice() })) { ktBildir(j, '🌀 Bir anda başka bir yerdesin.'); N.push(`🌀 ışınlandı${s !== sid ? ' → ' + shSahneAd(s) : ''}`); } }
  });
  if (b.bir && !dene) b.kapali = true;
  kayitEkle({ kim: ad || 'DM', ne: `🎯 ${blAd(m)}${dene ? ' (deneme)' : ''}`, detay: N.join(' · ') || 'olay seçilmemiş', toplam: '🎯' }); ktBitti();
}
/* yer değiştiren jeton hangi bölgeleri tetikledi (o sahnenin verisiyle çağrılır) */
function blTasindi(ad, eski) {
  const H = hrDm(), L = (H.isaretler || []).filter(m => m.t === 'bolge' && m.b && !m.b.kapali && m.b.is.length && m.b.ne !== 'bitir'); if (!L.length || !eski) return;
  const j = hrDmJetonlar().find(z => z.ad === ad); if (!j || j.bekle || j.dustu || (H.yuksek && +H.yuksek[ad] > 0)) return; const bo = j.boy || 1, yol = agCizgi(eski[0], eski[1], j.x, j.y, agT(H)), n = yol.length, sid = shBu(); if (!n) return;
  L.forEach(m => {
    if (m.b.kim !== 'hepsi' && !j.oyuncu) return; const once = ktIc(m, eski[0], eski[1], bo), simdi = ktIc(m, j.x, j.y, bo); let gecti = simdi;
    for (let i = 1; i < n && !gecti; i++) gecti = ktIc(m, yol[i - 1][0], yol[i - 1][1], bo);
    if (m.b.ne === 'gir' ? !once && gecti : !simdi && (once || gecti)) setTimeout(() => blCalistir(sid, m.id, ad), j.oyuncu ? 900 : 60); // oyuncunun yürüyüş kaydı önce gelsin
  });
}
{ const _kt = ktTasindi; ktTasindi = function (ad, eski) { const r = _kt.apply(this, arguments); try { blTasindi(ad, eski); } catch (e) { console.error(e); } return r; }; }
{ const _ts = alanTurSonu; alanTurSonu = function (ie) {
  const r = _ts.apply(this, arguments); try { const j = ie && hrDmJetonlar().find(z => z.ad === ie.ad && !z.bekle && !z.dustu && !(+z.z > 0)), sid = shBu(); if (j) (hrDm().isaretler || []).filter(m => m.t === 'bolge' && m.b && m.b.ne === 'bitir' && !m.b.kapali && m.b.is.length && (m.b.kim === 'hepsi' || j.oyuncu) && ktIc(m, j.x, j.y, j.boy)).forEach(m => setTimeout(() => blCalistir(sid, m.id, j.ad), 60)); } catch (e) { console.warn(e); } return r;
}; }

/* ======================= panel ======================= */
function blPanel(m) {
  const b = blB(m), sec = (a, v, L) => `<select data-bl="${a}">${L.map(([d, y]) => `<option value="${d}"${d === v ? ' selected' : ''}>${esc(y)}</option>`).join('')}</select>`;
  const is = b.is.map((o, i) => {
    const T = BL_IS[o.t]; if (!T) return ''; let g = '';
    if (o.t === 'mesaj') g = `<textarea data-bl-o="metin" rows="2" maxlength="300" placeholder="Oyuncunun ekranında çıkacak yazı">${esc(o.metin || '')}</textarea><label>Kime <select data-bl-o="kime"><option value="giren">giren oyuncuya</option><option value="herkes"${o.kime === 'herkes' ? ' selected' : ''}>herkese</option></select></label>`;
    else if (o.t === 'hasar') g = ktTetAlan(o, 'data-bl-o');
    else if (o.t === 'hedef') g = `<div class="hx-p-sat"><select data-bl-o="y"><option value="degis">aç / kapat (değiştir)</option><option value="ac"${o.y === 'ac' ? ' selected' : ''}>aç, yak, göster</option><option value="kapat"${o.y === 'kapat' ? ' selected' : ''}>kapat, söndür, gizle</option></select></div><p class="hx-p-not">${(o.h || []).length ? o.h.map((q, n) => `<button type="button" class="dugme kucuk" data-bl-is="hsil" data-n="${n}" title="Listeden çıkar">${BL_HEDEF[q.k]}${q.k === 'jeton' ? ' ' + esc(q.id) : ''} ✕</button>`).join(' ') : 'Henüz bir şey seçmediniz.'}</p><button type="button" class="dugme kucuk ana" data-bl-is="hsec">👆 Haritadan seç</button>`;
    else if (o.t === 'isin') g = `<div class="hx-p-sat"><label>Harita <select data-bl-o="s"><option value="">bu harita</option>${shListe().filter(s => s.id !== dm.sahneAktif).map(s => `<option value="${s.id}"${s.id === o.s ? ' selected' : ''}>${esc(shAdli(s))}</option>`).join('')}</select></label><button type="button" class="dugme kucuk ana" data-bl-is="isec">📍 ${o.p ? 'Yeri değiştir' : 'Yerini seç'}</button></div><p class="hx-p-not">${o.p ? `Gideceği kare: ${o.p[0] + 1}, ${o.p[1] + 1}` : 'Gideceği yer henüz seçilmedi.'}</p>`;
    else if (o.t === 'etki') g = `<label>Etki <select data-bl-o="e">${Object.entries(KT_EFEKT).map(([v, [k, a]]) => `<option value="${v}"${v === o.e ? ' selected' : ''}>${k} ${a}</option>`).join('')}</select></label>`;
    return `<div class="bl-olay" data-i="${i}"><div class="hx-p-sat"><b>${T[0]} ${T[1]}</b><button type="button" class="dugme kucuk" data-bl-is="osil" title="Bu olayı kaldır" aria-label="Bu olayı kaldır">✕</button></div>${g}</div>`;
  }).join('');
  return `<div data-bl-m="${esc(m.id)}"><div class="hx-p-bas"><b>🎯 Tetikli bölge</b><button type="button" data-hx="kapat" title="Kapat">×</button></div>
    <label class="hx-p-sat">Adı <input type="text" data-bl="ad" value="${esc(m.ad || '')}" maxlength="40" placeholder="ör. Çöken köprü"></label>
    <div class="hx-p-sat">${sec('kim', b.kim, [['oyuncu', 'Bir oyuncu'], ['hepsi', 'Herhangi biri']])} ${sec('ne', b.ne, Object.entries(BL_NE))}</div>
    ${is || '<p class="hx-p-not">Ne olsun? Bir ya da birkaç olay ekleyin.</p>'}
    <div class="hx-p-sat bl-ekle">${Object.entries(BL_IS).map(([v, [i, a]]) => `<button type="button" class="dugme kucuk" data-bl-ekle="${v}">${i} ${a}</button>`).join('')}</div>
    <label class="hx-p-sat"><input type="checkbox" data-bl="bir"${b.bir ? ' checked' : ''}> Yalnızca bir kez çalışsın</label>
    <div class="hx-p-sat">${b.kapali ? '<button type="button" class="dugme kucuk ana" data-bl-is="kur">↺ Yeniden kur</button>' : '<button type="button" class="dugme kucuk" data-bl-is="kapa">⏸ Kapat</button>'}<button type="button" class="dugme kucuk" data-bl-is="dene" title="Olayları şimdi çalıştırır (hasar ve ışınlama jeton gerektirdiği için atlanır)">▶ Dene</button><button type="button" class="dugme kucuk" data-is-eylem="sil" data-id="${esc(m.id)}">🗑 Sil</button></div>
    <p class="hx-p-not">${b.kapali ? '⏸ Bu bölge şu an çalışmıyor. ' : ''}Bölgeyi yalnızca siz görürsünüz. Havadakiler tetiklemez.</p></div>`;
}
{ const _ip = isPanelHTML; isPanelHTML = function (m) { return m && m.t === 'bolge' ? blPanel(m) : _ip.apply(this, arguments); }; }
function blAc(m) { const k = HR.dmKok; if (!k || !m) return; k._isId = m.id; hxPanelYaz(k, 'is', blPanel(m)); }
/* çizilen bölgenin penceresi hemen açılır */
{ const _bb = hrDmSec.boyaBitir; hrDmSec.boyaBitir = function () {
  const b = HR.arac === 'bolge', r = _bb.apply(this, arguments); if (b) { const m = hrDm().isaretler[hrDm().isaretler.length - 1]; HR.arac = null; ciz(); if (m && m.t === 'bolge') setTimeout(() => blAc(m), 0); } return r;
}; }
const blPM = e => { const p = e.target.closest && e.target.closest('[data-bl-m]'), m = p && (hrDm().isaretler || []).find(z => z.id === p.dataset.blM); return m ? { m, b: blB(m), o: (el => el && blB(m).is[+el.dataset.i])(e.target.closest('.bl-olay')) } : null; };
document.addEventListener('change', e => {
  const t = e.target, a = t.dataset && (t.dataset.bl || t.dataset.blO); if (!a) return; const P = blPM(e); if (!P) return; const v = t.type === 'checkbox' ? t.checked : t.type === 'number' ? ktSay(t.value, 1, 30, 12) : t.value.trim();
  if (t.dataset.bl) { if (a === 'ad') P.m.ad = v; else { P.b[a] = v; } } else if (P.o) { P.o[a] = v; if (a === 's') P.o.p = null; }
  dmKaydet(); if (a === 's') blAc(P.m); hrDmYenile();
});
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-bl-ekle],[data-bl-is]'); if (!t) return;
  if (t.dataset.blIs === 'tamam') { blSecBitir(); return; }
  const P = blPM(e); if (!P) return; const { m, b, o } = P, a = t.dataset.blIs, k = HR.dmKok;
  if (t.dataset.blEkle) { const y = t.dataset.blEkle; b.is.push(Object.assign({ t: y }, JSON.parse(JSON.stringify(BL_IS[y][2])))); }
  else if (a === 'osil') b.is = b.is.filter(z => z !== o);
  else if (a === 'hsil' && o) o.h.splice(+t.dataset.n, 1);
  else if (a === 'kur') delete b.kapali; else if (a === 'kapa') b.kapali = true;
  else if (a === 'dene') { blCalistir(dm.sahneAktif || '', m.id, '', true); return; }
  else if ((a === 'hsec' || a === 'isec') && o) {
    const i = b.is.indexOf(o); if (!dm.sahneAktif) shYeni('1. kat'); BL.sec = { sid: dm.sahneAktif, id: m.id, i, ne: a }; if (a === 'isec' && o.s && o.s !== dm.sahneAktif) { const s = shListe().find(z => z.id === o.s); if (s) shGec(s); }
    HR.arac = null; HR.dmKok._mod = a === 'hsec' ? 'ktHedef' : 'ktIsin'; hxPanelYaz(HR.dmKok, 'blsec', `<div class="hx-p-bas"><b>🎯 ${esc(blAd(m))}</b></div><p class="hx-p-not">${a === 'hsec' ? 'Haritada kapıya, ışığa, sese, gizli yaratığa ya da işarete tıklayın. Birden çok seçebilirsiniz; yeniden tıklamak çıkarır.' : 'Gidilecek kareye tıklayın.'}</p><p class="hx-p-not" data-bl-son></p><button type="button" class="dugme kucuk ana" data-bl-is="tamam">✔ Tamam</button>`); hrDmYenile(); return;
  } else return;
  dmKaydet(); blAc(m); hrDmYenile(); void k;
});
function blSecBitir() {
  const Z = BL.sec; BL.sec = null; if (HR.dmKok) HR.dmKok._mod = ''; if (!Z) return; if (Z.sid !== dm.sahneAktif) { const s = shListe().find(z => z.id === Z.sid); if (s) shGec(s); } if (HR.dmKok) HR.dmKok._mod = ''; const Q = blBul(Z.sid, Z.id); if (Q) blAc(Q.m); hrDmYenile();
}
/* seçim sırasında haritaya tıklandı (katlar.js hxBas) */
function blHaritaTik(k, e, mod) {
  const Z = BL.sec, Q = Z && blBul(Z.sid, Z.id), o = Q && blB(Q.m).is[Z.i]; if (!o) { k._mod = ''; return false; } e.preventDefault(); const H = hrDm(), d = k._d, h = Math.max(10, +d.hucre || 50), [px, py] = hrSahneNokta(k, e), gx = (px - (+d.ox || 0)) / h, gy = (py - (+d.oy || 0)) / h, [x, y] = agH(gx, gy, agT(H));
  hrBirakinca(e, () => {
    if (mod === 'ktIsin') { o.p = [Math.max(0, x), Math.max(0, y)]; dmKaydet(); setTimeout(blSecBitir, 0); return; }
    const J = hrDmJetonlar().find(j => !j.oyuncu && !j.yoldas && !j.kat2 && agKare(j.x, j.y, j.boy || 1, agT(H)).some(c => c[0] === x && c[1] === y)), E = (H.esyalar || []).filter(z => { const q = agEsya(z, agT(H)); return gx >= q[0] && gx < q[0] + q[2] && gy >= q[1] && gy < q[1] + q[3]; }), K = dvYakin(H, gx, gy, 0.35, true), I = E.find(z => iskEsya(z)), S = E.find(z => z.ses), M = (H.isaretler || []).filter(z => z.t !== 'bolge' && ktIc(z, x, y, 1)).pop();
    const q = J ? { k: 'jeton', id: J.ad } : K ? { k: 'kapi', id: K.id } : I ? { k: 'isik', id: I.id } : S ? { k: 'ses', id: S.id } : M ? { k: 'isaret', id: M.id } : null; const yaz = t => { const s = k.querySelector('[data-bl-son]'); if (s) s.textContent = t; };
    if (!q) { yaz('Burada seçilecek bir şey yok.'); return; } o.h = o.h || []; const i = o.h.findIndex(z => z.k === q.k && z.id === q.id); if (i >= 0) o.h.splice(i, 1); else o.h.push(q); dmKaydet(); yaz(`${i >= 0 ? 'Çıkarıldı' : '✔ Eklendi'}: ${BL_HEDEF[q.k]}${q.k === 'jeton' ? ' ' + q.id : ''} · toplam ${o.h.length}`);
  }); return true;
}
/* silinen ya da adı değişen hedefler çalıştırmada kendiliğinden atlanır */
