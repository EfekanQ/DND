/* ================= SAVAŞ GÖRÜNÜMÜ =================
   Oyun sayfasında (önizleme) geniş ekranlar için oyun tarzı düzen:
   ortada karakter sayfası, altta eylem çubuğu, sağda zar kaydı.
   Eylem çubuğundaki düğmeler sayfadaki düğmelerin veri özelliklerini (data-r-*, data-buyu-yap,
   data-yk, data-eko, data-sarf) aynen taşır; tıklayınca mevcut zar/otomasyon kodu çalışır. */
const SV = { anahtar: 'dnd_savas', bekle: 0 };

function svAcik() { return document.body.classList.contains('savas'); }
function svOzellikKopya(el) {
  return [...el.attributes].filter(a => a.name.startsWith('data-')).map(a => ` ${a.name}="${esc(a.value)}"`).join('');
}
function svSaldirilar(sayfa) {
  return [...sayfa.querySelectorAll('tr.zarli[data-r-ad][data-r-hasar]')]
    .filter(tr => !/: /.test(tr.dataset.rAd) && !(tr.dataset.rSald === 'buyu' && typeof BUYU_BUL !== 'undefined' && (BUYU_BUL[tr.dataset.rAd] || {}).seviye === 0))
    .map(tr => {
      const td = tr.querySelectorAll('td');
      const isabet = td[1] ? td[1].textContent.trim() : '', hasar = td[2] ? td[2].textContent.trim() : '';
      const ikon = tr.dataset.rSald === 'ranged' ? '🏹' : tr.dataset.rSald === 'melee' ? '⚔' : '✨';
      return `<button type="button" class="sv-d"${svOzellikKopya(tr)} title="${esc(tr.dataset.rAd + ' · isabet ' + isabet + ' · ' + hasar + (td[3] ? ' · ' + td[3].textContent.trim() : ''))}"><span class="sv-ikon">${ikon}</span><span class="sv-ad">${esc(tr.dataset.rAd.replace(" (iki elle)", " · 2 el"))}</span><small>${esc(isabet)} · ${esc(hasar.split(' ')[0])}</small></button>`
        + (tr.dataset.rFirlat ? `<button type="button" class="sv-d" data-firlat="${esc(tr.dataset.rAd)}" title="${esc(tr.dataset.rAd + ' fırlat · ' + tr.dataset.rFirlat)}"><span class="sv-ikon">🤾</span><span class="sv-ad">${esc(tr.dataset.rAd.replace(" (iki elle)", " · 2 el"))}</span><small>fırlat</small></button>` : '');
    });
}
function svBuyuler(sayfa) {
  const gruplar = {};
  const gorulen = new Set();
  sayfa.querySelectorAll('[data-buyu-yap]').forEach(b => {
    const ad = b.dataset.buyuYap; if (gorulen.has(ad)) return;
    const li = b.closest('li'); const n = li && li.querySelector('.s-nokta');
    if (n && !n.classList.contains('dolu')) return; // hazırlanmamış
    gorulen.add(ad);
    const bb = (typeof BUYU_BUL !== 'undefined' && BUYU_BUL[ad]) || {};
    const sv = bb.seviye >= 0 ? bb.seviye : 1;
    (gruplar[sv] = gruplar[sv] || []).push(`<button type="button" class="sv-d sv-buyu${b.classList.contains('kons') ? ' aktif' : ''}" data-buyu-yap="${esc(ad)}" title="${esc(ad + ' · ' + (sv ? sv + '. seviye' : 'cantrip') + (bb.kons ? ' · konsantrasyon' : '') + (sv ? ' · tıkla: yuva seç ve yap' : ''))}"><span class="sv-ikon">${svBuyuIkon(ad)}</span><span class="sv-ad">${esc(ad)}</span><small>${sv ? sv + '. sv' : 'cantrip'}${bb.kons ? ' · K' : ''}</small></button>`);
  });
  return gruplar;
}
function svSinif(huner) {
  if (typeof ykPanelHTML !== 'function') return '';
  const t = document.createElement('template'); t.innerHTML = ykPanelHTML();
  const D = [...t.content.querySelectorAll(huner ? '.zp-huner > .zp-durumlar' : '.zp-yk:not(.zp-huner) > .zp-durumlar')]; if (!D.length) return '';
  D.forEach(d => d.querySelectorAll('.zp-yk-bos, .zp-yk-esya, [data-yk^="kullan:oe"]').forEach(x => x.remove())); // şarjlı eşyalar çubukta Eşyalar altında
  return D.map(d => d.innerHTML).join('');
}
function svEsyalar(sayfa) {
  /* fırlatılabilir silahlar saldırıların yanında zaten var */
  const silah = new Set([...sayfa.querySelectorAll('[data-firlat]')].map(b => trKucuk(b.dataset.firlat)));
  const guc = [...sayfa.querySelectorAll('.s-esya [data-yk]')].map(b => `<button type="button" class="sv-d"${svOzellikKopya(b)} title="${esc(b.title)}"><span class="sv-ikon">⚡</span><span class="sv-ad">${esc(b.dataset.ad)}</span><small>${esc(b.dataset.kalan)}</small></button>`);
  const ver = [...sayfa.querySelectorAll('[data-iksir-ver]')].map(b => `<button type="button" class="sv-d" data-fav="" data-iksir-ver="${b.dataset.iksirVer}" title="${esc(b.title)}"><span class="sv-ikon">🤝</span><span class="sv-ad">${esc((b.closest('li').querySelector('.s-esya-ad') || b).textContent.trim())}</span><small>içir</small></button>`);
  return guc.concat([...sayfa.querySelectorAll('[data-sarf]')].filter(b => { const x = (b.closest('li') || b).querySelector('.s-esya-ad'); return !x || !silah.has(trKucuk(satirAdet(x.textContent).ad)); }).map(b => {
    const ad = ((b.closest('li') || {}).querySelector ? b.closest('li').querySelector('.s-esya-ad') : null);
    const yazi = ad ? ad.textContent.trim() : 'Eşya';
    return `<button type="button" class="sv-d"${svOzellikKopya(b)} title="${esc(yazi + ' · ' + (b.title || 'kullan'))}"><span class="sv-ikon">${/İç/.test(b.textContent) ? '🧪' : /Fırlat/.test(b.textContent) ? '🤾' : /Oku/.test(b.textContent) ? '📖' : '🎒'}</span><span class="sv-ad">${esc(yazi.replace(/^📖 /, ''))}</span>${b.dataset.kalan ? `<small>${esc(b.dataset.kalan)}</small>` : ''}</button>`;
  }), ver);
}
const SV_EYLEM = [
  ['kacin', '🛡', 'Kaçın', 'Kaçınma (Dodge): sıradaki turuna kadar sana yapılan saldırılar dezavantajlı (görebildiğin saldıranlar), ÇEV kurtarmalarında avantaj'],
  ['geri', '↩', 'Geri çekil', 'Geri Çekilme (Disengage): bu tur hareketin fırsat saldırısına yol açmaz'],
  ['yardim', '🤝', 'Yardım', 'Yardım (Help): bir müttefikin sıradaki kontrolüne ya da 5 ft içindeki bir hedefe ilk saldırısına avantaj'],
  ['saklan', '👁', 'Saklan', 'Saklanma (Hide): Gizlilik kontrolü atılır'],
];
function svEylemTik(id) {
  const c = typeof tpBaglam === 'function' && tpBaglam(); if (!c) return;
  const E = SV_EYLEM.find(x => x[0] === id); if (!E) return;
  if (typeof ekoIzin === 'function' && !ekoIzin(c, 'e', E[2])) { ozPanel(); return; }
  const g = { ad: `${E[1]} ${E[2]}`, toplam: E[1], detay: esc(E[3].split(': ').slice(1).join(': ')) };
  if (id === 'saklan') {
    const s = hesapla(c.ch); const b = (s.beceri && s.beceri.stealth && s.beceri.stealth.bonus) || 0;
    const zm = kontrolModu(c, 'stealth'), d = ozD20(b, zm.mod, 'kontrol'); g.toplam = d.toplam; g.detay = esc(d.detay + zm.not) + ' · Gizlilik (DM, görenlerin Pasif Algısıyla karşılaştırır)';
    g.sinif = d.nat === 20 ? 'nat20' : d.nat === 1 ? 'nat1' : '';
  }
  if (id === 'kacin') { const o = c.ch.oyun = c.ch.oyun || {}; o.durumlar = [...new Set([...(Array.isArray(o.durumlar) ? o.durumlar : []), 'Kaçınıyor'])]; g.detay += esc(' · sıradaki turuna kadar sana saldırılar otomatik dezavantajlı'); c.kaydet(); }
  if (typeof ekoHarca === 'function') ekoHarca(c, 'e', E[2]);
  ozEkle(g);
  if (c.kayit) c.kayit(g.ad, g);
}

function svCpCubuk(can, kucuk) {
  if (!can || !can[1]) return '';
  const [hp, mx, gec] = can; const o = hp / mx;
  return `<span class="sv-cp${kucuk ? ' kucuk' : ''}${o <= 0.25 ? ' kritik' : o <= 0.5 ? ' yarim' : ''}" title="CP ${hp}/${mx}${gec ? ' +' + gec + ' geçici' : ''}"><i style="width:${Math.max(0, Math.min(100, o * 100))}%"></i><span>${hp}/${mx}${gec ? ' +' + gec : ''}</span></span>`;
}
function svEtiketler(L, n = 3) {
  L = L || []; if (!L.length) return '';
  return `<span class="sv-etiketler">${L.slice(0, n).map(d => `<span class="es-etiket" title="${esc((typeof DURUM_ACIKLAMA !== 'undefined' && DURUM_ACIKLAMA[d]) || d)}">${esc(d)}</span>`).join('')}${L.length > n ? `<span class="es-etiket" title="${esc(L.slice(n).join(', '))}">+${L.length - n}</span>` : ''}</span>`;
}
function svBasHarf(ad) { return esc(String(ad || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x.replace('(', '')[0] || '').join('').toLocaleUpperCase('tr-TR')); }
function svSiraCiz() {
  let el = document.getElementById('sv-sira');
  const I = typeof ES !== 'undefined' && ES.ini;
  const goster = svAcik() && document.body.classList.contains('onizleme') && I && Array.isArray(I.liste) && I.liste.length;
  if (!goster) { if (el) el.remove(); document.documentElement.style.setProperty('--sv-sira-h', '0px'); return; }
  if (!el) { el = document.createElement('div'); el.id = 'sv-sira'; const a = document.getElementById('onizleme-araclar'); (a || document.body.firstChild).after(el); }
  const benId = typeof ch !== 'undefined' && ch && ch.esId;
  const hed = typeof OZ !== 'undefined' ? OZ.hedefler : [];
  const kartlar = I.liste.map((x, i) => {
    const ben = x.esId && x.esId === benId; const hedefte = hed.includes(x.ad);
    const alt = x.can ? svCpCubuk([+x.can[0], +x.can[1]], true) : x.saglik ? `<small class="sv-saglik">${esc(x.saglik)}</small>` : '';
    return `<button type="button" class="sv-kart${i === I.sira ? ' sirada' : ''}${ben ? ' ben' : ''}${hedefte ? ' hedefte' : ''}${x.oyuncu ? ' oyuncu' : ' canavar'}" data-es="hedef" data-ad="${esc(x.ad)}" title="${esc(x.ad)}${x.deger != null ? ' · inisiyatif ' + x.deger : ''} · tıkla: hedef seç / bırak"><span class="sv-harf">${hedefte ? '🎯' : svBasHarf(x.ad)}</span>${x.deger != null ? `<span class="sv-ini">${+x.deger}</span>` : ''}<span class="sv-kart-ad">${ben ? 'Sen' : esc(x.ad)}</span>${alt}${svEtiketler(x.durumlar, 2)}</button>`;
  }).join('');
  const sira = I.liste[I.sira] || {}; const benim = sira.esId && sira.esId === benId;
  el.innerHTML = `<div class="sv-sira-bas${benim ? ' sende' : ''}"><b>${benim ? '🔔 Sıra sende' : '⚔ Sıra: ' + esc(sira.ad || '—')}</b><small>Tur ${+I.tur || 1}</small><small>Hedef için karta tıkla</small></div><div class="sv-sira-kartlar">${kartlar}</div>`;
  const s = el.querySelector('.sv-kart.sirada'); const k = el.querySelector('.sv-sira-kartlar');
  if (s && k) k.scrollLeft = Math.max(0, s.offsetLeft - k.offsetLeft - 40);
  document.documentElement.style.setProperty('--sv-sira-h', el.offsetHeight + 'px'); // büyük harita şeridin altından başlar
  svGrupYanKonum(); // şerit yeni çıktıysa grup kutusu altına insin
}
function svGrup(c, s) {
  if (typeof ES === 'undefined' || ES.durum !== 'acik' || !(ES.grup || []).length) return '';
  const o = c.ch.oyun || {}; const mx = s.hp || 0;
  const sirada = u => ((ES.ini || {}).liste || []).some(x => u.esId && x.esId ? x.esId === u.esId : x.ad === u.ad); // savaştaki kişinin canı ve durumu üstteki sırada zaten yazar
  return ES.grup.filter(u => !sirada(u)).map(u => {
    const ben = (u.esId && u.esId === c.ch.esId) || u.ad === c.ch.ad;
    const can = ben ? [o.hp === '' || o.hp == null ? mx : +o.hp, mx, +o.gecici || 0] : u.can;
    const dz = ben ? (o.durumlar || []) : u.durumlar;
    return `<div class="sv-uye${ben ? ' ben' : ''}" title="${esc(u.ad)}${ben ? ' (sen)' : u.bagli ? ' · bağlı' : ' · bağlı değil'}"><div class="sv-uye-ust"><span class="es-nokta ${ben || u.bagli ? 'yesil' : 'kirmizi'}"></span><b>${esc(u.ad)}</b></div>${svCpCubuk(can, true) || '<small>CP bilinmiyor</small>'}${svEtiketler(dz, 2)}</div>`;
  }).join('');
}
/* ---------- çubuğun düzeni: solda can halkası, ortada bölümler (Saldırı, Büyü, Yetenek, Eşya, Eylem, Favori), sağda tur düğmesi */
const SV_HTUR = [[/ateş/, '🔥'], [/soğuk/, '❄'], [/yıldırım|gök ?gür/, '⚡'], [/asit|zehir/, '🧪'], [/nekrotik/, '💀'], [/ışı/, '☀'], [/psişik/, '🧠'], [/güç/, '✨']], SV_OKUL = { Ab: '🛡', Co: '🌀', Di: '👁', En: '💫', Ev: '✨', Il: '🎭', Ne: '💀', Tr: '⚗' }, SV_BIKON = {};
/* büyünün simgesi: verdiği hasarın türü, iyileştirme ya da okulu */
function svBuyuIkon(ad) {
  if (SV_BIKON[ad]) return SV_BIKON[ad]; const bb = BUYU_BUL[ad] || {}, d = typeof BUYU_DETAY !== 'undefined' && BUYU_DETAY[ad], y = trKucuk(d ? [].concat(d).filter(x => typeof x === 'string').join(' ') : '');
  const cn = typeof CANTRIP_SALDIRI !== 'undefined' && CANTRIP_SALDIRI[ad], h = cn ? cn.tur : (/\d+d\d+[^.;:]{0,24}?(ateş|soğuk|yıldırım|gök ?gürültüsü|asit|zehir|nekrotik|ışı\S*|psişik|güç)/.exec(y) || [])[1];
  return (SV_BIKON[ad] = h ? (SV_HTUR.find(x => x[0].test(h)) || [0, '✨'])[1] : /iyileş|cp (kazan|geri)/.test(y) && bb.okul !== 'Ne' ? '💚' : SV_OKUL[String(bb.okul || '').slice(0, 2)] || '✨');
}
const SV_SILAH = [[/arbalet|yay/, '🏹'], [/tüfek|tabanca/, '💥'], [/sapan|üfleme|dart/, '🎯'], [/hançer|bıçak|meç|orak/, '🗡'], [/balta|teber|glaive/, '🪓'], [/çekiç|çekic|balyoz|gürz|topuz|kazma/, '🔨'], [/mızra|cirit|kargı/, '🔱'], [/asa(?![a-zçğıöşü])|sopa/, '🪄'], [/silahsız|yumruk|pençe/, '👊']];
const svSilahIkon = (ad, yedek) => (SV_SILAH.find(x => x[0].test(trKucuk(ad))) || [0, yedek])[1];
/* aynı silahın türleri (iki elle, fırlatma, öbür el) tek düğmede; ⇄ ile geçilir */
function svSilahKaro(L) {
  const t = document.createElement('template'); t.innerHTML = L.join(''); const G = new Map(); SV.mod = SV.mod || {};
  [...t.content.querySelectorAll('button')].forEach(b => {
    const f = b.dataset.firlat, ad = f !== undefined ? f : b.dataset.rAd || '', k = ad.replace(/ \((iki elle|bonus)\)$|: .*$/, ''), ek = ad.slice(k.length), ik = b.querySelector('.sv-ikon');
    if (/⚔|🏹/.test(ik.textContent)) ik.textContent = svSilahIkon(k, ik.textContent);
    const el = /iki elle/.test(ek) ? 'İki el' : /ikinci el/.test(ek) ? 'Öbür el' : ek ? (/^: /.test(ek) ? ek.slice(2).replace(' (bonus)', '') : 'Bonus') : '';
    if (!G.has(k)) G.set(k, []); G.get(k).push([f !== undefined ? (el ? el + ', fırlat' : 'Fırlat') : el, b]);
  });
  return [...G].map(([k, V]) => {
    if (V.length === 1) return V[0][1].outerHTML; const iki = V.some(v => v[0] === 'İki el'); let i = SV.mod[k] || 0; if (i >= V.length) i = SV.mod[k] = 0;
    return `<span class="sv-cift" data-k="${esc(k)}">${V.map(([ad, b], j) => { b.hidden = j !== i; b.dataset.svMod = ad || (iki ? 'Tek el' : 'Vur'); return b.outerHTML; }).join('')}<button type="button" class="sv-gec" data-sv-gec title="${esc(k)}: ${esc(V.map(v => v[0] || (iki ? 'Tek el' : 'Vur')).join(' / '))}">${esc(V[i][0] || (iki ? 'Tek el' : 'Vur'))} ⇄</button></span>`;
  }).join('');
}
const SV_YIKON = [[/geri çekil/, '↩'], [/atılma|koş|adım|sıçra/, '🏃'], [/iyileş|şifa|bütünlü|soluk|metaboliz|onar/, '💚'], [/ilham/, '🎵'], [/yere düş|tökez/, '⬇'], [/(^| )it($|me| )|15 ft/, '👐'], [/tepkisiz|sersem|şaşırt|dengesiz/, '💫'], [/yağmur|yumruk|darbe/, '👊'], [/savun|koru|siper|zırh|kalkan|direnç/, '🛡'], [/rüzgâr|uç|kanat/, '🪶'], [/saldır|vuruş|biç|cezala|smite|hücum/, '⚔'], [/atış|nişan|ok(?![a-zçğıöşü])/, '🎯'], [/kork|gözdağı|tehdit/, '👻'], [/ölümsüz|gölge|karanlık|lanet/, '🌙'], [/ışık|güneş|kutsal|ilahi|tanrı/, '☀'], [/alev|ateş/, '🔥'], [/yuva|büyü|toparlan/, '📖'], [/biçim|dönüş/, '🐾'], [/zihin|psi|telepat/, '🧠'], [/hızlan|atılım|çabuk/, '⚡'], [/şans/, '🍀'], [/kaç/, '💨']];
/* sınıf ve hüner düğmeleri de öbürleri gibi: simge, ad, kalan */
function svKaro(html) {
  const t = document.createElement('template'); t.innerHTML = html;
  t.content.querySelectorAll('button.zp-chip').forEach(b => {
    const k = b.querySelector('small'), kal = k ? k.textContent : ''; if (k) k.remove(); const y = b.textContent.replace(/\s+/g, ' ').trim(), m = /^((?:\p{Extended_Pictographic}|[\u2190-\u2bff])\uFE0F?)\s*/u.exec(y);
    b.className = b.className.replace('zp-chip', 'sv-d'); b.innerHTML = `<span class="sv-ikon">${m ? m[1] : (SV_YIKON.find(x => x[0].test(trKucuk(y))) || [0, '⭐'])[1]}</span><span class="sv-ad">${esc(m ? y.slice(m[0].length) : y)}</span>${kal ? `<small>${esc(kal)}</small>` : ''}`;
  }); return t.innerHTML;
}
/* bölümler: { id, ad, ic, bos } ve büyünün seviye düğmeleri */
function svBolumler(c, s, B) {
  const Y = typeof ozYuvalar === 'function' ? ozYuvalar(c.ch, s, 1) : [], yv = {}, pakt = Y.filter(y => /Pakt/.test(y.ad));
  Y.filter(y => !pakt.includes(y)).forEach(y => { const e = yv[y.seviye] = yv[y.seviye] || { max: 0, kul: 0 }; e.max += y.max; e.kul += y.kul; });
  const nokta = (max, kul) => `<span class="sv-yuva">${Array.from({ length: max }, (_, i) => `<i class="${i < max - kul ? 'dolu' : ''}"></i>`).join('')}</span>`;
  /* kurtarma zarlı cantriplerin saldırı satırı Cantrip bölümünde durur */
  const kok = b => (/data-r-ad="([^"]*)"/.exec(b) || ['', ''])[1].replace(/&#39;/g, "'").replace(/ \(.*\)$/, ''), cSat = b => !/data-r-sald="(melee|ranged)"/.test(b) && (BUYU_BUL[kok(b)] || {}).seviye === 0;
  const sald = B.sald.filter(b => !cSat(b)), ek = B.sald.filter(b => cSat(b) && !(B.bg[0] || []).some(x => x.includes(/data-r-ad="[^"]*"/.exec(b)[0].replace('data-r-ad', 'data-buyu-yap'))));
  const SV_ = []; for (let i = 0; i <= 9; i++) {
    const L = (B.bg[i] || []).concat(i ? [] : ek), y = i && yv[i]; if (!L.length && !y) continue; const kal = y ? y.max - y.kul : 0;
    const ic = L.join('').replace(/<small>(?:\d\. sv|cantrip)(?: · (K))?<\/small>/g, (_, k) => (k ? '<small>konsantr.</small>' : ''));
    SV_.push({ i: String(i), ad: i ? i + '. sv' : 'Cantrip', alt: y ? nokta(y.max, y.kul) : '', ic: ic || '<p>Bu seviyede hazır büyün yok. Alt seviye bir büyüyü yaparken bu yuvayı seçebilirsin.</p>', t: i ? `${i}. seviye büyüler${y ? ` · ${kal}/${y.max} yuva kaldı` : ''}` : 'Cantripler · yuva harcamaz', c: (y && !kal ? ' bitti' : '') + (L.some(x => /sv-buyu aktif/.test(x)) ? ' aktif' : '') });
  }
  if (!SV_.some(x => x.i === SV.sv)) SV.sv = SV_.length ? SV_[0].i : '';
  const grup = (ad, ic, ek2 = '') => (ic ? `<section class="sv-grup"${ek2}><div class="sv-baslik">${ad}</div>${ic}</section>` : '');
  const M = [{ id: 'saldiri', ad: '⚔ Saldırı', ic: grup('Saldırılar', svSilahKaro(sald)) }, { id: 'buyu', ad: '✨ Büyü', ic: SV_.map(x => grup(x.t, x.ic, ` data-sv="${x.i}"${x.i === SV.sv ? '' : ' hidden'}`)).join('') },
    { id: 'yetenek', ad: '⭐ Yetenek', ic: grup('Sınıf yetenekleri', svKaro(B.sinif)) + grup('Hünerler', svKaro(B.huner)) }, { id: 'esya', ad: '🎒 Eşya', ic: grup('Eşyalar', B.esya) }, { id: 'eylem', ad: '🏃 Eylem', ic: grup('Eylemler', B.eylem) }].filter(m => m.ic);
  if (SV.sek !== 'fav' && !M.some(m => m.id === SV.sek)) SV.sek = M[0].id;
  const sek = m => `<button type="button" class="sv-sek" data-sv-sek="${m.id}" aria-pressed="${m.id === SV.sek}">${m.ad}</button>`;
  return { sek: M.map(sek).join('') + sek({ id: 'fav', ad: '★ Favori' }) + (SV_.length ? `<span class="sv-svler">${SV_.map(x => `<button type="button" class="sv-sv${x.c}" data-sv-sv="${x.i}" aria-pressed="${x.i === SV.sv}" title="${esc(x.t)}">${x.ad}${x.alt}</button>`).join('')}${pakt.map(y => `<span class="sv-pakt" title="${esc(y.ad)}: ${y.max - y.kul}/${y.max} kaldı">Pakt ${y.seviye}. sv ${nokta(y.max, y.kul)}</span>`).join('')}</span>` : ''),
    ic: M.map(m => `<div class="sv-bolum" data-m="${m.id}"${m.id === SV.sek ? '' : ' hidden'}>${m.ic}</div>`).join('') };
}
const svBarBoy = () => { const b = document.getElementById('savas-bar'); if (b) document.documentElement.style.setProperty('--sv-bar-h', b.offsetHeight + 'px'); svGrupYanKonum(); };
/* bölüm ya da büyü seviyesi değişir; çubuk yeniden çizilmez */
function svSekAc(k, sv) {
  const bar = document.getElementById('savas-bar'); if (!bar) return; if (sv !== undefined) SV.sv = sv; if (k !== SV.sek && SV.duzen) { SV.duzen = false; SV.sek = k; svCiz(); return; } SV.sek = k; bar.dataset.sek = k;
  bar.querySelectorAll('[data-sv-sek]').forEach(b => b.setAttribute('aria-pressed', b.dataset.svSek === k)); bar.querySelectorAll('.sv-bolum').forEach(m => { m.hidden = m.dataset.m !== k; });
  bar.querySelectorAll('[data-sv-sv]').forEach(b => b.setAttribute('aria-pressed', b.dataset.svSv === SV.sv)); bar.querySelectorAll('.sv-grup[data-sv]').forEach(m => { m.hidden = m.dataset.sv !== SV.sv; });
  const g = bar.querySelector('.sv-gruplar'); if (g) g.scrollTop = 0; svBarBoy();
}
function svGec(b) {
  const w = b.closest('.sv-cift'), L = [...w.querySelectorAll('.sv-d')], i = (L.findIndex(x => !x.hidden) + 1) % L.length; SV.mod[w.dataset.k] = i;
  L.forEach((x, j) => { x.hidden = j !== i; }); b.textContent = L[i].dataset.svMod + ' ⇄'; svBilgi(L[i]);
}
/* çubuğun üstündeki satır: üstüne gelinen düğmenin ne yaptığı, neyi harcadığı ve seçili hedef */
function svBilgi(b) {
  const e = document.querySelector('#savas-bar .sv-bilgi'); if (!e) return; const H = typeof OZ !== 'undefined' && OZ.hedefler.length ? '🎯 ' + OZ.hedefler.join(', ') : '';
  const y = b ? (b._t || b.title || b.textContent).trim() : '', t = b && { e: 'Eylem harcar', saldiri: 'Eylem harcar', b: 'Bonus eylem harcar', t: 'Tepki harcar' }[b.dataset.svTur];
  e.innerHTML = b ? `<span>${esc(y)}</span>${t ? `<b data-sv-tur="${b.dataset.svTur}">${t}</b>` : ''}${H ? `<b>${esc(H)}</b>` : ''}` : H ? `<b>${esc(H)}</b>` : ''; e.hidden = !e.innerHTML; const sr = document.getElementById('es-serit'); e.style.left = sr && sr.offsetWidth ? sr.offsetWidth + 8 + 'px' : '';
}
['mouseover', 'focusin'].forEach(o => document.addEventListener(o, e => {
  const b = e.target.closest && e.target.closest('#savas-bar .sv-gruplar .sv-d'); if (b === SV.ust && (!b || b.isConnected)) return; const u = SV.ust; SV.ust = b; if (u && u._t) { u.title = u._t; u._t = ''; }
  if (!b && !u) return; if (b && o === 'mouseover') { b._t = b.title; b.title = ''; } svBilgi(b);
}));
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('#savas-bar :is([data-sv-sek], [data-sv-sv], [data-sv-gec])'); if (!t) return;
  if (t.dataset.svSek) svSekAc(t.dataset.svSek); else if (t.dataset.svSv) svSekAc('buyu', t.dataset.svSv); else svGec(t);
});
/* ---------- eylem / bonus / tepki: hangi düğme neyi harcar, hakkı bitenler soluk, üstteki kutuya basınca o türün listesi */
const SV_YK = {
  b: 'ofke:ofke ilham:ilham ikinci:ikinci ki:ki:yagmur ki:ki:sabir ki:ki:ruzgar ki:ki:sabirB ki:ki:ruzgarB kullan:savasrahibi kullan:gozkorkut kullan:tanrisavas kullan:cosku kullan:hasmet kullan:kirilmaz kullan:ayadim kullan:dusmantani kullan:psisicrama kullan:gucsiper kullan:butunluk kullan:yemin20 kullan:isaret kullan:pece kullan:puslugezgin kullan:efsun kullan:duzentrans kullan:kanat kullan:periadim kullan:sifaliisik kullan:durugoru sc:golge sc:savasBuyu sc:kurnaz:atil sc:kurnaz:geri sc:kurnaz:saklan',
  e: 'mudahale:mudahale kullan:mudahale24 kullan:isiktac kullan:yucemerhamet kullan:yorulmaz kullan:psipece kullan:cokus kullan:suvari kullan:sezgi kullan:arinma sc:yaylim',
  t: 'kullan:parlama kullan:firtina kullan:alamet24 kullan:gorkemli kullan:buyuhirsiz kullan:denge kullan:buyuleyen kullan:benlik sc:dusus',
};
Object.keys(SV_YK).forEach(k => { SV_YK[k] = new Set(SV_YK[k].split(' ')); });
/* 'saldiri' | 'e' | 'b' | 't' | '' (tur hakkı harcamaz) */
function svTur(b, c, s) {
  const d = b.dataset;
  if (d.svEylem || d.eko === 'atil') return 'e';
  if (d.buyuYap) return ekoBuyuTur(d.buyuYap) || '';
  if (d.firlat !== undefined) return /\(bonus\)/.test(d.firlat) ? 'b' : 'saldiri';
  if (d.rAd) return /\(bonus\)/.test(d.rAd) ? 'b' : /^(melee|ranged)$/.test(d.rSald || '') ? 'saldiri' : 'e';
  if (d.iksirVer !== undefined) return s.k24 ? 'b' : 'e';
  if (d.sarf !== undefined) return iyilesmeIksiri(b.querySelector('.sv-ad') ? satirAdet(b.querySelector('.sv-ad').textContent).ad : '') || (b.querySelector('.sv-ad') && ozTur(b.querySelector('.sv-ad').textContent) === 'iksir') ? (s.k24 ? 'b' : 'e') : /🤾/.test(b.textContent) ? (s.k24 ? 'saldiri' : 'e') : '';
  if (!d.yk) return '';
  const [a, id, alt] = d.yk.split(':');
  if (a === 'el') return s.k24 ? 'b' : 'e';
  if (a === 'nefes') return s.k24 ? 'saldiri' : 'e';
  if (a === 'manevra') return (alt && MANEVRALAR[alt] && MANEVRALAR[alt].eko) || '';
  if (a === 'kullan') { const r = (s.kaynaklar || []).find(x => x.id === id) || {}; if (r.eko || r.buyu) return r.eko || ekoBuyuTur(r.buyu) || ''; }
  if (id === 'dis') { const D = SC_DISIPLIN[alt] || {}; return D.buyu ? ekoBuyuTur(D.buyu) || '' : D.eko || ''; }
  if (id === 'kanal') { const x = kanalSecenek(s).find(k => k.id === alt); return (x && x.eko) || ''; }
  for (const k of ['b', 'e', 't']) if (SV_YK[k].has(d.yk)) return k;
  const m = /^(Bonus eylem|Eylem|Tepki)(?=[: ])/.exec(b.title || ''); return m ? { B: 'b', E: 'e', T: 't' }[m[1][0]] : /\(bonus\)/.test(b.textContent) ? 'b' : '';
}
/* eylem bitince bonus eylemle yapılabilen saldırılar: keşişin silahsız vuruşu, iki hafif silahı olanın öbür eli */
function svIkinciEl(c, s) {
  const E = ekoAl(c); if (!ekoZorunlu() || !ekoSiram(c) || (E.b || 0) > 0 || E.sk > 0 || E.serbest > 0 || (E.e || 0) < (E.eMax || 1)) return () => false;
  const hafif = SILAHLAR.filter(w => w.tur === 'melee' && w.ozl.includes('light')).map(w => trKucuk(w.ad)); let n = 0;
  ozEkipmanSatirlari(c.ch).forEach(x => { const y = satirAdet(x); if (hafif.includes(trKucuk(y.ad))) n += y.adet || 1; });
  const kesis = (s.sinifSv ? s.sinifSv('monk') : 0) > 0;
  return ad => (kesis && /^Silahsız/.test(ad)) || (n > 1 && hafif.includes(trKucuk(ad)));
}
function svTurIsle(c, s) {
  const bar = document.getElementById('savas-bar'), E = ekoAl(c), savas = typeof ES !== 'undefined' && ES.ini && (ES.ini.liste || []).length > 0, o = c.ch.oyun || {};
  const kal = { e: (E.e || 0) < (E.eMax || 1), b: (E.b || 0) < 1, t: (E.t || 0) < 1 }; kal.saldiri = kal.e || E.sk > 0 || E.serbest > 0;
  const YZ = { e: 'eylemini', saldiri: 'eylemini', b: 'bonus eylemini', t: 'tepkini' }, ikinci = svIkinciEl(c, s), yuvaVar = {};
  bar.querySelectorAll('.eko-k[data-eko]').forEach(b => { const k = b.dataset.eko; delete b.dataset.eko; b.dataset.svAc = 'tur-' + k; b.setAttribute('aria-expanded', SV.menu === 'tur-' + k); b.title = `${{ e: 'Eylemle', b: 'Bonus eylemle', t: 'Tepkiyle' }[k]} yapabileceklerini göster`; });
  bar.querySelectorAll('.sv-gruplar button').forEach(b => {
    if (b.dataset.svAc || b.dataset.svGec !== undefined || b.dataset.svFavDuzen !== undefined) return; const t = svTur(b, c, s); if (t) b.dataset.svTur = t; let n = '';
    if (t === 'saldiri' && ikinci(b.dataset.rAd || b.dataset.firlat || '')) b.dataset.svTur = 'b';
    else if (savas && t && !kal[t]) n = `bu tur ${YZ[t]} kullandın`;
    const ad = b.dataset.buyuYap, bb = ad && BUYU_BUL[ad];
    if (!n && bb && bb.seviye > 0) {
      const v = bb.seviye; if (!(v in yuvaVar)) yuvaVar[v] = ozYuvalar(c.ch, s, v).some(y => y.kul < y.max);
      if (!yuvaVar[v] && !(bb.ritual && !savas)) n = 'uygun yuvan kalmadı';
      else if (savas && E.yuva24) n = 'bu tur zaten bir yuva harcadın';
    }
    if (!n && bb && savas && !s.k24 && ((E.bonusBuyu && !(bb.seviye === 0 && t === 'e')) || (t === 'b' && E.digerBuyu))) n = 'bonus eylemle büyü yapılan tur yalnızca bir cantrip daha yapılır';
    if (n) { b.classList.add('sv-yok'); b.title += ' · ' + n; }
  });
  const soluk = (a, m) => { const L = m ? [...m.querySelectorAll('.sv-d')] : []; if (L.length && L.every(b => b.matches('.sv-yok'))) a.classList.add('sv-yok'); };
  bar.querySelectorAll('[data-sv-sek]').forEach(a => soluk(a, bar.querySelector(`.sv-bolum[data-m="${a.dataset.svSek}"]`))); bar.querySelectorAll('[data-sv-sv]').forEach(a => soluk(a, bar.querySelector(`.sv-grup[data-sv="${a.dataset.svSv}"]`)));
}
/* ---------- favoriler: oyuncunun seçtiği düğmelerin kopyası çubuğun Favori bölümünde durur (ch.favoriler: anahtar listesi) */
const SV_FAV_EN = 12;
function svFavAnahtar(b) {
  const d = b.dataset; if (d.svAc || d.svGec !== undefined || d.fav === '') return ''; if (d.eko === 'atil') return 'e:atil';
  return d.buyuYap ? 'b:' + d.buyuYap : d.yk ? 'y:' + d.yk : d.svEylem ? 'e:' + d.svEylem : d.firlat ? 'f:' + d.firlat : d.sarf !== undefined ? 'i:' + trKucuk(satirAdet((b.querySelector('.sv-ad') || b).textContent).ad) : d.rAd ? 's:' + d.rAd : '';
}
function svFavDegis(k) {
  const L = Array.isArray(ch.favoriler) ? ch.favoriler : [];
  if (!L.includes(k) && L.filter(x => !SV.favVar || SV.favVar.has(x)).length >= SV_FAV_EN) { esBildirimGoster(`Favorilere en çok ${SV_FAV_EN} şey eklenir. Önce birini çıkar.`); return; }
  const A = ch.favoriAd = Object.assign({}, ch.favoriAd); // düğmesi kaybolunca da adıyla gösterilir
  if (L.includes(k)) delete A[k]; else { const b = [...document.querySelectorAll('#savas-bar button[data-fav], .sv-fav-tel button[data-fav]')].find(x => x.dataset.fav === k); A[k] = b ? svFavAd(b) : k.slice(2); }
  ch.favoriler = L.includes(k) ? L.filter(x => x !== k) : [...L, k]; kaydet(); svCiz();
}
const svFavAd = b => (b.querySelector('.sv-ad') || b).textContent.replace(/\s+/g, ' ').replace(/^★ /, '').trim();
/* bitmiş iksir, hazırlıktan çıkmış büyü: yalnızca seçme modunda soluk görünür ki çıkarılabilsin; sınıra sayılmaz */
const svFavYok = (c, F, M, sinif) => F.filter(k => !M.has(k)).map(k => `<button type="button" class="${sinif} sv-fav-eski" data-fav="${esc(k)}" data-fav-kopya title="Şu an listende yok. Favorilerden çıkarmak için bas"><span class="sv-ad">${esc((c.ch.favoriAd || {})[k] || k.slice(2))}</span></button>`).join('');
/* alt barın olmadığı yerde (telefon, dar ekran) favoriler zar panelinin başında durur */
window.matchMedia('(min-width: 1200px)').addEventListener('change', () => svFavTel());
function svFavTel(p) {
  p = p || document.getElementById('zar-panel'); if (!p || typeof dm !== 'undefined') return; const eski = p.querySelector('.sv-fav-tel');
  const c = !(svAcik() && svGenis()) && document.body.classList.contains('onizleme') && typeof tpBaglam === 'function' && tpBaglam(), sayfa = document.getElementById('sayfa');
  if (!c || !sayfa) { if (eski) eski.remove(); return; }
  const F = Array.isArray(c.ch.favoriler) ? c.ch.favoriler : [], M = new Map(), t = document.createElement('div');
  const gr = svKaynak(c, hesapla(c.ch), sayfa).filter(g => g[1]).map(([ad, h]) => {
    t.innerHTML = h; const L = [...t.querySelectorAll('button')].map(b => {
      const k = svFavAnahtar(b); if (!k || M.has(k)) return ''; const ik = b.querySelector('.sv-ikon'), a = svFavAd(b);
      const x = document.createElement('button'); [...b.attributes].forEach(z => { if (z.name.startsWith('data-') || z.name === 'title') x.setAttribute(z.name, z.value); });
      x.type = 'button'; x.className = 'zp-chip' + (F.includes(k) ? ' sv-favli' : ''); x.dataset.fav = k; if (b.disabled) x.disabled = true; x.innerHTML = `${ik ? `<span>${ik.innerHTML}</span> ` : ''}<span class="sv-ad">${esc(a)}</span>`; M.set(k, x.outerHTML); return x.outerHTML;
    }).join(''); return L ? `<span class="zp-yk-grup">${ad}</span>${L}` : '';
  }).join('');
  SV.favVar = new Set(M.keys()); const var_ = F.filter(k => M.has(k));
  const s = document.createElement('div'); s.className = 'sv-fav-tel' + (SV.duzen ? ' sv-duzen' : '');
  s.innerHTML = `<span class="zp-yk-grup">★ Favoriler</span>${SV.duzen ? '' : var_.map(k => M.get(k)).join('')}<button type="button" class="zp-chip sv-fav-duzen" data-sv-fav-duzen aria-pressed="${!!SV.duzen}">${SV.duzen ? '✓ Bitti' : var_.length ? '☆ Düzenle' : '☆ Favori ekle'}</button>${SV.duzen ? '<small class="sv-fav-not">Eklemek ya da çıkarmak için bas.</small>' + svFavYok(c, F, M, 'zp-chip') + gr : ''}`;
  if (eski) eski.replaceWith(s); else { const h = p.querySelector(':scope > .oz-hedefler') || p.querySelector(':scope > .zp-bas'); if (h) h.after(s); else p.prepend(s); }
}
/* düğmenin durduğu bölümün adı: "Cantrip", "2. seviye", "Sınıf yetenekleri"… */
function svGrupAdi(b) {
  const bas = (b.closest('.sv-menu, .sv-grup') || b).querySelector('.sv-baslik'), bb = b.dataset.buyuYap && BUYU_BUL[b.dataset.buyuYap];
  return bb ? (bb.seviye ? bb.seviye + '. seviye' : 'Cantrip') : bas ? bas.textContent.replace(/^[^\p{L}]+/u, '').split(' · ')[0].replace('Cantripler', 'Cantrip') : 'Saldırılar';
}
/* Favori bölümü: seçilenlerin kopyası; ekleme ve çıkarma da oradadır */
function svFavIsle(c) {
  const g = document.querySelector('#savas-bar .sv-gruplar'); if (!g) return; const F = Array.isArray(c.ch.favoriler) ? c.ch.favoriler : [], M = new Map(), G = new Map();
  g.querySelectorAll('button').forEach(b => {
    const k = svFavAnahtar(b); if (!k) return; b.dataset.fav = k; if (M.has(k)) return; M.set(k, b);
    const a = svGrupAdi(b); if (!G.has(a)) G.set(a, []); G.get(a).push(k);
  });
  SV.favVar = new Set(M.keys());
  const kopya = k => { const y = M.get(k).cloneNode(true); y.dataset.favKopya = ''; y.hidden = false; delete y.dataset.svMod; if (F.includes(k)) y.classList.add('sv-favli'); return y.outerHTML; };
  const var_ = F.filter(k => M.has(k)), m = document.createElement('div');
  m.className = 'sv-bolum sv-favmenu' + (SV.duzen ? ' sv-duzen' : ''); m.dataset.m = 'fav'; m.hidden = SV.sek !== 'fav';
  const dz = `<button type="button" class="sv-d sv-fav-duzen" data-sv-fav-duzen aria-pressed="${!!SV.duzen}"><span class="sv-ikon">${SV.duzen ? '✓' : '☆'}</span><span class="sv-ad">${SV.duzen ? 'Bitti' : F.length ? 'Düzenle' : 'Favori ekle'}</span></button>`;
  m.innerHTML = SV.duzen ? `<div class="sv-fav-bas">${dz}<small>Favorilerini seç · ${var_.length}/${SV_FAV_EN}</small>${svFavYok(c, F, M, 'sv-d')}</div>` + [...G].map(([a, L]) => `<span class="zp-yk-grup">${esc(a)}</span>${L.map(kopya).join('')}`).join('')
    : `${var_.map(kopya).join('') || '<p>Sık kullandığın saldırı, büyü, yetenek ve eşyaları buraya ekleyebilirsin. Herhangi bir düğmeye sağ tıklamak da ekler.</p>'}${dz}`;
  g.appendChild(m);
}
window.addEventListener('click', e => {
  const t = e.target; if (!t.closest || !t.closest('#savas-bar, .sv-fav-tel')) return;
  if (t.closest('[data-sv-fav-duzen]')) { e.preventDefault(); e.stopImmediatePropagation(); SV.duzen = !SV.duzen; svCiz(); return; }
  if (!SV.duzen) return; const b = t.closest('.sv-favmenu button, .sv-fav-tel button'); if (!b) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (b.dataset.fav) svFavDegis(b.dataset.fav); else esBildirimGoster('Bu düğme favorilere eklenemez.');
}, true);
window.addEventListener('contextmenu', e => { const b = e.target.closest && e.target.closest('#savas-bar button[data-fav], .sv-fav-tel button[data-fav]'); if (!b || !b.dataset.fav) return; e.preventDefault(); const var_ = (ch.favoriler || []).includes(b.dataset.fav); svFavDegis(b.dataset.fav); if (var_ !== (ch.favoriler || []).includes(b.dataset.fav)) esBildirimGoster(var_ ? '☆ Favorilerden çıkarıldı' : '★ Favorilere eklendi'); }, true);
/* üstteki Eylem / Bonus / Tepki kutusunun listesi: çubuktaki düğmelerin o türden olanları */
function svTurMenu() {
  const bar = document.getElementById('savas-bar'); if (!bar) return; bar.querySelectorAll('.sv-menu[data-m^="tur-"]').forEach(x => x.remove());
  const k = (/^tur-([ebt])$/.exec(SV.menu || '') || [])[1], c = k && tpBaglam(); if (!c) return;
  const E = ekoAl(c), G = new Map(); let n = 0;
  bar.querySelectorAll('.sv-gruplar button[data-sv-tur]:not([data-fav-kopya])').forEach(b => {
    const t = b.dataset.svTur; if (t !== k && !(t === 'saldiri' && k === 'e')) return;
    const g = svGrupAdi(b), bb = b.dataset.buyuYap && BUYU_BUL[b.dataset.buyuYap];
    if (!G.has(g)) G.set(g, []); const y = b.cloneNode(true); y.hidden = false; if (bb) y.querySelectorAll('small').forEach(x => x.remove()); G.get(g).push(y.outerHTML); n++;
  });
  const bitti = k === 'e' ? (E.e || 0) >= (E.eMax || 1) : (E[k] || 0) >= 1, ad = { e: 'Eylem', b: 'Bonus eylem', t: 'Tepki' }[k];
  const p = document.createElement('div'); p.className = 'sv-menu sv-turler'; p.dataset.m = SV.menu; p.setAttribute('role', 'group'); p.setAttribute('aria-label', ad);
  const bos = k === 't' ? 'Tepki düğmen yok. Fırsat saldırısı gibi tepkiler, sırası gelince ekrana kart olarak çıkar.' : `${ad}le yapabileceğin bir düğmen yok.`;
  p.innerHTML = `<div class="sv-baslik">${{ e: 'Eylemle', b: 'Bonus eylemle', t: 'Tepkiyle' }[k]} yapabileceklerin${bitti ? ' · bu tur kullandın' : ''}</div><div class="sv-menu-ic">${n ? [...G].map(([g, L]) => `<span class="zp-yk-grup">${esc(g)}</span>${L.join('')}`).join('') : `<p>${bos}</p>`}</div>
    <div class="sv-tur-alt">${bitti ? '' : `<button type="button" class="eko-mini" data-eko="${k}" title="Listede olmayan bir şey yaptıysan">Elle harca</button>`}${(E[k] || 0) > 0 && !ekoZorunlu() ? `<button type="button" class="eko-mini" data-eko-geri="${k}">Geri al</button>` : ''}</div>`;
  bar.appendChild(p);
}
function svMenuKonum() {
  const bar = document.getElementById('savas-bar'), m = bar && bar.querySelector('.sv-menu:not([hidden])'), b = m && bar.querySelector(`[data-sv-ac="${m.dataset.m}"]`); if (!b) return;
  const R = bar.getBoundingClientRect(), o = R.width / (bar.offsetWidth || 1) || 1, r = b.getBoundingClientRect();
  m.style.maxWidth = Math.min(760, R.width / o) + 'px'; m.style.bottom = (innerHeight - R.top) / o + 8 + 'px'; m.style.maxHeight = Math.max(120, R.top / o - 70) + 'px';
  m.style.left = Math.max(R.left, Math.min(r.left + r.width / 2 - m.offsetWidth * o / 2, R.right - m.offsetWidth * o)) / o + 'px';
}
function svMenuAc(id) {
  const bar = document.getElementById('savas-bar'); if (!bar) return; SV.menu = id;
  svTurMenu();
  bar.querySelectorAll('.sv-menu').forEach(m => { m.hidden = m.dataset.m !== id; }); bar.querySelectorAll('[data-sv-ac]').forEach(b => b.setAttribute('aria-expanded', b.dataset.svAc === id));
  svMenuKonum();
}
/* aranan düğme kapalı bir bölümdeyse onu açan düğme: bölüm, büyü seviyesi ya da ⇄ (öğretici işaret ederken) */
function svAcan(q) {
  const e = document.querySelector('#savas-bar .sv-bolum:not([data-m="fav"]) ' + q), bar = document.getElementById('savas-bar'); if (!e) return null; const m = e.closest('.sv-bolum'), v = e.closest('.sv-grup[data-sv]');
  return m.hidden ? bar.querySelector(`[data-sv-sek="${m.dataset.m}"]`) : v && v.hidden ? bar.querySelector(`[data-sv-sv="${v.dataset.sv}"]`) : e.hidden ? e.parentNode.querySelector('[data-sv-gec]') : null;
}
window.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return; const a = t.closest('[data-sv-ac]');
  if (a) { svMenuAc(SV.menu === a.dataset.svAc ? '' : a.dataset.svAc); return; }
  if (!SV.menu) return; const m = t.closest('.sv-menu');
  if (!m || t.closest('button')) setTimeout(() => svMenuAc(''), 0);
}, true);
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !SV.menu || (typeof HR !== 'undefined' && HR.sablon) || !document.getElementById('modal').hidden) return; const b = document.querySelector(`#savas-bar [data-sv-ac="${SV.menu}"]`);
  e.stopPropagation(); svMenuAc(''); if (b) b.focus();
}, true);
window.addEventListener('resize', svMenuKonum);
const svEylemler = () => SV_EYLEM.map(([id, ikon, ad, t]) => `<button type="button" class="sv-d" data-sv-eylem="${id}" title="${esc(t)}"><span class="sv-ikon">${ikon}</span><span class="sv-ad">${esc(ad)}</span></button>`).concat('<button type="button" class="sv-d" data-eko="atil" title="Atıl (Dash): eylem harcar, hızın kadar ek hareket verir"><span class="sv-ikon">🏃</span><span class="sv-ad">Atıl</span></button>').join('');
function svKaynak(c, s, sayfa) {
  const bg = svBuyuler(sayfa);
  return [['⚔ Saldırılar', svSaldirilar(sayfa).join('')], ['🎯 Eylemler', svEylemler()], ...Object.keys(bg).sort((a, b) => a - b).map(sv => [+sv ? `✨ ${sv}. seviye` : '🪄 Cantripler', bg[sv].join('')]), ['⚡ Sınıf', svSinif()], ['🎖 Hünerler', svSinif(true)], ['🎒 Eşyalar', svEsyalar(sayfa).join('')]];
}
function svCiz() {
  SV.bekle = 0;
  let bar = document.getElementById('savas-bar');
  if (!svAcik() || !document.body.classList.contains('onizleme')) { if (bar) bar.innerHTML = ''; svFavTel(); svSiraCiz(); svHarita(); const g = document.getElementById('sv-grup-yan'); if (g) g.remove(); document.body.classList.remove('sv-grup-solda'); return; }
  const c = typeof tpBaglam === 'function' && tpBaglam(); const sayfa = document.getElementById('sayfa');
  if (!c || !sayfa) return;
  if (!bar) { bar = document.createElement('div'); bar.id = 'savas-bar'; document.body.appendChild(bar); }
  const s = hesapla(c.ch);
  const o = c.ch.oyun || {};
  const hpMax = s.hp || 0; const hp = o.hp === '' || o.hp == null ? hpMax : +o.hp;
  svGrupYan(svGrup(c, s));
  const saldL = svSaldirilar(sayfa), bg = svBuyuler(sayfa), B = svBolumler(c, s, { sald: saldL, bg, eylem: svEylemler(), sinif: svSinif(), huner: svSinif(true), esya: svEsyalar(sayfa).join('') });
  if (!/^tur-/.test(SV.menu || '')) SV.menu = '';
  const mk = bar.querySelector('.sv-menu:not([hidden])'), my = mk ? mk.scrollTop : 0, kay = bar.querySelector('.sv-gruplar'), ky = kay ? kay.scrollTop : 0;
  const o1 = hpMax ? Math.max(0, Math.min(100, hp / hpMax * 100)) : 0, tur = document.createElement('div'); tur.innerHTML = typeof ekoPanelHTML === 'function' ? ekoPanelHTML() : '';
  /* tur kutusundan çıkanlar: Atıl "Eylem" bölümünde, turu bitiren ya da yenileyen düğme sağda */
  const al = q => { const x = tur.querySelector(q); if (x) x.remove(); return x; }; al('[data-eko="atil"]'); al('.eko-yeni'); const bitir = al('[data-eko="bitir"]'), siram = !!tur.querySelector('.siram');
  const ust = tur.querySelector('.eko-ust'); if (ust && !siram) { const b = ust.querySelector('b'); if (b) b.remove(); ust.querySelectorAll('small').forEach(x => { if (/^· Ek/.test(x.textContent)) x.remove(); }); if (!ust.textContent.trim()) ust.remove(); }
  const I = typeof ES !== 'undefined' && ES.ini && Array.isArray(ES.ini.liste) ? ES.ini : null, sira = I && I.liste[I.sira], bekle = !bitir && !siram && sira && typeof ekoZorunlu === 'function' && ekoZorunlu();
  const son = bitir ? `<button type="button" class="sv-son bitir" data-eko="bitir" title="${esc(bitir.title)}"><i>✔</i>Sıramı bitir</button>` : bekle ? `<div class="sv-son bekle"><i>⏳</i><small>Sırada</small>${esc(sira.ad || '?')}</div>` : '<button type="button" class="sv-son" data-eko="yeni" title="Yeni tur: eylem, bonus, tepki ve hareket yenilenir"><i>↺</i>Yeni tur</button>';
  bar.dataset.sek = SV.sek;
  bar.innerHTML = `<div class="sv-bilgi" hidden></div>
    <div class="sv-kim${hp <= hpMax / 4 ? ' kritik' : hp <= hpMax / 2 ? ' yarim' : ''}" title="${esc(c.ch.ad || 'Karakter')} · CP ${hp}/${hpMax} · ZS ${s.zs ?? s.ac ?? '?'} · Hız ${s.hiz || 0} ft"><span class="sv-halka" style="--o:${o1}%">${portreHTML(c.ch)}</span><b>${hp}<small> / ${hpMax}</small></b>${+o.gecici ? `<em>+${+o.gecici} geçici</em>` : ''}<small>🛡 ZS ${s.zs ?? s.ac ?? '?'}</small></div>
    <div class="sv-orta"><div class="sv-sekler" role="group" aria-label="Çubuğun bölümleri">${B.sek}</div><div class="sv-gruplar">${B.ic}</div>${tur.innerHTML}</div>
    ${son}`;
  svFavIsle(c); svFavTel(); svTurIsle(c, s); svTurMenu(); SV.ust = null; svBilgi();
  const yeni = bar.querySelector('.sv-gruplar'); if (yeni) yeni.scrollTop = ky;
  svMenuKonum(); if (my) { const y = bar.querySelector('.sv-menu:not([hidden])'); if (y) y.scrollTop = my; }
  document.documentElement.style.setProperty('--sv-bar-h', bar.offsetHeight + 'px');
  svSiraCiz(); svGrupYanKonum(); svHarita();
}
/* grup kartları: sayfanın solunda yer varsa sıra şeridinin altına, yoksa alt panelde */
function svGrupYan(html) {
  let el = document.getElementById('sv-grup-yan');
  const yer = window.matchMedia('(min-width: 1200px)').matches;
  document.body.classList.toggle('sv-grup-solda', !!(html && svAcik() && yer));
  if (!html || !svAcik() || !yer) { if (el) el.remove(); return false; }
  if (!el) { el = document.createElement('div'); el.id = 'sv-grup-yan'; document.body.appendChild(el); }
  el.innerHTML = `<div class="sv-baslik">👥 Grup</div><div class="sv-grup-yan-liste">${html}</div>`;
  svGrupYanKonum();
  return true;
}
function svGrupYanKonum() {
  const el = document.getElementById('sv-grup-yan'); if (!el) return;
  const s = document.getElementById('sv-sira') || document.getElementById('onizleme-araclar'); const ust = s ? Math.max(0, s.getBoundingClientRect().bottom) : 0;
  const o = el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1, bar = document.getElementById('savas-bar'), b = bar && bar.offsetHeight ? bar.getBoundingClientRect().top : innerHeight;
  el.style.top = (ust / o + 10) + 'px'; el.style.maxHeight = Math.max(60, (b - ust) / o - 20) + 'px'; // alt çubuğun altına girmesin
}
window.addEventListener('scroll', svGrupYanKonum, { passive: true });
window.addEventListener('resize', () => { if (typeof svPlanla === 'function') svPlanla(); });
function svPlanla() { if (!svAcik() || SV.bekle) return; SV.bekle = requestAnimationFrame(svCiz); }
function svAyarla(acik) {
  document.body.classList.toggle('savas', acik);
  if (acik) svCiz(); else { const b = document.getElementById('savas-bar'); if (b) b.innerHTML = ''; svSiraCiz(); const g = document.getElementById('sv-grup-yan'); if (g) g.remove(); document.body.classList.remove('sv-grup-solda'); }
  svHarita();
}

/* ---------- mini harita: DM haritayı paylaşınca sağ üstte durur, tıklayınca büyür */
function svGenis() { return window.matchMedia('(min-width: 1200px)').matches; }
function svHaritaOlmali() { return svAcik() && svGenis() && document.body.classList.contains('onizleme') && typeof ES !== 'undefined' && !!ES.harita; }
function svHaritaBoyut(mini) {
  const p = document.getElementById('hr-oy'); if (!p) return;
  mini = !!mini && svHaritaOlmali();
  p.classList.toggle('mini', mini);
  document.body.classList.toggle('sv-harita-mini', mini && !p.hidden);
  if (!p.querySelector('.sv-harita-buyut')) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sv-harita-buyut'; b.title = 'Haritayı büyüt'; b.setAttribute('aria-label', 'Haritayı büyüt');
    b.innerHTML = '<span>⤢ Büyüt</span>';
    b.addEventListener('click', e => { e.stopPropagation(); svHaritaBoyut(false); });
    const yer = p.querySelector('.hr-oy-yer'); if (yer) yer.appendChild(b);
  }
  const k = p.querySelector('[data-hroy="kapat"]'); if (k) k.textContent = svHaritaOlmali() ? '▾ Küçült' : 'Kapat ×';
  if (typeof HR !== 'undefined' && HR.oyKok) { HR.oyKok._g = null; requestAnimationFrame(() => { if (typeof hrOyYenile === 'function') hrOyYenile(); }); }
}
function svHarita() {
  const p = document.getElementById('hr-oy');
  if (!svHaritaOlmali()) {
    if (p && p.classList.contains('mini')) { p.classList.remove('mini'); if (typeof _svHrKapat === 'function') _svHrKapat(); }
    document.body.classList.remove('sv-harita-mini');
    return;
  }
  if (!p || p.hidden) { if (typeof _svHrAc === 'function') { _svHrAc(); svHaritaBoyut(true); } }
  else document.body.classList.toggle('sv-harita-mini', p.classList.contains('mini'));
}
let _svHrAc = null, _svHrKapat = null;
if (typeof hrOyAc === 'function' && typeof hrOyKapat === 'function') {
  _svHrAc = hrOyAc; _svHrKapat = hrOyKapat;
  // "🗺 Harita" düğmesi: büyük açar
  hrOyAc = function () { _svHrAc(); svHaritaBoyut(false); };
  // Kapat / Esc: savaş görünümünde haritayı kapatmak yerine küçültür
  hrOyKapat = function () {
    const p = document.getElementById('hr-oy');
    if (p && !p.hidden && !p.classList.contains('mini') && svHaritaOlmali()) { svHaritaBoyut(true); return; }
    if (p && p.classList.contains('mini') && svHaritaOlmali()) return;
    _svHrKapat(); document.body.classList.remove('sv-harita-mini');
  };
}

/* ---------- masa kaydı (herkesin atışları) zar panelinin altında */
function svMasaListe() {
  const L = (typeof ES !== 'undefined' && ES.masa) || [];
  return L.map(x => `<li class="${x.nat === 20 ? 'nat20' : x.nat === 1 ? 'nat1' : ''}"><div class="zp-ust"><span><b>${esc(x.kim)}</b> · ${esc(x.ne)}</span><span class="es-toplam">${esc(x.toplam)}</span></div>${x.detay ? `<small>${esc(x.detay)}</small>` : ''}</li>`).join('') || '<li><small>Henüz atış yok.</small></li>';
}
function svMasa(p) {
  p = p || document.getElementById('zar-panel'); if (!p) return;
  const bagli = typeof ES !== 'undefined' && (ES.durum === 'acik' || (ES.masa || []).length);
  let d = p.querySelector('.zp-masa');
  if (!bagli) { if (d) d.remove(); return; }
  if (!d) {
    d = document.createElement('details'); d.className = 'zp-masa'; d.open = !!SV.masaAcik;
    d.addEventListener('toggle', () => { SV.masaAcik = d.open; });
    p.appendChild(d);
  }
  d.innerHTML = `<summary>🎲 Masa kaydı <small>(${(ES.masa || []).length}) · herkesin atışları</small></summary><ul class="es-masa">${svMasaListe()}</ul>`;
}
if (typeof esArayuz === 'function') { const _ea = esArayuz; esArayuz = function () { const r = _ea.apply(this, arguments); svMasa(); return r; }; }
if (typeof esIniYan === 'function') { const _ey = esIniYan; esIniYan = function () { const r = _ey.apply(this, arguments); svSiraCiz(); const n = ((ES.ini || {}).liste || []).length + ':' + (ES.ini || {}).sira; if (n !== SV.siraN) { SV.siraN = n; svPlanla(); } svHarita(); return r; }; }
/* alt çubuk yalnızca geniş ekranda var; dar ekranda ve telefonda aynı eylemler zar panelinde durur */
function svPanelEylem(p) {
  if (!p || typeof dm !== 'undefined' || !(typeof tpBaglam === 'function' && tpBaglam())) return;
  const e = document.createElement('div'); e.className = 'zp-eylem';
  e.innerHTML = '<span class="zp-yk-grup">🎯 Eylemler</span>' + SV_EYLEM.map(([id, ikon, ad, t]) => `<button type="button" class="zp-chip" data-sv-eylem="${id}" title="${esc(t)}">${ikon} ${esc(ad)}</button>`).join('');
  const m = p.querySelector('.zp-mod'); if (m) m.before(e);
}
{ const _op = ozPanel; ozPanel = function () { const p = _op.apply(this, arguments); svPanelEylem(p || document.getElementById('zar-panel')); svFavTel(p); svMasa(p); svPlanla(); return p; }; }

document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-sv-eylem]'); if (!t) return;
  e.stopPropagation(); svEylemTik(t.dataset.svEylem);
}, true);
window.addEventListener('resize', () => { svHarita(); if (svAcik()) { const b = document.getElementById('savas-bar'); if (b) document.documentElement.style.setProperty('--sv-bar-h', b.offsetHeight + 'px'); } });

/* ---------- zar paneli ve alt çubuk gizlenebilir. Panel gizliyken atılan zar köşede kısa süre görünür (hasar düğmesi varsa daha uzun) */
const SVG = { zar: false, bar: false, yan: true, imza: '', saat: 0 };
try { Object.assign(SVG, JSON.parse(localStorage.getItem('dnd_gizli') || '{}')); } catch (e) { /* yok */ }
function svGizliUygula() {
  if (typeof dm !== 'undefined') return; const ogr = typeof OG !== 'undefined' && OG.acik && !OG.gizle, z = SVG.zar && !ogr, b = SVG.bar && !ogr, B = document.body;
  B.classList.toggle('zp-gizli', z); B.classList.toggle('sv-gizli', b); B.classList.toggle('yan-acik', !SVG.yan); if (!z) B.classList.remove('zp-son');
  [['zp-kapat', z, '🎲 Zarlar', 'Zar panelini', ['‹', '›']], ['sv-kapat', b, '⚔ Savaş çubuğu', 'Alt çubuğu', ['▴', '▾']], ['yan-kapat', SVG.yan, '👤 Karakter', 'Karakter bölümlerini', ['›', '‹']]].forEach(([id, k, ad, ne, ok]) => {
    let d = document.getElementById(id); if (!d) { d = document.createElement('button'); d.type = 'button'; d.id = id; d.dataset.svGizle = { 'zp-kapat': 'zar', 'sv-kapat': 'bar', 'yan-kapat': 'yan' }[id]; B.appendChild(d); }
    d.innerHTML = k ? `${ok[0]} <span>${ad}</span>` : ok[1]; d.title = `${ne} ${k ? 'aç' : 'gizle'}`; d.setAttribute('aria-label', d.title); d.setAttribute('aria-expanded', !k);
  });
  const bar = document.getElementById('savas-bar'); if (bar) document.documentElement.style.setProperty('--sv-bar-h', bar.offsetHeight + 'px');
  svGrupYanKonum(); if (typeof hrOyYenile === 'function' && HR.oyKok) { HR.oyKok._g = null; hrOyYenile(); }
}
function svSonZar() {
  const g = OZ.gecmis[0], im = g ? [g.gid, g.ad, g.toplam, g.detay].join('|') : ''; const ilk = !SVG.hazir; SVG.hazir = true; if (im === SVG.imza) return; SVG.imza = im;
  if (!im || ilk || !document.body.classList.contains('zp-gizli')) return;
  const p = document.getElementById('zar-panel'), dug = p && p.querySelector('.zp-satir.yeni button'); clearTimeout(SVG.saat);
  if (!dug && !ZG.ayar.kapali) { document.body.classList.remove('zp-son'); return; } // sonuç zaten zar animasyonunda yazar
  document.body.classList.add('zp-son');
  const kapat = () => { if (p && p.matches(':hover')) { SVG.saat = setTimeout(kapat, 2000); return; } document.body.classList.remove('zp-son'); };
  SVG.saat = setTimeout(kapat, dug ? 30000 : 8000);
}
if (typeof dm === 'undefined') {
  const _op = ozPanel; ozPanel = function () { const p = _op.apply(this, arguments); svSonZar(); return p; };
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-sv-gizle]'); if (!t) return; const k = t.dataset.svGizle; SVG[k] = !SVG[k]; if (SVG.yan) svYanAc('');
    if (!(typeof OG !== 'undefined' && OG.acik)) try { localStorage.setItem('dnd_gizli', JSON.stringify({ zar: SVG.zar, bar: SVG.bar, yan: SVG.yan })); } catch (h) { /* yok */ } svGizliUygula();
  });
}

/* ---------- büyük harita: sayfanın bölümleri haritanın solunda açılır (sayfanın kendisi oraya gelir, düğmeleri aynı çalışır) */
const SVY = { bolum: '', once: 'tum' };
const svBuyukHarita = () => { const p = document.getElementById('hr-oy'); return !!p && !p.hidden && !p.classList.contains('mini') && svHaritaOlmali(); };
function svYanAc(k) {
  const s = document.getElementById('sayfa'); if (!s || typeof sadeBolumAc !== 'function') return; if (k && !svBuyukHarita()) k = '';
  if (k && !SVY.bolum) SVY.once = s.dataset.bolum || 'tum'; if (!k && !SVY.bolum) return;
  sadeBolumAc(k === 'can' ? 'beceri' : k || SVY.once); s.dataset.yan = k; /* 'can': yalnız can, zırh ve hız kutuları */ SVY.bolum = k; document.body.classList.toggle('sv-yan', !!k); s.scrollTop = 0; svYanDugme();
}
function svYanDugme() { document.querySelectorAll('[data-sv-yan]').forEach(b => { const a = b.dataset.svYan === SVY.bolum; b.classList.toggle('aktif', a); b.setAttribute('aria-pressed', a); });
}
/* solda alt alta duran bölüm düğmeleri; seçilen bölüm şeride yapışık açılır */
const SVY_DUGME = [['can', '❤', 'Can, zırh'], ['beceri', '🎯', 'Beceri'], ['saldiri', '⚔', 'Saldırı, büyü'], ['esya', '🎒', 'Eşya'], ['ozellik', '📜', 'Özellik'], ['yoldas', '🐾', 'Yoldaş'], ['not', '📝', 'Notlar']];
function svYanSerit() {
  if (document.getElementById('yan-serit')) return; const n = document.createElement('nav'); n.id = 'yan-serit'; n.setAttribute('aria-label', 'Karakter sayfasının bölümleri');
  n.innerHTML = SVY_DUGME.map(([k, i, a]) => `<button type="button" data-sv-yan="${k}" aria-pressed="false"><i>${i}</i><span>${a}</span></button>`).join('');
  document.body.appendChild(n);
}
if (typeof dm === 'undefined') {
  const _hb = svHaritaBoyut; svHaritaBoyut = function () {
    const r = _hb.apply(this, arguments); svYanSerit();
    if (!svBuyukHarita()) svYanAc(''); svYanDugme(); requestAnimationFrame(svGrupYanKonum); return r;
  };
  const _sh = svHarita; svHarita = function () { const r = _sh.apply(this, arguments); if (SVY.bolum && !svBuyukHarita()) svYanAc(''); return r; };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-sv-yan]'); if (t) svYanAc(SVY.bolum === t.dataset.svYan ? '' : t.dataset.svYan); });
}

(function svKur() {
  // ayrı bir "savaş görünümü" düğmesi yok: geniş ekranda (1200 px+) oyun sayfası hep bu düzende açılır
  try { localStorage.removeItem(SV.anahtar); } catch (e) { /* yok */ }
  svAyarla(true); svGizliUygula();
})();
