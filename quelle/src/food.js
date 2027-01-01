// Lebensmittel aus der Tabelle aufbauen
const FOOD = {}, GRAM = { g: 1, ml: 1 };
for (const line of FOODTXT.trim().split('\n')) {
  let [id, n, k, p, c, f, q, u, m, syn] = line.split('|'), raw; [syn, raw] = syn.split('~');
  const [un, g] = u.split(':'), o = { n, k: +k, p: +p, c: +c, f: +f, q: +q, u: un, g: +g || 1, m: {}, syn: [n.split(',')[0], ...syn.split(',')].map(x => x.trim()).filter(Boolean) };
  m.split(' ').filter(Boolean).forEach(x => { const [a, b] = x.split(':'); o.m[a] = +b; }); FOOD[id] = o;
  if (raw) { const [k2, p2, c2, f2, q2] = raw.split(',').map(Number); FOOD[id + '_r'] = { ...o, n: n.split(',')[0] + ', roh gewogen', k: k2, p: p2, c: c2, f: f2, q: q2, syn: [], alt: id }; o.alt = id + '_r'; }
}
// w: f Fruehstueck, h Hauptmahlzeit, s Snack. Naehrwerte werden aus den Zutaten berechnet
const DISH = {
  porridge: { n: 'Porridge mit Banane und Erdnussmus', w: 'f', i: { hafer: 80, milch: 250, banane: 1, pbutter: 20 } },
  quarkbeer: { n: 'Quark mit Haferflocken und Beeren', w: 'fs', i: { quark: 250, hafer: 50, beeren: 150 } },
  eierbrot: { n: '3 Eier mit Vollkornbrot', w: 'f', i: { ei: 3, brot: 2, butter: 10 } },
  huhnreis: { n: 'Hähnchen mit Reis und Gemüse', w: 'h', i: { huhn_r: 200, reis_r: 100, gemuese: 200, oel: 10 } },
  bolo: { n: 'Nudeln mit Rinderhack und Tomaten', w: 'h', i: { nudeln_r: 125, hack_r: 150, gemuese: 200 } },
  lachskart: { n: 'Lachs mit Kartoffeln und Gemüse', w: 'h', i: { lachs_r: 150, kart: 300, gemuese: 200, oel: 10 } },
  linsenreis: { n: 'Linsen mit Reis und Gemüse', w: 'h', i: { linsen_r: 80, reis_r: 80, gemuese: 200, oel: 10 } },
  tofupfanne: { n: 'Tofupfanne mit Reis', w: 'h', i: { tofu: 200, reis_r: 80, gemuese: 200, oel: 10 } },
  skyrban: { n: 'Skyr mit Banane und Mandeln', w: 'sf', i: { skyr: 200, banane: 1, mandeln: 30 } },
  huettebrot: { n: 'Vollkornbrot mit Hüttenkäse', w: 'sf', i: { brot: 2, huette: 200 } },
  kaesebrot: { n: 'Vollkornbrot mit Gouda', w: 's', i: { brot: 2, gouda: 30 } },
  shake: { n: 'Shake mit Milch und Banane', w: 's', i: { milch: 250, whey: 30, banane: 1 } },
};
const DAYMENU = [['Frühstück', 'porridge'], ['Mittag', 'huhnreis'], ['Nachmittag', 'skyrban'], ['Abend', 'bolo'], ['Später', 'kaesebrot']];
const GOAL = { kcal: 2900, p: 130, t: 0 }, GLASS = .25, WATER = 8;

const per = f => GRAM[f.u] ? .01 : 1;
const r0 = Math.round;
const calc = (f, q) => ({ k: r0(f.k * per(f) * q), p: r0(f.p * per(f) * q), c: r0(f.c * per(f) * q), f: r0(f.f * per(f) * q) });
for (const d of Object.values(DISH)) { d.u = 'Portion'; d.q = 1; d.g = 1; d.m = {}; for (const z of 'kpcf') d[z] = r0(Object.entries(d.i).reduce((a, [x, q]) => a + FOOD[x][z] * per(FOOD[x]) * q, 0)); }
const PL = { Scheibe: 'Scheiben', Portion: 'Portionen' };
const unitOf = (f, q) => q > 1 && PL[f.u] || f.u;
const amount = (f, q) => `${fmt(q)} ${unitOf(f, q)}`;
const ingr = d => Object.entries(d.i).map(([x, q]) => `${FOOD[x].u === 'Stück' ? fmt(q) : amount(FOOD[x], q)} ${FOOD[x].n.replace(/, .*$/, '')}`).join(', ');
const findFood = id => { const x = id.slice(2); return id[0] === 'f' ? FOOD[x] : id[0] === 'd' ? DISH[x] : S.own[+x]; };
const add4 = (a, e) => ({ k: a.k + e.k, p: a.p + e.p, c: a.c + (e.c || 0), f: a.f + (e.f || 0) });
const sum = l => l.reduce(add4, { k: 0, p: 0, c: 0, f: 0 });

/* ---------- Text verstehen: "3 Eier, 200 g Reis und ein Glas Milch" ---------- */
const fold = s => s.toLowerCase().replace(/ß/g, 'ss').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const stem = w => { const x = w.replace(/(en|er|e|n|(?<!s)s)$/, ''); return x.length >= 4 ? x : w; };
const key = s => fold(s).replace(/[^a-z0-9 ]/g, ' ').trim().split(/\s+/).map(stem).join(' ');
const LEX = new Map();
for (const id in FOOD) for (const s of FOOD[id].syn) LEX.set(key(s), 'f-' + id);
const SINGLE = [...LEX.keys()].filter(k => !k.includes(' ') && k.length >= 4);
const NUMW = { ein: 1, eine: 1, einen: 1, einem: 1, einer: 1, eins: 1, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, halb: .5, halbe: .5, halber: .5, halbes: .5, halben: .5, paar: 2, anderthalb: 1.5, eineinhalb: 1.5, dreiviertel: .75, viertel: .25 };
const UNITW = {}; const U = (k, l) => l.split(' ').forEach(x => { UNITW[x] = k; });
U('g', 'g gramm gr'); U('kg', 'kg kilo'); U('g', 'ml milliliter'); U('kg', 'l liter'); U('cl', 'cl'); U('stück', 'stuck stk stucke st stucken'); U('scheibe', 'scheibe scheiben'); U('el', 'el essloffel loffel'); U('tl', 'tl teeloffel');
U('tasse', 'tasse tassen'); U('glas', 'glas glaser glaschen'); U('becher', 'becher'); U('dose', 'dose dosen buchse'); U('handvoll', 'handvoll hande'); U('portion', 'portion portionen'); U('teller', 'teller'); U('packung', 'packung packungen packchen pack paket');
U('riegel', 'riegel'); U('kugel', 'kugel kugeln'); U('schale', 'schale schalen'); U('schüssel', 'schussel schusseln'); U('tafel', 'tafel tafeln'); U('tüte', 'tute tuten'); U('flasche', 'flasche flaschen flaschchen'); U('schuss', 'schuss'); U('messlöffel', 'messloffel scoop scoops');
const UDEF = { el: 15, tl: 5, tasse: 200, glas: 250, becher: 200, dose: 240, handvoll: 30, riegel: 40, kugel: 50, tafel: 100, tüte: 100, flasche: 500, scheibe: 30, schuss: 20, messlöffel: 30 }, UMASS = { g: 1, kg: 1000, cl: 10 };
const SIZE = { gross: 1.3, grosse: 1.3, grosser: 1.3, grosses: 1.3, grossen: 1.3, klein: .7, kleine: .7, kleiner: .7, kleines: .7, kleinen: .7, viel: 1.5, wenig: .5, bisschen: .5, etwas: .5, doppelte: 2, doppelter: 2, doppeltes: 2 };
const SOFT = new Set('und mit dazu sowie plus auf in oder'.split(' ')), RAW = new Set('roh rohe rohen rohes roher ungekocht trocken'.split(' '));
const NOISE = new Set('ich habe hab hatte heute gestern gegessen getrunken esse trinke zum zur fruhstuck mittag mittags mittagessen abendessen abend abends morgens vormittag nachmittag dann noch danach davor ca circa etwa ungefahr so von vom der die das den dem des mein meine meinen frisch frische frischer frisches lecker leckere selbstgemacht selbstgemachte selbstgemachter warm warme kalt kalte bio natur bei es gab war waren wieder x a nur auch als snack vorm nach vor training gym uhr gekocht gekochte gekochter gekochtes gekochten gebraten gebratene gebratener gebratenes gegrillt gegrillte zubereitet hatten mir einfach ganz ganze ganzer ganzes ganzen normal normale normaler paniert panierte'.split(' '));
const lev = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
function lookup(words) { const k = words.map(stem).join(' '); for (let i = S.own.length - 1; i >= 0; i--) if (key(S.own[i].n) === k) return 'o-' + i; return LEX.get(k); }
// Unbekanntes Wort: erst zusammengesetzte Woerter (Kuerbiskernbrot -> Brot), dann Tippfehler
function guess(w) {
  const s = stem(w); if (w.length < 5) return null;
  const tail = SINGLE.filter(k => k.length < s.length && s.endsWith(k) && k !== 'salat').sort((a, b) => b.length - a.length)[0]; if (tail && s.length - tail.length >= 2) return LEX.get(tail);
  const max = s.length >= 8 ? 2 : 1; let best = null, bd = max + 1;
  for (const k of SINGLE) if (k[0] === s[0] && Math.abs(k.length - s.length) <= max) { const d = Math.min(lev(k, s), lev(k, w)); if (d < bd) { bd = d; best = k; } }
  return best && LEX.get(best);
}
function qty(f, n, u, size) {
  let q;
  if (u in UMASS) q = n * UMASS[u] / f.g;
  else if (!GRAM[f.u]) q = (n ?? f.q) * (u && f.m[u] ? f.m[u] / f.g : 1);
  else if (u) q = (n ?? 1) * (f.m[u] ?? (u === 'stück' || u === 'portion' || u === 'teller' || u === 'packung' || u === 'schale' ? f.q : u === 'schüssel' ? f.q * 1.3 : UDEF[u]));
  else if (n == null) q = f.q;
  else q = n >= 20 ? n : n * (f.m.stück ?? f.q);
  q *= size; return GRAM[f.u] ? Math.max(1, r0(q)) : Math.max(.25, r0(q * 4) / 4);
}
function parse(text) {
  const word = new Map(text.split(/[^\p{L}\p{N}]+/u).map(x => [fold(x), x]));
  const out = [], t = ' ' + text.replace(/½/g, ' 0.5 ').replace(/¼/g, ' 0.25 ').replace(/¾/g, ' 0.75 ').replace(/(\d)\s*\/\s*(\d)/g, (_, a, b) => b === '0' ? a : String(a / b));
  const norm = fold(t).replace(/milch\s*3[.,][58]\s*%?/g, ' vollmilch ').replace(/\d+([.,]\d+)?\s*%(\s*fett)?/g, ' ').replace(/(ruhrei|omelette?)\s+aus\s+/g, ' ').replace(/(\d),(\d)/g, '$1.$2').replace(/hand voll/g, 'handvoll')
    .replace(/(\d)([a-z])/g, '$1 $2').replace(/[,;+&\n:!?()]|\.(?!\d)/g, ' | ').replace(/-/g, ' ');
  for (const seg of norm.split('|')) {
    const w = seg.trim().split(/\s+/).filter(Boolean); if (!w.length) continue;
    const num = x => /^\d+(\.\d+)?$/.test(x || '') ? +x : NUMW[x], isQ = x => num(x) != null || (x in UNITW);
    const useful = w.filter(x => !NOISE.has(x)), trail = useful.length > 1 && !isQ(useful[0]) && isQ(useful[useful.length - 1]);
    let n = null, art = false, u = null, size = 1, raw = false, last = null, unk = [], uw = null;
    const reset = () => { n = null; art = false; u = null; size = 1; raw = false; uw = null; };
    const flush = () => { if (unk.length) { out.push({ unk: unk.join(' ') }); unk = []; } };
    const put = (id, like) => {
      flush(); let f = findFood(id);
      if (/^f-pizza(sal)?$/.test(id) && (u === 'stück' || u === 'scheibe')) { id = 'f-pizzastueck'; f = FOOD.pizzastueck; }
      if (raw && f.alt && !id.endsWith('_r')) { id = 'f-' + f.alt; f = findFood(id); }
      last = { id, q: qty(f, n, u, size), like, open: n == null && !u, size }; out.push(last); reset();
    };
    for (let i = 0; i < w.length;) {
      const x = w[i]; let hit = null;
      for (let l = Math.min(4, w.length - i); l > 0 && !hit; l--) { const id = lookup(w.slice(i, i + l)); if (id && !(l === 1 && UNITW[x] && w.length > i + 1)) hit = [id, l]; }
      if (hit) { put(hit[0]); i += hit[1]; continue; }
      const v = num(x);
      if (v != null) {
        const uu = UNITW[w[i + 1]] || null, end = w[i + (uu ? 2 : 1)];
        if (last && last.open && n == null && (trail || end == null || SOFT.has(end))) { last.q = qty(findFood(last.id), v, uu, last.size); last = null; i += uu ? 2 : 1; continue; }
        if (n != null && !art && UNITW[w[i + 1]] in UMASS) n *= v; else n = art || n == null ? v : n * v;
        art = /^ein/.test(x) && v === 1; i++; continue;
      }
      if (UNITW[x]) { u = UNITW[x]; uw = x; i++; continue; }
      if (SIZE[x]) { size *= SIZE[x]; i++; continue; }
      if (RAW.has(x)) { if (last && n == null) { const f = findFood(last.id); if (f.alt && !last.id.endsWith('_r')) { const q = last.q; last.id = 'f-' + f.alt; last.q = last.open ? findFood(last.id).q : q; } } else raw = true; i++; continue; }
      if (SOFT.has(x)) { flush(); last = trail ? last : null; i++; continue; }
      if (NOISE.has(x) || x.length < 2) { i++; continue; }
      const g = guess(x); if (g) put(g, true); else { unk.push(word.get(x) || x); if (unk.length === 1) unk.q = n; }
      i++;
    }
    flush();
  }
  return out;
}

/* ---------- Foto von der Packung ---------- */
const loaded = {};
const script = src => loaded[src] ||= new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => { delete loaded[src]; no(new Error('lib')); }; document.head.append(e); });
async function toCanvas(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const s = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = r0(im.naturalWidth * s); c.height = r0(im.naturalHeight * s); c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, c.width, c.height); return c;
  } finally { URL.revokeObjectURL(url); }
}
async function readCode(c) {
  await script('lib/zxing.js');
  ZXingWASM.prepareZXingModule({ overrides: { locateFile: (p, pre) => p.endsWith('.wasm') ? new URL('lib/' + p, document.baseURI).href : pre + p } });
  const l = await ZXingWASM.readBarcodes(c.getContext('2d').getImageData(0, 0, c.width, c.height), { formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'], tryHarder: true, tryRotate: true, maxNumberOfSymbols: 1 });
  return l.find(x => x.isValid !== false && /^\d{8,14}$/.test(x.text))?.text || null;
}
async function byCode(code) {
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 9000);
  try {
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}?fields=product_name,product_name_de,brands,nutriments,serving_quantity,product_quantity,product_quantity_unit`, { signal: ac.signal });
    if (res.status === 404) return null; if (!res.ok) throw new Error('net');
    const P = (await res.json()).product; if (!P) return null;
    const N = P.nutriments || {}, v = x => isFinite(parseFloat(N[x])) ? Math.round(parseFloat(N[x]) * 10) / 10 : null, kj = v('energy-kj_100g'), name = P.product_name_de || P.product_name || '', brand = (P.brands || '').split(',')[0].trim();
    const sv = parseFloat(P.serving_quantity), pk = parseFloat(P.product_quantity);
    return { n: (brand && !fold(name).includes(fold(brand)) ? `${brand} ${name}` : name).trim(), k: v('energy-kcal_100g') ?? (kj ? r0(kj / 4.184) : null), p: v('proteins_100g'), c: v('carbohydrates_100g'), f: v('fat_100g'), serv: sv > 0 && sv < 2000 ? sv : null, pack: pk > 0 && pk < 5000 ? pk : null, ml: P.product_quantity_unit === 'ml' };
  } finally { clearTimeout(to); }
}
let ocr = null;
async function readText(c) {
  await script('lib/tesseract.min.js');
  const u = x => new URL('lib/' + x, document.baseURI).href;
  ocr ||= Tesseract.createWorker('deu', 1, { workerPath: u('worker.min.js'), corePath: u('tesseract-core-simd-lstm.wasm.js'), langPath: u('').replace(/\/$/, ''), gzip: true }).catch(e => { ocr = null; throw e; });
  const w = await ocr; await w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
  const clean = flatten(c); let all = {};
  for (const [img, mode] of [[clean, '6'], [clean, '4'], [c, '6'], [clean, '11']]) {
    await w.setParameters({ tessedit_pageseg_mode: mode });
    const r = parseLabel((await w.recognize(img, { rotateAuto: true })).data.text); if (r.score >= 5) return r;
    for (const x of ['k', 'kj', 'p', 'c', 'f']) all[x] = [...(all[x] || []), ...(r.raw[x] || [])];
  }
  return judge(all);
}
// Schatten ausgleichen und helle Schrift auf dunklem Grund umdrehen
function flatten(c) {
  const W = c.width, H = c.height, mk = (w, h) => { const x = document.createElement('canvas'); x.width = w; x.height = h; return x; };
  const o = mk(W, H), g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0); const d = g.getImageData(0, 0, W, H), a = d.data; let m = 0;
  for (let i = 0; i < a.length; i += 4) { const v = a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11; a[i] = v; m += v; } m /= a.length / 4;
  for (let i = 0; i < a.length; i += 4) { if (m < 105) a[i] = 255 - a[i]; a[i + 1] = a[i + 2] = a[i]; } g.putImageData(d, 0, 0);
  const sm = mk(Math.max(4, r0(W / 40)), Math.max(4, r0(H / 40))), q = sm.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(o, 0, 0, sm.width, sm.height);
  const big = mk(W, H), e = big.getContext('2d', { willReadFrequently: true }); e.imageSmoothingQuality = 'high'; e.drawImage(sm, 0, 0, W, H); const bg = e.getImageData(0, 0, W, H).data;
  for (let i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = Math.min(255, (a[i] / Math.max(40, bg[i]) - .35) * 440);
  g.putImageData(d, 0, 0); return o;
}
// Naehrwerttabelle auswerten. score: 1 Punkt pro Wert, 1 extra, wenn Kalorien und Naehrstoffe zusammenpassen
function parseLabel(text) {
  const t = ' ' + text.replace(/[|\[\]{}_~„“"']/g, ' ').replace(/(\d)\s*[,.]\s*(\d)/g, '$1.$2').replace(/(\d)[oO](?=\b|\d)/g, '$10').replace(/\b[oO](?=\.\d)/g, '0').replace(/\s+/g, ' ');
  const big = re => { const m = t.match(re); return m ? parseFloat(m[1].replace(/[\s.]/g, '')) : null; };
  let k = big(/(\d{1,2}[ .]?\d{3}|\d{1,3}) ?k ?c ?a ?[l1iI!]/i), kj = big(/(\d{1,2}[ .]?\d{3}|\d{1,3}) ?k ?[jJ]/);
  // Moegliche Lesarten einer Zahl: das "g" dahinter wird oft als 9 gelesen, das Komma verschluckt
  const dec = re => {
    const m = t.match(re); if (!m) return []; const v = m[1], g = /^ ?g/i.test(m[2]), out = [];
    const nine = v.length > 1 && v.endsWith('9'), cut = parseFloat(v.slice(0, -1)), sus = nine && (!g || v.length === 3 && !v.includes('.') || /\.\d9$/.test(v) && v >= 1);
    if (sus) out.push(cut); out.push(parseFloat(v)); if (nine && !sus) out.push(cut);
    if (!v.includes('.') && v.length > 1) { out.push(v / 10); if (nine && v.length > 2) out.push(Math.floor(v / 10) / 10); }
    return out.filter(x => x <= 100);
  };
  const N = '(?:(?!davon|ges[äa]tt|zucker|ballast|salz|eiwei|kohlen|fett)[^\\d]){0,40}?(\\d{1,3}(?:\\.\\d{1,2})?)(.{0,2})';
  const raw = { k: k ? [k] : [], kj: kj ? [kj] : [], f: dec(new RegExp('(?:^|[^a-zäöü])fett(?![a-zäöüs])' + N, 'i')), c: dec(new RegExp('koh[l1i]en ?h[a-zäöü]*' + N, 'i')), p: dec(new RegExp('(?:[ec][il1!]we[il1!][a-zß38]*|prote[il1]n)' + N, 'i')) };
  return { ...judge(raw), raw };
}
// Waehlt die Lesart, bei der Kalorien und Naehrstoffe zusammenpassen (4/4/9 kcal pro g)
function judge(raw) {
  const u = x => [...new Set(raw[x] || [])].slice(0, 8), ks = [...new Set([...u('k'), ...u('kj').map(x => r0(x / 4.184))])].filter(x => x <= 905), P = u('p'), C = u('c'), F = u('f');
  const o = { k: ks[0] ?? null, p: P[0] ?? null, c: C[0] ?? null, f: F[0] ?? null, fits: false }; let b = .12;
  if (ks.length && P.length && C.length && F.length) ks.forEach((k, a) => P.forEach((p, i) => C.forEach((c, j) => F.forEach((f, l) => {
    const e = Math.abs(4 * p + 4 * c + 9 * f - k) / Math.max(k, 30), w = e + .02 * (a + i + j + l); if (e < .1 && p + c + f <= 101 && w < b) { b = w; Object.assign(o, { k, p, c, f, fits: true }); } }))));
  return { ...o, score: ['k', 'p', 'c', 'f'].filter(x => o[x] != null).length + (o.fits ? 1 : 0) };
}
let photoRun = 0;
async function photo(file) {
  const run = ++photoRun, step = t => run === photoRun && sheet(`<h2>Foto wird gelesen</h2><p class="soft" role="status">${t}</p><div class="busy"><i></i></div><button class="plain" data-a="fstop">Abbrechen</button>`);
  const miss = (h, t) => run === photoRun && sheet(`<h2>${h}</h2><p>${t}</p><button class="go" data-a="fphoto">Neues Foto</button><button class="plain" data-a="fown">Werte selbst eintragen</button><button class="plain" data-a="close">Abbrechen</button>`);
  if (window.BILD) { miss('Hier geht das noch nicht', 'In dieser Vorschau kann ich keine Fotos lesen. In der richtigen App klappt es.'); return; }
  try {
    step('Barcode wird gesucht …'); const c = await toCanvas(file); let code = null, net = false, hit = null;
    try { code = await readCode(c); } catch (e) { }
    if (run !== photoRun) return;
    if (code) { const own = S.own.findIndex(o => o.code === code); if (own >= 0) { dlg.close(); addItem('o-' + own); return; } step('Produkt wird nachgeschlagen …'); try { hit = await byCode(code); } catch (e) { net = true; } }
    if (run !== photoRun) return;
    if (hit && hit.k != null) { productSheet({ ...hit, code, src: 'Werte von Open Food Facts. Schau kurz, ob sie zur Packung passen.' }); return; }
    step('Nährwerte werden gelesen …'); const r = await readText(c); if (run !== photoRun) return;
    if (r && r.score >= 3 && r.k != null) { productSheet({ n: hit?.n || '', ...r, code, src: r.fits ? 'Vom Foto gelesen. Vergleich die Zahlen kurz mit der Packung.' : 'Nicht alles war gut lesbar. Prüf die Zahlen und ergänz, was fehlt.' }); return; }
    if (code) miss(net ? 'Keine Verbindung' : 'Produkt nicht gefunden', `Der Barcode ist erkannt, ${net ? 'aber die Datenbank war nicht erreichbar' : 'aber das Produkt steht nicht in der Datenbank'}. Fotografier stattdessen die Nährwerttabelle, dann lese ich die Zahlen ab.`);
    else miss('Nichts erkannt', 'Fotografier den Barcode oder die Nährwerttabelle: nah ran, gerade von vorn und mit viel Licht.');
  } catch (e) { miss('Das Foto ließ sich nicht lesen', 'Versuch es noch einmal. Beim ersten Mal brauchst du Internet, danach geht das Lesen auch ohne.'); }
}

/* ---------- Tagebuch ---------- */
let foodDay = 0, adding = false, foodText = '', items = [], prod = null, swapAt = null;
const dayStart = off => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + off); return d.getTime(); };
const ofDay = off => S.food.filter(e => e.t >= dayStart(off) && e.t < dayStart(off + 1));
const waterKey = off => new Date(dayStart(off) + 432e5).toISOString().slice(0, 10);
const kcal = n => nf.format(n) + ' kcal';
const macro = e => `${e.p} g Eiweiß, ${e.c} g Kohlenhydrate, ${e.f} g Fett`;
// Vorschlaege: passend zur Tageszeit und zu dem, was noch fehlt
function ideas(rk, rp) {
  const h = new Date().getHours(), w = h < 11 ? 'f' : (h < 15 || (h >= 17 && h < 22)) ? 'h' : 's', had = new Set(ofDay(0).map(e => e.n));
  const all = Object.entries(DISH).filter(([, d]) => d.k <= rk + 120 && !had.has(d.n));
  const score = d => (d.w.includes(w) ? 3 : 0) + (rp > 0 ? Math.min(d.p, rp) / 20 : 0) + Math.min(d.k, rk) / 600;
  return all.sort((a, b) => score(b[1]) - score(a[1])).slice(0, 3);
}
// Zielanpassung erst nach 2 Wochen mit mindestens 3 Gewichtseintraegen seit der letzten Aenderung
function adjust() {
  const b = S.body.filter(x => x.t >= Math.max(S.goal.t, Date.now() - 35 * 864e5)); if (b.length < 3) return null;
  const days = (b[b.length - 1].t - b[0].t) / 864e5; if (days < 13.5) return null;
  const m = (b[b.length - 1].kg - b[0].kg) / days * 30, r = Math.round(m * 10) / 10, now = Math.abs(r) < .1 ? 'Dein Gewicht bleibt gerade gleich.' : r < 0 ? 'Du nimmst gerade ' + fmt(-r) + ' kg im Monat ab.' : `Du nimmst gerade ${fmt(r)} kg im Monat zu.`;
  return m < .3 ? { msg: `${now} Zum Aufbauen fehlt etwas Essen.`, to: S.goal.kcal + 150 } : m > 1.3 ? { msg: `${now} Das ist mehr, als der Aufbau braucht.`, to: Math.max(1800, S.goal.kcal - 150) } : { msg: `${now} Dein Ziel passt genau.` };
}
const meter = (l, v, g, u) => `<div class="meter"><p><b>${l}</b><span class="num">${nf.format(v)} <small>von ${nf.format(g)} ${u}</small></span></p><div class="mt" role="meter" aria-label="${l}" aria-valuemin="0" aria-valuemax="${g}" aria-valuenow="${Math.min(v, g)}"><i style="width:${Math.min(100, v / g * 100)}%"></i></div></div>`;
const dayName = () => foodDay === 0 ? 'Heute' : foodDay === -1 ? 'Gestern' : dfmt(dayStart(foodDay), { weekday: 'long', day: 'numeric', month: 'long' });
function vEssen() {
  if (adding) return vAdd();
  const l = ofDay(foodDay), t = sum(l), G = S.goal, rk = G.kcal - t.k, rp = Math.max(0, G.p - t.p), water = S.water[waterKey(foodDay)] || 0;
  let h = `<div class="top"><h1>Essen</h1><button class="icon" data-a="goal" aria-label="Tagesziel ändern">${ic('gear')}</button></div>
  <div class="daynav"><button class="icon" data-a="fday" data-n="-1" aria-label="Tag zurück">${ic('back')}</button><b>${dayName()}</b><button class="icon fwd" data-a="fday" data-n="1" aria-label="Tag vor"${foodDay === 0 ? ' disabled' : ''}>${ic('back')}</button></div>
  ${meter('Kalorien', t.k, G.kcal, 'kcal')}${meter('Eiweiß', t.p, G.p, 'g')}<p class="soft" style="margin-top:10px">${nf.format(t.c)} g Kohlenhydrate, ${nf.format(t.f)} g Fett</p>
  <button class="go" data-a="foodadd">Essen eintragen</button><div class="acts"><button class="wi" data-a="fphoto">${ic('cam')}Foto von der Packung</button></div>`;
  if (l.length) h += `<p class="wk">Gegessen</p><ul class="rows">${l.map(e => `<li><button class="row" data-a="fentry" data-t="${e.t}"><span><b>${esc(e.n)}</b><small>${esc(e.a)}, ${new Date(e.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr</small></span><span class="r num">${kcal(e.k)}<small>${e.p} g Eiweiß</small></span></button></li>`).join('')}</ul>`;
  h += `<div class="water"><span><b>Wasser</b><small class="soft">${fmt(water * GLASS)} von ${fmt(WATER * GLASS)} l</small></span><button class="rnd" data-a="water" data-n="-1" aria-label="Ein Glas weniger"${water ? '' : ' disabled'}>${ic('minus')}</button><button class="rnd" data-a="water" data-n="1" aria-label="Ein Glas mehr, 250 ml">${ic('plus')}</button></div>`;
  if (foodDay === 0) {
    const id = ideas(rk, rp), k50 = nf.format(Math.round(rk / 50) * 50);
    h += `<p class="wk">Was du noch essen solltest</p><p class="soft" style="margin-top:4px">${rk <= 100 && rp <= 5 ? 'Ziel erreicht, für heute passt alles.' : rk <= 100 ? `Die Kalorien passen. ${rp} g Eiweiß fehlen noch, zum Beispiel aus Magerquark oder Skyr.` : rp <= 5 ? `Das Eiweiß passt. Es fehlen noch etwa ${k50} kcal. Zum Beispiel:` : `Es fehlen noch etwa ${k50} kcal und ${rp} g Eiweiß. Das passt dazu:`}</p>
    ${rk > 100 && id.length ? `<ul class="rows">${id.map(([x, d]) => `<li><button class="row" data-a="fpick" data-x="d-${x}"><span><b>${d.n}</b><small>${kcal(d.k)}, ${d.p} g Eiweiß</small></span><span class="r soft">${ic('plus')}</span></button></li>`).join('')}</ul>` : ''}
    <div class="acts"><button data-a="menu">Beispieltag ansehen</button></div>`;
    const a = adjust(); if (a) h += `<div class="hint"><p>${a.msg}</p>${a.to ? `<div class="acts"><button data-a="goalto" data-n="${a.to}">Ziel auf ${kcal(a.to)} setzen</button></div>` : ''}</div>`;
  }
  const wk = [-7, -6, -5, -4, -3, -2, -1].map(ofDay).filter(x => x.length).map(sum);
  if (wk.length > 1) h += `<p class="soft" style="margin-top:22px">Schnitt der letzten Woche (${wk.length} eingetragene Tage): ${kcal(r0(wk.reduce((a, x) => a + x.k, 0) / wk.length))} und ${r0(wk.reduce((a, x) => a + x.p, 0) / wk.length)} g Eiweiß am Tag.</p>`;
  return h;
}
function vAdd() {
  return `<div class="top"><button class="icon" data-a="fback" aria-label="Zurück" style="margin-left:-10px">${ic('back')}</button><button class="txtbtn" data-a="fphoto">${ic('cam')}Foto</button></div><h1>Was hast du gegessen?</h1>${foodDay ? `<p class="soft" style="margin-top:4px">Für ${dayName()}</p>` : ''}
  <textarea id="ftext" rows="3" placeholder="z. B. 3 Eier, 2 Scheiben Brot und ein Glas Milch" aria-label="Was hast du gegessen?" autocapitalize="sentences">${esc(foodText)}</textarea>
  <div id="fres">${resHtml()}</div>`;
}
const fstep = (f, q, dir) => f.u === 'Portion' ? .5 : !GRAM[f.u] ? (q + dir < 1 ? .5 : 1) : q >= 150 ? 50 : q >= 50 ? 10 : 5;
function resHtml() {
  const ok = items.filter(x => !x.unk);
  if (!items.length) {
    const rec = [...new Set([...S.food].reverse().map(e => e.id))].filter(findFoodSafe).slice(0, 8);
    return `<p class="soft" style="margin-top:12px">Schreib einfach auf, was es gab. Mit Mengen wird es genauer, ohne nimmt die App eine übliche Portion.</p>${rec.length ? `<p class="wk">Zuletzt</p><ul class="rows">${rec.map(id => { const f = findFood(id); return `<li><button class="row" data-a="fpick" data-x="${id}"><span><b>${esc(f.n)}</b><small>${amount(f, f.q)}, ${kcal(calc(f, f.q).k)}</small></span><span class="r soft">${ic('plus')}</span></button></li>`; }).join('')}</ul>` : ''}`;
  }
  const t = ok.map(x => calc(findFood(x.id), x.q)).reduce(add4, { k: 0, p: 0, c: 0, f: 0 });
  return `<ul class="rows calc">${items.map((x, i) => x.unk ? `<li><div class="unk"><span>„${esc(x.unk)}“ kenne ich nicht.</span><div class="acts"><button data-a="fswap" data-i="${i}">Suchen</button><button data-a="fown" data-i="${i}">Werte eintragen</button><button class="x" data-a="frem" data-i="${i}" aria-label="Entfernen">${ic('x')}</button></div></div></li>` : itemHtml(x, i)).join('')}</ul>
  ${ok.length ? `<div class="total"><p><b>Zusammen</b><span class="num" id="ftk">${kcal(t.k)}</span></p><p class="soft" id="ftm">${macro(t)}</p></div><button class="go" data-a="fsave">${ok.length === 1 ? 'Eintragen' : `${ok.length} Sachen eintragen`}</button><p class="soft" style="font-size:15px;margin-top:10px">Die Werte sind Richtwerte und je nach Marke und Zubereitung etwas anders.</p>` : ''}`;
}
const findFoodSafe = id => { try { return findFood(id); } catch (e) { return null; } };
function itemHtml(x, i) {
  const f = findFood(x.id), c = calc(f, x.q);
  return `<li><div class="it"><button class="nm" data-a="fswap" data-i="${i}" aria-label="${esc(f.n)} ändern"><b>${esc(f.n)}</b>${x.like ? '<small>Nicht genau erkannt, tipp zum Ändern</small>' : ''}</button><span class="r num" id="ik${i}">${kcal(c.k)}</span></div>
  <div class="it"><div class="step"><button data-a="fq" data-i="${i}" data-n="-1" aria-label="Weniger">${ic('minus')}</button><label><input data-fi="${i}" inputmode="decimal" value="${fmt(x.q)}" aria-label="Menge ${esc(f.n)}" autocomplete="off"><span id="iu${i}">${unitOf(f, x.q)}</span></label><button data-a="fq" data-i="${i}" data-n="1" aria-label="Mehr">${ic('plus')}</button></div>
  ${f.alt ? `<button class="tog" data-a="fraw" data-i="${i}">${x.id.endsWith('_r') ? 'roh' : 'zubereitet'}</button>` : f.serv || f.pack ? `<button class="tog" data-a="fpack" data-i="${i}">${f.pack && x.q !== f.pack ? 'ganze Packung' : f.serv && x.q !== f.serv ? '1 Portion' : '100 ' + f.u}</button>` : ''}
  <button class="x" data-a="frem" data-i="${i}" aria-label="${esc(f.n)} entfernen">${ic('x')}</button></div><p class="soft mc" id="im${i}">${macro(c)}</p></li>`;
}
function refresh(i, skip) {
  const x = items[i], f = findFood(x.id), c = calc(f, x.q), t = items.filter(y => !y.unk).map(y => calc(findFood(y.id), y.q)).reduce(add4, { k: 0, p: 0, c: 0, f: 0 });
  $('#ik' + i).textContent = kcal(c.k); $('#im' + i).textContent = macro(c); $('#iu' + i).textContent = unitOf(f, x.q); $('#ftk').textContent = kcal(t.k); $('#ftm').textContent = macro(t);
  if (!skip) $(`input[data-fi="${i}"]`).value = fmt(x.q);
}
const showRes = () => { const r = $('#fres'); if (r) r.innerHTML = resHtml(); };
// Beim Weitertippen bleiben schon angepasste Mengen stehen
function retype() {
  const old = items; items = parse(foodText).map(n => { if (n.unk) return n; const o = old.find(x => !x.used && x.from === n.id + '|' + n.q); if (o) { o.used = true; return { ...o, used: false }; } const e = old.find(x => x.extra && x.id === n.id); if (e) { e.extra = false; return { ...e, from: n.id + '|' + n.q }; } return { ...n, from: n.id + '|' + n.q }; });
  old.filter(x => x.extra).forEach(x => items.push(x)); showRes();
}
function addItem(id, q) { items.push({ id, q: q ?? findFood(id).q, extra: true }); tab = 'essen'; view = 'tabs'; adding = true; render(); scrollTo(0, 0); }
function foodList(q) {
  const s = fold(q.trim()), all = [...S.own.map((f, i) => ['o-' + i, f]).reverse(), ...Object.entries(FOOD).filter(([x]) => !x.endsWith('_r')).map(([x, f]) => ['f-' + x, f]), ...Object.entries(DISH).map(([x, d]) => ['d-' + x, d])];
  const l = s ? all.filter(([, f]) => fold(f.n).includes(s) || (f.syn || []).some(y => fold(y).includes(s))) : all;
  return l.length ? l.map(([id, f]) => `<button class="opt" data-a="fchoose" data-x="${id}"><span>${esc(f.n)}<small class="soft">${amount(f, f.q)}, ${kcal(calc(f, f.q).k)}, ${calc(f, f.q).p} g Eiweiß</small></span></button>`).join('') : '<p class="soft" style="padding:14px 0">Nicht dabei. Trag die Werte von der Packung ein, dann findest du es hier wieder.</p>';
}
const r1 = x => x == null ? '' : fmt(x);
function productSheet(p) {
  prod = p; const u = p.ml ? 'ml' : 'g', per100 = p.per !== 'Portion';
  sheet(`<h2>${p.src ? 'Gefunden' : 'Werte eintragen'}</h2><p class="soft">${p.src || 'Die Werte stehen auf der Packung.'}</p>
  <form id="ownform" class="stack"><label>Name<input id="on" maxlength="70" autocomplete="off" value="${esc(p.n || '')}"></label>
  <div class="seg" role="radiogroup" aria-label="Werte gelten für"><button type="button" role="radio" data-a="fper" data-x="100" aria-checked="${per100}">pro 100 ${u}</button><button type="button" role="radio" data-a="fper" data-x="Portion" aria-checked="${!per100}">pro Portion</button></div>
  <div class="two"><label>Kalorien (kcal)<input id="ok" inputmode="decimal" autocomplete="off" value="${r1(p.k)}"></label><label>Eiweiß (g)<input id="op" inputmode="decimal" autocomplete="off" value="${r1(p.p)}"></label><label>Kohlenhydrate (g)<input id="oc" inputmode="decimal" autocomplete="off" value="${r1(p.c)}"></label><label>Fett (g)<input id="of" inputmode="decimal" autocomplete="off" value="${r1(p.f)}"></label></div>
  <label id="oql"${per100 ? '' : ' hidden'}>Davon gegessen (${u})<input id="oq" inputmode="decimal" autocomplete="off" value="${r1(p.q ?? p.serv ?? p.pack ?? 100)}"></label>
  ${p.serv || p.pack ? `<div class="acts" id="oqa"${per100 ? '' : ' hidden'}>${p.serv ? `<button type="button" data-a="foq" data-n="${p.serv}">1 Portion, ${fmt(p.serv)} ${u}</button>` : ''}${p.pack ? `<button type="button" data-a="foq" data-n="${p.pack}">Alles, ${fmt(p.pack)} ${u}</button>` : ''}</div>` : ''}
  <button class="go">Übernehmen</button></form><button class="plain" data-a="close">Abbrechen</button>`);
}
function menuSheet() {
  const t = DAYMENU.map(([, x]) => DISH[x]).reduce(add4, { k: 0, p: 0, c: 0, f: 0 });
  sheet(`<h2>Beispieltag</h2><p>Zusammen ${kcal(t.k)} und ${t.p} g Eiweiß. Du musst das nicht genau so essen, es zeigt nur die Größenordnung.</p>
  <ul class="list">${DAYMENU.map(([w, x]) => `<li><span><b style="font-weight:600">${w}: ${DISH[x].n}</b><br><small class="soft" style="font-size:15px">${ingr(DISH[x])}</small></span><span class="num">${DISH[x].k} kcal</span></li>`).join('')}</ul>
  <p style="margin-top:16px;font-weight:600">Worauf es ankommt</p><ul class="bul"><li>Zu jeder Mahlzeit eine Eiweißquelle: Fleisch, Fisch, Eier, Quark, Hülsenfrüchte oder Tofu.</li><li>Jeden Tag Gemüse und Obst, dazu Vollkorn.</li><li>1 bis 2 Stunden vor dem Training etwas mit Kohlenhydraten.</li><li>Ein Döner oder eine Pizza passt auch rein. Die Woche zählt, nicht ein einzelner Tag.</li></ul><button class="go" data-a="close">Fertig</button>`);
}
function goalSheet() {
  sheet(`<h2>Tagesziel</h2><p class="soft">Startwert für den Muskelaufbau. Trag unter Fortschritt jede Woche dein Gewicht ein, dann schlägt dir die App nach 2 Wochen vor, ob du mehr oder weniger essen solltest.</p>
  <form id="goalform" class="stack"><label>Kalorien am Tag<input id="gk" inputmode="numeric" value="${S.goal.kcal}"></label><label>Eiweiß am Tag in g<input id="gp" inputmode="numeric" value="${S.goal.p}"></label><button class="go">Ziel speichern</button></form><button class="plain" data-a="close">Abbrechen</button>`);
}
const foodAct = {
  fday: b => { foodDay = Math.min(0, foodDay + +b.dataset.n); render(); },
  water: b => { const k = waterKey(foodDay); S.water[k] = Math.max(0, (S.water[k] || 0) + +b.dataset.n); save(); render(); },
  foodadd: () => { adding = true; foodText = ''; items = []; render(); scrollTo(0, 0); $('#ftext').focus(); },
  fback: () => { adding = false; foodText = ''; items = []; render(); scrollTo(0, 0); },
  menu: menuSheet, goal: goalSheet, fphoto: () => $('#cam').click(), fstop: () => { photoRun++; dlg.close(); },
  fpick: b => addItem(b.dataset.x),
  fq: b => { const x = items[b.dataset.i], f = findFood(x.id), st = fstep(f, x.q, +b.dataset.n); x.q = Math.max(Math.min(st, x.q), Math.round((x.q + b.dataset.n * st) * 100) / 100); refresh(+b.dataset.i); },
  frem: b => { items.splice(+b.dataset.i, 1); showRes(); },
  fraw: b => { const x = items[b.dataset.i], f = findFood(x.id), base = f.q; x.id = 'f-' + f.alt; if (x.q === base) x.q = findFood(x.id).q; showRes(); },
  fpack: b => { const x = items[b.dataset.i], f = findFood(x.id); x.q = f.pack && x.q !== f.pack ? f.pack : f.serv && x.q !== f.serv ? f.serv : 100; showRes(); },
  fswap: b => { swapAt = +b.dataset.i; const x = items[swapAt]; sheet(`<h2>Essen suchen</h2><div class="form"><input id="fsq" type="search" placeholder="Suchen, z. B. Quark" aria-label="Essen suchen" autocomplete="off"></div><div class="scroll" id="flist">${foodList('')}</div><button class="plain" data-a="fown" data-i="${swapAt}">Werte selbst eintragen</button><button class="plain" data-a="close">Abbrechen</button>`); },
  fchoose: b => { const x = items[swapAt], id = b.dataset.x, a = x && !x.unk && findFood(x.id), f = findFood(id); items[swapAt] = { ...(x || {}), unk: undefined, like: false, id, q: a && a.u === f.u ? x.q : f.q, from: x?.from, extra: x?.extra }; dlg.close(); showRes(); },
  fown: b => { swapAt = b.dataset.i == null ? null : +b.dataset.i; const x = swapAt != null && items[swapAt]; productSheet({ n: x && x.unk ? x.unk[0].toUpperCase() + x.unk.slice(1) : '' }); },
  fper: b => { prod.per = b.dataset.x === 'Portion' ? 'Portion' : null; document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-checked', x === b)); for (const s of ['#oql', '#oqa']) if ($(s)) $(s).hidden = !!prod.per; },
  foq: b => { $('#oq').value = fmt(+b.dataset.n); },
  fsave: () => {
    const ok = items.filter(x => !x.unk && x.q > 0); if (!ok.length) { toast('Trag zuerst eine Menge ein.'); return; }
    const now = new Date(), t0 = foodDay === 0 ? now.getTime() : dayStart(foodDay) + 432e5 + now.getTime() % 36e5;
    ok.forEach((x, i) => { const f = findFood(x.id), c = calc(f, x.q); S.food.push({ t: t0 + i, id: x.id, n: f.n, a: amount(f, x.q), ...c }); });
    S.food.sort((a, b) => a.t - b.t); save(); adding = false; items = []; foodText = ''; render(); scrollTo(0, 0); toast('Eingetragen.');
  },
  fentry: b => { const e = S.food.find(x => x.t === +b.dataset.t); sheet(`<h2>${esc(e.n)}</h2><p>${esc(e.a)}, ${kcal(e.k)}</p><p class="soft">${macro(e)}</p><button class="go" data-a="close">Fertig</button><button class="plain del" data-a="fdel" data-t="${e.t}">Eintrag löschen</button>`); },
  fdel: b => { S.food = S.food.filter(x => x.t !== +b.dataset.t); save(); dlg.close(); render(); toast('Eintrag gelöscht.'); },
  goalto: b => { S.goal = { ...S.goal, kcal: +b.dataset.n, t: Date.now() }; save(); render(); toast('Ziel angepasst.'); },
};
let typing = null;
function foodInput(x) {
  if (x.id === 'ftext') { foodText = x.value; clearTimeout(typing); typing = setTimeout(retype, 250); }
  if (x.id === 'fsq') $('#flist').innerHTML = foodList(x.value);
  if (x.dataset.fi != null) { items[x.dataset.fi].q = num2(x.value) || 0; refresh(+x.dataset.fi, true); }
}
const num2 = v => { const n = parseFloat(String(v).replace(/\s/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')); return isFinite(n) && n >= 0 && n < 1e4 ? n : null; };
function foodSubmit(id) {
  if (id === 'goalform') {
    const k = num2($('#gk').value), p = num2($('#gp').value);
    if (!k || k < 1800 || k > 5000) { toast('Trag bei den Kalorien einen Wert zwischen 1.800 und 5.000 ein.'); return true; }
    if (!p || p < 40 || p > 300) { toast('Trag beim Eiweiß einen Wert zwischen 40 und 300 g ein.'); return true; }
    S.goal = { kcal: Math.round(k), p: Math.round(p), t: Math.round(k) === S.goal.kcal ? S.goal.t : Date.now() }; save(); dlg.close(); render(); toast('Ziel gespeichert.'); return true;
  }
  if (id === 'ownform') {
    const n = $('#on').value.trim(), v = x => num2($(x).value || '0'), k = num2($('#ok').value), q = prod.per ? 1 : num2($('#oq').value);
    if (!n || k == null) { toast('Trag mindestens Name und Kalorien ein.'); return true; }
    if (!prod.per && k > 905) { toast('Mehr als 900 kcal pro 100 g gibt es nicht. Prüf die Zahl.'); return true; }
    if (!q) { toast('Trag ein, wie viel du gegessen hast.'); return true; }
    S.own.push({ n, k, p: v('#op') || 0, c: v('#oc') || 0, f: v('#of') || 0, u: prod.per ? 'Portion' : prod.ml ? 'ml' : 'g', q: prod.serv || q, g: 1, m: {}, serv: prod.serv || null, pack: prod.pack || null, code: prod.code || null }); save();
    const oid = 'o-' + (S.own.length - 1); dlg.close();
    if (swapAt != null && items[swapAt]) { items[swapAt] = { id: oid, q, extra: true }; swapAt = null; showRes(); } else addItem(oid, q);
    return true;
  }
  return false;
}
function cleanFood(d, o) {
  const A = x => Array.isArray(x) ? x : [], T = x => String(x ?? '').slice(0, 80), Z = x => isN(x) ? x : 0;
  o.food = A(d.food).filter(e => e && isN(e.t) && isN(e.k) && isN(e.p)).map(e => ({ t: e.t, id: T(e.id), n: T(e.n), a: T(e.a), k: e.k, p: e.p, c: Z(e.c), f: Z(e.f) }));
  o.own = A(d.own).filter(f => f && isN(f.k) && isN(f.p)).map(f => ({ n: T(f.n), k: f.k, p: f.p, c: Z(f.c), f: Z(f.f), u: ['g', 'ml'].includes(f.u) ? f.u : 'Portion', q: Z(f.q) || 1, g: 1, m: {}, serv: Z(f.serv) || null, pack: Z(f.pack) || null, code: f.code ? T(f.code) : null }));
  for (const k in d.water || {}) if (/^\d{4}-\d\d-\d\d$/.test(k) && isN(d.water[k])) o.water[k] = d.water[k];
  if (d.goal && isN(d.goal.kcal) && isN(d.goal.p)) o.goal = { kcal: d.goal.kcal, p: d.goal.p, t: isN(d.goal.t) ? d.goal.t : 0 };
}
