/* Yaratıklar sekmesinin araçları: listeyi zorluk ve türe göre süzme, İngilizce istatistik bloğunu yapıştırıp forma okutma,
   zorluk (KD) önerisi ve hazır bir yaratığın güçlendirilmiş / zayıflatılmış kopyasını çıkarma. */
'use strict';

/* ======================= 1) süzgeç ======================= */
const YA_KD = [['0-0.5', '0 – 1/2'], ['1-2', '1 – 2'], ['3-4', '3 – 4'], ['5-8', '5 – 8'], ['9-12', '9 – 12'], ['13-30', '13 ve üstü']];
const YA_TUR = ['hayvan', 'insansı', 'ölümsüz', 'ejder', 'dev', 'iblis', 'ucube', 'elemental', 'peri', 'yapı', 'bitki', 'balçık', 'göksel', 'sapkın'];
const yaTuru = y => YA_TUR.find(t => new RegExp('(^|\\s)' + t + '(\\s|\\(|,|$)').test((y.tur || '').toLocaleLowerCase('tr'))) || '';
const yaSuzVar = () => !!(dm.yaratikKd || dm.yaratikTur);
function yaSuz(y) {
  if (dm.yaratikTur && yaTuru(y) !== dm.yaratikTur) return false;
  if (!dm.yaratikKd) return true;
  const [a, b] = dm.yaratikKd.split('-').map(Number), k = KD_SAYI(String(y.kd)); return k >= a && k <= b;
}
function yaSuzHTML() {
  const T = YA_TUR.filter(t => tumYaratiklar().some(y => yaTuru(y) === t)), op = (v, ad, s) => `<option value="${v}"${v === s ? ' selected' : ''}>${ad}</option>`;
  return `<div class="ya-suz"><select id="y-kd" aria-label="Zorluğa göre süz"><option value="">Her zorluk</option>${YA_KD.map(([v, a]) => op(v, 'KD ' + a, dm.yaratikKd)).join('')}</select>
    <select id="y-tur" aria-label="Türe göre süz"><option value="">Her tür</option>${T.map(t => op(t, t[0].toLocaleUpperCase('tr') + t.slice(1), dm.yaratikTur)).join('')}</select></div>`;
}

/* ======================= 2) istatistik bloğunu okuma ======================= */
const YA_HASAR = { acid: 'asit', cold: 'soğuk', fire: 'ateş', lightning: 'şimşek', thunder: 'gök gürültüsü', poison: 'zehir', necrotic: 'nekrotik', radiant: 'ışıyan', psychic: 'psişik', force: 'güç', slashing: 'kesici', piercing: 'delici', bludgeoning: 'ezici' };
const YA_HT = Object.keys(YA_HASAR).join('|');
const YA_DURUM = { blinded: 'kör', charmed: 'büyülenmiş', deafened: 'sağır', exhaustion: 'yorgunluk', frightened: 'korkmuş', grappled: 'yakalanmış', incapacitated: 'etkisiz', paralyzed: 'felçli', petrified: 'taşlaşmış', poisoned: 'zehirlenmiş', prone: 'yerde', restrained: 'kısıtlanmış', stunned: 'sersemlemiş', unconscious: 'bilinçsiz' };
const YA_OLUR = { blinded: 'kör olur', charmed: 'büyülenir', deafened: 'sağır olur', frightened: 'korkar', incapacitated: 'etkisiz kalır', paralyzed: 'felç olur', petrified: 'taşlaşır', poisoned: 'zehirlenir', prone: 'yere düşer', restrained: 'kısıtlanır', stunned: 'sersemler', unconscious: 'bilinçsiz kalır' };
const YA_YET = { strength: 'GÜÇ', dexterity: 'ÇEV', constitution: 'DAY', intelligence: 'ZEK', wisdom: 'BİL', charisma: 'KAR', str: 'GÜÇ', dex: 'ÇEV', con: 'DAY', int: 'ZEK', wis: 'BİL', cha: 'KAR' };
const YA_BOY = { tiny: 'Minik', small: 'Küçük', medium: 'Orta', large: 'Büyük', huge: 'Devasa', gargantuan: 'Muazzam' };
const YA_TIP = { aberration: 'sapkın', beast: 'hayvan', celestial: 'göksel', construct: 'yapı', dragon: 'ejder', elemental: 'elemental', fey: 'peri', fiend: 'iblis', giant: 'dev', humanoid: 'insansı', monstrosity: 'ucube', ooze: 'balçık', plant: 'bitki', undead: 'ölümsüz' };
const YA_ALT = { shapechanger: 'şekil değiştiren', demon: 'demon', devil: 'şeytan', goblinoid: 'goblinoid', orc: 'ork', elf: 'elf', dwarf: 'cüce', human: 'insan', gnoll: 'gnoll', 'any race': 'herhangi bir ırk' };
const YA_BEC = { acrobatics: 'Akrobasi', 'animal handling': 'Hayvan Terbiyesi', arcana: 'Arkana', athletics: 'Atletizm', deception: 'Aldatma', history: 'Tarih', insight: 'Sezgi', intimidation: 'Gözdağı', investigation: 'Araştırma', medicine: 'Tıp', nature: 'Doğa', perception: 'Algı', performance: 'Gösteri', persuasion: 'İkna', religion: 'Din', 'sleight of hand': 'El Çabukluğu', stealth: 'Gizlilik', survival: 'Hayatta Kalma' };
const YA_DIL = { common: 'Ortak', draconic: 'Ejder dili', dwarvish: 'Cüce dili', elvish: 'Elf dili', giant: 'Dev dili', gnomish: 'Gnom dili', goblin: 'Goblin dili', halfling: 'Halfling dili', orc: 'Ork dili', abyssal: 'Abis dili', celestial: 'Göksel dil', infernal: 'Cehennem dili', primordial: 'Elemental dili', sylvan: 'Sylvan', undercommon: 'Yeraltı Ortak dili', 'deep speech': 'Derin Dil' };
const YA_ZIRH = { 'natural armor': 'doğal zırh', 'leather armor': 'deri zırh', 'studded leather': 'çivili deri', 'hide armor': 'post zırh', 'chain shirt': 'zincir gömlek', 'chain mail': 'zincir zırh', 'scale mail': 'pul zırh', breastplate: 'göğüs zırhı', 'half plate': 'yarım plaka', plate: 'plaka zırh', 'plate armor': 'plaka zırh', splint: 'şeritli zırh', shield: 'kalkan', 'patchwork armor': 'yamalı zırh' };
/* özellik ve eylem adları: soldaki İngilizce, sağdaki sitedeki ad (motor bu adları tanır) */
const YA_AD = {
  'pack tactics': 'Sürü Taktiği', 'magic resistance': 'Büyü Direnci', amphibious: 'Amfibi', charge: 'Hücum', 'trampling charge': 'Ezici Hücum', pounce: 'Üstüne Atlama', regeneration: 'Yenilenme', 'spider climb': 'Örümcek Tırmanışı', 'web sense': 'Ağ Hissi', 'web walker': 'Ağda Yürüme',
  'keen smell': 'Keskin Koku Alma', 'keen hearing': 'Keskin İşitme', 'keen sight': 'Keskin Görüş', 'keen hearing and smell': 'Keskin İşitme ve Koku Alma', 'keen hearing and sight': 'Keskin İşitme ve Görüş', 'keen sight and smell': 'Keskin Görüş ve Koku Alma', 'keen senses': 'Keskin Duyular',
  shapechanger: 'Şekil Değiştirme', 'shape-shift': 'Şekil Değiştirme', "devil's sight": 'Şeytan Görüşü', 'undead fortitude': 'Ölümsüz Dayanıklılığı', 'nimble escape': 'Çevik Kaçış', 'sunlight sensitivity': 'Güneş Işığı Hassasiyeti', aggressive: 'Saldırgan', 'martial advantage': 'Savaş Üstünlüğü', rampage: 'Kudurma', brute: 'Vahşi', 'surprise attack': 'Sürpriz Saldırı',
  amorphous: 'Şekilsiz', 'incorporeal movement': 'Cisimsiz Hareket', 'turn resistance': 'Kovulmaya Direnç', 'turning defiance': 'Kovulmaya Direnç', 'false appearance': 'Sahte Görünüş', reckless: 'Pervasız', brave: 'Cesur', 'siege monster': 'Kuşatma Canavarı', 'magic weapons': 'Büyülü Silahlar', 'immutable form': 'Değişmez Biçim', 'legendary resistance': 'Efsanevi Direnç',
  'sneak attack': 'Sinsi Saldırı', assassinate: 'Suikast', evasion: 'Kaçınma', relentless: 'Yılmaz', 'hold breath': 'Nefes Tutma', 'standing leap': 'Durduğu Yerden Atlama', 'running leap': 'Koşarak Sıçrama', flyby: 'Uçarak Geçiş', mimicry: 'Taklit', 'sure-footed': 'Sağlam Basış', 'beast of burden': 'Yük Hayvanı', echolocation: 'Yankıyla Yön Bulma', stench: 'Leş Kokusu', illumination: 'Aydınlatma', rejuvenation: 'Yeniden Doğuş', 'earth glide': 'Toprakta Kayma', 'ice walk': 'Buzda Yürüme', 'two heads': 'İki Kafa', 'multiple heads': 'Çok Başlı', spellcasting: 'Büyü Kullanımı', 'innate spellcasting': 'Doğuştan Büyü',
  multiattack: 'Çoklu Saldırı', bite: 'Isırık', claw: 'Pençe', claws: 'Pençeler', slam: 'Yumruk', tail: 'Kuyruk', gore: 'Boynuz', horns: 'Boynuzlar', hooves: 'Toynaklar', beak: 'Gaga', talons: 'Pençeler', sting: 'İğne', stinger: 'İğne', tentacle: 'Dokunaç', tentacles: 'Dokunaçlar', constrict: 'Sarılma', ram: 'Toslama', tusk: 'Diş', tusks: 'Dişler', stomp: 'Çiğneme', fist: 'Yumruk', rock: 'Kaya', web: 'Ağ', touch: 'Dokunuş', rend: 'Parçalama', pseudopod: 'Yalancı Ayak', swallow: 'Yutma', engulf: 'Sarmalama', teleport: 'Işınlanma', leadership: 'Liderlik', parry: 'Savuşturma', 'unarmed strike': 'Silahsız Vuruş', 'life drain': 'Yaşam Emme', 'frightful presence': 'Ürkütücü Heybet',
  scimitar: 'Pala', longsword: 'Uzun kılıç', shortsword: 'Kısa kılıç', greatsword: 'Büyük kılıç', dagger: 'Hançer', mace: 'Gürz', club: 'Sopa', greatclub: 'Büyük sopa', quarterstaff: 'Asa', spear: 'Mızrak', javelin: 'Cirit', battleaxe: 'Savaş baltası', greataxe: 'Büyük balta', handaxe: 'El baltası', warhammer: 'Savaş çekici', maul: 'Tokmak', morningstar: 'Topuz', glaive: 'Glaive', halberd: 'Teber', pike: 'Kargı', rapier: 'Meç', trident: 'Üç dişli mızrak', whip: 'Kırbaç', flail: 'Döven', lance: 'Süvari mızrağı', sling: 'Sapan', shortbow: 'Kısa yay', longbow: 'Uzun yay', 'light crossbow': 'Hafif arbalet', 'heavy crossbow': 'Ağır arbalet', 'hand crossbow': 'El arbaleti',
  'snake hair': 'Yılan Saç', tendril: 'Dokunaç', tendrils: 'Dokunaçlar', 'fire breath': 'Ateş Nefesi', 'cold breath': 'Soğuk Nefesi', 'acid breath': 'Asit Nefesi', 'poison breath': 'Zehir Nefesi', 'lightning breath': 'Şimşek Nefesi', 'breath weapon': 'Nefes', 'breath weapons': 'Nefes', 'wing attack': 'Kanat Çırpma', 'tail attack': 'Kuyruk Saldırısı', detect: 'Algılama',
};
const YA_SAYI = { a: 'Bir', one: 'Bir', two: 'İki', three: 'Üç', four: 'Dört', five: 'Beş', six: 'Altı', seven: 'Yedi', eight: 'Sekiz' };
const yaKucuk = s => String(s || '').toLowerCase().trim();
const yaZar = s => String(s || '').replace(/\s+/g, '').replace(/−|–/g, '-');
const YA_DUR = '(?:\\s+(?:for|until)\\s+([^.;,]+))?';

function yaSure(t) {
  const s = yaKucuk(t); if (!s) return ''; let r;
  if ((r = /(\d+|one|an?) (round|minute|hour|day)s?/.exec(s))) return `${/\d/.test(r[1]) ? r[1] : 1} ${{ round: 'tur', minute: 'dakika', hour: 'saat', day: 'gün' }[r[2]]} `;
  if (/start of (?:its|the target's|their) next turn/.test(s)) return 'hedefin sonraki turunun başına kadar '; if (/end of (?:its|the target's|their) next turn/.test(s)) return 'hedefin sonraki turunun sonuna kadar ';
  if ((r = /(start|end) of the (?:\S+\s){1,3}next turn/.exec(s))) return `yaratığın sonraki turunun ${r[1] === 'end' ? 'sonuna' : 'başına'} kadar `;
  return '';
}
const yaHasarlar = t => [...String(t).matchAll(new RegExp(`(\\d+)?\\s*(?:\\(\\s*(\\d+d\\d+(?:\\s*[+−–-]\\s*\\d+)?)\\s*\\)|(\\d+d\\d+(?:\\s*[+−–-]\\s*\\d+)?))?\\s*(${YA_HT})(?: damage)?\\b`, 'gi'))].filter(m => m[1] || m[2] || m[3]).map(m => [yaZar(m[2] || m[3] || m[1]), YA_HASAR[m[4].toLowerCase()], m.index]);
/* kurtaramayana ne olur: hasar, durum, itme; tanınmazsa boş döner */
function yaSonuc(t) {
  const L = [], s = String(t), H = yaHasarlar(s); if (H.length) L.push(H.map(h => h[0] + ' ' + h[1]).join(' + '));
  const G = new RegExp(`\\b(?:(?:be|is|are|become|becomes|being|has the|have the|and|or|knocked|falls?|fall|falling)\\s+)?(${Object.keys(YA_OLUR).join('|')})\\b(?: condition)?${YA_DUR}`, 'gi'); let m; const D = [];
  while ((m = G.exec(s))) { const o = YA_OLUR[m[1].toLowerCase()]; if (!D.includes(o)) { D.push(o); L.push(yaSure(m[2]) + o); } }
  if ((m = /push(?:es|ed)?[^.]*?(\d+) feet/i.exec(s))) L.push(`${m[1]} ft itilir`);
  if (/repeat(?:s)? (?:the|its) sav/i.test(s)) L.push('her turun sonunda tekrar dener');
  return L.join(', ');
}
function yaAlan(t) {
  let r; const s = String(t);
  if ((r = /(\d+)[- ](?:foot|feet|ft\.?)[- ](?:long )?cone/i.exec(s))) return `${r[1]} ft koni; `;
  if ((r = /(\d+)[- ](?:foot|feet)[- ](?:long[- ])?(?:, (\d+)[- ]foot[- ]wide )?line(?:[^.]*?(\d+) feet wide)?/i.exec(s))) return `${r[1]} ft uzunluk, ${r[2] || r[3] || 5} ft genişlik çizgi; `;
  if ((r = /(\d+)[- ]foot[- ](?:radius|emanation)/i.exec(s))) return `${r[1]} ft içindeki yaratıklar; `;
  if ((r = /each (?:creature|enemy|target)[^.]*?within (\d+) feet/i.exec(s))) return `${r[1]} ft içindeki yaratıklar; `;
  return '';
}
/* tek kurtarma cümlesi (2014: "must succeed on a DC …", 2024: "Dexterity Saving Throw: DC …") → sitenin kalıbı */
function yaKurtarma(t, saldiri) {
  let r = /DC (\d+) (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) sav(?:ing throw|e)/i.exec(t), kz, yet, i, f = '', b = '', y24 = false;
  if (r) { kz = r[1]; yet = r[2]; i = r.index + r[0].length; }
  else if ((r = /(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) Saving Throw:\s*DC (\d+)/i.exec(t))) { kz = r[2]; yet = r[1]; i = r.index + r[0].length; y24 = true; }
  else return null;
  const son = t.slice(i), yarim = /half (?:as much )?(?:of )?(?:the |that )?damage|half as much/i.test(son); let bit = t.length;
  if (y24) { const F = /Fail(?:ure|ed Save)(?: or Success)?:\s*([^]*?)(?=\s*(?:Success|Failure or Success):|$)/i.exec(son), B = /(?:^|\s)Success:\s*([^]*)$/i.exec(son); f = F ? F[1] : ''; b = B ? B[1] : ''; }
  else { // başarısızlık kısmı aynı cümlede; ardından gelen "On a failed save" cümlesi de sayılır
    const c = /^[^.]*\.?/.exec(son)[0]; f = c; let k = son.slice(c.length), m = /^\s*(?:On a fail(?:ed save|ure)|(?:A|The|Each) (?:creature|target) (?:takes|is|becomes)|The affected creature)[^.]*\.?/i.exec(k); if (m) { f += ' ' + m[0]; k = k.slice(m[0].length); }
    m = /^[^.]*(?:repeat|half)[^.]*\.?/i.exec(k); if (m) { f += ' ' + (/repeat/i.test(m[0]) ? m[0] : ''); k = k.slice(m[0].length); } bit = t.length - k.length;
  }
  const s = yaSonuc(f.replace(/half as much[^.,;]*/i, '')); if (!s) return null;
  const H = yaHasarlar(f), yt = YA_YET[yet.toLowerCase()], hasarli = yarim || H.length && /^[\d]/.test(s) && !saldiri;
  const bas = saldiri ? `Hedef KZ ${kz} ${yt} kurtarması yapar` : `${yaAlan(t)}KZ ${kz} ${yt} kurtarması`;
  return { i: r.index, bit, y24, hasar: H.map(h => h[0] + ' ' + h[1]).join(' & '), metin: `${bas}: başarısızsa ${s}${yarim ? ', başarılıysa yarısı' : ''}.`, hasarli };
}
/* bir eylemin metni → [açıklama, isabet, hasar]; çevrilemeyen cümleler İngilizce kalır */
function yaEylem(t0) {
  let t = yaFt(t0).replace(/\s+/g, ' ').trim(), r, isabet = null, hasar = null, bas = '', eklen = [];
  if ((r = /(Melee or Ranged|Melee|Ranged)\s+(?:(?:Weapon|Spell)\s+)?Attack(?: Roll)?:\s*([+−–-]\s*\d+)(?:\s*to hit)?/i.exec(t))) {
    isabet = parseInt(yaZar(r[2]), 10); const h = /\bHit:\s*/i.exec(t), on = t.slice(r.index + r[0].length, h ? h.index : undefined); let ard = h ? t.slice(h.index + h[0].length) : '';
    const er = /reach (\d+)/i.exec(on), mz = /range (\d+)(?:\s*\/\s*(\d+))?/i.exec(on), M = mz && mz[1] + (mz[2] ? '/' + mz[2] : '') + ' ft';
    bas = er || !mz ? `Yakın dövüş, ${er ? er[1] : 5} ft${M ? ` veya fırlatma ${M}` : ''}.` : `Menzilli, ${M}.`;
    const c = /^(?:[^.]|\.(?=\d))*\.?/.exec(ard)[0], kes = c.search(/,?\s*(?:and|or|plus)?\s*(?:the target (?:must|is|has)|must (?:make|succeed)|if the target|, or )/i), ilk0 = kes > 0 ? c.slice(0, kes) : c, uz = /(?: in melee)? or \d+ \((\d+d\d+[^)]*)\)[^.]*? at range/i.exec(ilk0), ilk = ilk0.split(/,? or \d+ \(/)[0], H = yaHasarlar(ilk); if (uz) eklen.push(`Menzilden atılınca ${yaZar(uz[1])}.`);
    if (H.length) { hasar = H.map(x => x[0] + ' ' + x[1]).join(' & '); const iki = /or \d+ \((\d+d\d+[^)]*)\)[^.,]*two hands/i.exec(c); if (iki) eklen.push(`İki elle ${yaZar(iki[1])}.`); ard = (kes > 0 ? c.slice(kes).replace(/two hands[^.]*/i, m => m) : '') + ard.slice(c.length); if (iki) ard = ard.replace(/^,?\s*or \d+ \([^)]*\)[^.]*two hands[^.]*\.?/i, ''); }
    t = ard.trim();
  }
  if ((r = /(?:target|creature|it)(?: is| has the)? grappled(?: condition)?\s*\((?:escape DC|DC) ?(\d+)\)/i.exec(t)) || (r = /grappled(?: condition)?\s*\(escape DC (\d+)\)/i.exec(t))) { const c = new RegExp('[^.]*' + r[0].replace(/[()]/g, '\\$&') + '[^.]*\\.?').exec(t); eklen.push(`Hedef yakalanır (kaçış KZ ${r[1]})${/restrained/i.test(c[0] + t.slice(c.index + c[0].length, c.index + c[0].length + 120)) ? ' ve yakalama sürdükçe kısıtlanır' : ''}.`); t = (t.slice(0, c.index) + t.slice(c.index + c[0].length)).replace(/Until (?:this|the) grapple ends,? the (?:target|creature) is restrained(?:,? and |[,.]\s*)?/i, '').trim(); }
  const k = yaKurtarma(t, isabet !== null);
  if (k) {
    // kurtarmanın geçtiği cümlelerin tamamı çevrildi sayılır
    const once = k.y24 ? '' : t.slice(0, k.i).replace(/[^.]*$/, ''); eklen.push(k.metin); if (isabet === null && k.hasar) hasar = k.hasar; t = (once + ' ' + (k.y24 ? '' : t.slice(k.bit))).trim();
    if (yaAlan(once)) t = t.replace(/[^.]*(?:exhales|breath|cone|line)[^.]*\.\s*/i, '');
  } else if (isabet !== null) { const s = yaSonuc(t); if (s && t.length < 170 && !/\bif\b|\bunless\b|can't|\bDC\b/i.test(t)) { eklen.push(`Hedef ${s}.`); t = ''; } }
  t = t.replace(/^[\s,.;]+|^(?:and|or)\s+/i, '').trim();
  return [[bas, ...eklen, t].filter(Boolean).join(' '), isabet, hasar];
}
const yaFt = t => String(t).replace(/(\d+)[ -]ft\b\.?(?=[ ,)])/g, '$1 feet');
/* efsanevi eylem: "makes a tail attack" gibi kısa cümleler */
function yaEfsane(t) {
  let r; if ((r = /^The [\w\s'-]+? makes (?:a|an|one) (?:(\w[\w' -]*?) )?attack\.?$/i.exec(t.trim()))) return r[1] ? `${YA_AD[yaKucuk(r[1])] || r[1]} saldırısı yapar.` : 'Bir saldırı yapar.';
  if (/makes a Wisdom \(Perception\) check\.?$/i.test(t.trim())) return 'Algı kontrolü yapar.'; return yaEylem(t)[0];
}
function yaCoklu(t) {
  const P = [], ad = s => { const k = yaKucuk(s).replace(/ attacks?$/, ''); return (YA_AD[k] || YA_AD[k.replace(/s$/, '')] || YA_AD[k + 's'] || s).toLocaleLowerCase('tr').replace(/ler$|lar$/, ''); }; let m;
  const re = /\b(one|two|three|four|five|six)\s+(?:(?:melee |ranged )?attacks?\s+)?(?:with|using)\s+(?:its|his|her|their|a|the)\s+([a-z' -]+?)(?=\s+(?:and|or)\b|[,.;—–]|$)/gi; while ((m = re.exec(t))) P.push([m[1], ad(m[2]), m.index]);
  if (!P.length) { const r2 = /\b(one|two|three|four|five|six)\s+((?:[A-Z][\w'-]*\s*)+?)\s*attacks?\b/g; while ((m = r2.exec(t))) P.push([m[1].toLowerCase(), ad(m[2]), m.index]); }
  const say = s => YA_SAYI[s.toLowerCase()].toLocaleLowerCase('tr');
  if (P.length) { let s = ''; P.forEach((p, i) => { s += (i ? (/\bor\b|alternatively/i.test(t.slice(P[i - 1][2], p[2])) ? ' ya da ' : i === P.length - 1 ? ' ve ' : ', ') : '') + say(p[0]) + ' ' + p[1]; }); const x = /frightful presence/i.test(t) ? 'Ürkütücü Heybet, ardından ' : ''; return (x ? x + s : s[0].toLocaleUpperCase('tr') + s.slice(1)) + ' saldırısı yapar.'; }
  if ((m = /attacks twice with (?:its|his|her|their) ([\w' -]+?)(?=\s+or\b|[.,;]|$)/i.exec(t))) return `İki ${ad(m[1])} saldırısı yapar.`;
  if ((m = /makes? (two|three|four|five|six) (?:(melee|ranged|weapon) )?(?:(\w[\w' -]*?) )?attacks?/i.exec(t))) return `${YA_SAYI[m[1].toLowerCase()]} ${m[3] && !/weapon|melee|ranged/i.test(m[3]) ? ad(m[3]) + ' ' : /melee/i.test(m[2] || '') ? 'yakın dövüş ' : ''}saldırısı yapar.`;
  return t;
}
function yaAdCevir(ad0) {
  let ek = ''; const ad = ad0.replace(/\s*\(([^)]*)\)/g, (m, p) => {
    let r; const s = p.replace(/–|−/g, '-');
    if ((r = /Recharge (\d)(?:\s*-\s*(\d))?/i.exec(s))) ek += ` (${r[1]}${r[2] ? '–' + r[2] : ''} ile yenilenir)`; else if ((r = /(\d+)\s*\/\s*Day/i.exec(s))) ek += ` (günde ${r[1]})`; else if (/recharges after/i.test(s)) ek += /short/i.test(s) ? ' (kısa/uzun dinlenmede yenilenir)' : ' (uzun dinlenmede yenilenir)'; else ek += ` (${p})`; return '';
  }).trim();
  return (YA_AD[yaKucuk(ad)] || ad) + ek;
}
function yaDirenc(t, durum) {
  return String(t || '').split(/;\s*/).filter(Boolean).map(p => {
    const s = p.toLowerCase(); if (durum) return s.split(/,\s*|\s+and\s+/).map(x => YA_DURUM[x.replace(/^and\s+/, '').trim()] || '').filter(Boolean).join(', ');
    if (/nonmagical|silvered|adamantine/.test(s)) { const sil = /silvered/.test(s) ? 'gümüş olmayan ' : /adamantine/.test(s) ? 'adamantin olmayan ' : '', S = ['bludgeoning', 'piercing', 'slashing'].filter(x => s.includes(x)).map(x => YA_HASAR[x]).join('/'), on = s.split(/bludgeoning|piercing|slashing/)[0].split(/,\s*|\s+and\s+/).map(x => YA_HASAR[x.trim()]).filter(Boolean); return (on.length ? on.join(', ') + '; ' : '') + `${sil}büyüsüz silahlardan ${S}`; }
    const L = s.split(/,\s*|\s+and\s+/).map(x => YA_HASAR[x.replace(/^and\s+/, '').trim()]).filter(Boolean); return L.length ? L.join(', ') : p.trim();
  }).filter(Boolean).join('; ');
}
const yaHiz = t => String(t || '').replace(/(\d+)\s*(?:ft\.?|feet)/gi, '$1 ft').replace(/\b(burrow|climb|fly|swim|walk)\b/gi, m => ({ burrow: 'kazma', climb: 'tırmanma', fly: 'uçma', swim: 'yüzme', walk: '' })[m.toLowerCase()]).replace(/hover/i, 'havada asılı').replace(/\s+/g, ' ').replace(/[.;\s]+$/, '').trim();
const yaDuyu = t => String(t || '').replace(/(\d+)\s*(?:ft\.?|feet)/gi, '$1 ft').replace(/darkvision/gi, 'karanlık görüş').replace(/blindsight/gi, 'kör görüş').replace(/tremorsense/gi, 'titreşim duyusu').replace(/truesight/gi, 'gerçek görüş').replace(/passive perception:?/gi, 'pasif Algı').replace(/\(blind beyond this radius\)/i, '(ötesini görmez)').replace(/;/g, ',').trim();
const yaDil = t => { let s = String(t || '').trim(); if (/^[—–-]*$|^none$/i.test(s)) return ''; Object.keys(YA_DIL).sort((a, b) => b.length - a.length).forEach(k => { s = s.replace(new RegExp(`\\b${k}\\b`, 'gi'), YA_DIL[k]); }); return s.replace(/telepathy (\d+) (?:ft\.?|feet)/i, 'telepati $1 ft').replace(/understands (.*?) but can(?:'|’)?(?:t|not) speak(?: it| them)?/i, '$1 anlar, konuşamaz').replace(/\ball\b/i, 'hepsi').replace(/ and /g, ' ve '); };
/* büyü listesi: sitedeki büyü adlarıyla eşleştirilir */
function yaBuyu(t) {
  if (typeof BUYU_BUL === 'undefined') return null; const E = {}; Object.keys(BUYU_BUL).forEach(a => { E[a.toLowerCase()] = a; const k = a.toLowerCase().replace(/^\w+'s /, ''); if (!E[k]) E[k] = a; });
  const kz = /(?:spell save )?DC (\d+)/i.exec(t), at = /([+−–-]\s*\d+) to hit/i.exec(t), yt = /(Intelligence|Wisdom|Charisma|Constitution)/i.exec(t), L = [], G = [];
  const re = /(Cantrips?[^:]{0,30}|At[- ]will|(\d)(?:st|nd|rd|th)[- ]level\s*\((\d+) slots?\)|\d(?:st|nd|rd|th)[^:]{0,60}?\((\d+)[^)]*slots?\)|(\d+)\s*\/\s*day(?: each)?)\s*:\s*/gi, B = [...t.matchAll(re)];
  B.forEach((m, i) => {
    const adlar = t.slice(m.index + m[0].length, i + 1 < B.length ? B[i + 1].index : undefined).split(/[,.;•\n]|\band\b/).map(x => E[yaKucuk(x).replace(/\([^)]*\)|\*|’/g, z => (z === '’' ? "'" : '')).replace(/\s+\(.*$/, '').trim()]).filter(Boolean); if (!adlar.length) return; adlar.forEach(a => { if (!L.includes(a)) L.push(a); });
    G.push(`${m[2] ? `${m[2]}. seviye (${m[3]} yuva)` : m[5] ? `Günde ${m[5]}` : /cantrip/i.test(m[1]) ? 'Cantrip' : 'İstediği zaman'}: ${adlar.join(', ')}.`);
  });
  return L.length ? { L, metin: `${yt ? YA_YET[yt[1].toLowerCase()] + ' ' : ''}(${[kz && 'KZ ' + kz[1], at && 'saldırı ' + yaZar(at[1])].filter(Boolean).join(', ')}). ${G.join(' ')}` } : null;
}
const YA_ETIKET = [['zs', 'Armor Class|AC'], ['hp', 'Hit Points|HP'], ['hiz', 'Speed'], ['kurtarma', 'Saving Throws|Saves'], ['beceri', 'Skills'], ['zayif', 'Damage Vulnerabilities|Vulnerabilities'], ['direnc', 'Damage Resistances|Resistances'], ['durumBagisik', 'Condition Immunities'], ['bagisik', 'Damage Immunities|Immunities'], ['duyu', 'Senses'], ['dil', 'Languages'], ['kd', 'Challenge(?: Rating)?|CR'], ['_', 'Proficiency Bonus|Initiative|Gear|Roll Initiative!?']];
const YA_BOLUM = [['ozellik', 'Traits'], ['eylem', 'Actions'], ['bonus', 'Bonus Actions'], ['tepki', 'Reactions'], ['efsane', 'Legendary Actions'], ['dur', 'Mythic Actions|Lair Actions|Regional Effects|Description|Habitat|Lair and Lair Actions']];
/* metin → { y: yaratık, eksik: okunamayanlar } ; istatistik bloğuna benzemiyorsa null */
function yaCoz(ham) {
  let t = String(ham || '').replace(/\r/g, '').replace(/[\u00ad\u200b\ufeff]/g, '').replace(/\u00a0/g, ' ').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/−/g, '-').replace(/\*\*|__|^\s*[>#]+\s?/gm, '').replace(/\*(?=\S)([^*\n]+)\*/g, '$1').replace(/[ \t]+/g, ' ').trim();
  if (!/Armor Class|\bAC\b/i.test(t) || !/Hit Points|\bHP\b/i.test(t)) return null;
  t = t.replace(new RegExp(`^((?:${YA_ETIKET.map(x => x[1]).join('|')})\\s*:?)[ ]*\\n+(?=\\S)`, 'gim'), '$1 '); // değeri alt satırda olan düzen
  if (t.split('\n').length < 8) { // tek satıra yapışmış metin: etiketlerden böl
    t = t.replace(new RegExp(`\\s+(?=(?:${YA_ETIKET.slice(0, -1).map(x => x[1]).join('|')})\\s*:?\\s+[\\w—+-])`, 'g'), '\n').replace(/\s+(?=STR\b)/, '\n').replace(/\s+(Actions|Bonus Actions|Reactions|Legendary Actions)\s+(?=[A-Z])/g, '\n$1\n').replace(/([.)])\s+(?=[A-Z][\w'-]+(?: (?:[A-Z][\w'-]+|of|the|and|with))*(?: \([^)]*\))?\. (?:The|Melee|Ranged|If|When|As|Each|A |An |\w+ (?:makes|has|can)))/g, '$1\n');
    t = t.replace(/((?:Challenge|CR)[^\n]*?\))\s+(?=[A-Z])/, '$1\n').replace(/\s+(?=(?:Tiny|Small|Medium|Large|Huge|Gargantuan) (?:or \w+ )?(?:swarm|[a-z]))/i, '\n');
  }
  const S = t.split('\n').map(x => x.trim()).filter(Boolean), A = {}, B = { ozellik: [], eylem: [], bonus: [], tepki: [], efsane: [] }, eksik = [];
  const eRe = YA_ETIKET.map(([k, r]) => [k, new RegExp(`^(?:${r})\\b\\s*:?\\s*(.*)$`, 'i')]), bRe = YA_BOLUM.map(([k, r]) => [k, new RegExp(`^(?:${r})\\s*:?$`, 'i')]);
  const AD = /^([A-Z][\w'’/-]*(?:,? (?:[A-Z\d(][\w'’/-]*|of|the|and|with|in|to|a|from|for|or|by|on))*(?:\s*\([^)]*\))?)\s*[.:]\s+(.+)$/;
  let son = '', bol = '', yet = [], tur = -1, nerede = 'bas';
  for (let i = 0; i < S.length; i++) {
    const l = S[i], b = bRe.find(([, r]) => r.test(l)); if (b && nerede !== 'bas') { bol = b[0]; nerede = 'bolum'; son = ''; if (bol === 'dur') break; continue; }
    if (nerede !== 'bolum' || bol === 'ozellik' && !B.ozellik.length) { const e = eRe.map(([k, r]) => [k, r.exec(l)]).find(x => x[1]); if (e) { let v = e[1][1]; if (nerede === 'bolum' && A.kd) continue; nerede = 'etiket'; if (bol !== 'ozellik') bol = ''; son = e[0]; if (son === 'zs') v = v.replace(/\s+Initiative.*$/i, ''); A[son] = A[son] || v; if (son === 'kd') { nerede = 'bolum'; bol = 'ozellik'; } continue; } }
    if (nerede === 'bas') { if (/^(?:Tiny|Small|Medium|Large|Huge|Gargantuan)\b/i.test(l) && i) { A.tur = l; tur = i; } else if (!A.ad) A.ad = l; continue; }
    if (nerede === 'etiket') { if (/^(?:STR|DEX|CON|INT|WIS|CHA|MOD|SAVE|Strength|Dexterity)\b|^[\d(+-]/i.test(l) && son !== 'kd') { if (son === 'hiz' || son === '_y' || son === 'hp' || son === 'zs') { son = '_y'; yet.push(l); continue; } } if (son === '_y') yet.push(l); else if (son && son !== '_') A[son] = `${A[son] || ''} ${l}`.trim(); continue; }
    if (bol && B[bol]) {
      const L = B[bol], m = AD.exec(l), onc = L.length ? L[L.length - 1] : null, bit = !onc || /[.!?:)"]$/.test(onc[1]) || m && /^[A-Z]/.test(m[2]) && !/^(?:Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma|Perception|Stealth|Armor Class|Hit Points)$/i.test(m[1]);
      if (m && bit && m[1].replace(/\s*\(.*$/, '').split(' ').length <= 8 && !/^(?:Cantrips?|At[- ]will)\b/i.test(m[1]) && !/^(?:Hit|Miss|Failure|Success|Trigger|Response|First|Second|Third|Cantrips?|At Will|DC \d+|Each|On|In|If|The|It|Failure or Success)$/i.test(m[1]) && !/^\d/.test(m[1])) L.push([m[1], m[2]]);
      else if (/^(?:Proficiency Bonus)/i.test(l)) continue; else if (onc) onc[1] += (/^(?:Cantrips?|At will|\d(?:st|nd|rd|th)|\d+\/day)/i.test(l) ? '\n' : ' ') + l; else if (bol === 'efsane') B.efsaneBas = `${B.efsaneBas || ''} ${l}`;
    }
  }
  const y = { ad: (A.ad || 'Yaratık').replace(/\s+/g, ' '), en: '', kaynak: 'Özel', zsNot: '' }; let m;
  if (/^[A-Z\s'-]+$/.test(y.ad)) y.ad = y.ad.toLowerCase().replace(/(^|[\s-])\w/g, z => z.toUpperCase()); y.en = y.ad;
  if (A.tur && (m = /^(\w+)(?: or (\w+))?\s+(swarm of \w+ )?([a-z]+?)s?(?:\s*\(([^)]*)\))?(?:,|$)/i.exec(A.tur))) y.tur = `${YA_BOY[m[1].toLowerCase()] || m[1]} ${YA_TIP[m[4].toLowerCase()] || (m[4] === 'monstrositie' ? 'ucube' : m[4])}${m[3] ? ' sürüsü' : ''}${m[5] ? ` (${m[5].split(/,\s*/).map(a => YA_ALT[a.toLowerCase()] || a.toLowerCase()).join(', ')})` : ''}`; else { y.tur = 'Orta ucube'; eksik.push('tür'); }
  m = /(\d+)\s*(?:\(([^)]*)\))?/.exec(A.zs || ''); y.zs = m ? +m[1] : 10; if (!m) eksik.push('ZS'); else if (m[2]) y.zsNot = m[2].split(/,\s*/).map(z => YA_ZIRH[z.toLowerCase()] || YA_ZIRH[z.toLowerCase().replace(/ armor$/, '')] || z).join(', ');
  m = /(\d+)\s*(?:\(([^)]*)\))?/.exec(A.hp || ''); y.hp = m ? +m[1] : 1; y.hpZar = m && /\d+d\d+/.test(m[2] || '') ? yaZar(m[2]) : ''; if (!m) eksik.push('CP');
  y.hiz = yaHiz(A.hiz) || '30 ft';
  const YT = yet.join(' '), kisa = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'], uzun = ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma'], kur = [];
  let P = kisa.map((k, i) => { const r = new RegExp(`\\b(?:${k}|${uzun[i]})\\b[\\s:]*(\\d{1,2})\\b\\s*\\(?([+-]\\s*\\d+)?\\)?(?:\\s*([+-]\\s*\\d+))?`, 'i').exec(YT); if (r && r[3] && yaZar(r[3]) !== yaZar(r[2])) kur.push(`${YA_YET[k.toLowerCase()]} ${yaZar(r[3])}`); return r ? +r[1] : 0; });
  if (P.some(x => !x)) { kur.length = 0; P = [...YT.matchAll(/(\d{1,2})\s*\(\s*[+-]?\s*\d+\s*\)/g)].map(x => +x[1]).slice(0, 6); if (P.length < 6) P = (YT.match(/(?<![+\-\d(])\b\d{1,2}\b(?!\s*\))/g) || []).map(Number).slice(0, 6); }
  if (P.length < 6) { eksik.push('yetenek puanları'); P = [10, 10, 10, 10, 10, 10]; } y.puan = P;
  y.kurtarma = A.kurtarma ? [...A.kurtarma.matchAll(/(Str|Dex|Con|Int|Wis|Cha)\w*\s*([+-]\s*\d+)/gi)].map(x => `${YA_YET[x[1].toLowerCase()]} ${yaZar(x[2])}`).join(', ') : kur.join(', ');
  y.beceri = [...(A.beceri || '').matchAll(/([A-Za-z ]+?)\s*([+-]\s*\d+)/g)].map(x => `${YA_BEC[yaKucuk(x[1])] || x[1].trim()} ${yaZar(x[2])}`).join(', ');
  if (A.bagisik && !A.durumBagisik) { const D = [], H = []; A.bagisik.split(/;\s*/).forEach(p => { const q = p.split(/,\s*/); if (q.some(z => YA_DURUM[yaKucuk(z).replace(/^and /, '')])) D.push(p); else H.push(p); }); A.bagisik = H.join('; '); A.durumBagisik = D.join(', '); }
  y.zayif = yaDirenc(A.zayif); y.direnc = yaDirenc(A.direnc); y.bagisik = yaDirenc(A.bagisik); y.durumBagisik = yaDirenc((A.durumBagisik || '').replace(/;/g, ','), true); y.duyu = yaDuyu(A.duyu); y.dil = yaDil(A.dil);
  m = /(\d+\/\d+|½|¼|⅛|\d+)/.exec(A.kd || ''); y.kd = m ? ({ '½': '1/2', '¼': '1/4', '⅛': '1/8' }[m[1]] || m[1]) : ''; if (!y.kd || KD_XP[y.kd] === undefined) { y.kd = ''; eksik.push('zorluk'); }
  y.xp = KD_XP[y.kd] ?? 0; const buyu = [];
  const say = s => (String(s).match(/\d+/g) || []), ozellik = ([ad, met0]) => {
    const met = yaFt(met0);
    const tr = yaAdCevir(ad), kok = tr.replace(/\s*\(.*$/, ''); let r;
    if (/spellcasting/i.test(ad)) { const b = yaBuyu(met); if (b) { buyu.push(...b.L); return [kok === ad ? 'Büyü Kullanımı' : kok, b.metin]; } }
    if (kok === 'Yenilenme' && (r = /regains (\d+) hit points/i.exec(met))) { const H = [...new Set((met.match(new RegExp(`\\b(?:${YA_HT})\\b`, 'gi')) || []).map(z => YA_HASAR[z.toLowerCase()]))]; return [tr, `Turunun başında ${r[1]} CP kazanır${H.length ? `; o tur ${H.join(' veya ')} hasarı aldıysa işlemez` : ''}.`]; }
    if (/^(Hücum|Ezici Hücum|Üstüne Atlama)$/.test(kok) && (r = /(\d+) feet/i.exec(met))) { const h = yaHasarlar(met)[0], k = yaKurtarma(met, true), v = /with (?:a|an|its|his|her|their) ([\w' -]+?) attack/i.exec(met), s = v ? (YA_AD[yaKucuk(v[1])] || v[1]).toLocaleLowerCase('tr') : ''; return [tr, `Düz çizgide en az ${r[1]} ft koşup aynı turda ${s ? s + ' ile ' : ''}vurursa${h ? ` +${h[0]} ${h[1]}${k ? ';' : '.'}` : ''} ${k ? k.metin.replace(/^H/, 'h').replace(/\+?\d+d\d+\S* \S+, /, '') : ''}`.trim()]; }
    const zr = /(\d+d\d+)/.exec(met); if (zr && kok === 'Sinsi Saldırı') return [tr, `Turda bir kez, avantajlıysa ya da hedefin yanında dostu varsa +${zr[1]} hasar.`]; if (zr && kok === 'Savaş Üstünlüğü') return [tr, `Turda bir kez, hedefin 5 ft yakınında dostu varsa +${zr[1]} hasar.`]; if (zr && kok === 'Sürpriz Saldırı') return [tr, `İlk turda sürprize uğrattığı hedefe vurursa +${zr[1]} hasar.`];
    if (kok === 'Sahte Görünüş') return [tr, 'Kıpırdamazken sıradan bir nesneden ya da bitkiden ayırt edilemez.'];
    if (!/\d+d\d+|\bDC \d/.test(met) && !/^(Şekil Değiştirme|Yeniden Doğuş|Büyü Kullanımı|Doğuştan Büyü)$/.test(kok)) { const h = YARATIKLAR.flatMap(z => z.ozellikler || []).find(o => (o[0] === kok || o[0] === tr) && say(met).every(n => say(o[1]).includes(n))); if (h && kok !== ad.replace(/\s*\(.*$/, '')) return [tr, h[1]]; }
    const k = yaKurtarma(met, false); return [tr, k && k.metin.length > 20 && met.length < 320 ? k.metin : met.replace(/\s+/g, ' ')];
  };
  y.ozellikler = B.ozellik.map(ozellik); y.eylemler = [];
  B.eylem.forEach(([ad, met]) => { if (/^multiattack/i.test(ad)) y.eylemler.push([yaAdCevir(ad), yaCoklu(met.replace(/\s+/g, ' ')), null, null]); else if (/^spellcasting/i.test(ad) && yaBuyu(met)) y.ozellikler.push(ozellik([ad, met])); else y.eylemler.push([yaAdCevir(ad), ...yaEylem(met)]); });
  B.bonus.forEach(([ad, met]) => y.eylemler.push([yaAdCevir(ad) + ' (bonus eylem)', ...yaEylem(met)])); B.tepki.forEach(([ad, met]) => y.eylemler.push([yaAdCevir(ad) + ' (tepki)', ...yaEylem(met)]));
  if (B.efsane.length) { m = /(?:take|uses?:?) (\d)/i.exec(B.efsaneBas || ''); y.ozellikler.push([`Efsanevi Eylemler (${m ? m[1] : 3}/tur)`, B.efsane.map(([ad, met]) => `${yaAdCevir(ad.replace(/\(costs? (\d) actions?\)/i, '($1 eylem)'))}: ${yaEfsane(yaFt(met))}`).join(' ')]); }
  if (buyu.length) y.buyuler = buyu; if (!y.eylemler.length) eksik.push('eylemler');
  return { y, eksik };
}

/* ======================= 3) zorluk önerisi ve güç ayarı ======================= */
/* zorluk: [ZS, en çok CP, isabet, en çok tur hasarı, kurtarma KZ'si, yeterlik] */
const YA_KDL = ['0', '1/8', '1/4', '1/2', ...Array.from({ length: 30 }, (_, i) => String(i + 1))];
const YA_CP = [6, 35, 49, 70, ...Array.from({ length: 19 }, (_, i) => 85 + 15 * i), 400, 445, 490, 535, 580, 625, 670, 715, 760, 805, 850], YA_DPR = [1, 3, 5, 8, ...Array.from({ length: 19 }, (_, i) => 14 + 6 * i), 140, 158, 176, 194, 212, 230, 248, 266, 284, 302, 320];
const yaTablo = i => { const k = KD_SAYI(YA_KDL[i]); return { zs: k < 4 ? 13 : k < 5 ? 14 : k < 8 ? 15 : k < 10 ? 16 : k < 13 ? 17 : k < 17 ? 18 : 19, cp: YA_CP[i], at: k < 3 ? 3 : k < 4 ? 4 : k < 5 ? 5 : k < 8 ? 6 : k < 11 ? 7 : k < 16 ? 8 : k < 17 ? 9 : k < 21 ? 10 : k < 24 ? 11 : k < 27 ? 12 : k < 30 ? 13 : 14, h: YA_DPR[i], kz: k < 4 ? 13 : k < 5 ? 14 : k < 8 ? 15 : k < 11 ? 16 : k < 13 ? 17 : k < 17 ? 18 : k < 21 ? 19 : k < 24 ? 20 : k < 27 ? 21 : k < 30 ? 22 : 23, yb: 2 + Math.floor((Math.max(1, k) - 1) / 4) }; };
const yaOrta = (A, i) => (i ? (A[i - 1] + 1 + A[i]) / 2 : Math.max(1, A[0] / 2));
const yaHasarOrt = h => String(h || '').split('&').reduce((t, p) => t + (/\d/.test(p) ? Math.max(0, ifadeOrtalama(p.trim().split(' ')[0])) : 0), 0);
const YA_SOZ = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6 };
/* bir turdaki ortalama hasar: çoklu saldırı metni okunur; nefes gibi alan etkileri iki hedefe vurmuş sayılır */
function yaTurHasar(y) {
  const E = (y.eylemler || []).map(e => ({ ad: trKucuk(e[0]).replace(/\s*\(.*$/, ''), at: e[2], h: yaHasarOrt(e[3]) + (e[2] !== null && e[2] !== undefined ? yaHasarlarTR(e[1]) : 0), tek: /yenilenir|günde/.test(e[0]), alan: e[2] === null || e[2] === undefined, bonus: /tepki|bonus/.test(e[0]) })), S = E.filter(e => !e.alan && !e.bonus && !e.tek);
  const eniyi = L => L.reduce((a, b) => (b.h > (a ? a.h : -1) ? b : a), null), en = eniyi(S); let tur = en ? en.h : 0; const at = en ? en.at : null;
  const c = (y.eylemler || []).find(e => /^Çoklu Saldırı/.test(e[0]));
  if (c) trKucuk(c[1]).split(/\s+ya da\s+|\.\s+/).forEach(p => {
    let t = 0, kalan = 0; const W = [...p.matchAll(/(bir|iki|üç|dört|beş|altı)\s+([^,:;.]*?)(?=\s+ve\s|[,:;.]|$)/g)];
    W.forEach(([, n, ne]) => { const e = S.find(z => ne.includes(z.ad)) || S.find(z => z.ad.slice(0, 4) === ne.trim().slice(0, 4)); if (e) t += YA_SOZ[n] * e.h; else if (/saldırı/.test(ne)) kalan = Math.max(kalan, YA_SOZ[n]); });
    if (!t && kalan && en) t = kalan * en.h; tur = Math.max(tur, t);
  });
  const nefes = eniyi(E.filter(e => e.alan && !e.bonus && e.h > 0)); // üç turun birinde alan etkisi, ikisinde olağan saldırı
  if (nefes) tur = nefes.tek ? Math.max(tur, (nefes.h * 2 + tur * 2) / 3) : Math.max(tur, nefes.h);
  // büyüler: en çok hasar veren üç büyünün ortalaması; 3. seviye ve üstü iki hedefe vurmuş sayılır
  if (typeof ozBuyuEtki === 'function') { const B = (y.buyuler || (typeof tpYaratikBuyuListe === 'function' ? tpYaratikBuyuListe(y) : [])).filter(a => BUYU_BUL[a]).map(a => { const sv = BUYU_BUL[a].seviye || 0; let z = ''; try { z = ozBuyuEtki(a, sv).zar; } catch (e) { /* okunamayan büyü */ } return yaHasarOrt(z) * (sv >= 3 ? 2 : 1); }).sort((a, b) => b - a).slice(0, 3); if (B.length) tur = Math.max(tur, B.reduce((a, b) => a + b, 0) / 3); }
  if (y.ozellikler && y.ozellikler.some(o => /^Efsanevi Eylem/.test(o[0])) && S.length) { const L = S.slice().sort((a, b) => a.h - b.h); tur += 3 * L[Math.floor((L.length - 1) / 2)].h; }
  return { tur, at };
}
/* isabetten sonra kurtaramayanın aldığı zar hasarı */
const yaHasarlarTR = t => { const m = /(?:başarısız|kalırsa)[^.]*?(\d+d\d+(?:[+-]\d+)?)\s+(?:asit|soğuk|ateş|şimşek|gök|zehir|nekrotik|ışıyan|psişik|güç|kesici|delici|ezici)/.exec(t || ''); return m ? ifadeOrtalama(m[1]) : 0; };
function yaKdOner(y) {
  const n = YA_KDL.length - 1, ara = (A, v) => { const i = A.findIndex(x => v <= x); return i < 0 ? n : i; }, kis = i => Math.max(0, Math.min(n, i));
  let { tur, at } = yaTurHasar(y); const kzM = [...(y.eylemler || []), ...(y.ozellikler || [])].map(e => +(/KZ (\d+) (?:GÜÇ|ÇEV|DAY|ZEK|BİL|KAR) kurtarma/.exec(e[1] || '') || [])[1] || 0), kz = Math.max(0, ...kzM), oz = a => (y.ozellikler || []).some(o => o[0].startsWith(a));
  let i = ara(YA_CP, y.hp); const sil = /büyüsüz/.test(y.bagisik || '') ? 2 : /büyüsüz/.test(y.direnc || '') ? 1 : (y.direnc || '').split(',').length > 2 ? 1 : 0, kat = i < 8 ? [1, 2, 2] : i < 14 ? [1, 1.5, 2] : i < 20 ? [1, 1.25, 1.5] : [1, 1, 1.25];
  let cp = y.hp * kat[sil], zs = +y.zs || 10; const yen = (y.ozellikler || []).find(o => /^Yenilenme/.test(o[0])); if (yen) cp += 3 * (+(/(\d+) CP/.exec(yen[1]) || [])[1] || 0);
  if (oz('Efsanevi Direnç')) cp += 3 * (i < 8 ? 10 : i < 14 ? 20 : 30); if (oz('Büyü Direnci')) zs += 2; if (/uçma/.test(y.hiz || '') && i < 12 && (y.eylemler || []).some(e => /Menzilli/.test(e[1] || ''))) zs += 2;
  const sav = ara(YA_CP, cp), S = kis(sav + Math.trunc((zs - yaTablo(sav).zs) / 2)); const sal = ara(YA_DPR, tur), ks = at !== null && at !== undefined ? at - yaTablo(sal).at : kz ? kz - yaTablo(sal).kz : 0, H = kis(sal + Math.trunc(ks / 2));
  const say = z => (z < 4 ? [0, 0.125, 0.25, 0.5][z] : z - 3), o = (S + H) / 2, k = S > 3 && H > 3 ? kis(3 + Math.round((say(S) + say(H)) / 2)) : kis(Math.round(o));
  return { kd: YA_KDL[k], sav: YA_KDL[S], sal: YA_KDL[H], tur: Math.round(tur), at, kz, buyulu: (y.buyuler || []).length > 0 || oz('Büyü Kullanımı') };
}
const yaIsaret = n => (n < 0 ? '-' : '+') + Math.abs(n);
/* y'nin istenen zorluktaki kopyası: can, hasar, isabet, KZ ve ZS iki zorluğun tablo farkı kadar değişir */
function yaGucAyarla(y, kd) {
  const a = YA_KDL.indexOf(String(y.kd)), b = YA_KDL.indexOf(String(kd)); if (a < 0 || b < 0 || a === b) return null;
  const A = yaTablo(a), B = yaTablo(b), t0 = Math.max(1, yaTurHasar(y).tur),
    // yarı yarıya: yaratığın kendi oranı ve o zorluğun olağan değeri; güçlenen zayıflamaz, zayıflayan güçlenmez
    oran = (v, T) => { const r = (v * yaOrta(T, b) / yaOrta(T, a) + yaOrta(T, b)) / 2 / v; return b > a ? Math.max(1, r) : Math.min(1, r); }, rc = oran(Math.max(1, y.hp), YA_CP), rh = oran(t0, YA_DPR), dAt = B.at - A.at, dKz = B.kz - A.kz, dYb = B.yb - A.yb;
  const z = JSON.parse(JSON.stringify(y)), day = yMod(y.puan[2]); z.kd = String(kd); z.xp = KD_XP[z.kd] ?? 0; z.kaynak = 'Özel'; z.zs = Math.max(8, y.zs + B.zs - A.zs); z.temel = y.temel || y.ad; ['npc', 'guc', 'k24', 'not'].forEach(k => delete z[k]); if (y.k24) z.ini = yIni(y);
  z.ad = `${String(z.temel)} (KD ${kd})`;
  const hz = /(\d+)d(\d+)/.exec(y.hpZar || ''), yuz = hz ? +hz[2] : 8, hedef = Math.max(1, y.hp * rc), n = Math.max(1, Math.round(hedef / Math.max(1, (yuz + 1) / 2 + day))); z.hp = Math.max(1, Math.floor(n * (yuz + 1) / 2) + n * day); z.hpZar = `${n}d${yuz}${n * day ? yaIsaret(n * day) : ''}`;
  const zar = ifade => { // "2d6+3" → aynı zar türüyle yeni ortalama
    const m = /^(\d+)d(\d+)([+-]\d+)?$/.exec(ifade), o = ifadeOrtalama(ifade) * rh; if (!m) return o > 4 ? `${Math.max(1, Math.round(o / 3.5))}d6` : String(Math.max(1, Math.round(o)));
    const yz = (+m[2] + 1) / 2, c = m[3] ? Math.max(-1, +m[3] + dAt) : 0; let k = Math.round((o - c) / yz), ek = c; if (k < 1) { k = 1; ek = m[3] ? Math.max(0, Math.round(o - yz)) : 0; } return `${k}d${m[2]}${ek ? yaIsaret(ek) : ''}`;
  };
  const TR = 'asit|soğuk|ateş|şimşek|gök gürültüsü|zehir|nekrotik|ışıyan|psişik|güç|kesici|delici|ezici|hasar', metin = s => String(s || '').replace(new RegExp(`(\\d+d\\d+(?:[+-]\\d+)?)(?=\\s+(?:${TR}))`, 'g'), zar).replace(/KZ (\d+)/g, (m, k) => `KZ ${Math.max(8, +k + dKz)}`).replace(/saldırı ([+-]\d+)/g, (m, k) => `saldırı ${yaIsaret(+k + dAt)}`).replace(/Turunun başında (\d+) CP/, (m, k) => `Turunun başında ${Math.max(1, Math.round(k * rc))} CP`);
  z.eylemler = (y.eylemler || []).map(e => [e[0], metin(e[1]), e[2] === null || e[2] === undefined ? null : e[2] + dAt, e[3] ? e[3].split('&').map(p => p.trim().replace(/^(\d+d\d+(?:[+-]\d+)?|\d+)/, zar)).join(' & ') : null, ...(e[4] ? [e[4]] : [])]); z.ozellikler = (y.ozellikler || []).map(o => [o[0], metin(o[1])]);
  const art = s => String(s || '').replace(/([+−-]\d+)/g, m => yaIsaret(parseInt(m.replace('−', '-'), 10) + dYb)); z.beceri = art(y.beceri); if (y.kurtarma) z.kurtarma = art(y.kurtarma); z.duyu = String(y.duyu || '').replace(/(pasif Algı )(\d+)/, (m, p, k) => p + (/Algı/.test(y.beceri || '') ? +k + dYb : k)); return z;
}

/* ======================= ekran ======================= */
const YA = { ek: null, kd: '' };
const yaGucHTML = y => {
  if (YA_KDL.indexOf(String(y.kd)) < 0) return ''; const s = YA.kd && YA.gucAd === y.ad ? YA.kd : '', z = s && yaGucAyarla(y, s), vur = q => q.eylemler.filter(e => e[2] !== null && e[2] !== undefined).slice(0, 2).map(e => `${esc(e[0])} ${isaret(e[2])} (${esc(e[3] || '')})`).join(' · ');
  return `<details class="ya-guc"${YA.gucAcik ? ' open' : ''}><summary>⚖ Gücünü değiştir</summary>
    <div class="ya-satir"><label>Yeni zorluk <select id="ya-guc-kd"><option value="">seçin</option>${YA_KDL.filter(k => k !== String(y.kd) && KD_SAYI(k) <= 24).map(k => `<option value="${k}"${k === s ? ' selected' : ''}>KD ${k}</option>`).join('')}</select></label>${z ? `<button type="button" class="dugme ana" data-ya="guc">Kopyasını oluştur</button>` : ''}</div>
    ${z ? `<p class="ya-fark"><b>ZS</b> ${y.zs} → ${z.zs} · <b>CP</b> ${y.hp} → ${z.hp}<br>${vur(y)}<br>→ ${vur(z)}</p>` : `<p class="bilgi">${esc(y.ad)} olduğu gibi kalır; seçtiğiniz zorlukta ayrı bir kopyası “Kendi yaratıklarım”a eklenir.</p>`}</details>`;
};
const yaYapHTML = () => `<details class="ya-yap"><summary>📋 İngilizce istatistik bloğunu yapıştır</summary>
    <textarea id="ya-metin" rows="6" placeholder="Yaratığın metnini adından başlayarak buraya yapıştırın (Armor Class, Hit Points, STR…, Actions…)"></textarea>
    <button type="button" class="dugme ana" data-ya="oku">Forma doldur</button></details><p id="ya-sonuc" class="ya-sonuc" role="status" hidden></p>`;
function yaSoyle(html) { const p = document.getElementById('ya-sonuc'); if (p) { p.innerHTML = html; p.hidden = false; } }
function yaDoldur(y) {
  const v = (id, x) => { const e = document.getElementById('o-' + id); if (e) e.value = x ?? ''; };
  ['ad', 'tur', 'zs', 'hp', 'hpzar', 'hiz', 'kd', 'beceri', 'duyu', 'dil', 'kurtarma', 'direnc', 'bagisik', 'durumBagisik', 'zayif'].forEach(k => v(k, y[k === 'hpzar' ? 'hpZar' : k])); YETENEKLER.forEach((k, i) => v(k, y.puan[i]));
  v('ozellik', y.ozellikler.map(o => o[0] + ': ' + o[1].replace(/\s*\n\s*/g, ' ')).join('\n')); v('eylem', y.eylemler.map(a => [a[0], a[2] === null ? '' : isaret(a[2]), a[3] || '', String(a[1]).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '/')].join(' | ')).join('\n'));
}
/* kaydederken: formda yeri olmayan ama metinden okunan alanlar (İngilizce ad, büyü listesi, zırh notu) */
function yaKaydet(y) { const e = YA.ek; if (e && e.ad === y.ad) { if (e.en && e.en !== y.ad) y.en = e.en; if (e.buyuler) y.buyuler = e.buyuler; if (e.zsNot && e.zs === y.zs) y.zsNot = e.zsNot; } YA.ek = null; return y; }
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-ya]'); if (!b) return; const is = b.dataset.ya;
  if (is === 'oku') {
    const m = document.getElementById('ya-metin').value; if (!m.trim()) return yaSoyle('Önce yaratığın metnini kutuya yapıştırın.');
    let r = null; try { r = yaCoz(m); } catch (h) { console.error(h); } if (!r) return yaSoyle('⚠ Bu metin bir istatistik bloğuna benzemiyor. İçinde en az <b>Armor Class</b> ve <b>Hit Points</b> satırları olmalı; İngilizce metni adından başlayarak yapıştırın.');
    const y = r.y; if (YARATIKLAR.some(z => z.ad === y.ad)) y.ad += ' (özel)'; YA.ek = y; yaDoldur(y); b.closest('details').open = false;
    const ing = y.eylemler.concat(y.ozellikler).filter(x => /\b(the|its|target|creature|with)\b/i.test(x[1])).length;
    return yaSoyle(`✓ <b>${esc(y.ad)}</b> okundu: ZS ${y.zs}, CP ${y.hp}, ${y.ozellikler.length} özellik, ${y.eylemler.length} eylem${y.buyuler ? `, ${y.buyuler.length} büyü` : ''}.${r.eksik.length ? ` <b>Bulunamadı:</b> ${r.eksik.join(', ')}; elle yazın.` : ''}${ing ? ` ${ing} açıklama kısmen İngilizce kaldı.` : ''} Aşağıdaki kutulara göz atıp <b>Kaydet</b> deyin.`);
  }
  if (is === 'kd') {
    const y = ozelYaratikOku(true); if (YA.ek && YA.ek.ad === y.ad) y.buyuler = YA.ek.buyuler; const o = yaKdOner(y); document.getElementById('o-kd').value = o.kd;
    return yaSoyle(`⚖ Önerilen zorluk: <b>KD ${o.kd}</b> (savunması KD ${o.sav}, saldırısı KD ${o.sal}; tur başına yaklaşık ${o.tur} hasar).${o.buyulu ? ' Büyülerinin yalnızca hasarı sayıldı; güçlü etki büyüleri varsa zorluğu artırın.' : ''}${!y.eylemler.length ? ' Eylem yazmadığınız için yalnızca canına ve zırhına bakıldı.' : ''} Bu bir tahmindir, elle değiştirebilirsiniz.`);
  }
  if (is === 'guc') {
    const y = yaratikBul(dm.secYaratik), z = y && yaGucAyarla(y, YA.kd); if (!z) return; const L = dm.ozelYaratiklar, i = L.findIndex(x => x.ad === z.ad); if (i >= 0 && !confirm(`"${z.ad}" zaten var. Üzerine yazılsın mı?`)) return;
    if (i >= 0) L[i] = z; else L.push(z); dm.secYaratik = z.ad; YA.kd = ''; YA.gucAcik = false; dmKaydet(); ciz();
  }
});
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('ya-guc')) YA.gucAcik = e.target.open; }, true);
document.addEventListener('change', e => {
  const t = e.target; if (t.id === 'ya-guc-kd') { YA.kd = t.value; YA.gucAd = dm.secYaratik; YA.gucAcik = true; t.closest('details').outerHTML = yaGucHTML(yaratikBul(dm.secYaratik)); const s = document.getElementById('ya-guc-kd'); if (s) s.focus(); }
  else if (t.id === 'y-kd' || t.id === 'y-tur') { dm[t.id === 'y-kd' ? 'yaratikKd' : 'yaratikTur'] = t.value; document.getElementById('y-liste').innerHTML = yaratikListeHTML(); dmKaydet(); }
});
