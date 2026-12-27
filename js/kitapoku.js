/* Kitap okuyucu: sayfa çevirmeli kitap. Düzenleyici (kitap.html), DM paneli, oyuncu ekranı ve indirilen tek dosya
   aynı kodu kullanır. Fabrika kendi başına yeter: indirilen dosyaya olduğu gibi yazılır, dışarıdan bir şey çağırmaz. */
'use strict';

function kitapOkuFabrika() {
  const FONT = {
    georgia: ['Georgia', "Georgia, 'Times New Roman', serif"],
    palatino: ['Palatino', "'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif"],
    times: ['Times', "'Times New Roman', Times, serif"],
    elyazi: ['El yazısı', "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive"],
    imza: ['İmza', "'Segoe Script', 'Brush Script MT', 'Snell Roundhand', cursive"],
    daktilo: ['Daktilo', "'Courier New', Courier, monospace"],
    duz: ['Düz', "'Segoe UI', Roboto, Arial, sans-serif"],
    afis: ['Afiş', "Impact, 'Arial Black', sans-serif"],
  };
  const SEKIL = { dikdortgen: 'Dikdörtgen', daire: 'Daire', cizgi: 'Çizgi', elmas: 'Elmas', ayrac: 'Süslü ayraç', kose: 'Köşe süsü', muhur: 'Mum mühür' };
  const DOKU = { yok: 'Düz', parsomen: 'Parşömen', eski: 'Eski kâğıt', cizgili: 'Çizgili', kareli: 'Kareli', deri: 'Deri kapak' };
  const SAYFA_EN = 100, OGE_EN = 128;

  /* ---------- veriyi temizle: dosyadan ya da oturumdan gelen kitap da buradan geçer */
  const say = (v, y, a, b) => { const n = Number(v); return Math.min(b, Math.max(a, v === '' || v == null || !Number.isFinite(n) ? y : n)); };
  const renk = (v, y) => /^#[0-9a-f]{6}$/i.test(String(v || '')) ? String(v) : y;
  const sec = (v, L, y) => Object.prototype.hasOwnProperty.call(L, String(v)) ? String(v) : y;
  const gid = v => /^g[0-9a-z]{4,40}$/.test(String(v || '')) ? String(v) : '';
  const yeniId = h => h + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const idAl = (v, h) => /^[a-z0-9]{1,40}$/i.test(String(v || '')) ? String(v) : yeniId(h);
  function duzeltOge(e, W, H) {
    if (!e || typeof e !== 'object' || !['yazi', 'gorsel', 'sekil'].includes(e.t)) return null;
    const o = { id: idAl(e.id, 'o'), t: e.t, x: say(e.x, 0, -W, W * 2), y: say(e.y, 0, -H, H * 2), w: say(e.w, 200, 1, W * 3), h: say(e.h, 100, 1, H * 3), don: say(e.don, 0, -360, 360), op: say(e.op, 1, 0.05, 1) };
    if (e.kilit) o.kilit = true;
    if (e.t === 'yazi') Object.assign(o, { m: String(e.m == null ? '' : e.m).slice(0, 60000), f: sec(e.f, FONT, 'georgia'), b: say(e.b, 18, 6, 200), sa: say(e.sa, 1.4, 0.8, 3), r: renk(e.r, '#2b2118'), zr: e.zr ? renk(e.zr, '') : '', kal: !!e.kal, ita: !!e.ita, alt: !!e.alt, hz: ['sol', 'orta', 'sag', 'yasla'].includes(e.hz) ? e.hz : 'sol', dk: ['ust', 'orta', 'alt'].includes(e.dk) ? e.dk : 'ust', ilk: !!e.ilk });
    else {
      Object.assign(o, { kr: renk(e.kr, '#5a452d'), kk: say(e.kk, 0, 0, 40), yr: say(e.yr, 0, 0, 400), gol: !!e.gol });
      if (e.t === 'gorsel') Object.assign(o, { g: gid(e.g), sg: ['doldur', 'sigdir'].includes(e.sg) ? e.sg : 'doldur', px: say(e.px, 50, 0, 100), py: say(e.py, 50, 0, 100), yak: say(e.yak, 1, 1, 5), ters: !!e.ters, par: say(e.par, 100, 20, 200), kon: say(e.kon, 100, 20, 200), sep: say(e.sep, 0, 0, 100), gri: say(e.gri, 0, 0, 100) });
      else Object.assign(o, { s: sec(e.s, SEKIL, 'dikdortgen'), r: renk(e.r, '#5a452d'), bos: !!e.bos });
    }
    return o;
  }
  function duzelt(k) {
    k = k && typeof k === 'object' ? k : {};
    const w = Math.round(say(k.w, 600, 300, 1400)), h = Math.round(say(k.h, 840, 300, 1400));
    const L = (Array.isArray(k.sayfalar) ? k.sayfalar : []).slice(0, SAYFA_EN).map(p => {
      p = p && typeof p === 'object' ? p : {};
      const gor = new Set(); const og = (Array.isArray(p.og) ? p.og : []).slice(0, OGE_EN).map(e => duzeltOge(e, w, h)).filter(Boolean);
      og.forEach(o => { if (gor.has(o.id)) o.id = yeniId('o'); gor.add(o.id); });
      return { id: idAl(p.id, 's'), ad: String(p.ad || '').slice(0, 80), zemin: renk(p.zemin, '#eadbb7'), doku: sec(p.doku, DOKU, 'parsomen'), zg: gid(p.zg), zs: p.zs === 'sigdir' ? 'sigdir' : 'doldur', og };
    });
    if (!L.length) L.push({ id: yeniId('s'), ad: '', zemin: '#eadbb7', doku: 'parsomen', zg: '', zs: 'doldur', og: [] });
    return { v: 1, id: idAl(k.id, 'k'), ad: String(k.ad || '').slice(0, 120), yazar: String(k.yazar || '').slice(0, 120), w, h, z: say(k.z, 0, 0, 9e15), sablon: !!k.sablon, sayfalar: L };
  }
  /* kitapta geçen görsel kimlikleri */
  function gorselleri(k) { const S = new Set(); k.sayfalar.forEach(p => { if (p.zg) S.add(p.zg); p.og.forEach(o => { if (o.g) S.add(o.g); }); }); return [...S]; }

  /* ---------- sayfayı çiz */
  const es = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function ogStil(o) {
    let s = `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;opacity:${o.op};`;
    if (o.don) s += `transform:rotate(${o.don}deg);`;
    if (o.t === 'yazi') { s += `justify-content:${{ ust: 'flex-start', orta: 'center', alt: 'flex-end' }[o.dk]};`; if (o.zr) s += `background:${o.zr};padding:12px 14px;`; }
    else if (o.t === 'gorsel' || o.s === 'dikdortgen') s += `border-radius:${o.yr}px;${o.kk ? `border:${o.kk}px solid ${o.kr};` : ''}${o.gol ? 'box-shadow:0 6px 18px rgba(0,0,0,.35);' : ''}${o.t === 'sekil' && !o.bos ? `background:${o.r};` : ''}`;
    else if (o.s === 'daire') s += `border-radius:50%;${o.kk ? `border:${o.kk}px solid ${o.kr};` : ''}${o.gol ? 'box-shadow:0 6px 18px rgba(0,0,0,.35);' : ''}${o.bos ? '' : `background:${o.r};`}`;
    else if (o.s === 'cizgi') s += `background:${o.r};border-radius:${o.yr}px;`;
    return s;
  }
  function yaziStil(o) { return `font-family:${FONT[o.f][1]};font-size:${o.b}px;line-height:${o.sa};color:${o.r};text-align:${{ sol: 'left', orta: 'center', sag: 'right', yasla: 'justify' }[o.hz]};${o.kal ? 'font-weight:700;' : ''}${o.ita ? 'font-style:italic;' : ''}${o.alt ? 'text-decoration:underline;' : ''}`; }
  const SVG = {
    elmas: r => `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 0 100 50 50 100 0 50Z" fill="${r}"/></svg>`,
    ayrac: r => `<svg viewBox="0 0 300 30" preserveAspectRatio="xMidYMid meet"><g fill="none" stroke="${r}" stroke-width="1.6" stroke-linecap="round"><path d="M4 15H112M296 15H188M112 15c10-14 24-10 22 0-2 8-14 6-11-1M188 15c-10-14-24-10-22 0 2 8 14 6 11-1"/></g><path d="M150 5l8 10-8 10-8-10Z" fill="${r}"/><circle cx="4" cy="15" r="2.6" fill="${r}"/><circle cx="296" cy="15" r="2.6" fill="${r}"/></svg>`,
    kose: r => `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="none" stroke="${r}" stroke-width="2.4" stroke-linecap="round"><path d="M4 98V22C4 10 10 4 22 4H98M12 80V30C12 18 18 12 30 12H80"/><path d="M12 46c16 2 24-8 20-18-3-8-14-6-12 2 1 5 7 5 8 1M46 12c2 16-8 24-18 20"/></g><circle cx="12" cy="86" r="3" fill="${r}"/><circle cx="86" cy="12" r="3" fill="${r}"/></svg>`,
    muhur: r => `<svg viewBox="0 0 100 100"><path d="M50 3c9 0 12 5 20 8s15 5 18 13 1 13 5 21 5 14 0 22-9 9-14 16-10 13-19 13-13 0-21 1-16-2-21-9-5-13-10-20-7-13-4-22 5-12 7-20 6-14 14-17S38 3 50 3Z" fill="${r}"/><path d="M50 3c9 0 12 5 20 8s15 5 18 13 1 13 5 21 5 14 0 22c2-30-14-54-55-60C41 4 45 3 50 3Z" fill="#fff" opacity=".16"/><circle cx="50" cy="50" r="31" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><circle cx="50" cy="51.5" r="31" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.4"/><path d="M50 28l6 15 16 1-12.500 10 4.500 16-14-9-14 9 4.500-16-12.500-10 16-1Z" fill="#000" opacity=".26"/></svg>`,
  };
  function ogIc(o, gor) {
    if (o.t === 'yazi') return `<div class="ko-yz${o.ilk ? ' ilk' : ''}" style="${es(yaziStil(o))}">${es(o.m)}</div>`;
    if (o.t === 'gorsel') {
      const v = o.g ? gor(o.g) : ''; if (!v) return `<div class="ko-bekle" data-ko-bekle="${o.g}">🖼</div>`;
      const f = [o.par !== 100 ? `brightness(${o.par}%)` : '', o.kon !== 100 ? `contrast(${o.kon}%)` : '', o.sep ? `sepia(${o.sep}%)` : '', o.gri ? `grayscale(${o.gri}%)` : ''].filter(Boolean).join(' ');
      return `<img src="${es(v)}" alt="" draggable="false" style="object-fit:${o.sg === 'sigdir' ? 'contain' : 'cover'};object-position:${o.px}% ${o.py}%;transform-origin:${o.px}% ${o.py}%;transform:scale(${o.ters ? -o.yak : o.yak},${o.yak});${f ? `filter:${f};` : ''}">`;
    }
    return SVG[o.s] ? SVG[o.s](o.r) : '';
  }
  function ogHTML(o, gor) { return `<div class="ko-og ${o.t}" data-og="${o.id}" style="${es(ogStil(o))}">${ogIc(o, gor)}</div>`; }
  function zeminIc(p, gor) { if (!p.zg) return ''; const v = gor(p.zg); return v ? `<img class="ko-zg" src="${es(v)}" alt="" draggable="false" style="object-fit:${p.zs === 'sigdir' ? 'contain' : 'cover'}">` : `<div class="ko-bekle ko-zg" data-ko-bekle="${p.zg}">🖼</div>`; }
  function sayfa(p, k, gor) { return `<div class="ko-s doku-${p.doku}" style="width:${k.w}px;height:${k.h}px;background-color:${p.zemin}">${zeminIc(p, gor)}${p.og.map(o => ogHTML(o, gor)).join('')}</div>`; }

  const CSS = `
.ko-s{position:relative;overflow:hidden;transform-origin:0 0;text-align:left;font-variant-emoji:normal;-webkit-text-size-adjust:none;text-size-adjust:none}
.ko-s *{box-sizing:border-box}
.ko-s.doku-parsomen{background-image:radial-gradient(ellipse at 18% 12%,rgba(255,255,255,.28),transparent 42%),radial-gradient(ellipse at 82% 78%,rgba(120,80,30,.12),transparent 46%),radial-gradient(ellipse at 50% 50%,transparent 58%,rgba(96,62,20,.26) 100%)}
.ko-s.doku-eski{background-image:radial-gradient(circle at 12% 88%,rgba(84,50,14,.34),transparent 24%),radial-gradient(circle at 90% 8%,rgba(84,50,14,.3),transparent 22%),radial-gradient(circle at 70% 60%,rgba(120,80,30,.14),transparent 16%),radial-gradient(circle at 30% 34%,rgba(120,80,30,.12),transparent 13%),radial-gradient(ellipse at 50% 50%,transparent 46%,rgba(70,40,10,.46) 100%)}
.ko-s.doku-cizgili{background-image:repeating-linear-gradient(to bottom,transparent 0 31px,rgba(60,80,120,.28) 31px 32px)}
.ko-s.doku-kareli{background-image:repeating-linear-gradient(to bottom,transparent 0 19px,rgba(60,80,120,.22) 19px 20px),repeating-linear-gradient(to right,transparent 0 19px,rgba(60,80,120,.22) 19px 20px)}
.ko-s.doku-deri{background-image:radial-gradient(ellipse at 35% 22%,rgba(255,255,255,.14),transparent 50%),radial-gradient(ellipse at 50% 50%,transparent 48%,rgba(0,0,0,.42) 100%),linear-gradient(to right,rgba(0,0,0,.38),rgba(255,255,255,.07) 5%,transparent 9%)}
.ko-zg{position:absolute;inset:0;width:100%;height:100%;display:block}
.ko-og{position:absolute}.ko-og.yazi{display:flex;flex-direction:column;overflow:hidden}.ko-og.gorsel{overflow:hidden}
.ko-og.gorsel>img{display:block;width:100%;height:100%;max-width:none;max-height:none;margin:0;border-radius:0;box-shadow:none}.ko-og>svg{display:block;width:100%;height:100%}
.ko-yz{flex:none;white-space:pre-wrap;overflow-wrap:break-word;letter-spacing:normal;min-height:1em}.ko-yz.ilk::first-letter{float:left;font-size:3.2em;line-height:.8;padding:.06em .1em 0 0;font-weight:700}
.ko-bekle{display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:rgba(90,69,45,.16);font-size:34px;opacity:.55}
.ko{position:fixed;inset:0;z-index:6000;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 38%,#3a3340,#17141b 78%);color:#edeaf2;font:14px/1.4 'Segoe UI',system-ui,Roboto,sans-serif;user-select:none;-webkit-user-select:none}
.ko[hidden]{display:none}.ko-ust,.ko-alt{display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(12,10,15,.55)}
.ko-ad{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}.ko-ad small{opacity:.65;font-weight:400;margin-left:8px}
.ko button.ko-d{min-width:36px;height:36px;padding:0 10px;margin:0;border:1px solid rgba(255,255,255,.18);border-radius:8px;background:rgba(255,255,255,.07);color:inherit;font:inherit;font-size:16px;line-height:1;cursor:pointer;box-shadow:none}
.ko button.ko-d:hover{background:rgba(255,255,255,.18)}.ko button.ko-d:disabled{opacity:.3;cursor:default}.ko button.ko-d:focus-visible,.ko input:focus-visible{outline:2px solid #ff9a78;outline-offset:2px}
.ko-alt{justify-content:center}.ko-alt input[type=range]{flex:1;max-width:460px;min-width:60px;accent-color:#f0744f}.ko-no{min-width:84px;text-align:center;font-variant-numeric:tabular-nums}
.ko-sahne{position:relative;flex:1;min-height:0;display:flex;overflow:hidden;touch-action:none;cursor:pointer}.ko-sahne.yakin{overflow:auto;cursor:grab}
.ko-kitap{position:relative;flex:none;margin:auto;perspective:2600px;transition:transform .55s ease}
.ko-y{position:absolute;top:0;overflow:hidden;box-shadow:0 14px 44px rgba(0,0,0,.5)}.ko-y:empty{display:none}
.ko-y.sol::after,.ko-y.sag::after,.ko-yuz::after{content:'';position:absolute;inset:0;pointer-events:none}
.ko-y.sol::after,.ko-yuz.arka::after{background:linear-gradient(to left,rgba(0,0,0,.34),rgba(0,0,0,.08) 5%,transparent 13%)}
.ko-y.sag::after,.ko-yuz.on::after{background:linear-gradient(to right,rgba(0,0,0,.3),rgba(0,0,0,.07) 5%,transparent 12%)}
.ko-yap{position:absolute;top:0;transform-style:preserve-3d;transform-origin:0 50%;z-index:3;will-change:transform}
.ko-yuz{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}.ko-yuz.arka{transform:rotateY(180deg)}
.ko-yuz.bos{background:#d9c9a3}.ko-golge{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:2}
.ko-ic{position:absolute;top:54px;left:12px;z-index:5;max-height:min(60vh,460px);width:min(300px,calc(100% - 24px));overflow:auto;background:#241f2a;border:1px solid rgba(255,255,255,.18);border-radius:10px;padding:6px;box-shadow:0 16px 40px rgba(0,0,0,.5)}.ko-ic[hidden]{display:none}
.ko-ic button{display:flex;width:100%;gap:10px;justify-content:space-between;padding:9px 10px;margin:0;border:0;border-radius:7px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;box-shadow:none}.ko-ic button:hover{background:rgba(255,255,255,.1)}
@media(max-width:520px){.ko-ad small,.ko .ko-gen{display:none}}
`;
  function stilEkle() { if (document.getElementById('ko-stil')) return; const s = document.createElement('style'); s.id = 'ko-stil'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- okuyucu penceresi. sec: { gorsel(id) → adres, kapat: işlev | false, sayfa: başlangıç } */
  const API = { FONT, SEKIL, DOKU, SAYFA_EN, OGE_EN, duzelt, duzeltOge, gorselleri, yeniId, sayfa, ogHTML, ogIc, ogStil, yaziStil, stilEkle, ac, acik: null };
  function ac(k, S) {
    S = S || {}; stilEkle(); if (API.acik) API.acik.kapat(true);
    const gor = S.gorsel || (() => ''), P = k.sayfalar, n = P.length, kok = document.createElement('div');
    const T = { cift: false, i: 0, z: 1, o: 1, yap: null, raf: 0 }; // i: açık yaprak (çift sayfa) ya da sayfa (tek)
    const icin = P.map((p, j) => [p.ad, j]).filter(x => x[0]);
    kok.className = 'ko'; kok.tabIndex = -1; kok.setAttribute('role', 'dialog'); kok.setAttribute('aria-modal', 'true'); kok.setAttribute('aria-label', k.ad || 'Kitap');
    kok.innerHTML = `<div class="ko-ust">${icin.length > 1 ? '<button type="button" class="ko-d" data-ko="ic" title="İçindekiler" aria-label="İçindekiler">☰</button>' : ''}<div class="ko-ad">${es(k.ad || 'Adsız kitap')}${k.yazar ? `<small>${es(k.yazar)}</small>` : ''}</div>
      <button type="button" class="ko-d" data-ko="uzak" title="Uzaklaş" aria-label="Uzaklaş">−</button><button type="button" class="ko-d" data-ko="yakin" title="Yakınlaş" aria-label="Yakınlaş">+</button>
      ${document.fullscreenEnabled ? '<button type="button" class="ko-d ko-gen" data-ko="tam" title="Tam ekran" aria-label="Tam ekran">⛶</button>' : ''}${S.kapat === false ? '' : '<button type="button" class="ko-d" data-ko="kapat" title="Kapat (Esc)" aria-label="Kapat">✕</button>'}</div>
      <div class="ko-ic" hidden>${icin.map(([a, j]) => `<button type="button" data-ko-git="${j}"><span>${es(a)}</span><b>${j + 1}</b></button>`).join('')}</div>
      <div class="ko-sahne"><div class="ko-kitap"><div class="ko-y sol"></div><div class="ko-y sag"></div></div></div>
      <div class="ko-alt"><button type="button" class="ko-d" data-ko="geri" title="Önceki sayfa (←)" aria-label="Önceki sayfa">‹</button><input type="range" min="0" step="1" aria-label="Sayfaya git"><span class="ko-no" aria-live="polite"></span><button type="button" class="ko-d" data-ko="ileri" title="Sonraki sayfa (→)" aria-label="Sonraki sayfa">›</button></div>`;
    (S.yer || document.body).appendChild(kok);
    const $ = q => kok.querySelector(q), sahne = $('.ko-sahne'), kitap = $('.ko-kitap'), sol = $('.ko-y.sol'), sag = $('.ko-y.sag'), cubuk = $('input[type=range]'), no = $('.ko-no');
    const son = () => T.cift ? Math.floor(n / 2) : n - 1;
    const solu = i => T.cift ? i * 2 - 1 : -1, sagi = i => T.cift ? i * 2 : i;
    const ilkSayfa = i => T.cift ? Math.max(0, i * 2 - 1) : i;
    const yeri = s => T.cift ? Math.floor((s + 1) / 2) : s;
    const cizS = j => j >= 0 && j < n ? sayfa(P[j], k, gor).replace('style="', `style="transform:scale(${T.o});`) : '';
    const kaydir = i => { if (!T.cift) return ''; const a = solu(i) >= 0, b = sagi(i) < n; return a && b ? '' : `translateX(${a ? 25 : -25}%)`; };
    function goster() {
      sol.innerHTML = T.cift ? cizS(solu(T.i)) : ''; sag.innerHTML = cizS(sagi(T.i)); kitap.style.transform = kaydir(T.i); durum(T.i);
      // sıradaki sayfanın görselleri de istensin
      [sagi(T.i) + 1, sagi(T.i) + 2].forEach(j => { if (P[j]) gorselleri({ sayfalar: [P[j]] }).forEach(g => gor(g)); });
    }
    function durum(i) {
      cubuk.max = son(); cubuk.value = i; $('[data-ko=geri]').disabled = i <= 0; $('[data-ko=ileri]').disabled = i >= son();
      const a = solu(i), b = sagi(i); no.textContent = (a >= 0 && b < n ? `${a + 1}–${b + 1}` : (a >= 0 ? a : b) + 1) + ' / ' + n;
    }
    function boyutla() {
      const W = sahne.clientWidth, H = sahne.clientHeight; if (!W || !H) return;
      const cift = n > 1 && W > H * (k.w / k.h) * 1.25; bitir();
      if (cift !== T.cift) { const s = ilkSayfa(T.i); T.cift = cift; T.i = Math.min(son(), yeri(s)); }
      T.o = Math.max(0.1, Math.min((W - 28) / (k.w * (cift ? 2 : 1)), (H - 28) / k.h, 2.2)) * T.z;
      const w = k.w * T.o, h = k.h * T.o; kitap.style.width = w * (cift ? 2 : 1) + 'px'; kitap.style.height = h + 'px';
      [sol, sag].forEach(e => { e.style.width = w + 'px'; e.style.height = h + 'px'; }); sol.style.left = 0; sag.style.left = (cift ? w : 0) + 'px';
      goster();
    }
    /* yaprak: ön yüzü sağdaki, arka yüzü çevrilince soldaki sayfa. açı 0 = sağda, 180 = solda */
    function yaprak(yon) {
      const a = T.i, b = a + yon; if (b < 0 || b > son()) return null;
      const alt = Math.min(a, b), ust = Math.max(a, b), y = document.createElement('div'), w = k.w * T.o;
      y.className = 'ko-yap'; y.style.cssText = `width:${w}px;height:${k.h * T.o}px;left:${T.cift ? w : 0}px`;
      y.innerHTML = `<div class="ko-yuz on">${cizS(sagi(alt))}<div class="ko-golge"></div></div><div class="ko-yuz arka${T.cift ? '' : ' bos'}">${T.cift ? cizS(solu(ust)) : ''}<div class="ko-golge"></div></div>`;
      sol.innerHTML = T.cift ? cizS(solu(alt)) : ''; sag.innerHTML = cizS(sagi(ust)); kitap.appendChild(y); kitap.style.transform = kaydir(b); durum(b);
      T.yap = { y, yon, hedef: b, aci: yon > 0 ? 0 : 180 }; egil(T.yap.aci); return T.yap;
    }
    function egil(a) { T.yap.aci = a; T.yap.y.style.transform = `rotateY(${-a}deg)`; const g = Math.sin(a * Math.PI / 180) * 0.34; T.yap.y.querySelectorAll('.ko-golge').forEach(e => { e.style.opacity = g; }); }
    function bitir(vazgec) { if (!T.yap) return; cancelAnimationFrame(T.raf); clearTimeout(T.zam); const y = T.yap; T.yap = null; y.y.remove(); if (!vazgec) T.i = y.hedef; goster(); }
    function oynat(vazgec) {
      const y = T.yap, bas = y.aci, hedef = (y.yon > 0) !== !!vazgec ? 180 : 0; if (vazgec) { kitap.style.transform = kaydir(T.i); durum(T.i); }
      const sure = document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160 + 560 * Math.abs(hedef - bas) / 180; if (!sure) { bitir(vazgec); return; }
      const t0 = performance.now(), adim = t => { if (T.yap !== y) return; const u = Math.min(1, Math.max(0, (t - t0) / sure)), v = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; egil(bas + (hedef - bas) * v); if (u < 1) T.raf = requestAnimationFrame(adim); else bitir(vazgec); };
      T.raf = requestAnimationFrame(adim); T.zam = setTimeout(() => { if (T.yap === y) bitir(vazgec); }, sure + 400);
    }
    function cevir(yon) { bitir(); if (yaprak(yon)) oynat(); }
    function git(s) { bitir(); T.i = Math.max(0, Math.min(son(), yeri(s))); goster(); }
    function yakin(z) { const e = T.z; T.z = Math.max(1, Math.min(4, z)); if (e === T.z) return; const ox = (sahne.scrollLeft + sahne.clientWidth / 2) / sahne.scrollWidth, oy = (sahne.scrollTop + sahne.clientHeight / 2) / sahne.scrollHeight; sahne.classList.toggle('yakin', T.z > 1); boyutla(); sahne.scrollLeft = ox * sahne.scrollWidth - sahne.clientWidth / 2; sahne.scrollTop = oy * sahne.scrollHeight - sahne.clientHeight / 2; }
    function tam() { if (document.fullscreenElement) document.exitFullscreen(); else kok.requestFullscreen().catch(() => {}); }
    function kapat(sessiz) { if (API.acik !== nesne) return; API.acik = null; clearInterval(bek); cancelAnimationFrame(T.raf); clearTimeout(T.zam); T.yap = null; if (goz) goz.disconnect(); document.removeEventListener('keydown', tus, true); if (document.fullscreenElement === kok) document.exitFullscreen(); kok.remove(); if (!sessiz && typeof S.kapat === 'function') S.kapat(); }
    function tus(e) {
      const K = e.key; let ok = true; if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (K === 'ArrowRight' || K === 'PageDown' || (K === ' ' && !(e.target.closest && e.target.closest('button')))) cevir(1); else if (K === 'ArrowLeft' || K === 'PageUp') cevir(-1); else if (K === 'Home') git(0); else if (K === 'End') git(n - 1);
      else if (K === '+' || K === '=') yakin(T.z * 1.3); else if (K === '-') yakin(T.z / 1.3); else if (K === 'Escape' && S.kapat !== false) { if (!$('.ko-ic').hidden) $('.ko-ic').hidden = true; else kapat(); } else ok = false;
      if (ok) e.preventDefault(); if (ok || !['Tab', 'Enter', 'F5', 'F11', 'F12'].includes(K)) e.stopImmediatePropagation();
    }
    kok.addEventListener('click', e => {
      const g = e.target.closest('[data-ko-git]'); if (g) { $('.ko-ic').hidden = true; git(+g.dataset.koGit); return; }
      const b = e.target.closest('[data-ko]'); if (!b) return; const a = b.dataset.ko;
      if (a === 'ileri') cevir(1); else if (a === 'geri') cevir(-1); else if (a === 'yakin') yakin(T.z * 1.3); else if (a === 'uzak') yakin(T.z / 1.3); else if (a === 'tam') tam(); else if (a === 'kapat') kapat(); else if (a === 'ic') $('.ko-ic').hidden = !$('.ko-ic').hidden;
    });
    cubuk.addEventListener('input', () => { bitir(); T.i = +cubuk.value; goster(); });
    /* sürükleyerek çevir; kısa dokunuş: sağ yarı ileri, sol yarı geri. Yakınken sürükleme sayfayı kaydırır */
    let B = null;
    sahne.addEventListener('pointerdown', e => { if (e.button || B) return; $('.ko-ic').hidden = true; B = { id: e.pointerId, x: e.clientX, y: e.clientY, sl: sahne.scrollLeft, st: sahne.scrollTop, z: performance.now() }; try { sahne.setPointerCapture(e.pointerId); } catch (er) { /* yok */ } });
    sahne.addEventListener('pointermove', e => {
      if (!B || e.pointerId !== B.id) return; const dx = e.clientX - B.x, dy = e.clientY - B.y;
      if (T.z > 1) { if (Math.hypot(dx, dy) > 5) B.kaydi = true; sahne.scrollLeft = B.sl - dx; sahne.scrollTop = B.st - dy; return; }
      if (!B.yon) { if (Math.abs(dx) < 8) return; bitir(); B.yon = dx < 0 ? 1 : -1; B.kaydi = true; if (!yaprak(B.yon)) B.yon = 2; }
      if (B.yon === 2 || !T.yap) return; const gen = sahne.getBoundingClientRect().width * .42, u = Math.max(0, Math.min(1, -dx * B.yon / gen)); B.u = u; egil(B.yon > 0 ? u * 180 : 180 - u * 180);
    });
    const birak = e => {
      if (!B || e.pointerId !== B.id) return; const b = B; B = null;
      if (b.yon && b.yon !== 2 && T.yap) { oynat(e.type === 'pointercancel' || !(b.u > .3 || (b.u > .05 && performance.now() - b.z < 260))); return; }
      if (b.kaydi || e.type === 'pointercancel' || T.z > 1) return; const r = kitap.getBoundingClientRect(); cevir(T.cift ? (e.clientX > r.left + r.width / 2 ? 1 : -1) : e.clientX > r.left + r.width * .35 ? 1 : -1);
    };
    sahne.addEventListener('pointerup', birak); sahne.addEventListener('pointercancel', birak);
    sahne.addEventListener('dblclick', e => e.preventDefault());
    let tek = 0; sahne.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey) { yakin(T.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12)); return; } if (T.z > 1) { sahne.scrollTop += e.deltaY; sahne.scrollLeft += e.deltaX; return; } const t = performance.now(); if (t - tek < 320 || Math.abs(e.deltaY) < 8) return; tek = t; cevir(e.deltaY > 0 ? 1 : -1); }, { passive: false });
    document.addEventListener('keydown', tus, true);
    /* görseli sonradan gelen sayfalar (çevrimiçi oturum) */
    function yenile() { if (!T.yap && !B && kok.querySelector('[data-ko-bekle]')) goster(); }
    const bek = setInterval(yenile, 4000);
    const goz = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => boyutla()) : null; if (goz) goz.observe(sahne); else window.addEventListener('resize', boyutla);
    const nesne = { kapat, git, cevir, yenile, kok, durum: () => ({ cift: T.cift, i: T.i, son: son(), z: T.z, donuyor: !!T.yap }) }; API.acik = nesne;
    boyutla(); if (S.sayfa) git(S.sayfa); kok.focus({ preventScroll: true }); return nesne;
  }
  return API;
}
const KitapOku = kitapOkuFabrika();
