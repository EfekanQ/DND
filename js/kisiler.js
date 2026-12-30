/* Haritadaki NPC'ler: DM'in "bu kim?" sorusunun yanıtı.
   - jetonda baş harf yerine meslek simgesi, üstüne gelince ırk ve meslek (yalnızca DM'de)
   - jetona tıklayınca kişi kartı: ırk, meslek, bulunduğu yer, kişilik, istek, sır, istatistik özeti, DM notu
   - Yapılar / Zindan odaları penceresinde aranabilir "Kişiler" sekmesi
   Oyunculara giden görünüm (haritaGorunum, ktTasinir) alanları tek tek seçer; buradaki hiçbir bilgi oraya girmez. */
'use strict';

const KI_SIMGE = Object.entries({
  '🍺': 'hancı', '⚒️': 'demirci,zırh ustası,madenci', '💰': 'tüccar,vergi memuru,lonca başı', '🛡️': 'muhafız,muhafız komutanı,gardiyan', '⚔️': 'paralı asker,asker,gladyatör,şövalye',
  '⛪': 'rahip,başrahip', '🌾': 'çiftçi,değirmenci', '🐟': 'balıkçı', '🏹': 'avcı,kelle avcısı', '🌿': 'şifacı', '📜': 'kâtip,elçi,kâhya,vezir', '🎵': 'gezgin ozan', '🗡️': 'hırsız,yankesici,suikastçı,haydut', '🥣': 'dilenci',
  '👑': 'soylu,kral,kraliçe,prens,prenses,dük,düşes,baron,barones', '⚗️': 'simyacı', '🐪': 'kervan başı', '🪚': 'marangoz', '🔮': 'kâhin', '⚓': 'liman işçisi,gemi kaptanı,gemici', '🪄': 'büyücü çırağı,büyücü', '🏛️': 'muhtar', '🎲': 'kumarbaz', '⚰️': 'mezarcı',
  '⚖️': 'hâkim', '🃏': 'saray soytarısı', '💎': 'kuyumcu', '🧵': 'terzi', '🍞': 'fırıncı', '🍲': 'aşçı', '🐑': 'çoban', '🪓': 'oduncu', '🐴': 'seyis', '🧹': 'hizmetçi', '🧙': 'cadı', '📚': 'bilgin,kütüphaneci', '🧭': 'rehber', '🕵️': 'kaçakçı,casus', '🏴‍☠️': 'korsan', '🕯️': 'tarikat üyesi',
}).reduce((a, [s, L]) => { L.split(',').forEach(m => { a[m] = s; }); return a; }, {});
const KI_ALAN = ['yas', 'cins', 'irk', 'meslek', 'gorunus', 'kisilik', 'konusma', 'istek', 'sir', 'tavir'];
const kiBuyuk = t => { t = String(t || ''); return t && t[0].toLocaleUpperCase('tr') + t.slice(1); }, kiKucuk = t => String(t || '').toLocaleLowerCase('tr');

/* kişilik bilgisi istatistik kaydının içinde saklanır; güç değişince kaybolmaz */
{
  const _ns = npcStat; npcStat = function (n) { const y = _ns.apply(this, arguments); if (y && n && n.kisilik) y.kisi = KI_ALAN.reduce((a, k) => { if (n[k]) a[k] = n[k]; return a; }, {}); return y; };
  const _sk = npcStatSakla; npcStatSakla = function (y) { const e = y && npcStatBul(y.ad); if (e && e.kisi && !y.kisi) y.kisi = e.kisi; return _sk.apply(this, arguments); };
}
/* önceki sürümde üretilmiş yerler: kişilik yalnızca defterdeki listede yazıyor */
function kiDefterden(ad) {
  const b = `• ${ad} — `; for (const x of dm.defter || []) {
    const m = String(x.metin || ''), i = m.indexOf(b); if (i < 0) continue; const s = m.slice(i + b.length).split('\n')[0], r = /^(.*?) (\S+) (kadın|erkek), (.*?)\. (.*?); (.*)\. İsteği: (.*?)\. Sırrı: (.*?)\. Gruba karşı (.*?)\.$/.exec(s); if (!r) return null; const k = r[6].lastIndexOf(', ');
    return { yas: r[1], irk: r[2], cins: r[3], meslek: r[4], gorunus: kiKucuk(r[5]), kisilik: k > 0 ? r[6].slice(0, k) : r[6], konusma: k > 0 ? r[6].slice(k + 2) : '', istek: r[7], sir: r[8], tavir: r[9] };
  } return null;
}
const KI_BELLEK = new Map(); /* defter taraması her çizimde yinelenmesin */
function kiBilgi(ad) {
  const y = npcStatBul(ad); let k = (y && y.kisi) || null; if (!k && y && y.mk) { if (!KI_BELLEK.has(ad)) KI_BELLEK.set(ad, kiDefterden(ad)); k = KI_BELLEK.get(ad); }
  if (k) return k; const t = y && y.npc && y.not ? y.not.split(' · ')[0] : ''; if (!t) return null; const I = Object.values(NPC_IRKLAR).find(r => t.startsWith(r.ad + ' ')); return I ? { irk: I.ad, meslek: t.slice(I.ad.length + 1) } : { meslek: t };
}
const kiKisa = b => (b ? kiBuyuk([kiKucuk(b.irk), b.meslek].filter(Boolean).join(' ')) : ''), kiUzun = b => (b ? kiBuyuk([b.yas, kiKucuk(b.irk), b.cins, b.meslek].filter(Boolean).join(' ')) : '');
const kiMi = j => !!(j && !j.oyuncu && !j.yoldas && (j.npc || (npcStatBul(j.ad) || {}).npc));

/* jetonlara DM'e özel bilgi */
{
  const _j = hrDmJetonlar; hrDmJetonlar = function () { const L = _j.apply(this, arguments); L.forEach(j => { if (!kiMi(j)) return; const b = kiBilgi(j.ad); if (b) { j.kim = kiKisa(b); j.sim = KI_SIMGE[b.meslek] || ''; } }); return L; };
}

/* bulunduğu yer: üstünde durduğu oda ya da yapı */
function kiYer(H, ad, c) {
  const Z = H.zindan; if (!Z || !c || !Array.isArray(Z.oda)) return ''; const n = Math.floor(c[1]) * 1000 + Math.floor(c[0]); let i = -1; for (let q = Z.oda.length - 1; q >= 0; q--) if ((Z.oda[q] || []).includes(n)) { i = q; break; }
  const L = Z.icerik || []; if (i < 0) return /^(koy|sehir)$/.test(Z.bina) ? 'Sokakta' : ''; const m = String((L[i] || {}).metin || ''), t = m.indexOf(':') > 0 && m.indexOf(':') < 70 ? m.slice(0, m.indexOf(':')).replace(/ \([^)]*\)$/, '') : i ? `${i} numaralı oda` : 'Giriş'; return t + (m.includes(`Sahibi: ${ad}`) ? ' (sahibi)' : '');
}
const kiYerKat = o => (o.kat && String(o.yer || '').endsWith(o.kat) ? o.yer : [o.yer, o.kat].filter(Boolean).join(', '));
/* bu haritadakiler ve aynı yerin öteki katlarındakiler */
function kiListe() {
  const H = hrDm(), O = hrDmJetonlar().filter(kiMi).map(j => ({ ad: j.ad, yer: kiYer(H, j.ad, [j.x, j.y]), can: j.can, savasta: !j.npc })), var2 = new Set(O.map(o => o.ad));
  /* üst kattayken de aynı yerin öteki katları listelenir */
  const alt = h => (h && h.zindan && h.zindan.altlar) || [], kok = alt(H).length ? null : shListe().find(s => s.h && alt(s.h).includes(dm.sahneAktif));
  (kok ? [kok.id, ...alt(kok.h)] : alt(H)).forEach(id => { const s = shListe().find(x => x.id === id && x.id !== dm.sahneAktif); if (!s || !s.h) return; (s.h.npcJeton || []).forEach(n => { if (var2.has(n.ad)) return; var2.add(n.ad); O.push({ ad: n.ad, yer: kiYer(s.h, n.ad, (s.h.konum || {})[n.ad]), kat: kok && id === kok.id ? 'Giriş katı' : s.ad.split(' · ')[0], sahne: id }); }); });
  return O.map(o => Object.assign(o, { b: kiBilgi(o.ad) })).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}
const kiSekme = (p, ad, n) => `<div class="ki-sek" role="tablist">${ad ? `<button type="button" role="tab" data-ki="oda" class="${p === 'oda' ? 'aktif' : ''}" aria-selected="${p === 'oda'}">${ad}</button>` : ''}<button type="button" role="tab" data-ki="kisi" class="${p === 'kisi' ? 'aktif' : ''}" aria-selected="${p === 'kisi'}">🧍 Kişiler <i>${n}</i></button></div>`;
const kiOdaAd = () => { const Z = hrDm().zindan; return !Z || !(Z.icerik || []).length ? '' : /^(koy|sehir)$/.test(Z.bina) ? '⛲ Yapılar' : Z.bina ? '🏠 Odalar' : '🏰 Odalar'; };
const kiSayi = () => hrDmJetonlar().filter(kiMi).length;
{
  const _zp = zoPanel; zoPanel = function () { const h = _zp.apply(this, arguments), n = kiListe().length; return n ? h.replace(/<b>[^<]*<\/b>/, () => kiSekme('oda', kiOdaAd(), n)) : h; };
}
function kiPanel() {
  const L = kiListe(), N = dm.npcNot || {};
  return `<div class="hx-p-bas">${kiSekme('kisi', kiOdaAd(), L.length)}<button type="button" data-zo="kapat" title="Kapat">×</button></div>
    <div class="zo-ara"><input type="search" data-zo-ara placeholder="Ad, ırk, meslek ya da yer ara…" aria-label="Kişilerde ara" autocomplete="off"><small aria-live="polite"></small></div>
    <ol class="zo-liste ki-liste">${L.map(o => { const y = npcStatBul(o.ad), k = o.b || {}, yer = kiYerKat(o); return `<li data-ara="${esc([o.ad, k.irk, k.cins, k.yas, k.meslek, yer, k.istek, k.sir, N[o.ad]].filter(Boolean).join(' '))}"><button type="button" class="ki-sat" data-ki="ac" data-ad="${esc(o.ad)}"><span class="ki-sim" aria-hidden="true">${KI_SIMGE[k.meslek] || '🧍'}</span><span class="ki-yz"><b>${esc(o.ad)}${N[o.ad] ? ' <i title="Notunuz var">✎</i>' : ''}</b><small>${esc([kiKisa(o.b), yer].filter(Boolean).join(' · ') || 'Bilgi yok')}</small></span>${y ? `<span class="ki-st">ZS ${y.zs}<br>${o.can ? `${o.can[0]}/${o.can[1]}` : y.hp} CP</span>` : ''}</button><button type="button" class="dugme kucuk" data-ki="git" data-ad="${esc(o.ad)}"${o.sahne ? ` data-s="${esc(o.sahne)}"` : ''} title="Haritada göster">📍</button></li>`; }).join('')}</ol>
    <p class="hx-p-not">Bu bilgileri yalnızca siz görürsünüz. Haritada bir kişiye tıklayınca da kartı açılır.</p>`;
}
function kiKart(ad) {
  const o = kiListe().find(x => x.ad === ad); if (!o) return ''; const k = o.b, y = npcStatBul(ad), d = typeof dfAdBul === 'function' ? dfAdBul(ad) : null, art = v => (v >= 0 ? '+' : '−') + Math.abs(v);
  const sat = (a, t) => (t ? `<dt>${a}</dt><dd>${esc(kiBuyuk(t))}</dd>` : ''), algi = y && /pasif Algı (\d+)/.exec(y.duyu || '');
  return `<div class="hx-p-bas"><button type="button" class="dugme kucuk" data-ki="kisi">‹ Kişiler</button><button type="button" data-zo="kapat" title="Kapat">×</button></div>
    <div class="ki-kart"><div class="ki-ust"><span class="ki-sim" aria-hidden="true">${KI_SIMGE[(k || {}).meslek] || '🧍'}</span><span><b>${esc(ad)}</b><small>${esc(kiUzun(k) || 'Savaşa girmeyen NPC')}</small>${o.yer || o.kat ? `<small>📍 ${esc(kiYerKat(o))}</small>` : ''}</span></div>
    ${y ? `<div class="ki-sayi"><span><small>ZS</small>${y.zs}</span><span><small>CP</small>${o.can ? `${o.can[0]}/${o.can[1]}` : y.hp}</span><span><small>Hız</small>${esc(String(y.hiz || '').split(',')[0])}</span>${algi ? `<span><small>Pasif Algı</small>${algi[1]}</span>` : ''}<span><small>Zorluk</small>${esc(y.kd)}</span></div>
    <div class="ki-yet">${(y.puan || []).map((p, i) => `<span><small>${YETENEK_KISA[YETENEKLER[i]]}</small>${p} <i>${art(yMod(p))}</i></span>`).join('')}</div>${y.eylemler && y.eylemler.length ? `<p class="ki-sal">⚔ ${y.eylemler.filter(e => e[3]).slice(0, 3).map(e => esc(`${e[0]}${e[2] != null ? ` ${art(e[2])}` : ''} (${e[3]})`)).join(' · ')}</p>` : ''}` : ''}
    ${k && k.kisilik ? `<dl>${sat('Görünüş', k.gorunus)}${sat('Kişilik', k.kisilik)}${sat('Konuşma', k.konusma)}${sat('İsteği', k.istek)}${sat('Sırrı', k.sir)}${sat('Gruba karşı', k.tavir)}</dl>` : d && d.metin ? `<p class="ki-df">${esc(d.metin)}</p>` : ''}
    <label class="ki-not">Notunuz<textarea data-ki-not="${esc(ad)}" rows="2" maxlength="600" placeholder="Ör. gruba borcu var, kılıcı sattı…">${esc((dm.npcNot || {})[ad] || '')}</textarea></label>
    <div class="ki-dug"><button type="button" class="dugme kucuk" data-ki="git" data-ad="${esc(ad)}"${o.sahne ? ` data-s="${esc(o.sahne)}"` : ''}>📍 Haritada göster</button>${y ? `<button type="button" class="dugme kucuk" data-npcst="gor" data-ad="${esc(ad)}" title="Tüm istatistikler, zar atılabilir">📋 Karakter sayfası</button>${o.savasta || o.sahne ? '' : `<button type="button" class="dugme kucuk" data-npcst="savas" data-ad="${esc(ad)}" title="Can, ZS ve saldırılarıyla savaş haritasında bekler">⚔ Savaşa hazırla</button>`}` : `<button type="button" class="dugme kucuk" data-ki="stat" data-ad="${esc(ad)}" title="${d ? 'Defterdeki ırka ve mesleğe göre' : 'Adındaki mesleğe göre'} istatistik üretir">📋 Karakter sayfası üret</button>`}</div></div>`;
}
/* pencerenin içeriği (harita4.js zoTazele buradan alır): '' ise pencere gizlenir */
function kiIcerik(p) {
  const oda = !!kiOdaAd(), n = kiSayi(); if (p._kisi) { const h = kiKart(p._kisi); if (h) return h; p._kisi = ''; } const s = p._sk === 'kisi' ? (n || kiListe().length ? 'kisi' : 'oda') : oda ? 'oda' : 'kisi'; return s === 'kisi' ? (n || kiListe().length ? kiPanel() : '') : oda ? zoPanel() : '';
}
function kiAc(ad) { const k = HR.dmKok, p = zoPen(k, true); p._acik = true; p._sk = 'kisi'; p._kisi = ad || ''; p._h = ''; zoTazele(true); }
function kiGit(ad, sahne) {
  if (sahne && sahne !== dm.sahneAktif) { shGec(shListe().find(s => s.id === sahne)); setTimeout(() => { kiAc(ad); kiGit(ad); }, 900); return; }
  const j = hrDmJetonlar().find(x => x.ad === ad); if (j) zoGitHucre(agKare(j.x, j.y, j.boy || 1, agT(hrDm())));
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-ki]'); if (!b || !HR.dmKok || !HR.dmKok.contains(b)) return; const is = b.dataset.ki, p = zoPen(HR.dmKok); if (!p) return;
  if (is === 'git') { kiGit(b.dataset.ad, b.dataset.s); return; }
  if (is === 'stat') { npcStatSakla(npcStat(npcDefterden((typeof dfAdBul === 'function' && dfAdBul(b.dataset.ad)) || { ad: b.dataset.ad }))); dmKaydet(); hrDmYenile(); p._h = ''; zoTazele(true); return; }
  if (is === 'ac') p._kisi = b.dataset.ad; else { p._kisi = ''; p._sk = is; } p._h = ''; zoTazele(true);
});
document.addEventListener('input', e => {
  const t = e.target; if (!t.matches || !t.matches('[data-ki-not]')) return; const N = dm.npcNot = dm.npcNot || {}, v = t.value; if (v.trim()) N[t.dataset.kiNot] = v; else delete N[t.dataset.kiNot]; clearTimeout(kiAc.b); kiAc.b = setTimeout(dmKaydet, 400);
});
/* yer yeniden üretilince kaldırılan kişinin notu da gider */
if (typeof mkSil === 'function') { const _ms = mkSil; mkSil = function (ad) { const v = !!npcStatBul(ad), r = _ms.apply(this, arguments); if (v && !npcStatBul(ad) && dm.npcNot) delete dm.npcNot[ad]; return r; }; }
/* haritada NPC jetonuna tıklama */
document.addEventListener('DOMContentLoaded', () => { const _t = hrDmSec.tikla; hrDmSec.tikla = function (j) { if (j && j.npc && !j.yoldas) { kiAc(j.ad); return; } return _t && _t.apply(this, arguments); }; });
