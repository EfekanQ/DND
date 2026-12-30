/* DM savaş çubuğu: sırası gelen yaratığın düğmeleri haritanın altında, bölümlere ayrılmış büyük karolar.
   Kurallar siradakiPanel zincirinde kalır; burada yalnızca onun ürettiği düğmeler bölümlere dağıtılır.
   Tanınmayan satır kaybolmaz, çubuğun üst satırında görünür. */
'use strict';
const DB = { sek: 'saldiri', oy: '', form: '', tur: '', bas: null, al: false, ham: null };
const DB_SEK = { saldiri: ['⚔', 'Saldırı'], buyu: ['✨', 'Büyü'], eylem: ['🏃', 'Eylem'], durum: ['⏱', 'Durum'], efs: ['👑', 'Efsanevi'] };
const DB_IKON = [[/çoklu saldırı/, '⚔'], [/ateş|alev/, '🔥'], [/soğuk|buz|dondur/, '❄'], [/şimşek|yıldırım/, '⚡'], [/asit|zehir/, '🧪'], [/nefes/, '💨'], [/arbalet|yay(?![a-zçğıöşü])/, '🏹'], [/sapan|iğne|diken|dart/, '🎯'], [/kılıç|pala|hançer|bıçak|meç|orak/, '🗡'], [/balta|glaive|teber/, '🪓'], [/çekiç|gürz|topuz/, '🔨'], [/mızra|cirit|kargı/, '🔱'], [/sopa|asa(?![a-zçğıöşü])/, '🪄'], [/ısır|diş|gaga|yutma/, '🦷'], [/pençe|toynak|parçala/, '🐾'], [/yumruk|darbe|çarp|vuruş|dokunuş|tosla|boynuz|kuyruk/, '👊'], [/savuştur|kalkan/, '🛡'], [/kaya|taş/, '🪨'], [/ağ(?![a-zçğıöşü])|sarıl/, '🕸'], [/bakış|göz|görü/, '👁'], [/kork|heybet|dehşet|yüz/, '👻'], [/görünmez|eterik|biçim|şekil/, '🌀'], [/yaşam|ölüm|hortlak|çürü|soldur/, '💀'], [/büyüle|cezbe|şarkı/, '🎵'], [/pervasız/, '🪓'], [/kaç/, '💨'], [/lider|narası/, '📣']];
const dbIkon = (ad, yedek) => (DB_IKON.find(x => x[0].test(trKucuk(ad))) || [0, yedek || '✨'])[1];
const dbKaro = (b, ik, ad, alt, tur) => {
  b.className = 'db-k' + (b.classList.contains('ana') ? ' secili' : ''); if (tur) b.dataset.t = tur;
  b.innerHTML = `<span class="db-i">${ik}</span><span class="db-ad">${esc(ad)}</span>${alt ? `<small>${esc(alt)}</small>` : ''}`; return b.outerHTML;
};
/* düğmenin kendi yazısından karo: baştaki simge, ad, varsa sondaki isabet · hasar */
function dbYazidan(b, tur) {
  const y = b.textContent.replace(/\s+/g, ' ').trim(), m = /^((?:\p{Extended_Pictographic}|[\u2190-\u2bff])\uFE0F?)\s*/u.exec(y); let ad = m ? y.slice(m[0].length) : y, alt = '';
  const s = /\s([+\-−]\d+(?: · .+)?)$/.exec(ad); if (s) { alt = s[1]; ad = ad.slice(0, s.index); }
  return dbKaro(b, m && m[1] !== '🎲' ? m[1] : dbIkon(ad), ad, alt, tur);
}
const dbAnahtar = () => { const x = dm.ini.liste[dm.ini.sira]; return x ? `${dm.ini.tur}:${dm.ini.sira}:${x.ad}` : ''; };
/* panelin satırlarını bölümlere ayırır */
function dbAyir(html, x, y) {
  const t = document.createElement('template'); t.innerHTML = html; const B = { saldiri: '', buyu: '', eylem: '', not: '', durum: '', efs: '', uyari: '', son: '', alt: '' }, q = (e, s) => e.querySelector(s);
  const eylemler = (y && y.eylemler) || [];
  const saldiri = b => {
    if (b.dataset.e === undefined || !b.matches('[data-eylem="sirEylem"]')) return dbYazidan(b, 'e');
    const a = eylemler[+b.dataset.e] || ['?'], p = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(a[0]), kisa = p && (/yenilenir|günde|tepki|efsanevi/.test(p[2]) || a[0].length > 28), h = String(a[3] || '').match(/^(\d*d\d+(?:\s*[+-]\s*\d+)?|\d+)/);
    const ek = [a[2] !== null && a[2] !== undefined ? isaret(a[2]) : '', h ? h[1] : ''].filter(Boolean).join(' · ');
    return dbKaro(b, dbIkon(a[0], '⚔'), kisa ? p[1] : a[0], b.style.opacity ? '⏳ bekliyor' : ek || (kisa ? p[2].replace(' ile yenilenir', ' yenilenir') : ''), /\(tepki\)/.test(a[0]) ? 't' : 'e');
  };
  [...t.content.children].forEach(e => {
    if (e.matches('.yur-sat')) { B.alt = e.outerHTML + B.alt; return; }
    if (e.matches('.efs')) { const g = q(e, '.efs-in'); if (g) { B.uyari += g.outerHTML; g.remove(); } B.efs += e.outerHTML; return; }
    if (e.matches('.dn-oto') || q(e, '[data-dn="oyna"]')) { B.alt += e.outerHTML; return; }
    if (e.matches('.sp-eylem')) {
      [...e.children].forEach(s => {
        if (s.matches('.sp-baslik')) return;
        if (q(s, '#sp-hedef')) { B.alt = s.outerHTML + B.alt; return; }
        if (s.matches('.sp-son')) { B.son += s.outerHTML; return; }
        if (s.matches('.sp-ybuyu')) {
          const yv = [...s.querySelectorAll(':scope > small')].pop();
          B.buyu += [...s.querySelectorAll('button')].map(b => { const ad = b.dataset.ad, bb = BUYU_BUL[ad] || {}; return dbKaro(b, DB_OKUL[String(bb.okul || '').slice(0, 2)] || '✨', ad, bb.seviye ? bb.seviye + '. sv' : 'cantrip', 'e'); }).join('') + (yv && /yuvalar/.test(yv.textContent) ? `<small class="db-not">Kalan ${esc(yv.textContent.replace(/^\s*·\s*/, ''))}</small>` : ''); return;
        }
        if (s.matches('.sp-buyu, .sp-yardim')) { B.buyu += s.outerHTML; return; }
        const L = [...s.querySelectorAll('[data-eylem="sirEylem"], [data-dn-sal]')]; if (L.length) { B.saldiri += L.map(saldiri).join(''); return; }
        B.uyari += s.outerHTML;
      }); return;
    }
    if (e.matches('details') && q(e, '#sd-hedef')) {
      const F = [...e.children].filter(z => !z.matches('summary')), G = [];
      F.forEach(f => {
        const k = q(f, '#sd-hedef') ? 'sd' : q(f, '#dot-hedef') ? 'dot' : ''; if (!k) { G.push(f.outerHTML); return; }
        f.querySelectorAll('.sp-sureler').forEach(z => { G.push(z.outerHTML); z.remove(); });
        B.durum += `<button type="button" class="db-k${DB.form === k ? ' secili' : ''}" data-db-form="${k}" aria-expanded="${DB.form === k}"><span class="db-i">${k === 'sd' ? '⏱' : '🔥'}</span><span class="db-ad">${k === 'sd' ? 'Süreli durum' : 'Süreli hasar'}</span><small>${k === 'sd' ? 'kör, yerde…' : 'zehir, yanma…'}</small></button>`;
        B.form = (B.form || '') + `<div class="db-form" data-form="${k}"${DB.form === k ? '' : ' hidden'}>${f.outerHTML}</div>`;
      });
      B.durum += (G.length ? `<div class="db-surer">${G.join('')}</div>` : '') + (B.form || ''); B.surer = e.querySelectorAll('.sp-sure').length + G.join('').split('class="sp-sure"').length - 1; return;
    }
    const U = [...e.querySelectorAll('button')];
    if (U.length && U.every(b => b.matches('[data-eylem="iniKalk"], [data-eylem="iniGeri"], [data-yr]:not([data-yr^="tepki"], [data-yr="bakis"])'))) {
      U.forEach(b => { B.eylem += dbYazidan(b, b.matches('[data-eylem="iniGeri"], [data-yr^="oz:"]') ? 'e' : ''); b.remove(); });
      if (!U.some(b => b.matches('[data-eylem]'))) { const k = e.innerHTML.trim(); if (k) B.not += `<small class="db-not">${k}</small>`; } return;
    }
    if (!U.length && /^\s*Unutma:/.test(e.textContent)) { B.not += `<small class="db-not">${e.querySelector('small').innerHTML}</small>`; return; }
    if (!U.length && !e.matches('.srp-uyari') && /Baş:/.test(e.textContent)) { B.not += `<small class="db-not">${e.innerHTML}</small>`; return; }
    B.uyari += e.outerHTML;
  });
  return B;
}
const DB_OKUL = { Ab: '🛡', Co: '🌀', Di: '👁', En: '💫', Ev: '🔥', Il: '🎭', Ne: '💀', Tr: '⚗' };
/* bu turun son sonucu, zar kaydından */
function dbSonuc(x) {
  const i = dm.kayit.indexOf(DB.bas), L = dm.kayit.slice(0, DB.bas ? (i < 0 ? 6 : i) : dm.kayit.length), r = L.find(z => z.kim === x.ad); if (!r) return '';
  return `<span class="db-sonuc" title="${esc(r.detay || '')}"><b>${esc(r.ne)}</b> <small>${esc(String(r.detay || '').slice(0, 110))}</small></span>`;
}
function dbHTML(ham) {
  const I = dm.ini, x = I.liste[I.sira]; if (!x) return ''; const k = x.kid ? kBul(x.kid) : null, y = x.yad ? yaratikBul(x.yad) : null, an = dbAnahtar();
  if (DB.tur !== an) { DB.tur = an; DB.bas = dm.kayit[0] || null; DB.sek = 'saldiri'; DB.oy = ''; DB.form = ''; }
  const B = dbAyir(ham, x, y), oyn = !!x.kid; let hp = +x.hp || 0, mx = +x.maxhp || 0, zs = x.zs; if (k) { const s = hesaplaK(k); hp = mevcutHP(k, s); mx = s.hp; zs = s.zs ?? s.ac; }
  if (!oyn) B.eylem = `<button type="button" class="db-k" data-yur="atil" data-t="e" title="Atılma (Dash): bu tur hızı kadar daha yürüyebilir"><span class="db-i">🏃</span><span class="db-ad">Atıl</span><small>hızı kadar daha</small></button>` + B.eylem + B.not;
  else if (B.eylem || B.not) B.alt += B.eylem + B.not;
  const var1 = { saldiri: !!B.saldiri, buyu: /db-k/.test(B.buyu), eylem: !oyn, durum: true, efs: !!B.efs };
  const L = Object.keys(DB_SEK).filter(s => (oyn ? s === 'durum' || (s !== 'buyu' && s !== 'eylem' && var1[s]) : s !== 'efs' || var1.efs));
  let sec = oyn ? (DB.oy || (var1.saldiri ? 'saldiri' : '')) : DB.sek; if (DB.oy === '-') sec = ''; if (sec && !L.includes(sec)) sec = oyn ? '' : 'saldiri';
  const bos = { saldiri: '<p>Listede hazır saldırısı yok. Zarı sağdaki panelden atabilirsiniz.</p>' }, sonra = I.liste[(I.sira + 1) % I.liste.length], coklu = y && (y.eylemler || []).some(a => /^Çoklu/.test(a[0]));
  const res = !k && ((typeof hxDmResim === 'function' && hxDmResim(x, null)) || (typeof jrAnahtar === 'function' && jrResim(jrAnahtar(x.yad || x.ad, y))) || '');
  const por = k ? portreHTML(k.ch) : `<span class="portre resimli" style="background-image:url(${esc(res)})" aria-hidden="true"></span>`;
  const o = mx ? Math.max(0, Math.min(1, hp / mx)) : 1, hedef = I.sonHedef && hedefCoz(I.sonHedef), kull = I.dbEy === an;
  const ust = B.uyari + (B.son || '') + (dbSonuc(x) || (!oyn && B.saldiri && !hedef ? '<span class="db-ipucu">🎯 Önce hedef seçin: haritada jetona ya da listede ada tıklayın.</span>' : ''));
  return `<section id="dm-bar" class="db ${oyn ? 'oyuncu' : 'canavar'}${sec ? '' : ' kapali'}${kull && !coklu ? ' bitti' : ''}" aria-label="Sıradaki: ${esc(x.ad)}">
    <button type="button" class="db-gizle" data-db-gizle title="Savaş çubuğunu gizle" aria-label="Savaş çubuğunu gizle">▾</button>
    ${ust ? `<div class="db-ust" aria-live="polite">${ust}</div>` : ''}
    <div class="db-govde"><div class="db-kim${o <= .25 ? ' kritik' : o <= .5 ? ' yarim' : ''}" title="${esc(x.ad)}"><span class="db-halka" style="--o:${Math.round(o * 100)}%">${por}</span><span class="db-kad">${esc(x.ad)}</span><b>${mx ? `${hp}<small> / ${mx}</small>` : '—'}</b><small>${zs ? 'ZS ' + esc(zs) : ''}</small></div>
    <div class="db-orta"><div class="db-sekler" role="group" aria-label="Bölümler">${L.map(s => `<button type="button" class="db-sek${var1[s] ? '' : ' yok'}" data-db-sek="${s}" aria-pressed="${s === sec}"><i>${DB_SEK[s][0]}</i>${DB_SEK[s][1]}${s === 'durum' && B.surer ? ` <em>${B.surer}</em>` : ''}</button>`).join('')}</div>
      ${L.map(s => `<div class="db-bolum" data-b="${s}"${s === sec ? '' : ' hidden'}>${B[s] || bos[s] || ''}</div>`).join('')}
      <div class="db-alt">${oyn ? '' : `<button type="button" class="db-hak" data-db-hak aria-pressed="${kull}" title="Saldırınca kendiliğinden işaretlenir; tıklayıp elle de değiştirebilirsiniz. Engellemez, yalnızca hatırlatır.">${kull ? 'Eylem kullanıldı' : 'Eylem ✓'}</button>`}${B.alt}</div></div>
    <button type="button" class="db-son" data-eylem="iniSonraki" title="Sırayı ilerlet"><i>▶</i>Sıradaki${sonra && sonra !== x ? `<small>${esc(sonra.ad)}</small>` : ''}</button></div></section>`;
}
if (typeof masaHTML === 'function' && typeof siradakiPanel === 'function') {
  { const _sp = siradakiPanel; siradakiPanel = function () { const h = _sp.apply(this, arguments); if (DB.al) { DB.ham = h; return ''; } return h; }; }
  { const _m = masaHTML; masaHTML = function () {
    DB.ham = null; DB.al = true; let h; try { h = _m.apply(this, arguments); } finally { DB.al = false; } if (DB.ham === null) return h;
    const giz = !!(dm.katlar || {}).dbGizli, i = h.lastIndexOf('</div>'); h = h.slice(0, i) + dbHTML(DB.ham) + '<button type="button" class="db-ac" data-db-gizle title="Savaş çubuğunu göster">▴ Savaş çubuğu</button>' + h.slice(i);
    return h.replace('<section class="dm-arac sp masa-sp"></section>', '').replace(/<div class="masa( |")/, `<div class="masa db-var${giz ? ' db-gizli' : ''}$1`);
  }; }
  /* harita, sahne şeridi ve soldaki liste çubuğun üstünde kalır */
  const olc = () => { const m = document.querySelector('.masa.db-var'), b = m && m.querySelector('#dm-bar'); if (!m) return; const h = b && b.offsetHeight && getComputedStyle(b).position === 'absolute' ? b.offsetHeight + 12 : getComputedStyle(m.querySelector('.db-ac')).display !== 'none' ? 40 : 0; m.style.setProperty('--db-h', h + 'px'); };
  { const _s = haritaDmSonra; haritaDmSonra = function () { olc(); const r = _s.apply(this, arguments), b = document.getElementById('dm-bar'); if (b && window.ResizeObserver) { if (DB.goz) DB.goz.disconnect(); DB.goz = new ResizeObserver(olc); DB.goz.observe(b); } return r; }; }
  /* kapalı bölümdeki düğme aranınca önce onu açan düğme döner (öğretici işaretleri) */
  { const _a = dsAcan; dsAcan = function (e) {
    const b = e.closest('#dm-bar'); if (!b) return _a.apply(this, arguments); if (!b.offsetWidth) return document.querySelector('.db-ac');
    const l = e.closest('.db-bolum[hidden]'); if (l) return b.querySelector(`[data-db-sek="${l.dataset.b}"]`); const f = e.closest('.db-form[hidden]'); return f ? b.querySelector(`[data-db-form="${f.dataset.form}"]`) : null;
  }; }
  document.addEventListener('click', e => { // zar gerçekten atıldıysa eylem harcanmış sayılır
    const t = e.target.closest && e.target.closest('#dm-bar :is([data-eylem="sirEylem"], [data-eylem="spBuyu"])'); if (!t || t.dataset.t === 't') return; const n = dm.kayit[0], an = dbAnahtar();
    setTimeout(() => { if (dm.kayit[0] !== n && dbAnahtar() === an && dm.ini.dbEy !== an) { dm.ini.dbEy = an; ciz(); } }, 0);
  }, true);
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-db-sek], [data-db-form], [data-db-gizle], [data-db-hak]'); if (!t) return;
    let geri = '';
    if (t.dataset.dbSek) { const s = t.dataset.dbSek, x = dm.ini.liste[dm.ini.sira]; if (x && x.kid) DB.oy = t.getAttribute('aria-pressed') === 'true' ? '-' : s; else DB.sek = s; geri = `[data-db-sek="${s}"]`; }
    else if (t.dataset.dbForm) { DB.form = DB.form === t.dataset.dbForm ? '' : t.dataset.dbForm; geri = `[data-db-form="${t.dataset.dbForm}"]`; }
    else if (t.dataset.dbHak !== undefined) { const an = dbAnahtar(); dm.ini.dbEy = dm.ini.dbEy === an ? '' : an; geri = '[data-db-hak]'; }
    else { const g = !(dm.katlar || {}).dbGizli; dm.katlar = Object.assign({}, dm.katlar, { dbGizli: g }); if (HR.dmKok && !HR.dmKok._elle) HR.dmKok._g = null; geri = g ? '.db-ac' : '.db-gizle'; }
    ciz(); const o = document.querySelector(geri); if (o) o.focus({ preventScroll: true });
  });
}
/* ------------------------------------------------------------ SAVAŞ PENCERESİ: savaş yokken küçük bir düğmedir, basınca açılır; savaşta liste açık gelir, – ile küçülür */
const SV = { acik: false, kucuk: false, vardi: null, tur: false };
const svKapali = () => (dm.ini.liste.length ? SV.kucuk : !SV.acik);
function svAc(acik) {
  if (dm.ini.liste.length) { SV.kucuk = !acik; svSigdir(); } else SV.acik = acik;
  ciz();
}
/* savaş listesi açılıp kapanınca harita kalan alana yeniden sığar (elle kaydırılmadıysa) */
function svSigdir() { if (HR.dmKok && !HR.dmKok._elle) HR.dmKok._g = null; }
{
  const _m = masaHTML;
  // eslint-disable-next-line no-global-assign
  masaHTML = function () {
    const L = dm.ini.liste, var_ = L.length > 0;
    if (SV.vardi !== var_) { if (SV.vardi !== null) svSigdir(); SV.vardi = var_; SV.acik = SV.kucuk = false; }
    const h = _m.apply(this, arguments);
    if (!svKapali()) return h.replace(/(<div class="masa-ust">[\s\S]*?<\/span>)/, '$1<button type="button" class="sv-kucult" data-sv="kapat" title="Küçült" aria-label="Savaş penceresini küçült">–</button>');
    const B = bkListe().length, x = L[dm.ini.sira];
    const d = `<button type="button" class="sv-ac${var_ || B ? ' dolu' : ''}" data-sv="ac" aria-expanded="false" title="${var_ ? 'Sıra listesini aç' : 'Savaşı başlatmak için aç'}"><b>⚔ ${var_ ? `Tur ${dm.ini.tur || 1}` : 'Savaş'}</b>${var_ && x ? `<span>▶ ${esc(x.ad)}</span>` : B ? `<span>${B} bekliyor</span>` : ''}<i aria-hidden="true">▾</i></button>`;
    return h.replace('<aside class="masa-sol">', () => '<aside class="masa-sol sv-kapali">' + d);
  };
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-sv]'); if (!b) return; const ac = b.dataset.sv === 'ac'; svAc(ac);
  const y = (ac && document.querySelector('.masa-sol .masa-basla')) || document.querySelector('.masa-sol [data-sv]'); if (y) y.focus({ preventScroll: true });
});
