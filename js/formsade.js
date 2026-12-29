/* Karakter formunun sade hâli: Ekipman bölümünde yalnızca eldeki eşyalar, Büyüler bölümünde yalnızca seçili büyüler durur.
   Uzun listeler "＋ Eşya ekle" / "＋ Büyü seç" ile açılan pencerededir. Pencere #form'un içinde çizilir:
   formun değişiklik ve tıklama işleyicileri orada da çalışır, ciz() pencereyi açık bırakır. */
'use strict';

const FS = { acik: '', not: '', buyuAra: '', kat: '' };
const fsKucuk = t => String(t || '').toLocaleLowerCase('tr');

function fsPencere(id, baslik, ic, ust = '') {
  if (FS.acik !== id) return '';
  return `<div class="fp" data-fp="${esc(id)}"><div class="fp-kutu" role="dialog" aria-label="${esc(baslik.replace(/<[^>]*>/g, ''))}">
    <div class="fp-ust"><h3>${baslik}</h3><button type="button" class="fp-kapat" data-fs="kapat" aria-label="Kapat">×</button></div>
    ${ust}<div class="fp-ic">${ic}</div>
    <div class="fp-alt"><span class="fp-not" role="status">${esc(FS.not)}</span><button type="button" class="dugme ana" data-fs="kapat">Bitti</button></div></div></div>`;
}
const fsBilgiD = ad => `<button type="button" class="bilgi-d" data-esya="${esc(ad)}" title="Açıklama" aria-label="${esc(ad)}: açıklama">ⓘ</button>`;

/* ------------------------------------------------------------ EKİPMAN */
function fsEsyalarim(s) {
  const giyili = [], canta = [], yok = ' <em class="fs-uyari">⚠ yeterliliğin yok</em>';
  const sat = (ad, alt, dug, ek = '') => `<li><span class="fs-ad"><b>${esc(ad)}</b>${alt ? ` <small>${alt}</small>` : ''}${ek}</span><span class="fs-dug">${dug}</span></li>`;
  const cikar = ne => `<button type="button" class="dugme kucuk" data-fs="cikar" data-ks-cikar="${esc(ne)}" title="Çıkar, çantaya koy">Çıkar</button>`;
  const at = (ne, ad) => `<button type="button" class="sp-sil" data-fs="sil" data-ne="${esc(ne)}" title="Sil" aria-label="${esc(ad)}: sil">✕</button>`;
  if (s.zirh.tur !== 'none') giyili.push(sat(s.zirh.ad, `ZS ${s.zirh.zs}${s.zirh.cevSinir === null ? ' + ÇEV' : s.zirh.cevSinir ? ' + ÇEV (en çok 2)' : ''}`, fsBilgiD(s.zirh.ad) + cikar('zirh') + at('zirh', s.zirh.ad), s.zirhP.has(s.zirh.tur) ? '' : yok));
  if (ch.kalkan) giyili.push(sat(ch.kalkanOz || 'Kalkan', `+${2 + (s.kalkanArti || 0)} ZS`, fsBilgiD(ch.kalkanOz || 'Kalkan') + cikar('kalkan') + at('kalkan', ch.kalkanOz || 'Kalkan'), s.zirhP.has('shield') ? '' : yok));
  (ch.silahlar || []).forEach(id => {
    const w0 = SILAHLAR.find(x => x.id === id); if (!w0) return; const w = silahKural(w0, ch);
    const oz = w.ozl.map(o => OZELLIK_AD[o.split(':')[0]] || '').filter(Boolean).join(', ');
    giyili.push(sat(w.ad, `${esc(w.zar)} ${esc(w.hasarTuru || '')}${w.menzil ? ` · ${esc(w.menzil)} ft` : ''}${oz ? ' · ' + esc(oz) : ''}`, fsBilgiD(w.ad) + cikar('silah:' + id) + at('silah:' + id, w.ad), s.silahP.has(w.kat) || s.silahP.has(w.id) ? '' : yok));
  });
  (ch.takili || []).forEach(ad => { const x = ozKendi(ad); giyili.push(sat(ad, x && x.t === 'taki' ? esc(icTurYazi(x).replace('Takılıyken ', '')) : '', fsBilgiD(ad) + cikar('taki:' + ad) + at('taki:' + ad, ad))); });
  ozEkipmanSatirlari(ch).forEach((x, i) => {
    const b = ksBul(ch, x), kus = b && !ksVar(ch, b);
    canta.push(sat(x, '', (typeof kpBul === 'function' && kpBul(ch, x) ? `<button type="button" class="dugme kucuk" data-esya="${esc(x)}" title="Kitabı aç">📖 Oku</button>` : fsBilgiD(x)) + (kus ? `<button type="button" class="dugme kucuk" data-fs="kusan" data-ks-kusan="${i}" title="Giy ya da eline al">Kuşan</button>` : '') + at('satir:' + i, x)));
  });
  const buyulu = (s.buyuluEsyalar || []).map((e, i) => sat((e && (e.ad || (e.k && e.k.ad))) || (BUYULU_BUL[(ch.buyuluEsyalar[i] || {}).id] || {}).ad || 'Büyülü eşya', '', '<button type="button" class="dugme kucuk" data-fs="ac" data-id="buyulu">Düzenle</button>'));
  const yoldas = (ch.yoldaslar || []).map(k => sat(k.ad || k.yad || 'Yoldaş', k.ad ? esc(k.yad) : '', '<button type="button" class="dugme kucuk" data-fs="ac" data-id="yoldas">Düzenle</button>'));
  const grup = (ad, L) => L.length ? `<div class="fs-grup"><h4>${ad} <small>${L.length}</small></h4><ul class="fs-liste">${L.join('')}</ul></div>` : '';
  if (!giyili.length && !canta.length && !buyulu.length && !yoldas.length) return '<p class="fs-bos">Henüz eşyan yok. <b>🎒 Başlangıç seti</b> sınıfının ve geçmişinin eşyalarını ücretsiz verir.</p>';
  return `<div class="fs-gruplar">${grup('Kuşanılı', giyili)}${grup('Çantada', canta)}${grup('✨ Büyülü eşyalar', buyulu)}${grup('🐾 Yoldaşlar', yoldas)}</div>`;
}
function ekipmanKarti(s, ustalikH) {
  const alindi = bsDurum(ch).alindi, var_ = alindi || (ch.silahlar || []).length || (ch.ekipman || '').trim();
  const ac = d => d.replace(/<details class="be"(?: open)?>/, '<details class="be" open>');
  return `<section class="kart"><h2><span>6</span> Ekipman</h2>
  <div class="fs-cubuk"><button type="button" class="dugme${var_ ? '' : ' ana'}" data-fs="ac" data-id="set">🎒 Başlangıç seti${alindi ? ' ✓' : ''}</button><button type="button" class="dugme${var_ ? ' ana' : ''}" data-fs="ac" data-id="esya">＋ Eşya ekle</button><button type="button" class="dugme" data-fs="ac" data-id="buyulu">✨ Büyülü eşya</button><button type="button" class="dugme" data-fs="ac" data-id="yoldas">🐾 Yoldaş</button></div>
  ${fsEsyalarim(s)}
  ${ustalikH}
  ${alan('Para', `<div class="para">${['pp', 'gp', 'ep', 'sp', 'cp'].map(p => `<span>${{ pp: 'PP', gp: 'AP', ep: 'EP', sp: 'GP', cp: 'BP' }[p]} ${sayi('para.' + p, 0, 99999)}</span>`).join('')}</div>`, 'PP platin · AP altın · EP elektrum · GP gümüş · BP bakır')}
  <div class="izgara">
    ${alan(`Ek diller (virgülle) — ${s.ekDilSayisi} seçim hakkı`, metin('diller', 'ör. Cüce dili, Ejder dili'), `Sabit: ${s.dillerSabit.join(', ')}`)}
    ${alan('Seçilen araç / müzik aleti / oyun takımı', metin('araclar', 'ör. Lavta, Zar takımı'), s.araclar.filter(a => a !== (ch.araclar || '').trim()).join(', ') || '')}
  </div>
  <details class="fs-diger"><summary>Yük ve çanta listesini yazarak düzenleme</summary><div class="izgara">
    <div>${alan('Çantadakiler (her satıra bir eşya)', uzunMetin('ekipman', '', 6), 'Adet için başa sayı yazın: "20 ok", "3 iyileşme iksiri".')}</div>
    <div>${yukBilgi(s)}<label class="kutu"><input type="checkbox" data-k="esyaAciklamaPdf"${ch.esyaAciklamaPdf !== false ? ' checked' : ''}> PDF'e ekipman açıklamaları sayfasını ekle</label></div></div></details>
  ${FS.acik === 'esya' ? fsPencere('esya', '＋ Eşya ekle', dukkanBolumu()) : FS.acik === 'set' ? fsPencere('set', '🎒 Başlangıç seti', baslangicBolumu(s)) : FS.acik === 'buyulu' ? fsPencere('buyulu', '✨ Büyülü eşyalar', ac(buyuluEsyaBolumu(s))) : FS.acik === 'yoldas' ? fsPencere('yoldas', '🐾 Yoldaşlar ve biçimler', ac(yoldasBolumu(s))) : ''}</section>`;
}
/* listeden alınan / eklenen eşya: elde aynısı varsa çantaya gider, üstteki zırh kaybolmaz */
function fsEkle(ch, ad) {
  const b = bsBul(ad), tam = b && b.v && fsKucuk(b.v.ad) === fsKucuk(ad);
  if ((b && b.tur === 'zirh' && tam && ch.zirh && ch.zirh !== 'none') || (b && b.tur === 'kalkan' && ch.kalkan) || (b && b.tur === 'silah' && tam && (ch.silahlar || []).includes(b.v.id))) { ksCantaya(ch, ad); return 'çantana eklendi'; }
  const once = ch.ekipman || ''; bsEnvantereKoy(ch, ad); return (ch.ekipman || '') !== once ? 'çantana eklendi' : 'eklendi ve kuşanıldı';
}
function fsSil(ne) {
  if (!ne.startsWith('satir:') && !ksLanet(ch, ne)) return;
  if (ne === 'zirh') ch.zirh = 'none';
  else if (ne === 'kalkan') { ch.kalkan = false; delete ch.kalkanOz; }
  else if (ne.startsWith('taki:')) ch.takili = (ch.takili || []).filter(x => x !== ne.slice(5));
  else if (ne.startsWith('silah:')) ch.silahlar = (ch.silahlar || []).filter(x => x !== ne.slice(6));
  else { const L = ozEkipmanSatirlari(ch); const giden = L.splice(+ne.slice(6), 1)[0]; ch.ekipman = L.join('\n'); kulTemizle(ch, giden); }
}

/* ------------------------------------------------------------ BÜYÜLER */
function fsBuyulerim(b, secim, kok, kitapModu, bEk) {
  const sabit = new Map(b.herZaman.map(x => [x.ad, x])), S = {};
  const koy = (bb, h) => { if (bb) (S[bb.seviye] = S[bb.seviye] || []).push(h); };
  const ad = bb => `<button type="button" class="buyu-ad" data-detay="${esc(bb.ad)}" title="Açıklamayı göster">${esc(bb.ad)}</button> <small>${OKUL_AD[bb.okul]}${bb.ritual ? ' · R' : ''}${bb.kons ? ' · K' : ''}</small>`;
  sabit.forEach(x => { const bb = BUYU_BUL[x.ad]; koy(bb, bb && `<li class="sabit"><span class="fs-ad">${ad(bb)}</span><em>her zaman hazır</em></li>`); });
  Object.keys(secim).filter(a => secim[a] && secim[a].s && !sabit.has(a) && BUYU_BUL[a]).sort((x, y) => x.localeCompare(y, 'tr')).forEach(a => {
    const bb = BUYU_BUL[a];
    koy(bb, `<li><span class="fs-ad">${ad(bb)}</span><span class="fs-dug">${kitapModu && bb.seviye ? `<label class="fs-hazir"><input type="checkbox" data-buyu="${esc(a)}"${kok} data-bk="h"${secim[a].h ? ' checked' : ''}> Hazır</label>` : ''}<button type="button" class="sp-sil" data-fs="buyuSil" data-ad="${esc(a)}"${bEk ? ` data-yol="${esc(b.ekYol)}"` : ''} title="Çıkar" aria-label="${esc(a)}: çıkar">✕</button></span></li>`);
  });
  const L = Object.keys(S).map(Number).sort((x, y) => x - y);
  return L.length ? `<div class="fs-gruplar">${L.map(l => `<div class="fs-grup"><h4>${l ? l + '. seviye' : 'Cantrip\'ler'} <small>${S[l].length}</small></h4><ul class="fs-liste">${S[l].join('')}</ul></div>`).join('')}</div>` : '<p class="fs-bos">Henüz büyü seçmedin.</p>';
}
const fsBuyuEksik = b => { const y = b.secimSay; return y.cantrip < (b.cantripSayisi || 0) || y.bilinen < (b.kitapSayisi || b.bilinenSayisi || 0) || y.hazir < (b.hazirSayisi || 0); };
function fsBuyuSuz() {
  const g = document.querySelector('.fp [data-fs-buyuara]'), p = g && g.closest('.fp'); if (!p) return; const q = fsKucuk(FS.buyuAra).trim();
  p.querySelectorAll('.fp-ic details').forEach(d => {
    let n = 0; d.querySelectorAll('.buyu').forEach(r => {
      const a = r.querySelector('[data-detay]').dataset.detay, m = BUYU_DETAY[a];
      r.hidden = !!q && !fsKucuk(a).includes(q) && !fsKucuk(r.querySelector('small').textContent).includes(q) && !(q.length > 2 && m && fsKucuk(m[4]).includes(q)); if (!r.hidden) n++;
    });
    if (q) { if (d.dataset.on === undefined) d.dataset.on = d.open ? '1' : ''; d.open = n > 0; } else if (d.dataset.on !== undefined) { d.open = !!d.dataset.on; delete d.dataset.on; }
    d.hidden = !n;
  });
  p.querySelector('.fs-yok').hidden = !q || !!p.querySelector('.fp-ic details:not([hidden])');
}

/* ------------------------------------------------------------ pencere: açma, kapama, çizimden sonra yerinde durma */
function fsOnce() {
  const p = document.querySelector('#form .fp'); if (!p) return null; const a = document.activeElement, i = p.contains(a) ? a : null;
  const sec = i && (i.dataset.buyu ? `[data-buyu="${CSS.escape(i.dataset.buyu)}"][data-bk="${i.dataset.bk}"]` : i.dataset.bsAl ? `[data-bs-al="${CSS.escape(i.dataset.bsAl)}"]` : i.dataset.fsEkle ? `[data-fs-ekle="${CSS.escape(i.dataset.fsEkle)}"]` : i.dataset.k ? `[data-k="${CSS.escape(i.dataset.k)}"]` : '');
  return { id: p.dataset.fp, y: [...p.querySelectorAll('.fp-ic, .bs-liste')].map(e => e.scrollTop), sec };
}
function fsSonra(o) {
  const p = document.querySelector('#form .fp'); document.body.classList.toggle('fp-acik', !!p); if (!p) return;
  bsAraUygula(p); fsBuyuSuz();
  if (!o || o.id !== p.dataset.fp) return;
  [...p.querySelectorAll('.fp-ic, .bs-liste')].forEach((e, i) => { e.scrollTop = o.y[i] || 0; });
  const e = o.sec && p.querySelector(o.sec); if (e) e.focus({ preventScroll: true });
}
function fsAc(id) { FS.acik = id; FS.not = ''; FS.buyuAra = ''; FS.kat = ''; BS.ara = ''; ciz(true); const g = document.querySelector('.fp input[type=search]'); if (g && matchMedia('(pointer: fine)').matches) g.focus(); }
function fsKapat() { const id = FS.acik; FS.acik = ''; ciz(true); const b = document.querySelector(`#form [data-fs="ac"][data-id="${CSS.escape(id)}"]`); if (b) b.focus({ preventScroll: true }); }

document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return;
  if (t.classList.contains('fp')) { fsKapat(); return; }
  const b = t.closest('#form [data-fs]'); if (!b) return; const is = b.dataset.fs;
  if (is === 'ac') return fsAc(b.dataset.id);
  if (is === 'kapat') return fsKapat();
  if (is === 'kat') { FS.kat = b.dataset.kat; document.querySelectorAll('[data-fs="kat"]').forEach(x => { x.classList.toggle('ana', x === b); x.setAttribute('aria-pressed', x === b); }); bsAraUygula(); return; }
  if (is === 'ekle') { const x = bsDukkanListe().find(u => u.id === b.dataset.fsEkle); if (!x) return; FS.not = `✓ ${x.ad} ${fsEkle(ch, x.ad)}`; }
  else if (is === 'ozel') { const ad = BS.ara.trim(); if (!ad) return; bsSatirEkle(ch, ad); FS.not = `✓ ${ad} çantana eklendi`; BS.ara = ''; }
  else if (is === 'kusan' || is === 'cikar') { if (!ksTik(ch, b)) return; }
  else if (is === 'sil') fsSil(b.dataset.ne);
  else if (is === 'buyuSil') { const m = b.dataset.yol ? yolOku(ch, b.dataset.yol) : ch.buyuler; if (m) delete m[b.dataset.ad]; }
  else if (is === 'buyuDoldur') { ch.hunerSecim = ch.hunerSecim || {}; ch.secimler = ch.secimler || {}; ch.buyuler = ch.buyuler || {}; hzBuyuler(ch, HZ_SINIF[ch.sinif], hesapla(ch)); }
  else return;
  ciz(true);
});
document.addEventListener('input', e => { if (e.target.matches && e.target.matches('[data-fs-buyuara]')) { FS.buyuAra = e.target.value; fsBuyuSuz(); } });
/* çanta metni elle değişince üstteki liste de yenilenir */
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('#form textarea[data-k="ekipman"]')) setTimeout(() => ciz(true), 0); });
document.addEventListener('keydown', e => { const m = document.getElementById('modal'); if (e.key === 'Escape' && FS.acik && (!m || m.hidden)) { e.stopPropagation(); fsKapat(); } }, true);
