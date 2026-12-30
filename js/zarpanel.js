'use strict';
/* Oyuncunun zar paneli düzeni: ozPanel'in çizdiği parçaları yeniden sıralar, hiçbirini silmez.
   Üstte büyük son zar, sonra normal/avantaj/dezavantaj, durumlar, hedef ve siper, serbest zar, eski zarlar. */
if (typeof ozPanel === 'function' && typeof dm === 'undefined') {
  const ACIK = new WeakSet(); // ayrıntısı açılmış eski zarlar
  const kutu = (cls, ...ic) => { const d = document.createElement('div'); d.className = cls; ic.filter(Boolean).forEach(x => d.append(x)); return d; };
  /* "d20[4,17] +5" → zar kutucukları; sayılmayan d20'nin üstü çizilir */
  const zarlar = (satir, tum) => {
    const mod = (/\((avantaj|dezavantaj)\)/.exec(tum) || [])[1]; let ilk = true;
    const T = []; const w = document.createTreeWalker(satir, NodeFilter.SHOW_TEXT); while (w.nextNode()) T.push(w.currentNode);
    T.forEach(t => {
      const s = t.nodeValue, re = /(\d*d\d+)\s*\[(\d+(?:\s*,\s*\d+)*)\]/g; let m, son = 0; const f = document.createDocumentFragment();
      while ((m = re.exec(s))) {
        const L = m[2].split(',').map(Number); if (L.length > 12) continue;
        f.append(s.slice(son, m.index)); son = re.lastIndex;
        const g = document.createElement('span'); g.className = 'zp-zarlar'; g.title = m[1];
        let cizik = -1; if (ilk && m[1] === 'd20' && L.length === 2 && mod) cizik = (mod === 'avantaj' ? L[0] >= L[1] : L[0] <= L[1]) ? 1 : 0;
        L.forEach((n, i) => { const z = document.createElement('i'); z.className = 'zp-z' + (i === cizik ? ' yok' : ''); z.textContent = n; g.append(z); });
        f.append(g); ilk = false;
      }
      if (son) { f.append(s.slice(son)); t.replaceWith(f); }
    });
    return !ilk;
  };
  /* son zar: solda atılan zarlar, sağda büyük sonuç, altında açıklama ve düğmeler */
  const sonKart = r => {
    const ust = r.querySelector('.zp-ust'), top = r.querySelector('.zp-toplam'), det = r.querySelector('.zp-detay'); if (!ust || !top) return;
    const sat = document.createElement('div'); sat.className = 'zp-detay zp-hesap';
    if (det) {
      const tum = det.textContent; const N = []; for (const n of det.childNodes) { if (n.nodeName === 'BR' || (n.nodeType === 1 && n.matches('.zp-hasar-bekle, .zp-ekler, button'))) break; N.push(n); }
      const ilkM = N.map(n => n.textContent).join('');
      if (/d\d+\s*\[/.test(ilkM)) {
        N.forEach(n => { if (n.nodeType === 1 && n.matches('.zp-neden')) return; sat.append(n); }); if (det.firstChild && det.firstChild.nodeName === 'BR') det.firstChild.remove();
        zarlar(sat, tum);
      }
      if (!det.textContent.trim() && !det.querySelector('button, input')) det.remove();
    }
    if (String(top.textContent).length > 4) top.classList.add('uzun');
    ust.after(kutu('zp-orta', sat, top));
  };
  const eskiSatir = (r, g) => {
    const det = r.querySelector('.zp-detay'), ust = r.querySelector('.zp-ust'); if (!det || !ust) return r;
    const d = document.createElement('details'); d.className = r.className; r.remove(); const s = document.createElement('summary'); s.append(ust); d.append(s, det);
    if (det.querySelector('button:not([disabled])')) { d.classList.add('dugmeli'); s.title = 'Açınca kullanabileceğin düğmeler var'; }
    d.open = !!det.querySelector('[data-oz-hasar]') || !!(g && ACIK.has(g));
    s.addEventListener('click', e => { if (e.target.closest('a, button, [data-ka]')) return; if (g) { if (d.open) ACIK.delete(g); else ACIK.add(g); } });
    return d;
  };
  const duzen = p => {
    const q = s => p.querySelector(':scope > ' + s), L = q('.zp-liste'), mod = q('.zp-mod'); if (!L || !mod || q('.zp-dur')) return;
    /* son zar ve eskiler */
    const S = [...L.querySelectorAll(':scope > .zp-satir')], eski = S.slice(1).map((r, i) => eskiSatir(r, OZ.gecmis[i + 1]));
    if (S[0]) sonKart(S[0]);
    const men = mod.querySelector('.zp-men'); if (men) L.append(men);
    mod.querySelectorAll('[data-oz-mod]').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('aktif')));
    mod.setAttribute('role', 'group'); mod.setAttribute('aria-label', 'Sıradaki d20 atışı');
    /* durumlar ve etkiler tek satırda */
    const ek = q('.zp-ek'), etk = q('.zp-etkiler'), dur = kutu('zp-dur'), cip = kutu('zp-durumlar');
    if (etk) { [...etk.children].forEach(x => { if (!x.matches('.eksi, button')) x.classList.add('iyi'); else if (x.matches('.eksi')) x.classList.add('kot'); }); }
    if (ek) {
      const D = ek.querySelector('.zp-durumlar'); D.querySelectorAll('.zp-chip').forEach(x => x.classList.add('kot'));
      cip.append(...D.querySelectorAll('.zp-chip')); if (etk) cip.append(...etk.children); cip.append(...D.children); dur.append(cip);
      ek.querySelectorAll('.zp-etki').forEach(x => dur.append(x));
      ek.querySelectorAll('.zp-durumlar').forEach(x => { if (x !== D) { x.classList.add('zp-ekhasar'); dur.append(x); } }); ek.remove();
    } else if (etk) { cip.append(...etk.children); dur.append(cip); }
    if (etk) etk.remove();
    p.querySelectorAll(':scope > .zp-suren').forEach(x => dur.append(x));
    /* hedef ve siper */
    const h = q('.zp-hedef'), sp = q('.zp-siper'), hk = h || sp ? kutu('zp-hk', h, sp) : null;
    /* telefonda sınıf yetenekleri uzun olabilir: zar seçimlerinden sonra gelir */
    const yk = [...p.querySelectorAll(':scope > .zp-yk')], sk = q('.zp-sk'), masa = q('.zp-masa');
    const bas = q('.zp-bas'); if (bas) bas.after(L); else p.prepend(L);
    let son = mod; [dur.childElementCount ? dur : null, hk, ...yk, sk, eski.length ? kutu('zp-eski', ...eski) : null, masa].forEach(x => { if (x) { son.after(x); son = x; } });
  };
  const _op = ozPanel;
  // eslint-disable-next-line no-global-assign
  ozPanel = function () { const p = _op.apply(this, arguments), k = p || document.getElementById('zar-panel'); if (k) try { duzen(k); } catch (e) { console.error(e); } return p; };
}
