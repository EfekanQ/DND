/* Harita araç çubuğu (DM): duvar, sis, eşya, işaret, kalem ve ölçü araçları da çizim çubuğu (haritaciz.js) gibi haritanın altında durur.
   Üstte seçili aracın ayarları (yp-ayr), altta araçlar (yp-ana); uzun listeler çubuğun üstünde açılan kartta (yp-kart). */
'use strict';

const AB = { kart: { esya: 'liste' }, ip: {} };
const abGr = (ad, ...L) => `<div class="yp-gr" role="group" aria-label="${ad}">${L.join('')}</div>`;
const abS = (oz, sec, ic, t) => `<button type="button" class="yp-s${sec ? ' secili' : ''}" ${oz} aria-pressed="${!!sec}"${t ? ` title="${esc(t)}"` : ''}>${ic}</button>`;
const abA = (oz, ikon, ad, sec, t) => `<button type="button" class="yp-a${sec ? ' secili' : ''}" ${oz} title="${esc(t || ad)}" aria-label="${esc(ad)}" aria-pressed="${!!sec}"><span>${ikon}</span><small>${esc(ad)}</small></button>`;
const abCk = (oz, sec, ad, t) => `<label class="yp-s yp-ck"${t ? ` title="${esc(t)}"` : ''}><input type="checkbox" ${oz}${sec ? ' checked' : ''}>${ad}</label>`;
const abKd = (tur, v, ic) => `<button type="button" class="yp-kd${AB.kart[tur] === v ? ' acik' : ''}" data-ab="kart" data-v="${v}" aria-expanded="${AB.kart[tur] === v}">${ic}<em>▴</em></button>`;
/* { ip: yardım yazısı, ipAc: kendiliğinden açık mı, kart: { ad: html }, ayr: [], ana: [], ek: [[kart, ikon, ad, işaret]], kapat: '×' düğmesinin niteliği } */
function abCubuk(tur, C) {
  const kart = (C.kart || {})[AB.kart[tur]] || '', ip = C.ip && (AB.ip[tur] === undefined ? C.ipAc : AB.ip[tur]), a = (is, v, i, ad, ac, t) => `<button type="button" class="yp-a${ac ? ' acik' : ''}" data-ab="${is}" data-v="${v}" title="${esc(t || ad)}" aria-expanded="${!!ac}"><span>${i}</span><small>${esc(ad)}</small></button>`;
  const ek = (C.ek || []).map(([v, i, ad, isr]) => a('kart', v, i, ad + (isr ? ' •' : ''), kart && AB.kart[tur] === v)).join('') + (C.ek2 || '') + (C.ip ? a('ip', '', '?', 'Yardım', ip, 'Bu araç nasıl kullanılır?') : '');
  return `${ip && !kart ? `<div class="yp-ip">${C.ip}</div>` : ''}${kart}${(C.ayr || []).some(Boolean) ? `<div class="yp-bar yp-ayr">${C.ayr.join('')}</div>` : ''}<div class="yp-bar yp-ana"><div class="hx-p-bas yp-tut" title="Tutup taşıyın"><b></b></div>${C.ana && C.ana.length ? `<div class="yp-arac" role="group" aria-label="Araç">${C.ana.join('')}</div>` : ''}${ek ? `<div class="yp-ek">${ek}</div>` : ''}<button type="button" class="yp-kapat" ${C.kapat || 'data-hx="kapat"'} title="Aracı kapat" aria-label="Aracı kapat">×</button></div>`;
}

/* ---------- 🧱 Duvar ve kapı */
dvPanel = function (k) { // eslint-disable-line no-func-assign
  const H = dvDm(), m = k._mod, mod = (v, i, ad, t) => abA(`data-dv-mod="${v}"`, i, ad, m === v, t), cizer = !/^dv(Sil|Boy|Kapi)$/.test(m || ''), say = new Set(H.duvarlar.filter(d => !d.k).map(d => d.g || d.id)).size, kapi = H.duvarlar.filter(d => d.k).length, yt = DVC.yt, T = DV_TUR[DV_MOD[m]];
  return abCubuk('dv', {
    ipAc: !H.duvarlar.length, ip: `${T ? `<b>${T[1]}:</b> ${T[2]}. ` : m === 'dvSil' ? 'Sileceğiniz duvara tıklayın; serbest çizim, kutu ve daire bütün olarak silinir (Shift: yalnızca o parça). ' : m === 'dvKapi' ? 'Kapının yerini sürükleyin. ✋ Taşı seçiliyken kapıya tıklayınca açılır, Shift + tık kilitler. ' : 'Haritadaki duvar çizgisinin üstünden sürükleyin; mağara gibi yerlerde ✏ Serbest\'i seçin. '}Duvarları yalnızca siz görürsünüz; görüşü ve geçişi keserler.${H.gorusModu === 'hat' && H.sis ? '' : ' Oyuncuların görüşünü kesmesi için 🌫 Savaş sisini açıp ⚙ Ayarlar\'dan <b>Görüş hattı</b>\'nı seçin.'}`,
    kart: {
      yt: `<div class="yp-kart yp-har"><div class="yp-boyut"><label>Alt <input type="number" min="0" max="500" step="5" data-dv-yt="0" value="${yt && yt[0] != null ? yt[0] : ''}" placeholder="yer"></label><label>Üst <input type="number" min="0" max="500" step="5" data-dv-yt="1" value="${yt && yt[1] != null ? yt[1] : ''}" placeholder="tavan"></label><small>ft</small>${abS('data-dv-mod="dvBoy"', m === 'dvBoy', '↕ Duvara uygula', 'Sonra tıkladığınız duvara bu sınırı verir; kutular boşsa sınırı kaldırır')}</div><p>Yeni çizdikleriniz de bu sınırla çizilir. 5 ft'lik duvarın üstünden görülür ama yürünemez. Altı 10 ft olan duvarın altından geçilir.</p></div>`,
      ayar: `<div class="yp-kart yp-har">${abCk('data-dv-engel', H.duvarEngel !== false, 'Oyuncular duvardan ve kapalı kapıdan geçemesin', 'Siz jetonları her zaman istediğiniz yere taşıyabilirsiniz')}${abCk('data-kp-oy', H.oyKapi !== false, 'Oyuncular yanlarındaki kapıyı açabilsin', 'Kilitli kapıyı yalnızca siz açarsınız')}<div class="yp-boyut"><small>${say} duvar · ${kapi} kapı</small>${H.duvarlar.length ? abS('data-dv="temizle"', false, '🗑 Tümünü sil') : ''}</div></div>`
    },
    ayr: [cizer ? abGr('Şekil', ...Object.entries(DVC_SEKIL).map(([v, [i, a, t]]) => abS(`data-dv-sekil="${v}"`, DVC.sekil === v, `${i} ${a}`, t))) : '', m === 'dvKapi' || (cizer && DVC.sekil !== 'serbest') ? abGr('Uçlar', abCk('data-dv-yapis', DVC.yapis, 'Köşeye yapışsın', 'Uçlar kare köşesine yapışır; kapalıyken istediğiniz yere konur (Alt basılıyken tersi)')) : '', m === 'dvSil' ? '<div class="yp-ne"><small>Silmek için duvara tıklayın</small></div>' : m === 'dvBoy' ? `<div class="yp-ne"><small>Yükseklik sınırı (${yt ? ktYtYaz(yt) : 'yok'}) vermek için duvara tıklayın</small></div>` : '', H.yap || !H.resimId ? abGr('Görünen duvar', abS('data-yp="ac" data-v="duvar"', false, '🧱 Görünen duvar çiz', 'Buradaki çizgiler haritada görünmez; taş ya da ahşap görünen duvar için çizim çubuğunu açar')) : ''],
    ana: [mod('dvDuvar', '🧱', 'Duvar', 'Düz duvar: görüşü ve geçişi keser'), mod('dvKapi', '🚪', 'Kapı', 'Kapı parçası çizin'), ...Object.entries(DV_MOD).map(([v, t]) => mod(v, DV_TUR[t][0], DV_TUR[t][1].replace(' duvar', ''), `${DV_TUR[t][1]}: ${DV_TUR[t][2]}`)), mod('dvSil', '✂', 'Sil', 'Tıkladığınız duvarı siler')],
    ek: [['yt', '↕', 'Yükseklik', !!yt], ['ayar', '⚙', 'Ayarlar']]
  });
};

/* ---------- 🌫 Savaş sisi */
hsPanel = function (k) { // eslint-disable-line no-func-assign
  const H = hsDm(), m = k._mod, sec = !H.sis ? 'yok' : H.sisKisi ? 'kisi' : 'grup', hat = hsHat(H), mod = (v, i, ad, t) => abA(`data-hs-mod="${v}"`, i, ad, m === v, t);
  const sis = (v, ad, t) => `<label class="hs-sec yp-s${sec === v ? ' secili' : ''}" title="${t}"><input type="radio" name="hs-sis" data-hs-ayar="sisSec" value="${v}"${sec === v ? ' checked' : ''}>${ad}</label>`;
  const ayar = H.sis || H.odaEtiket.length ? `<div class="yp-kart yp-har">${H.sis ? `<div class="yp-boyut"><label>Görüş <select data-hs-sec="gorusModu"><option value="oda"${hat ? '' : ' selected'}>${H.zindan ? 'Oda bazlı' : 'Çevre (30 ft)'}</option><option value="hat"${hat ? ' selected' : ''}>Görüş hattı (duvarlar keser)</option></select></label></div>${hat ? `<div class="yp-boyut"><label>Grubun ışığı <select data-hs-sec="isikFt">${[[0, 'Yok'], [10, 'Mum (10 ft)'], [40, 'Meşale (40 ft)'], [60, 'Fener (60 ft)']].map(([v, a]) => `<option value="${v}"${(H.isikFt == null ? 40 : +H.isikFt) === v ? ' selected' : ''}>${a}</option>`).join('')}</select></label></div>` : abCk('data-hs-ayar="sisOto"', H.sisOto !== false, `Jetonlar ${H.zindan ? 'bulundukları odayı' : '30 ft çevresini'} kendiliğinden açsın`)}` : ''}${H.odaEtiket.length ? abCk('data-hs-ayar="odaNoGoster"', H.odaNoGoster, 'Oda numaralarını oyunculara göster', H.sis ? 'Yalnızca açık odalarda' : '') : ''}</div>` : '';
  return abCubuk('sis', {
    ip: H.sis ? (hat ? `Oyuncular jetonlarının gördüğü yeri açık, daha önce gördükleri yeri loş görür; loş yerdeki yaratıklar görünmez. Görüş uzaklığı grubun ışığı ya da karanlık görüştür${H.zindan ? '' : ', gündüz 120 ft'}. Meşale, ateş ve lamba çevresini aydınlatır.` : 'Siz sisi yarı saydam görürsünüz; oyuncular için tamamen kapalıdır. Alan açmak ya da kapatmak için sürükleyin.') : 'Sis açıkken oyuncular yalnızca karakterlerinin gördüğü yeri görür. Üstten nasıl göreceklerini seçin.', ipAc: !H.sis,
    kart: { ayar },
    ayr: [abGr('Oyuncular ne görsün', sis('yok', 'Sis yok', 'Oyuncular haritanın tamamını görür'), sis('grup', '👥 Grup birlikte görür', 'Birinin gördüğünü herkes görür'), sis('kisi', '👤 Herkes kendi gördüğünü', 'Ayrılan oyuncu diğerlerinin gördüğünü görmez')), H.sis && H.sisKisi ? `<label class="yp-ne"><small>Kimin gözünden:</small><select data-hs-goz><option value="">Herkes</option>${hrDmJetonlar().filter(j => j.oyuncu).map(j => `<option value="${esc(hsKimlik(j))}"${HS.goz === hsKimlik(j) ? ' selected' : ''}>${esc(j.ad)}</option>`).join('')}</select></label>` : ''],
    ana: H.sis ? [mod('sisAc', '👁', 'Alan aç', 'Sürüklediğiniz alanı açar'), mod('sisKapat', '🌑', 'Alan kapat', 'Sürüklediğiniz alanı yeniden sisler'), H.zindan ? mod('sisOda', '🚪', 'Oda', 'Tıkladığınız odayı açar, açıksa kapatır') : mod('sisOda', '🔦', 'Çevre', 'Tıkladığınız yerin 30 ft çevresini açar'), abA('data-hs="hepsiAc"', '☀', 'Hepsini aç', false, 'Haritanın tamamını açar'), abA('data-hs="hepsiKapat"', '🌫', 'Hepsini kapat', false, 'Haritanın tamamını sisler')] : ['<div class="yp-ne"><b>🌫 Savaş sisi</b></div>'],
    ek: ayar ? [['ayar', '⚙', 'Ayarlar']] : []
  });
};

/* ---------- 📍 İşaretler */
hrIsaretPanel = function () { // eslint-disable-line no-func-assign
  const H = hrDm(), a = HR.arac;
  return abCubuk('isaret', {
    kapat: 'data-isaret-kapat', ip: !a ? 'Bir işaret seçin, sonra haritada kareye tıklayın ya da sürükleyin.' : a === 'sil' ? 'Silmek için alanı sürükleyin.' : a === 'goster' ? 'Gizli işaretin (tuzak, gizli kapı) üstünü sürükleyin: oyuncular bulduğunda görünür olur.' : `${HR_ISARET[a] ? `<b>${esc(HR_ISARET[a].ad)}:</b> ${esc(HR_ISARET[a].not)} ` : ''}Kareye tıklayın ya da sürükleyerek boyayın.`,
    ayr: [abGr('Yeni işaret', abCk('data-hr="gizliBoya"', HR.gizliBoya, 'Oyunculardan gizle', 'İşareti yalnızca siz görürsünüz (tuzaklar zaten gizli başlar)')), abGr('Var olan işaretler', abS('data-hr="arac" data-arac="goster"', a === 'goster', '👁 Göster / gizle', 'Sürüklediğiniz alandaki gizli işaretleri oyunculara gösterir; görünürse yeniden gizler'), abS('data-hr="arac" data-arac="sil"', a === 'sil', '🧽 Sil', 'Sürüklediğiniz alandaki işaretleri siler'), H.isaretler.length ? abS('data-hr="isaretTemizle"', false, `🗑 Hepsi (${H.isaretler.length})`, 'Haritadaki bütün işaretleri kaldırır') : '')],
    ana: Object.entries(HR_ISARET).filter(([v]) => v !== 'bolge').map(([v, T]) => abA(`data-hr="arac" data-arac="${v}"`, T.ikon, T.ad.replace(/ \(.*\)/, '').replace(/^(Zorlu|Zehirli|Örümcek) (\S+)$/, (_, x, y) => ({ Zorlu: 'Zorlu', Zehirli: 'Zehir', Örümcek: 'Ağ' }[x])), a === v, `${T.ad}: ${T.not}`))
  });
};

/* ---------- ✏ Kalem ve silgi, 📏 Ölç: araç seçiliyken çubuk açık durur */
const abKalem = k => abCubuk('kl', {
  ayr: k._mod === 'silgi' ? ['<div class="yp-ne"><small>Silmek için çizimin üstünden geçin</small></div>'] : [abGr('Renk', ...HV_RENKLER.map(r => `<button type="button" class="yp-rk${r === k._renk ? ' secili' : ''}" data-hx-renk="${r}" aria-pressed="${r === k._renk}" title="Renk" aria-label="Renk ${r}"><i style="background:${r}"></i></button>`)), abGr('Kalınlık', ...HV_KALIN.map((n, i) => abS(`data-hx-kalin="${n}"`, n === k._kalin, `<i class="yp-kl" style="width:${n + 3}px;height:${n + 3}px"></i>`, ['İnce', 'Orta', 'Kalın'][i])))],
  ana: [abA('data-hx="mod" data-mod="kalem"', '✏', 'Kalem', k._mod === 'kalem', 'Haritaya elle çizin; oyuncular da görür'), abA('data-hx="mod" data-mod="silgi"', '🧽', 'Silgi', k._mod === 'silgi'), abA('data-hx="temizle"', '🗑', 'Hepsini sil', false, 'Kalemle çizilen her şeyi siler')]
});
const abOlc = k => abCubuk('ol', {
  ip: '📏 <b>Cetvel:</b> iki nokta arasında sürükleyin. Büyü alanı için şekle basıp haritaya tıklayın: alandakilere kurtarma zarı ve hasar tek pencereden uygulanır. Koni ve çizgi sıradaki yaratıktan başlar.',
  ayr: [`<label class="yp-ne"><small>Büyü alanı boyu</small><input type="number" min="5" max="120" step="5" value="${k._olcFt || 20}" data-olc-ft aria-label="Alan boyu (ft)"><small>ft</small></label>`],
  ana: [abA('data-hx="mod" data-mod="olc"', '📏', 'Cetvel', k._mod === 'olc')].concat(OLC_SEKIL.map(([s, i, ad, ol]) => abA(`data-olc-sablon="${s}"`, i, ad.split(' ')[0], false, `${ad}: girdiğiniz boy ${ol} olur`)))
});

/* ---------- ortak davranış */
const abTur = () => ({ dv: dvPanel, sis: hsPanel, esya: hxEsyaPanel, isaret: hrIsaretPanel, kl: abKalem, ol: abOlc });
const abPanel = k => { const p = k && k.querySelector('.hx-panel'); return p && !p.hidden && p.querySelector(':scope > .yp-bar') ? p : null; };
function abYenile(k) { const p = abPanel(k), f = p && abTur()[p.dataset.tur]; if (!f) return; const o = p.querySelector('.yp-ayr'), x = o ? o.scrollLeft : 0, a = p.querySelector('.yp-arac'), y = a ? a.scrollLeft : 0; p._h = f(k); p.innerHTML = p._h; const q = p.querySelector('.yp-ayr'), b = p.querySelector('.yp-arac'); if (q) q.scrollLeft = x; if (b) b.scrollLeft = y; ypYerlestir(k); }
/* açık aracı bırakır: jeton taşıma ve hedef seçme yine çalışır */
function abBirak(k) {
  const p = abPanel(k); if (!p) return; if (/^(yp|kalem|silgi|olc|esya|dv|sis)/.test(k._mod || '')) k._mod = ''; HR.arac = null; p.hidden = true; if (p.dataset.tur === 'yp') YP.sec = null;
  if (k._ypG && k._ypG === JSON.stringify(k._g)) { k._g = null; hrUygula(k); } k._ypG = ''; hxCiz(k);
}
{ const _x = hxCiz; hxCiz = function (k) { // eslint-disable-line no-func-assign
  const r = _x.apply(this, arguments); if (!hxDmMi(k)) return r; const p = k.querySelector('.hx-panel'); if (!p) return r;
  const m = k._mod, is = m === 'kalem' || m === 'silgi' ? 'kl' : m === 'olc' ? 'ol' : '', biz = /^(kl|ol)$/.test(p.dataset.tur || '');
  if (is && !k._alt && (p.hidden || biz)) { const h = abTur()[is](k); if (p.hidden || p.dataset.tur !== is || (p._h !== h && !p.contains(document.activeElement && document.activeElement.matches('input') ? document.activeElement : null))) { hxPanelYaz(k, is, h); p._h = h; } } else if (!is && biz && !p.hidden) p.hidden = true;
  if (abPanel(k)) ypYerlestir(k); return r;
}; }
{ const _b = hxBas; hxBas = function (k, e) { // eslint-disable-line no-func-assign
  const p = hxDmMi(k) && abPanel(k); if (p && AB.kart[p.dataset.tur] && !(e.target.closest && e.target.closest('.hx-panel, .hx-arac'))) { AB.kart[p.dataset.tur] = ''; abYenile(k); } return _b.apply(this, arguments);
}; }
window.addEventListener('click', e => {
  const k = HR.dmKok, t = e.target; if (!k || !t.closest) return;
  /* savaş çubuğu kullanılınca açık harita aracı kapanır */
  if (t.closest('#dm-bar button, #dm-bar [data-eylem]') && !t.closest('[data-db-gizle]')) { abBirak(k); return; }
  if (t.closest('[data-mod="esya"], [data-yp="esya"]')) AB.kart.esya = 'liste'; if (!k.contains(t)) return;
  if (t.closest('.hx-alt [data-hx="mod"]')) k._alt = ''; if (t.closest('.hx-alt [data-hs="panel"], .hx-alt [data-dv="panel"]')) { if (!t.closest(/^sis/.test(k._mod || '') ? '[data-hs]' : '[data-dv]')) k._mod = ''; HR.arac = null; YP.sec = null; }
  const g = t.closest('[data-hxg="olc"]'); if (g) { e.stopPropagation(); const ac = k._mod === 'olc' && !k._alt; k._alt = ''; HR.arac = null; HX.secEsya = null; if (!ac) YP.sec = null; hxPanelKapat(k); k._mod = ac ? '' : 'olc'; hxCiz(k); return; }
  const p = abPanel(k); if (!p || !p.contains(t)) return; const tur = p.dataset.tur, b = t.closest('[data-ab]');
  if (b) { const v = b.dataset.v; if (b.dataset.ab === 'ip') AB.ip[tur] = b.getAttribute('aria-expanded') !== 'true'; else AB.kart[tur] = AB.kart[tur] === v ? '' : v; if (b.dataset.ab === 'ip' && AB.ip[tur]) AB.kart[tur] = ''; abYenile(k); return; }
  if (t.closest('[data-hx="kapat"]') && tur !== 'yp') { e.stopPropagation(); abBirak(k); return; }
  if (tur === 'esya') { const c = t.closest('[data-he="tur"]'); if (t.closest('[data-hx-esya]') && !t.closest('[data-he="sil"]')) AB.kart.esya = ''; else if (c) AB.kart.esya = AB.kart.esya === 'liste' && HX.esyaKat === c.dataset.v && !HX.esyaAra ? '' : 'liste'; }
}, true);
window.addEventListener('resize', () => { const k = HR.dmKok; if (abPanel(k)) ypYerlestir(k); });
/* yan yerdeki eski panellerin hatırlanan kaydırması çubuğu kaçırmasın */
['yp', 'dv', 'sis', 'esya', 'isaret'].forEach(t => { delete TAS.yer[`.hr-alan .hx-panel[data-tur="${t}"]`]; }); tasStil();
