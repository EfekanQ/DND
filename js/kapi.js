/* Kapılar: iki tarafta da çatıların üstünde, belirgin çizilir. Oyuncu yanındaki kapıyı kendisi açıp kapatır; kilit ve gizli kapı DM'dedir. */
'use strict';
const KAP_DM = typeof dm !== 'undefined';
const KAP_YAKIN = 1.2; // kare: bitişik (çapraz dahil) sayılan uzaklık
/* yan yana duran kanatlar (çift kapı, şehir kapısı; altıgende zikzak) birlikte açılır */
function kapGrup(H, d) { return kapKanat((H.duvarlar || []).filter(z => z.k && !z.gz === !d.gz), d, agT(H)); }
function kapKanat(L, d, T) {
  const G = [d], es = (a, b) => Math.abs(a - b) < 0.02, uc = (a, b) => [[a.x1, a.y1], [a.x2, a.y2]].some(p => [[b.x1, b.y1], [b.x2, b.y2]].some(q => es(p[0], q[0]) && es(p[1], q[1])));
  const hiza = (a, b) => !!T || Math.abs((a.x2 - a.x1) * (b.y2 - b.y1) - (a.y2 - a.y1) * (b.x2 - b.x1)) < 0.02;
  for (let i = 0; i < G.length && G.length < 8; i++) L.forEach(z => { if (!G.includes(z) && hiza(G[i], z) && uc(G[i], z)) G.push(z); });
  return G;
}
/* altıgende kapı, altıgenlerin kenarı boyunca zikzak parçalardan oluşur; bunların ortasından geçen düz çizgi (uçtan uca) */
function kapDuz(G) {
  const U = new Map(), an = (x, y) => Math.round(x * 50) + ',' + Math.round(y * 50); G.forEach(z => [[z.x1, z.y1], [z.x2, z.y2]].forEach(p => { const a = an(...p), q = U.get(a); if (q) q[1]++; else U.set(a, [p, 1]); }));
  const T = [...U.values()], uc = T.filter(q => q[1] === 1).map(q => q[0]), L = uc.length > 1 ? uc : T.map(q => q[0]); let a = L[0], b = L[1], en = -1; L.forEach((p, i) => L.slice(i + 1).forEach(q => { const u = Math.hypot(p[0] - q[0], p[1] - q[1]); if (u > en) { en = u; a = p; b = q; } }));
  const mx = G.reduce((t, z) => t + z.x1 + z.x2, 0) / G.length / 2 - (a[0] + b[0]) / 2, my = G.reduce((t, z) => t + z.y1 + z.y2, 0) / G.length / 2 - (a[1] + b[1]) / 2, w = b[0] - a[0], h = b[1] - a[1], k = (mx * -h + my * w) / (w * w + h * h || 1); return [a[0] - h * k, a[1] + w * k, b[0] - h * k, b[1] + w * k];
}
/* jetonun en yakın karesinin kapıya uzaklığı (kare) */
function kapMesafe(j, d, T) { return Math.min(...agKare(j.x, j.y, j.boy || 1, T).map(c => { const m = agM(c[0], c[1], T); return dvUzaklik(m[0], m[1], d); })); }
/* kapının iki yanındaki noktalar */
function kapYan(d, u) { const w = d.x2 - d.x1, h = d.y2 - d.y1, L = Math.hypot(w, h) || 1, x = (d.x1 + d.x2) / 2, y = (d.y1 + d.y2) / 2; return [1, -1].map(s => [x - h / L * u * s, y + w / L * u * s]); }

if (KAP_DM) {
  if (typeof GA_ALAN !== 'undefined') GA_ALAN.push('oyKapi');
  const oyAcar = H => H.oyKapi !== false && !dm.deneme;
  const gorunen = (H, d) => !d.gz && (!H.sis || kapYan(d, 0.55).some(([x, y]) => { const c = agH(x, y, agT(H)); return c[0] >= 0 && c[1] >= 0 && hsAlanAcik(H, c[0], c[1], 1, 1); }));
  const sade = d => ({ i: d.id, x1: d.x1, y1: d.y1, x2: d.x2, y2: d.y2, a: d.a ? 1 : 0 });
  const _hv = hrDmVeri; hrDmVeri = function () { const d = _hv.apply(this, arguments); if (d) d.kapilar = (hrDm().duvarlar || []).filter(z => z.k).map(z => Object.assign(sade(z), z.kl ? { kl: 1 } : {}, z.gz ? { gz: 1 } : {})); return d; };
  const _hg = haritaGorunum; haritaGorunum = function () {
    const a = arguments, t = this; return shYayinIle(() => { const d = _hg.apply(t, a); if (d) { const H = hrDm(), T = agT(H), L = (H.duvarlar || []).filter(z => z.k && (gorunen(H, z) || (T && !z.gz && kapGrup(H, z).some(q => gorunen(H, q))))); if (L.length) { d.kapilar = L.map(sade); if (oyAcar(H)) d.kapiAc = 1; } } return d; });
  };
  const _dm = esDmMesaj; esDmMesaj = function (conn, m) {
    if (!m || m.t !== 'kapi') return _dm.apply(this, arguments);
    const b = ES.baglantilar.get(conn.peer); if (!b || !b.esId) return; let ad = '', acik = false, kilit = false;
    const neden = kisiIle(b.esId, () => shYayinIle(() => {
      const H = hrDm(), T = agT(H), d = (H.duvarlar || []).find(z => z.k && z.id === String(m.id || '')); if (!d || !gorunen(H, d)) return 'Bu kapı artık yok.';
      if (!oyAcar(H)) return '🚪 Bu haritada kapıları DM açıyor.';
      const J = hrDmJetonlar().filter(z => (z.oyuncu || z.yoldas) && hsKimlik(z) === b.esId), ben = J.find(z => z.oyuncu); if (!J.length) return 'Jetonun bu haritada değil.';
      if (ben && ben.kilit) return '🔒 DM jetonunu kilitledi.'; const G = kapGrup(H, d); if (!J.some(j => !j.kilit && G.some(z => kapMesafe(j, z, T) <= KAP_YAKIN))) return '🚪 Önce kapının yanına git (en fazla 5 ft).';
      const I = dm.ini, x = I.liste[I.sira], benim = z => !!(z && z.kid && (kBul(z.kid) || { ch: {} }).ch.esId === b.esId); if (I.liste.some(benim) && !benim(x)) return '⏳ Savaşta kapıyı yalnızca kendi sıranda açabilirsin.';
      ad = (ben || J[0]).ad; if (G.some(z => z.kl)) { kilit = true; return '🔒 Kapı kilitli. Açmak için DM\'e ne yaptığını söyle.'; }
      acik = !d.a; G.forEach(z => { z.a = acik; }); H.duvarSurum = (H.duvarSurum || 0) + 1; if (typeof HS !== 'undefined') HS.gorA = ''; return '';
    }));
    if (neden) { esGonder(conn, { t: 'bildirim', metin: neden }); if (kilit && b._kpKilit !== m.id) { b._kpKilit = m.id; kayitEkle({ kim: ad, ne: '🔒 Kilitli kapıyı denedi', detay: '', toplam: '🚪' }); } return; }
    kayitEkle({ kim: ad, ne: acik ? '🚪 Kapıyı açtı' : '🚪 Kapıyı kapattı', detay: '', toplam: '🚪', oyuncu: true }); dmKaydet(); ES.cizBekle = true; hrDmYenile();
  };
  document.addEventListener('change', e => { if (!e.target.matches || !e.target.matches('[data-kp-oy]')) return; const H = dvDm(); if (e.target.checked) delete H.oyKapi; else H.oyKapi = false; dmKaydet(); hrDmYenile(); });
}

/* ---------- çizim ---------- */
{
  const _kk = hrKokOlustur; hrKokOlustur = function () { const k = _kk.apply(this, arguments); (k.querySelector('.kt-ustler') || k.querySelector('.hr-jetonlar')).insertAdjacentHTML('afterend', '<svg class="hr-kapi" xmlns="http://www.w3.org/2000/svg"></svg><div class="hr-igneler hr-tabelalar"></div>'); return k; };
}
/* kapalı çatının altındaki iç kapılar çizilmez; dış kapının bir yanı hep açıktadır */
function kapUstte(d, z) { const U = (Array.isArray(d.ustler) ? d.ustler : []).filter(u => u.tur !== 'agac' && !u.a); return U.length > 0 && kapYan(z, 0.9).every(([x, y]) => U.some(u => x > u.x && y > u.y && x < u.x + u.w && y < u.y + u.h)); }
function kapListe(k) { const d = k._d, L = Array.isArray(d && d.kapilar) ? d.kapilar.slice(0, 1500) : []; return hxDmMi(k) ? L : L.filter(z => !kapUstte(d, z)); }
function kapBenim(d) { return (d.jetonlar || []).filter(j => (j.ben || j.benim) && !j.kat2 && !j.kilit); }
function kapCiz(k) {
  const sv = k.querySelector('.hr-kapi'), d = k._d; if (!sv || !d) return; const dmMi = hxDmMi(k), L = kapListe(k), h = Math.max(10, +d.hucre || 50), ox = +d.ox || 0, oy = +d.oy || 0, [W, Hh] = hrSahneBoyut(d), T = agT(d), B = !dmMi && d.kapiAc ? kapBenim(d) : [], v = n => Math.round(n * h * 10) / 10;
  const uclar = new Set(L.map(z => z.x2 + ',' + z.y2)); /* çift kapının ikinci kanadı öteki uçtan menteşelidir */
  /* çok kanatlı kapıda tek düğme: jetona en yakın kanatta */
  const YK = new Set(); B.forEach(j => { let A = L.map(z => [z, kapMesafe(j, z, T)]).filter(q => q[1] <= KAP_YAKIN).sort((p, q) => p[1] - q[1]).map(q => q[0]); while (A.length) { const G = kapKanat(L, A[0], T); if (!G.some(z => YK.has(z))) YK.add(A[0]); A = A.filter(z => !G.includes(z)); } });
  const Lc = T ? [] : L; if (T) { let A = L.slice(); while (A.length) { const z = A[0], G = kapKanat(A.filter(q => !q.gz === !z.gz), z, T), [x1, y1, x2, y2] = kapDuz(G), uz = Math.hypot(x2 - x1, y2 - y1), n = uz > 1.3 ? 2 : 1, ort = [(x1 + x2) / 2, (y1 + y2) / 2], yk = G.find(q => YK.has(q)); A = A.filter(q => !G.includes(q)); const o = { i: (yk || z).i, a: z.a, gz: z.gz, kl: G.some(q => q.kl) ? 1 : 0, yk: !!yk, tam: uz };
    if (n === 1) Lc.push(Object.assign({}, o, { x1, y1, x2, y2, rx: uz / 2 })); else { Lc.push(Object.assign({}, o, { x1, y1, x2: ort[0], y2: ort[1], rx: uz / 2 }), Object.assign({}, o, { x1: ort[0], y1: ort[1], x2, y2, ek: 1 })); } } Lc.sort((a, b) => (a.ek ? 0 : 1) - (b.ek ? 0 : 1)); }
  const html = Lc.map(z => {
    const w = z.x2 - z.x1, u = z.y2 - z.y1, uz = Math.hypot(w, u) || 1, aci = Math.round(Math.atan2(u, w) * 1800 / Math.PI) / 10, yakin = T ? z.yk && !z.ek : YK.has(z), rx = T ? z.rx : uz / 2;
    const es = T ? !!z.ek : uclar.has(z.x1 + ',' + z.y1), kanat = `<g class="kn" transform="${es ? `translate(${v(uz)} 0) scale(-1 1)` : ''}${z.a ? ` rotate(-78 ${v(0.06)} 0)` : ''}"><rect class="th" x="${v(0.04)}" y="${v(-0.13)}" width="${v(uz - 0.08)}" height="${v(0.26)}" rx="${v(0.05)}"/><path class="cz" d="M${v(uz * 0.35)} ${v(-0.1)}v${v(0.2)}M${v(uz * 0.65)} ${v(-0.1)}v${v(0.2)}"/><circle class="kl" cx="${v(uz - 0.17)}" cy="0" r="${v(0.055)}"/></g>`;
    const rozet = yakin || (z.kl && !z.ek) ? `<g class="rz" transform="translate(${v(rx)} 0) rotate(${-aci})"${yakin ? ` data-kapi="${esc(z.i)}"` : ''}><title>${yakin ? (z.a ? 'Kapıyı kapat' : 'Kapıyı aç') : 'Kilitli kapı'}</title><circle r="${v(0.27)}"/><text font-size="${v(0.3)}" text-anchor="middle" dominant-baseline="central">${z.kl ? '🔒' : '🚪'}</text></g>` : '';
    return `<g class="kapi${z.a ? ' acik' : ''}${z.kl ? ' kilitli' : ''}${z.gz ? ' gizli' : ''}${yakin ? ' yakin' : ''}" transform="translate(${ox + z.x1 * h} ${oy + z.y1 * h}) rotate(${aci})">${T ? `<rect class="tb" x="${v(z.ek ? -0.02 : -0.1)}" y="${v(-0.25)}" width="${v(uz + (z.tam > 1.3 ? 0.12 : 0.2))}" height="${v(0.5)}" rx="${v(0.07)}"/>` : ''}${z.a ? `<rect class="es" x="0" y="${v(-0.17)}" width="${v(uz)}" height="${v(0.34)}"/>` : ''}${kanat}${rozet}</g>`;
  }).join('');
  const a = W + 'x' + Hh + ':' + h + ':' + html; if (sv._h === a) return; sv._h = a; sv.setAttribute('width', W); sv.setAttribute('height', Hh); sv.setAttribute('viewBox', `0 0 ${W} ${Hh}`); sv.style.setProperty('--kpk', Math.max(1.5, h * 0.05) + 'px'); sv.innerHTML = html;
}
{ const _x = hxCiz; hxCiz = function (k) { const r = _x.apply(this, arguments); try { kapCiz(k); } catch (e) { console.error(e); } return r; }; }

/* ---------- oyuncu: kapıya dokununca açılır; sürüklerse harita kayar ---------- */
if (!KAP_DM) {
  const _b = hxBas; hxBas = function (k, e) {
    const d = k._d; if (hxDmMi(k) || !d || !k._g || k._mod || (typeof HR !== 'undefined' && HR.sablon) || (e.pointerType === 'mouse' && e.button !== 0) || !e.target.closest || e.target.closest('.hx-arac, .hx-panel, .hv-rozet, .hr-zoom, .hr-igne, .kt-katlar, .kt-serit')) return _b.apply(this, arguments);
    const rz = e.target.closest('[data-kapi]'); let z = rz && (d.kapilar || []).find(q => q.i === rz.dataset.kapi);
    if (!z && !e.target.closest('.hr-jeton')) { const h = Math.max(10, +d.hucre || 50), [px, py] = hrSahneNokta(k, e), x = (px - (+d.ox || 0)) / h, y = (py - (+d.oy || 0)) / h; let en = e.pointerType === 'touch' ? 0.45 : 0.32; kapListe(k).forEach(q => { const u = dvUzaklik(x, y, q); if (u < en) { en = u; z = q; } }); }
    if (!z) return _b.apply(this, arguments);
    const id = e.pointerId, bas = [e.clientX, e.clientY], son = ev => { if (ev.pointerId !== id) return; removeEventListener('pointerup', son, true); removeEventListener('pointercancel', son, true); if (ev.type === 'pointerup' && Math.hypot(ev.clientX - bas[0], ev.clientY - bas[1]) < 10 && !(typeof HR_PM !== 'undefined' && (HR_PM.aktif || HR_PM.iptal))) esGonder(ES.conn, { t: 'kapi', id: z.i }); };
    addEventListener('pointerup', son, true); addEventListener('pointercancel', son, true); if (rz) { e.preventDefault(); return true; } return _b.apply(this, arguments);
  };
}
