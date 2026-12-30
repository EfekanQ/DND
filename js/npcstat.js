/* NPC üretici: mesleğe, ırka ve güce göre istatistik sayfası. Sonuç "kendi yaratığım" kaydıyla aynı biçimdedir;
   adı NPC'nin adıdır, bu yüzden zarları, savaş masası, can ve büyü takibi kendiliğinden çalışır. */
'use strict';

const NS_GUC = [['Sıradan', 'dövüşmeyi bilmez'], ['Eğitimli', '1.–2. seviye grup'], ['Deneyimli', '3.–4. seviye grup'], ['Usta', '5.–7. seviye grup'], ['Çok güçlü', '8. seviye ve üstü grup']];
/* silah: [zar, tür, hangi yetenek (g: GÜÇ, c: ÇEV, u: yüksek olan), açıklama] */
const NS_SILAH = {
  'Mızrak': ['1d6', 'delici', 'g', 'Yakın dövüş 5 ft veya fırlatma 20/60 ft.'], 'Uzun kılıç': ['1d8', 'kesici', 'g', 'Yakın dövüş, 5 ft.'], 'Gürz': ['1d6', 'ezici', 'g', 'Yakın dövüş, 5 ft.'],
  'Sopa': ['1d4', 'ezici', 'g', 'Yakın dövüş, 5 ft.'], 'Asa': ['1d6', 'ezici', 'g', 'Yakın dövüş, 5 ft.'], 'Hafif çekiç': ['1d4', 'ezici', 'g', 'Yakın dövüş 5 ft veya fırlatma 20/60 ft.'], 'El baltası': ['1d6', 'kesici', 'g', 'Yakın dövüş 5 ft veya fırlatma 20/60 ft.'], 'Orak': ['1d4', 'kesici', 'g', 'Yakın dövüş, 5 ft.'], 'Kazma': ['1d8', 'delici', 'g', 'Yakın dövüş, 5 ft.'], 'Kürek': ['1d4', 'ezici', 'g', 'Yakın dövüş, 5 ft.'], 'Üç dişli mızrak': ['1d6', 'delici', 'g', 'Yakın dövüş 5 ft veya fırlatma 20/60 ft.'],
  'Kısa kılıç': ['1d6', 'delici', 'u', 'Yakın dövüş, 5 ft.'], 'Meç': ['1d8', 'delici', 'u', 'Yakın dövüş, 5 ft.'], 'Hançer': ['1d4', 'delici', 'u', 'Yakın dövüş 5 ft veya fırlatma 20/60 ft.'],
  'Uzun yay': ['1d8', 'delici', 'c', 'Menzilli, 150/600 ft.'], 'Kısa yay': ['1d6', 'delici', 'c', 'Menzilli, 80/320 ft.'], 'Hafif arbalet': ['1d8', 'delici', 'c', 'Menzilli, 80/320 ft.'],
};
/* sira: yetenek önceliği · kd: güce göre zorluk · can: can zarı sayısı · zirh: güce göre [ad, taban, ÇEV sınırı, kalkan] */
const NS_YOK = ['', 10, 9, 0], NS_DERI = ['deri zırh', 11, 9, 0], NS_CIVI = ['çivili deri', 12, 9, 0];
const NS_TIP = {
  savasci: { sira: ['STR', 'CON', 'DEX', 'WIS', 'CHA', 'INT'], kd: ['1/8', '1/4', '1', '3', '5'], can: [2, 3, 6, 10, 15], bec: ['athletics', 'perception', 'intimidation', 'survival'], silah: ['Uzun kılıç', 'Hafif arbalet'], zirh: [NS_DERI, ['zincir gömlek, kalkan', 13, 2, 2], ['zincir zırh', 16, 0, 0], ['parçalı zırh', 17, 0, 0], ['plaka zırh', 18, 0, 0]] },
  nisanci: { sira: ['DEX', 'WIS', 'CON', 'STR', 'INT', 'CHA'], kd: ['1/8', '1/4', '1', '3', '5'], can: [2, 3, 6, 10, 15], bec: ['perception', 'survival', 'stealth', 'nature'], silah: ['Uzun yay', 'Kısa kılıç'], zirh: [NS_DERI, NS_DERI, NS_CIVI, NS_CIVI, NS_CIVI] },
  hirsiz: { sira: ['DEX', 'CHA', 'INT', 'CON', 'WIS', 'STR'], kd: ['1/8', '1/4', '1', '3', '5'], can: [1, 3, 6, 9, 14], bec: ['stealth', 'sleight', 'deception', 'perception'], silah: ['Kısa kılıç', 'Hançer'], zirh: [NS_YOK, NS_DERI, NS_DERI, NS_CIVI, NS_CIVI] },
  isci: { sira: ['STR', 'CON', 'WIS', 'DEX', 'CHA', 'INT'], kd: ['0', '1/8', '1/2', '1', '4'], can: [1, 2, 5, 8, 13], bec: ['athletics', 'perception', 'survival', 'insight'], silah: ['Sopa'], zirh: [NS_YOK, NS_YOK, NS_DERI, NS_CIVI, ['zincir gömlek', 13, 2, 0]] },
  sosyal: { sira: ['CHA', 'DEX', 'INT', 'WIS', 'CON', 'STR'], kd: ['0', '1/8', '1/2', '1', '3'], can: [1, 2, 5, 9, 14], bec: ['persuasion', 'insight', 'deception', 'history'], silah: ['Hançer'], zirh: [NS_YOK, NS_YOK, NS_DERI, NS_CIVI, ['göğüs zırhı', 14, 2, 0]] },
  rahip: { sira: ['WIS', 'CON', 'CHA', 'STR', 'INT', 'DEX'], kd: ['1/8', '1/4', '1', '2', '6'], can: [1, 2, 5, 8, 14], bec: ['medicine', 'religion', 'insight', 'persuasion'], silah: ['Gürz'], zirh: [NS_YOK, NS_YOK, ['zincir gömlek', 13, 2, 0], ['zincir gömlek, kalkan', 13, 2, 2], ['zincir zırh, kalkan', 16, 0, 2]] },
  buyucu: { sira: ['INT', 'DEX', 'CON', 'WIS', 'CHA', 'STR'], kd: ['1/8', '1/4', '1', '2', '6'], can: [1, 2, 5, 8, 14], bec: ['arcana', 'history', 'investigation', 'perception'], silah: ['Asa'], zirh: [NS_YOK, NS_YOK, ['Mage Armor ile', 13, 9, 0], ['Mage Armor ile', 13, 9, 0], ['Mage Armor ile', 13, 9, 0]] },
  ozan: { sira: ['CHA', 'DEX', 'CON', 'WIS', 'INT', 'STR'], kd: ['1/8', '1/4', '1', '2', '6'], can: [1, 2, 5, 8, 14], bec: ['performance', 'persuasion', 'deception', 'acrobatics'], silah: ['Meç'], zirh: [NS_YOK, NS_DERI, NS_DERI, NS_CIVI, NS_CIVI] },
};
/* meslek: [tip, varsayılan güç, silahlar, öne alınan beceriler] */
const NS_MESLEK = {
  'hancı': ['sosyal', 0, ['Sopa'], ['insight']], 'demirci': ['isci', 0, ['Hafif çekiç']], 'tüccar': ['sosyal', 0], 'muhafız': ['savasci', 1, ['Mızrak', 'Hafif arbalet'], ['perception']], 'rahip': ['rahip', 1, null, ['religion']], 'çiftçi': ['isci', 0, ['Orak'], ['animal']], 'balıkçı': ['isci', 0, ['Üç dişli mızrak'], ['survival']], 'avcı': ['nisanci', 1], 'şifacı': ['rahip', 1, ['Asa'], ['medicine']], 'kâtip': ['sosyal', 0, null, ['history', 'investigation']],
  'gezgin ozan': ['ozan', 1], 'paralı asker': ['savasci', 2], 'hırsız': ['hirsiz', 1], 'dilenci': ['sosyal', 0, ['Sopa'], ['deception']], 'soylu': ['sosyal', 0, ['Meç'], ['persuasion', 'history']], 'simyacı': ['sosyal', 0, null, ['arcana', 'medicine']], 'kervan başı': ['sosyal', 1, ['Kısa kılıç', 'Hafif arbalet'], ['survival']], 'madenci': ['isci', 0, ['Kazma']], 'marangoz': ['isci', 0, ['El baltası']], 'kâhin': ['rahip', 1, ['Asa'], ['insight']], 'yankesici': ['hirsiz', 1, ['Hançer'], ['sleight']], 'liman işçisi': ['isci', 0], 'büyücü çırağı': ['buyucu', 1], 'muhtar': ['sosyal', 0, ['Sopa'], ['insight', 'persuasion']], 'kumarbaz': ['hirsiz', 0, ['Hançer'], ['deception', 'sleight']], 'mezarcı': ['isci', 0, ['Kürek'], ['religion']],
  'kral': ['sosyal', 2, ['Meç'], ['persuasion', 'history', 'intimidation']], 'prens': ['sosyal', 1, ['Meç'], ['persuasion', 'history']], 'dük': ['sosyal', 2, ['Meç'], ['persuasion', 'intimidation']], 'baron': ['sosyal', 1, ['Meç'], ['intimidation', 'persuasion']], 'vezir': ['sosyal', 1, null, ['insight', 'history', 'deception']], 'elçi': ['sosyal', 0, null, ['persuasion', 'insight']], 'hâkim': ['sosyal', 0, null, ['insight', 'history']], 'vergi memuru': ['sosyal', 0, null, ['investigation', 'intimidation']], 'kâhya': ['sosyal', 0, null, ['insight', 'history']], 'saray soytarısı': ['ozan', 0, ['Hançer'], ['performance', 'acrobatics']],
  'şövalye': ['savasci', 2, ['Uzun kılıç', 'Mızrak'], ['athletics', 'persuasion']], 'muhafız komutanı': ['savasci', 2, null, ['perception', 'intimidation']], 'asker': ['savasci', 1, ['Mızrak', 'Hafif arbalet']], 'gardiyan': ['savasci', 0, ['Sopa'], ['perception', 'intimidation']], 'kelle avcısı': ['nisanci', 2, ['Hafif arbalet', 'Kısa kılıç'], ['survival', 'investigation']], 'gladyatör': ['savasci', 3, ['Mızrak', 'Kısa kılıç'], ['athletics', 'performance']],
  'zırh ustası': ['isci', 0, ['Hafif çekiç']], 'kuyumcu': ['sosyal', 0, null, ['investigation', 'persuasion']], 'terzi': ['sosyal', 0, null, ['sleight', 'persuasion']], 'fırıncı': ['isci', 0, null, ['insight']], 'aşçı': ['isci', 0, ['Hançer'], ['perception']],
  'çoban': ['isci', 0, ['Asa'], ['animal', 'survival']], 'oduncu': ['isci', 0, ['El baltası'], ['athletics', 'nature']], 'değirmenci': ['isci', 0], 'seyis': ['isci', 0, null, ['animal']], 'hizmetçi': ['sosyal', 0, null, ['insight', 'perception']],
  'başrahip': ['rahip', 3, null, ['religion', 'persuasion']], 'büyücü': ['buyucu', 3], 'cadı': ['buyucu', 1, null, ['arcana', 'nature', 'medicine']], 'bilgin': ['sosyal', 0, null, ['history', 'arcana', 'investigation']], 'kütüphaneci': ['sosyal', 0, null, ['history', 'investigation']],
  'gemici': ['savasci', 0, ['Kısa kılıç'], ['athletics', 'acrobatics']], 'gemi kaptanı': ['savasci', 1, ['Kısa kılıç', 'Hafif arbalet'], ['perception', 'survival']], 'rehber': ['nisanci', 0, ['Kısa yay', 'Kısa kılıç'], ['survival', 'nature']],
  'lonca başı': ['hirsiz', 3, null, ['deception', 'intimidation']], 'kaçakçı': ['hirsiz', 1, null, ['deception', 'stealth']], 'casus': ['hirsiz', 1, null, ['deception', 'stealth', 'insight']], 'suikastçı': ['hirsiz', 3, ['Kısa kılıç', 'Hafif arbalet'], ['stealth', 'perception']], 'haydut': ['hirsiz', 0, ['Kısa kılıç', 'Kısa yay'], ['stealth', 'intimidation']], 'korsan': ['hirsiz', 1, ['Kısa kılıç', 'Hançer'], ['athletics', 'acrobatics']], 'tarikat üyesi': ['rahip', 1, ['Hançer'], ['religion', 'deception']],
};
Object.entries(NPC_KADIN).forEach(([e, k]) => { NS_MESLEK[k] = NS_MESLEK[e]; });
const NS_BUYU = {
  rahip: ['WIS', 'BİL', [['Light', 'Sacred Flame', 'Guidance'], ['Bless', 'Cure Wounds', 'Guiding Bolt'], ['Hold Person', 'Lesser Restoration', 'Spiritual Weapon'], ['Dispel Magic', 'Spirit Guardians'], ['Banishment', 'Guardian of Faith'], ['Flame Strike']]],
  buyucu: ['INT', 'ZEK', [['Fire Bolt', 'Light', 'Mage Hand'], ['Detect Magic', 'Magic Missile', 'Shield'], ['Misty Step', 'Web'], ['Counterspell', 'Fireball'], ['Greater Invisibility', 'Ice Storm'], ['Cone of Cold']]],
  ozan: ['CHA', 'KAR', [['Minor Illusion', 'Vicious Mockery'], ['Charm Person', 'Faerie Fire', 'Healing Word'], ['Invisibility', 'Shatter', 'Suggestion'], ['Dispel Magic', 'Hypnotic Pattern'], ['Dimension Door', 'Greater Invisibility'], ['Hold Monster']]],
};
const NS_BUYU_SEV = [0, 1, 3, 5, 9], NS_YUVA = [[], [2], [4, 2], [4, 3, 2], [4, 3, 3, 3, 1]];
const NS_PUAN = [[12, 11, 11, 10, 10, 9], [14, 12, 12, 11, 10, 10], [15, 14, 13, 12, 11, 10], [16, 14, 14, 12, 11, 10], [18, 16, 15, 13, 12, 10]];
const NS_EJDER = [['ateş', 'ÇEV'], ['soğuk', 'DAY'], ['asit', 'ÇEV'], ['yıldırım', 'ÇEV'], ['zehir', 'DAY']];
const nsIrk = ad => (Object.entries(NPC_IRKLAR).find(([, r]) => r.ad === ad) || ['insan'])[0];

/* n: { ad, irk (görünen ad), meslek } · g: 0–4 */
function npcStat(n, g) {
  const M = NS_MESLEK[n.meslek] || ['sosyal', 0], tip = M[0], T = NS_TIP[tip], k24 = dm24(), ik = nsIrk(n.irk); g = Math.max(0, Math.min(4, g == null || g === '' || isNaN(+g) ? M[1] : +g));
  const pb = g > 3 ? 3 : 2, P = {}, S = T.sira.slice(), art = v => (v >= 0 ? '+' : '−') + Math.abs(v);
  if (Math.random() < .5) [S[4], S[5]] = [S[5], S[4]]; S.forEach((k, i) => { P[k] = NS_PUAN[g][i]; });
  const m = k => yMod(P[k]), kucuk = ik === 'gnom' || ik === 'bucukluk', yavas = !k24 && (kucuk || ik === 'cuce');
  const Z = T.zirh[g], zs = Z[1] + Math.min(Z[2], m('DEX')) + Z[3];
  const cz = T.can[g], yuz = kucuk ? 6 : 8, ce = cz * m('CON'), hp = Math.max(1, Math.floor(cz * (yuz + 1) / 2) + ce);
  /* beceriler */
  const B = [...new Set([...(M[3] || []), ...T.bec])].slice(0, [1, 2, 3, 3, 4][g]), algi = 10 + m('WIS') + (B.includes('perception') ? pb : 0);
  const oz = [], ey = [], ek = {}, zar = (z, kat) => z.replace(/^(\d+)/, x => +x * kat), kat = g > 3 ? 2 : 1;
  const saldiri = ad => { const [z, tur, y, t] = NS_SILAH[ad], v = y === 'g' ? m('STR') : y === 'c' ? m('DEX') : Math.max(m('STR'), m('DEX')); return [ad, t, v + pb, `${zar(z, kat)}${v ? (v > 0 ? '+' : '') + v : ''} ${tur}`]; };
  /* ırk özellikleri */
  let gor = 0; const dil = ['Ortak'];
  if (ik === 'elf') { gor = 60; dil.push('Elfçe'); oz.push(['Peri Soyu', 'Büyülenmeye karşı kurtarmalarda avantaj; büyüyle uyutulamaz.']); }
  else if (ik === 'cuce') { gor = k24 ? 120 : 60; dil.push('Cücece'); ek.direnc = 'zehir'; oz.push(['Cüce Dayanıklılığı', 'Zehirlenmeye karşı kurtarmalarda avantaj.']); }
  else if (ik === 'bucukluk') { dil.push('Buçuklukça'); oz.push(['Cesur', 'Korkuya karşı kurtarmalarda avantaj.']); }
  else if (ik === 'gnom') { gor = 60; dil.push('Gnomca'); oz.push(['Gnom Kurnazlığı', k24 ? 'ZEK, BİL ve KAR kurtarmalarında avantaj.' : 'Büyüye karşı ZEK, BİL ve KAR kurtarmalarında avantaj.']); }
  else if (ik === 'yarimork') { gor = k24 ? 120 : 60; dil.push('Orkça'); oz.push(['Yılmaz Dayanıklılık (uzun dinlenmede yenilenir)', '0 CP\'ye inip ölmediyse 1 CP\'de kalır.']); }
  else if (ik === 'tiefling') { gor = 60; dil.push('Cehennemce'); ek.direnc = 'ateş'; }
  else if (ik === 'ejder') {
    if (k24) gor = 60; dil.push('Ejderce'); const [el, kur] = rastSec(NS_EJDER), d = k24 ? `${g > 2 ? 2 : 1}d10` : `${g > 2 ? 3 : 2}d6`; ek.direnc = el;
    ey.push([k24 ? 'Nefes Silahı (uzun dinlenmede ' + pb + ' kez)' : 'Nefes Silahı (kısa dinlenmede yenilenir)', `15 ft koni; KZ ${8 + pb + m('CON')} ${kur} kurtarması: başarısızsa ${d} ${el}, başarılıysa yarısı.`, null, `${d} ${el}`]);
  }
  /* meslek özellikleri ve saldırılar */
  const by = NS_BUYU[tip], SL = (M[2] || T.silah).map(s => tip === 'sosyal' && g > 1 && NS_SILAH[s][2] === 'g' ? 'Kısa kılıç' : s).slice(0, g ? 9 : 1).map(saldiri), n1 = g > 3 ? 3 : 2;
  if (g > 1 && !by) ey.unshift(['Çoklu Saldırı', `${n1 === 3 ? 'Üç' : 'İki'} silah saldırısı yapar.`, null, null]);
  if (tip === 'hirsiz' && g > 0) oz.push(['Sinsi Saldırı (1/tur)', `Avantajlı saldırıda ya da hedefin 5 ft yakınında bir müttefiki varken isabet ederse +${[0, 1, 2, 3, 5][g]}d6 hasar.`]);
  if (tip === 'hirsiz' && g > 1) oz.push(['Kurnaz Eylem (bonus)', 'Koşma, Geri Çekilme ya da Saklanma eylemini yapar.']);
  if (tip === 'savasci' && g > 2) oz.push(['Savuşturma (tepki)', `Görebildiği bir yakın dövüş saldırısına karşı ZS'ine +${pb} ekler (silah tutuyor olmalı).`]);
  ey.push(...SL);
  if (n.meslek === 'simyacı') ey.push(['Simya ateşi (2 şişe)', `20 ft içine fırlatır; KZ ${8 + pb + m('INT')} ÇEV kurtarması: başarısızsa ${g > 2 ? 3 : 1}d6 ateş, başarılıysa hasar yok.`, null, `${g > 2 ? 3 : 1}d6 ateş`]);
  if (by) {
    const [yet, kisa, L] = by, bs = NS_BUYU_SEV[g], Y = NS_YUVA[g], kz = 8 + pb + m(yet), at = pb + m(yet), n2 = g > 2 ? 2 : 1;
    oz.push(['Büyü Kullanımı', `${bs ? `${bs}. seviye büyü yapan` : 'Yalnızca cantrip bilir'}; yetenek ${kisa} (KZ ${kz}, saldırı ${at < 0 ? at : '+' + at}). Cantrip: ${L[0].join(', ')}.${Y.map((y, i) => ` ${i + 1}. seviye (${y} yuva): ${L[i + 1].join(', ')}.`).join('')}`]);
    ek.buyuler = L.slice(0, Y.length + 1).flat();
    ey.push(tip === 'buyucu' ? ['Fire Bolt (cantrip)', 'Menzilli büyü saldırısı, 120 ft.', at, `${n2}d10 ateş`] : tip === 'rahip' ? ['Sacred Flame (cantrip)', `60 ft; KZ ${kz} ÇEV kurtarması: başarısızsa ${n2}d8 ışıma, başarılıysa hasar yok.`, null, `${n2}d8 ışıma`]
      : ['Vicious Mockery (cantrip)', `60 ft; KZ ${kz} BİL kurtarması: başarısızsa ${n2}d${k24 ? 6 : 4} psişik ve sıradaki saldırısı dezavantajlı, başarılıysa etkisiz.`, null, `${n2}d${k24 ? 6 : 4} psişik`]);
  }
  if (g > 2) ek.kurtarma = YETENEKLER.filter(k => (by ? [by[0], 'CON'] : S.slice(0, 2)).includes(k)).map(k => `${YETENEK_KISA[k]} ${art(m(k) + pb)}`).join(', ');
  return Object.assign({ ad: n.ad, en: '', kaynak: 'Özel', npc: true, not: `${n.irk} ${n.meslek} · ${NS_GUC[g][0]}`, guc: g, tur: `${kucuk ? 'Küçük' : 'Orta'} insansı${ik === 'insan' ? '' : ` (${n.irk.toLocaleLowerCase('tr')})`}`, zs, zsNot: Z[0], hp, hpZar: `${cz}d${yuz}${ce ? (ce > 0 ? '+' : '') + ce : ''}`, hiz: yavas ? '25 ft' : '30 ft', puan: YETENEKLER.map(k => P[k]), kd: T.kd[g], xp: KD_XP[T.kd[g]] ?? 0,
    beceri: B.map(b => `${BECERILER[b].ad} ${art(m(BECERILER[b].y) + pb)}`).join(', '), duyu: `${gor ? `karanlık görüş ${gor} ft, ` : ''}pasif Algı ${algi}`, dil: dil.join(', '), ozellikler: oz, eylemler: ey }, ek);
}
const npcStatBul = ad => (dm.ozelYaratiklar || []).find(y => y.ad === ad) || null;
/* stat kaydını kalıcı yapar: haritaya, deftere ya da savaşa giden NPC yeniden üretimde kaybolmaz */
function npcStatSakla(y) { if (!y) return; const L = dm.ozelYaratiklar = dm.ozelYaratiklar || [], i = L.findIndex(x => x.ad === y.ad); if (i < 0) L.push(y); else if (L[i].npc) L[i] = y; }
function npcSavasa(ad) {
  const y = npcStatBul(ad); if (!y) return; if (dm.ini.liste.concat(bkListe()).some(x => x.ad === ad)) { alert(`${ad} zaten savaş haritasında.`); return; }
  const H = hrDm(); H.npcJeton = (H.npcJeton || []).filter(n => n.ad !== ad); // savaş dışı jetonu varsa onun yerinde durur
  haritayaKoy(y, 1); koyBilgi(1); kayitEkle({ kim: 'DM', ne: `${ad} savaş için haritaya kondu`, detay: `ZS ${y.zs} · ${y.hp} CP`, toplam: '⚔' }); dmKaydet(); ciz(); if (typeof hrDmYenile === 'function') hrDmYenile();
}
/* üreticinin sonucu: stat bloğu ve güç seçimi */
function npcStatHTML(n) {
  if (!n) return ''; if (!n.stat) n.stat = npcStatBul(n.ad) || npcStat(n); const y = npcStatBul(n.ad) || n.stat;
  return `<details class="ns-kutu" data-katlanir="npcStat"${(dm.katlar || {}).npcStat === false ? '' : ' open'}><summary>📋 Karakter sayfası <small>ZS ${y.zs} · ${y.hp} CP · Zorluk ${esc(y.kd)}</small></summary>
    <div class="ar-satir"><label>Gücü: <select data-npcst-guc>${NS_GUC.map(([ad, alt], i) => `<option value="${i}"${y.guc === i ? ' selected' : ''}>${ad} (${alt})</option>`).join('')}</select></label>
      <button type="button" class="dugme kucuk ana" data-npcst="savas" title="Can, ZS ve saldırılarıyla savaş haritasında bekler">⚔ Savaşa hazırla</button></div>${statBlokHTML(y)}</details>`;
}
/* defterdeki eski ya da elle yazılmış NPC: metninden ırkı ve mesleği bulunur */
function npcDefterden(x) {
  /* önce açıklamaya bakılır: "Aldric Demirci" adlı kral demirci sayılmasın; "krallık" da kral değildir */
  const kck = m => m.toLocaleLowerCase('tr'), t = kck(`${x.ad} ${x.acik || ''} ${x.metin || ''}`), L = Object.keys(NS_MESLEK).sort((a, b) => b.length - a.length);
  const bul = y => L.map(m => [m, y.search(new RegExp(`(^|[^a-zçğıöşüâîû])${m}${m === 'kral' ? '(?!l)' : ''}`))]).filter(z => z[1] >= 0).sort((a, b) => a[1] - b[1])[0], M = bul(kck(`${x.acik || ''} ${x.metin || ''}`)) || bul(kck(x.ad));
  const I = Object.values(NPC_IRKLAR).filter(r => new RegExp(`(^|[^a-zçğıöşü])${r.ad.toLocaleLowerCase('tr')}($|[^a-zçğıöşü])`).test(t))[0]; return { ad: x.ad, irk: I ? I.ad : 'İnsan', meslek: M ? M[0] : 'tüccar' };
}
document.addEventListener('change', e => {
  const t = e.target; if (!t.matches || !t.matches('[data-npcst-guc]')) return; const n = dm.araclar && dm.araclar.npc, ad = t.dataset.ad;
  if (ad) { const x = dfAdBul(ad); if (!x) return; npcStatSakla(npcStat(npcDefterden(x), t.value)); dmKaydet(); ciz(); npcStatPencere(ad); return; }
  if (!n) return; n.stat = npcStat(n, t.value); if (npcStatBul(n.ad)) npcStatSakla(n.stat); dmKaydet(); ciz(); const y = document.querySelector('[data-npcst-guc]'); if (y) y.focus();
});
function npcStatPencere(ad) {
  const y = npcStatBul(ad); if (!y) return; const x = dfAdBul(ad);
  modalAc(`${y.npc && x ? `<div class="ar-satir ns-ust"><label>Gücü: <select data-npcst-guc data-ad="${esc(ad)}">${NS_GUC.map(([a, alt], i) => `<option value="${i}"${y.guc === i ? ' selected' : ''}>${a} (${alt})</option>`).join('')}</select></label></div>` : ''}${statBlokHTML(y)}`);
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-npcst]'); if (!b) return; const is = b.dataset.npcst, n = dm.araclar && dm.araclar.npc;
  if (is === 'savas') { if (!b.dataset.ad) { if (!n) return; npcStatSakla(npcStatBul(n.ad) || n.stat); } npcSavasa(b.dataset.ad || n.ad); }
  else if (is === 'gor') { const ad = b.dataset.ad; if (!npcStatBul(ad)) { const x = dfAdBul(ad); if (!x) return; npcStatSakla(npcStat(npcDefterden(x))); dmKaydet(); ciz(); } npcStatPencere(ad); }
});
if (typeof defterHTML === 'function') {
  const _dh = defterHTML;
  // eslint-disable-next-line no-global-assign
  defterHTML = function () {
    const h = _dh.apply(this, arguments), sec = dfBul((dm.defterGorunum || {}).sec); if (!sec || sec.tur !== 'npc' || !(sec.ad || '').trim()) return h; const y = npcStatBul(sec.ad);
    return h.replace('<div class="df-el">', () => `<div class="df-el"><button type="button" class="dugme kucuk" data-npcst="gor" data-ad="${esc(sec.ad)}" title="${y ? 'İstatistikleri ve zarları' : 'Metindeki ırka ve mesleğe göre istatistik üretir'}">📋 ${y ? 'Karakter sayfası' : 'Karakter sayfası üret'}</button>${y ? `<button type="button" class="dugme kucuk" data-npcst="savas" data-ad="${esc(sec.ad)}" title="Can, ZS ve saldırılarıyla savaş haritasında bekler">⚔ Savaşa hazırla</button>` : ''}`);
  };
}
/* haritadaki savaş dışı NPC jetonu: ⋯ menüsünden sayfası açılır, savaşa hazırlanır */
if (typeof hxGorselDugme === 'function') {
  const _gd = hxGorselDugme;
  // eslint-disable-next-line no-global-assign
  hxGorselDugme = function (j) { const h = _gd.apply(this, arguments); return j && j.npc && npcStatBul(j.ad) ? h + `<button type="button" class="dugme kucuk" data-npcst="gor" data-ad="${esc(j.ad)}">📋 Karakter sayfası</button><button type="button" class="dugme kucuk" data-npcst="savas" data-ad="${esc(j.ad)}">⚔ Savaşa hazırla</button>` : h; };
}
