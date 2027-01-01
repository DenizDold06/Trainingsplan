'use strict';
const KEY = 'training.v1';
const $ = s => document.querySelector(s);
const nf = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const fmt = n => nf.format(n);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dfmt = (t, o) => new Date(t).toLocaleDateString('de-DE', o);
const ICON = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', minus: '<path d="M5 12h14"/>', plus: '<path d="M5 12h14M12 5v14"/>',
  down: '<path d="M6 9l6 6 6-6"/>', back: '<path d="M15 5l-7 7 7 7"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  bar: '<path d="M2 12h20M6 6v12M18 6v12M9 8v8M15 8v8"/>', list: '<path d="M4 6h16M4 12h16M4 18h10"/>', chart: '<path d="M4 18l5-6 4 3 7-9"/>', cam: '<path d="M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', food: '<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M18 21V3c-3 2-4 5-4 9h4"/>',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

/* ---------- Speicher ---------- */
const fresh = () => ({ v: 1, sessions: [], active: null, swaps: {}, body: [], food: [], own: [], water: {}, goal: { ...GOAL }, sound: true });
let canSave = true;
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); return d ? clean(d) : fresh(); }
  catch (e) { try { localStorage.setItem(KEY + '.t', '1'); localStorage.removeItem(KEY + '.t'); } catch (_) { canSave = false; } return fresh(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { canSave = false; } }
const isN = x => typeof x === 'number' && isFinite(x);
// Nimmt nur bekannte Felder an, damit eine kaputte Sicherung nichts zerlegt
function clean(d) {
  const o = fresh();
  const sets = a => (Array.isArray(a) ? a : []).filter(s => s && isN(s.r)).map(s => ({ w: isN(s.w) ? s.w : null, r: s.r }));
  o.sessions = (Array.isArray(d.sessions) ? d.sessions : []).filter(s => s && DAYS[s.day] && isN(s.start) && isN(s.end)).map(s => ({
    day: s.day, start: s.start, end: s.end,
    items: (Array.isArray(s.items) ? s.items : []).filter(i => i && Object.hasOwn(EX, i.ex)).map(i => ({ ex: i.ex, n: +i.n || 3, lo: +i.lo || 8, hi: +i.hi || 12, sets: sets(i.sets) })).filter(i => i.sets.length),
  })).sort((a, b) => a.start - b.start);
  o.body = (Array.isArray(d.body) ? d.body : []).filter(b => b && isN(b.t) && isN(b.kg)).map(b => ({ t: b.t, kg: b.kg })).sort((a, b) => a.t - b.t);
  for (const k in d.swaps || {}) if (/^[0-3]-\d$/.test(k) && Object.hasOwn(EX, d.swaps[k])) o.swaps[k] = d.swaps[k];
  cleanFood(d, o);
  o.sound = d.sound !== false;
  const a = d.active;
  if (a && DAYS[a.day] && isN(a.start) && Array.isArray(a.items) && a.items.every(i => i && Object.hasOwn(EX, i.ex) && Array.isArray(i.sets))) o.active = a;
  return o;
}
let S = load();
let tab = 'heute', pick = null, view = S.active ? 'sess' : 'tabs', openHist = null, chartEx = null, slideDay = null;

/* ---------- Logik ---------- */
const weekStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
// Eine Runde ist voll, wenn jede der 4 Lektionen einmal dran war
function round() {
  let n = 1, done = new Set();
  for (const s of S.sessions) { if (done.size === 4) { n++; done = new Set(); } done.add(s.day); }
  return { n, done, full: done.size === 4 };
}
// Reihenfolge ab der naechsten offenen Lektion
function queue() {
  const r = round(), last = S.sessions.length ? S.sessions[S.sessions.length - 1].day : 3, seq = [1, 2, 3, 4].map(i => (last + i) % 4);
  return r.full ? seq : [...seq.filter(d => !r.done.has(d)), ...seq.filter(d => r.done.has(d))];
}
const dayNo = t => Math.round(new Date(t).setHours(12, 0, 0, 0) / 864e5);
function lastLine() {
  const l = S.sessions[S.sessions.length - 1]; if (!l) return 'Eine Lektion pro Tag, 3 bis 4 pro Woche. Die App merkt sich, welche dran ist.';
  const today = dayNo(Date.now()), days = new Set(S.sessions.map(s => dayNo(s.start))), ago = today - dayNo(l.start);
  if (S.active) return 'Dein Training läuft noch.';
  if (!days.has(today) && days.has(today - 1) && days.has(today - 2)) return 'Zwei Tage in Folge trainiert: Heute passt ein Ruhetag.';
  if (days.has(today)) return `Für heute reicht das. ${days.has(today - 1) ? 'Morgen passt ein Ruhetag.' : `Weiter geht’s ab morgen mit Lektion ${DAYS[queue()[0]].no}.`}`;
  return `Letztes Training ${ago <= 0 ? 'heute' : ago === 1 ? 'gestern' : `vor ${ago} Tagen`}: ${DAYS[l.day].name}.`;
}
const slotEx = (d, i) => S.swaps[d + '-' + i] || DAYS[d].plan[i][0];
function slot(d, i) {
  const [base, n, lo, hi] = DAYS[d].plan[i], ex = slotEx(d, i);
  return EX[base].t === 'sek' && EX[ex].t !== 'sek' ? { ex, n, lo: 8, hi: 12 } : { ex, n, lo, hi };
}
function lastOf(ex) { for (let i = S.sessions.length - 1; i >= 0; i--) { const it = S.sessions[i].items.find(x => x.ex === ex); if (it) return it; } return null; }
const unit = t => t === 'sek' ? 'Sek.' : 'Wdh.';
const range = s => s.lo === s.hi ? `${s.lo}` : `${s.lo}–${s.hi}`;
const setTxt = (ex, s) => EX[ex].t === 'kg' ? `${fmt(s.w)} kg × ${s.r}` : `${s.r} ${unit(EX[ex].t)}`;
function setsTxt(ex, sets) {
  if (EX[ex].t === 'kg' && sets.every(s => s.w === sets[0].w)) return `${fmt(sets[0].w)} kg × ${sets.map(s => s.r).join(', ')}`;
  return EX[ex].t === 'kg' ? sets.map(s => setTxt(ex, s)).join(', ') : sets.map(s => s.r).join(', ') + ' ' + unit(EX[ex].t);
}
// Steigerung: erst Wiederholungen bis zur oberen Zahl, dann Gewicht
function suggest(s) {
  const e = EX[s.ex], l = lastOf(s.ex), rep = (f) => Array.from({ length: s.n }, (_, i) => f(i));
  if (!l) return { w: null, r: rep(() => s.hi), kind: 'neu',
    msg: e.t === 'kg' ? 'Erstes Mal: Fang leicht an und such ein Gewicht, bei dem am Ende noch 2 Wiederholungen gehen würden.'
      : e.t === 'sek' ? `Halt ${s.hi} Sekunden. Geht das noch nicht, trag ein, was du schaffst.` : `Ziel sind ${range(s)} saubere Wiederholungen.` };
  const was = `Letztes Mal ${setsTxt(s.ex, l.sets)}.`;
  const prev = i => l.sets[Math.min(i, l.sets.length - 1)].r;
  if (e.t === 'sek') {
    const min = Math.min(...l.sets.map(x => x.r)), full = l.sets.length >= s.n && min >= s.hi;
    return full ? { w: null, r: rep(() => min + e.step), kind: 'auf', msg: `${was} Heute ${min + e.step} Sekunden.` } : { w: null, r: rep(prev), kind: 'gleich', msg: was };
  }
  const full = l.sets.length >= s.n && l.sets.every(x => x.r >= s.hi);
  if (e.t === 'wdh') return { w: null, r: rep(prev), kind: full ? 'auf' : 'gleich', msg: full ? `${was} Alles geschafft: Lass dich jetzt langsamer ab oder nimm etwas Zusatzgewicht.` : `${was} Versuch eine Wiederholung mehr.` };
  const top = Math.max(...l.sets.map(x => x.w));
  if (full && l.sets.every(x => x.w === top)) return { w: top + e.step, r: rep(() => s.lo), kind: 'auf', msg: `${was} Alles geschafft, heute ${fmt(top + e.step)} kg.` };
  if (l.sets[0].r < s.lo && l.sets[0].w - e.step > 0) return { w: l.sets[0].w - e.step, r: rep(() => s.lo), kind: 'ab', msg: `${was} Das war zu schwer, heute ${fmt(l.sets[0].w - e.step)} kg.` };
  return { w: l.sets[0].w, r: rep(prev), kind: 'gleich', msg: `${was} Versuch eine Wiederholung mehr.` };
}
function makeItem(d, i) {
  const s = slot(d, i), g = suggest(s);
  return { ...s, slot: i, msg: g.msg, sets: g.r.map(r => ({ w: g.w, r, done: false })) };
}
const mins = d => Math.round(DAYS[d].plan.reduce((a, _, i) => { const s = slot(d, i); return a + s.n * (EX[s.ex].rest + 40); }, 1200) / 300) * 5;
const volume = ses => ses.items.reduce((a, it) => a + it.sets.reduce((b, s) => b + (s.w || 0) * s.r * (EX[it.ex].pair ? 2 : 1), 0), 0);
function plates(w, bar) {
  let x = (w - bar) / 2; const out = [];
  if (x < 0) return null;
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (x >= p - 1e-6) { out.push(p); x -= p; }
  return x > 0.01 ? null : out;
}
const r25 = x => Math.round(x / 2.5) * 2.5;

/* ---------- Ansichten ---------- */
function bell(sel, slide) {
  const { done } = round();
  return `<div class="bell"><span class="collar"></span>${DAYS.map((d, i) =>
    `<button class="plate ${d.c}${done.has(i) ? ' done' : ''}${slide === i ? ' slide' : ''}" data-a="pick" data-i="${i}" aria-pressed="${sel === i}" aria-label="Lektion ${d.no}, ${d.name}${done.has(i) ? ', geschafft' : ''}">${d.no}${done.has(i) ? ic('check') : ''}</button>`).join('')}</div>`;
}
function vHeute() {
  const q = queue(), R = round(), cur = S.active ? S.active.day : q[0], d = pick ?? cur, b = bell(d, slideDay); slideDay = null;
  const ios = location.hostname.endsWith('github.io') && !(navigator.standalone || matchMedia('(display-mode: standalone)').matches);
  const order = S.active ? [cur, ...q.filter(x => x !== cur)] : q;
  return `<div class="top"><span class="soft">${R.n > 8 || (R.n === 8 && R.full) ? '8 Runden geschafft, Zeit für einen neuen Plan' : R.full ? `Runde ${R.n} geschafft` : `Runde ${R.n}, ${R.done.size} von 4 Lektionen`}</span>
    <button class="icon" data-a="settings" aria-label="Einstellungen">${ic('gear')}</button></div>
  ${b}
  <p class="weekline">${lastLine()}</p>
  ${canSave ? '' : '<p class="hint">In dieser Vorschau wird nichts gespeichert. In der richtigen App schon.</p>'}
  ${ios ? '<p class="hint"><b>Zuerst auf den Home-Bildschirm legen:</b> Teilen, dann „Zum Home-Bildschirm“. Starte dein Training erst dort, denn die App speichert getrennt vom Browser.</p>' : ''}
  <div class="queue">${order.map((x, n) => vLesson(x, x === d, x === cur ? (S.active ? 'Läuft gerade' : 'Als Nächstes') : n === 1 ? 'Danach' : '', R)).join('')}</div>`;
}
function vLesson(d, open, when, R) {
  const D = DAYS[d], info = `Lektion ${D.no}, etwa ${mins(d)} Minuten`;
  if (!open) return `<section class="les ${D.c}"><button class="row" data-a="pick" data-i="${d}" aria-expanded="false"><i class="chip"></i><span>${when ? `<small>${when}</small>` : ''}<b>${D.name}</b><small>Lektion ${D.no}, ${D.sub}</small></span><span class="r soft">${ic('down')}</span></button></section>`;
  return `<section class="les open ${D.c}">${when ? `<p class="when">${when}</p>` : !R.full && R.done.has(d) ? '<p class="when">In dieser Runde schon geschafft</p>' : ''}<h1>${D.name}</h1><p class="soft">${info}</p>
  ${S.active ? (S.active.day === d ? '<button class="go" data-a="resume">Training fortsetzen</button>' : '') : `<button class="go" data-a="start" data-i="${d}">Lektion starten</button>`}
  <button class="plain" data-a="flow" data-i="${d}">So läuft dein Training ab</button>
  <ul class="rows">${D.plan.map((_, i) => { const s = slot(d, i), g = suggest(s);
    return `<li><button class="row" data-a="ex" data-d="${d}" data-i="${i}">${thumb(s.ex)}<span><b>${EX[s.ex].n}</b>${g.w ? `<small>${g.kind === 'auf' ? 'Mehr Gewicht: ' : g.kind === 'ab' ? 'Etwas leichter: ' : 'Wie zuletzt: '}${fmt(g.w)} kg</small>` : ''}</span><span class="r num">${s.n} × ${range(s)}${EX[s.ex].t === 'sek' ? ' s' : ''}</span></button></li>`; }).join('')}</ul></section>`;
}
function vSess() {
  const A = S.active, D = DAYS[A.day], all = A.items.flatMap(i => i.sets), done = all.filter(s => s.done).length;
  return `<main class="sess ${D.c}"><header><div class="top"><button class="icon" data-a="home" aria-label="Zur Übersicht">${ic('back')}</button><span class="num" id="clock"></span></div>
  <h1>${D.name}</h1><div class="track" role="img" aria-label="${done} von ${all.length} Sätzen">${all.map(s => `<i class="${s.done ? 'on' : ''}"></i>`).join('')}</div></header>
  ${vBlock('pre', PRE(A.day))}${A.items.map((it, k) => vEx(it, k, A.open === k)).join('')}${vBlock('post', POST(A.day))}
  <button class="go end" data-a="finish">Training beenden</button></main>`;
}
function vBlock(kind, list) {
  const A = S.active, on = A[kind] || [], n = list.filter((_, i) => on[i]).length, open = A.open === kind;
  const head = `<button class="row" data-a="open" data-k="${kind}" aria-expanded="${open}"><span><b>${kind === 'pre' ? 'Ankommen und aufwärmen' : 'Abräumen und runterkommen'}</b><small>etwa 10 Minuten</small></span><span class="r num">${n === list.length ? ic('check') : `${n}/${list.length}`}</span></button>`;
  if (!open) return `<section class="ex${n === list.length ? ' full' : ''}" id="ex${kind}">${head}</section>`;
  return `<section class="ex open" id="ex${kind}">${head}<ol class="steps">${list.map(([t, x, sec, img], i) => `<li class="${on[i] ? 'done' : ''}"><button class="check" data-a="did" data-k="${kind}" data-i="${i}" aria-pressed="${!!on[i]}" aria-label="${t} erledigt">${ic('check')}</button><div><b>${t}</b><p>${x}</p>${sec && !on[i] ? `<button class="tog wi" data-a="wait" data-n="${sec}" data-x="${t}">${ic('clock')}${sec / 60} Minuten starten</button>` : ''}</div>${img ? `<img src="${pic(img, img === 'w_seil' ? 1 : 2)}" alt="" width="88" height="72">` : ''}</li>`).join('')}</ol>
  ${kind === 'pre' ? `<button class="go" data-a="open" data-k="0">Zur ersten Übung</button>` : ''}</section>`;
}
function vEx(it, k, open) {
  const e = EX[it.ex], n = it.sets.filter(s => s.done).length, full = n === it.sets.length;
  const head = `<button class="row" data-a="open" data-k="${k}" aria-expanded="${open}">${thumb(it.ex)}<span><b>${e.n}</b><small>${it.n} × ${range(it)} ${unit(e.t)}${e.pair ? `, Gewicht pro ${e.pair === 2 ? 'Seite' : 'Hantel'}` : ''}</small></span><span class="r num">${full ? ic('check') : `${n}/${it.sets.length}`}</span></button>`;
  if (!open) return `<section class="ex${full ? ' full' : ''}" id="ex${k}">${head}</section>`;
  const cur = it.sets.find(s => !s.done) || it.sets[it.sets.length - 1];
  return `<section class="ex open" id="ex${k}">${head}<p class="tip">${it.msg}</p>${e.bar && cur.w >= 30 && !n ? `<p class="warm">Aufwärmen: ${fmt(Math.max(e.bar, r25(cur.w * .5)))} kg × 8, dann ${fmt(Math.max(e.bar, r25(cur.w * .75)))} kg × 4</p>` : ''}
  ${it.sets.map((s, j) => `<div class="set${s.done ? ' done' : ''}${e.t === 'kg' ? '' : ' one'}"><span class="num">${j + 1}</span>
    ${e.t === 'kg' ? stepper(k, j, 'w', s.w, 'kg', `Gewicht Satz ${j + 1}`) : ''}${stepper(k, j, 'r', s.r, unit(e.t), `${e.t === 'sek' ? 'Sekunden' : 'Wiederholungen'} Satz ${j + 1}`)}
    <button class="check" data-a="check" data-k="${k}" data-j="${j}" aria-pressed="${s.done}" aria-label="Satz ${j + 1} geschafft">${ic('check')}</button></div>`).join('')}
  <div class="load" id="load${k}">${loadHtml(e, cur.w)}</div>
  <div class="acts"><button data-a="add" data-k="${k}">Satz dazu</button><button data-a="ex" data-d="${S.active.day}" data-i="${it.slot}" data-k="${k}">Bilder, Tausch</button></div></section>`;
}
const stepper = (k, j, f, v, u, l) => `<div class="step"><button data-a="dec" data-k="${k}" data-j="${j}" data-f="${f}" aria-label="${l} weniger">${ic('minus')}</button><label><input data-k="${k}" data-j="${j}" data-f="${f}" inputmode="${f === 'w' ? 'decimal' : 'numeric'}" value="${v == null ? '' : fmt(v)}" placeholder="0" aria-label="${l}" autocomplete="off"><span>${u}</span></label><button data-a="inc" data-k="${k}" data-j="${j}" data-f="${f}" aria-label="${l} mehr">${ic('plus')}</button></div>`;
function loadHtml(e, w) {
  if (!e.bar || !w) return '';
  const p = plates(w, e.bar);
  if (!p) return w < e.bar ? `<span>Die Stange allein wiegt ${e.bar} kg.</span>` : '<span>Das geht mit Standardscheiben nicht genau auf.</span>';
  if (!p.length) return '<span>Nur die Stange, ohne Scheiben.</span>';
  return `<span>Pro Seite</span>${p.map(x => `<span class="disc d${Math.floor(x)}">${x === 1.25 ? '1¼' : fmt(x)}</span>`).join('')}`;
}
function vVerlauf() {
  const list = [...S.sessions].reverse();
  if (!list.length) return `<h1>Verlauf</h1><p class="soft" style="margin-top:12px">Hier stehen deine Trainings, sobald du das erste beendet hast.</p><button class="go" data-a="tab" data-t="heute">Zum Plan</button>`;
  let out = '<h1>Verlauf</h1>', wk = null;
  list.forEach(s => {
    const w = weekStart(s.start), D = DAYS[s.day], o = openHist === s.start;
    if (w !== wk) { out += (wk ? '</ul>' : '') + `<p class="wk">${w === weekStart(Date.now()) ? 'Diese Woche' : 'Woche ab ' + dfmt(w, { day: 'numeric', month: 'long' })}</p><ul class="rows">`; wk = w; }
    out += `<li class="${D.c}"><button class="row" data-a="hist" data-s="${s.start}" aria-expanded="${o}"><i class="chip"></i><span><b>${D.name}</b><small>Lektion ${D.no}, ${dfmt(s.start, { day: 'numeric', month: 'long' })}</small></span><span class="r num">${Math.max(1, Math.round((s.end - s.start) / 6e4))} min<small>${s.items.reduce((a, i) => a + i.sets.length, 0)} Sätze</small></span></button>
    ${o ? `<div class="sets">${s.items.map(i => `<div><span>${EX[i.ex].n}</span><span class="soft">${setsTxt(i.ex, i.sets)}</span></div>`).join('')}<button class="del" data-a="delask" data-s="${s.start}">Training löschen</button></div>` : ''}</li>`;
  });
  return out + '</ul>';
}
const best = (ex, sets) => Math.max(...sets.map(s => EX[ex].t === 'kg' ? s.w : s.r));
function vStand() {
  const used = [...new Set(S.sessions.flatMap(s => s.items.map(i => i.ex)))];
  let h = '<h1>Fortschritt</h1>';
  if (!used.length) h += '<p class="soft" style="margin-top:12px">Nach deinem ersten Training siehst du hier für jede Übung, wie dein Gewicht steigt.</p>';
  else {
    if (!used.includes(chartEx)) chartEx = used[0];
    const u = EX[chartEx].t === 'kg' ? 'kg' : unit(EX[chartEx].t);
    const pts = S.sessions.flatMap(s => { const i = s.items.find(x => x.ex === chartEx); return i ? [{ t: s.start, v: best(chartEx, i.sets), note: setsTxt(chartEx, i.sets) }] : []; });
    h += `<select class="sel" id="exsel" aria-label="Übung">${used.map(x => `<option value="${x}"${x === chartEx ? ' selected' : ''}>${EX[x].n}</option>`).join('')}</select>` + fig('kraft', EX[chartEx].t === 'kg' ? 'Schwerster Satz' : 'Bester Satz', pts, u);
  }
  const b = S.body.map(x => ({ t: x.t, v: x.kg, note: fmt(x.kg) + ' kg' }));
  h += `<h2 style="margin-top:34px">Körpergewicht</h2><p class="soft" style="margin-top:6px">Einmal pro Woche morgens reicht. Ziel sind 0,5 bis 1 kg mehr im Monat.</p>
  <form class="form" id="bodyform"><input id="kg" inputmode="decimal" placeholder="Gewicht in kg" aria-label="Körpergewicht in kg" autocomplete="off"><button>Eintragen</button></form>${b.length ? fig('koerper', 'Verlauf', b, 'kg') : ''}`;
  return h;
}
const FIG = {};
function fig(id, title, pts, u) {
  FIG[id] = { pts, u };
  const l = pts[pts.length - 1], diff = Math.round((l.v - pts[0].v) * 100) / 100;
  return `<div class="fig" id="f-${id}"><h3>${title}</h3><p class="big">${fmt(l.v)} <small>${u}${pts.length > 1 ? `, ${diff > 0 ? '+' : diff < 0 ? '−' : '±'}${fmt(Math.abs(diff))} seit ${dfmt(pts[0].t, { day: 'numeric', month: 'long' })}` : ''}</small></p>
  ${pts.length > 1 ? '<div class="plot"></div>' : '<p class="soft" style="font-size:16px;margin-top:4px">Ab dem zweiten Eintrag siehst du hier die Kurve.</p>'}
  <details><summary>Alle Werte</summary><table>${[...pts].reverse().map(p => `<tr><td>${dfmt(p.t, { day: '2-digit', month: '2-digit', year: 'numeric' })}</td><td>${p.note}</td></tr>`).join('')}</table></details></div>`;
}
function draw(id) {
  const box = $('#f-' + id + ' .plot'); if (!box) return;
  const { pts, u } = FIG[id], W = box.clientWidth, H = 180, m = { l: 38, r: 16, t: 12, b: 24 };
  let lo = Math.min(...pts.map(p => p.v)), hi = Math.max(...pts.map(p => p.v));
  const st = [.5, 1, 2, 2.5, 5, 10, 20, 50, 100].find(s => (hi - lo) / s <= 3) || 200;
  lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; if (hi === lo) { hi += st; lo = Math.max(0, lo - st); }
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t, X = t => m.l + (t - t0) / (t1 - t0 || 1) * (W - m.l - m.r), Y = v => H - m.b - (v - lo) / (hi - lo) * (H - m.t - m.b);
  let g = ''; for (let v = lo; v <= hi + 1e-9; v += st) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  const o = { day: 'numeric', month: 'short' }, e = pts[pts.length - 1];
  box.innerHTML = `<svg class="c" viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Kurve mit ${pts.length} Werten, zuletzt ${fmt(e.v)} ${u}">${g}
  <text x="${m.l}" y="${H - 5}">${dfmt(t0, o)}</text><text x="${W - m.r}" y="${H - 5}" text-anchor="end">${dfmt(t1, o)}</text>
  <path d="M${pts.map(p => X(p.t).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join('L')}" fill="none" stroke="var(--chart)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
  <line class="x" y1="${m.t}" y2="${H - m.b}" stroke="var(--steel)" visibility="hidden"/><circle class="p" cx="${X(e.t)}" cy="${Y(e.v)}" r="5" fill="var(--chart)" stroke="var(--sheet)" stroke-width="2"/></svg>`;
  const svg = box.firstElementChild, tip = document.createElement('div'); tip.className = 'tipbox'; tip.hidden = true; box.parentElement.append(tip);
  const move = ev => {
    const x = (ev.clientX - svg.getBoundingClientRect().left) * W / svg.clientWidth, p = pts.reduce((a, b) => Math.abs(X(b.t) - x) < Math.abs(X(a.t) - x) ? b : a);
    const L = svg.querySelector('.x'), C = svg.querySelector('.p'); L.setAttribute('x1', X(p.t)); L.setAttribute('x2', X(p.t)); L.setAttribute('visibility', 'visible'); C.setAttribute('cx', X(p.t)); C.setAttribute('cy', Y(p.v));
    tip.hidden = false; tip.textContent = `${dfmt(p.t, o)}: ${fmt(p.v)} ${u}`; const half = tip.offsetWidth / 2, pl = box.offsetLeft;
    tip.style.left = Math.min(Math.max(pl + X(p.t), half + 4), box.parentElement.clientWidth - half - 4) + 'px'; tip.style.top = box.offsetTop + Y(p.v) - 4 + 'px';
  };
  svg.addEventListener('pointerdown', move); svg.addEventListener('pointermove', move);
}
function render() {
  const A = $('#app');
  if (view === 'sess' && S.active) A.innerHTML = vSess();
  else {
    const t = [['heute', 'Training', 'bar'], ['essen', 'Essen', 'food'], ['verlauf', 'Verlauf', 'list'], ['stand', 'Fortschritt', 'chart']];
    A.innerHTML = `<main>${tab === 'heute' ? vHeute() : tab === 'essen' ? vEssen() : tab === 'verlauf' ? vVerlauf() : vStand()}</main><nav${tab === 'essen' && adding ? ' hidden' : ''}><div>${t.map(([k, l, i]) => `<button data-a="tab" data-t="${k}"${k === tab ? ' aria-current="page"' : ''}>${ic(i)}${l}</button>`).join('')}</div></nav>`;
    if (tab === 'stand') { draw('kraft'); draw('koerper'); }
  }
  tick(true);
}

/* ---------- Pausentimer, Ton, Bildschirm ---------- */
let audio = null, lock = null, restSig = '';
function unlock() { if (!S.sound) return; try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') audio.resume(); } catch (e) { } }
function beep() {
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  if (!S.sound || !audio) return;
  try { [0, .22, .44].forEach((d, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d; o.frequency.value = i === 2 ? 1175 : 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .19); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .2); }); } catch (e) { }
}
async function awake(on) {
  try { if (on && !lock && navigator.wakeLock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!on && lock) { await lock.release(); lock = null; } } catch (e) { lock = null; }
}
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function nextLabel() {
  const A = S.active, it = A.items[A.open]; if (A.rest.label) return A.rest.label; if (!it) return '';
  const j = it.sets.findIndex(s => !s.done); if (j < 0) return '';
  const s = it.sets[j]; return `${EX[it.ex].n}<small>Satz ${j + 1}${s.w ? `, ${fmt(s.w)} kg` : ''}</small>`;
}
function tick(force) {
  const A = S.active, R = $('#rest'), c = $('#clock');
  if (c && A) { const m = Math.floor((Date.now() - A.start) / 6e4); c.textContent = m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; }
  if (!A || !A.rest || view !== 'sess') { if (restSig) { R.innerHTML = ''; restSig = ''; } document.body.style.paddingBottom = ''; return; }
  const left = Math.ceil((A.rest.end - Date.now()) / 1000), over = left <= 0;
  if (over && !A.rest.rang) { A.rest.rang = true; if (left > -5) beep(); save(); }
  if (left < -90) { A.rest = null; save(); R.innerHTML = ''; restSig = ''; return; }
  const sig = A.rest.end + '|' + over;
  if (sig !== restSig || force) {
    restSig = sig;
    R.innerHTML = `<div class="rest ${DAYS[A.day].c}${over ? ' over' : ''}"><span class="bar"></span><div class="in"><span class="t" role="timer"></span><span class="nx">${nextLabel()}</span>${over ? '' : '<button data-a="more">+30</button>'}<button data-a="skip">${over ? (A.rest.label ? 'Ok' : 'Los') : 'Weiter'}</button></div></div>`;
    document.body.style.paddingBottom = '84px';
  }
  R.querySelector('.t').textContent = over ? (A.rest.label ? 'Fertig' : 'Los!') : mmss(left);
  R.querySelector('.bar').style.width = over ? '0' : Math.max(0, (A.rest.end - Date.now()) / A.rest.dur * 100) + '%';
}
setInterval(tick, 250);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { tick(true); if (view === 'sess') awake(true); } });

/* ---------- Dialoge ---------- */
const dlg = $('#dlg');
function sheet(html, cls = '') { dlg.className = cls; dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
dlg.addEventListener('click', e => { if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientY < r.top) dlg.close(); } });
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2800); }
function exSheet(d, i, k) {
  const base = DAYS[d].plan[i][0], cur = k != null ? S.active.items[k].ex : slotEx(d, i), opts = [base, ...(EX[base].alt || [])];
  const locked = k != null && S.active.items[k].sets.some(s => s.done);
  sheet(`<h2>${EX[cur].n}</h2>${howHtml(cur)}
  <p class="soft" style="margin:18px 0 8px">${locked ? 'Tauschen geht, solange noch kein Satz abgehakt ist.' : 'Gerät besetzt oder es zwickt? Nimm stattdessen:'}</p>
  ${locked ? '' : `<div role="radiogroup" aria-label="Übung wählen">${opts.map(x => `<button class="opt" role="radio" aria-checked="${x === cur}" data-a="swap" data-x="${x}" data-d="${d}" data-i="${i}"${k != null ? ` data-k="${k}"` : ''}><i></i>${thumb(x)}<span>${EX[x].n}</span></button>`).join('')}</div>`}
  <button class="go" data-a="close">Fertig</button>`);
}
function settings() {
  sheet(`<h2>Einstellungen</h2><button class="opt" role="switch" aria-checked="${S.sound}" data-a="sound" style="margin-top:14px"><i></i>Ton, wenn die Pause vorbei ist</button>
  <button class="opt" data-a="export">Sicherung speichern</button><button class="opt" data-a="import">Sicherung laden</button>
  <p class="soft" style="font-size:16px;margin-top:14px">Deine Einträge liegen nur auf diesem Handy. Speicher ab und zu eine Sicherung, zum Beispiel in „Dateien“.</p><p class="soft" style="font-size:14px;margin-top:12px">Übungsbilder: <a href="https://github.com/everkinetic/data">Everkinetic</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.de">CC BY-SA 4.0</a>, zugeschnitten. Produktdaten: <a href="https://de.openfoodfacts.org">Open Food Facts</a>, ODbL.</p><button class="go" data-a="close">Fertig</button>`);
}
function finish() {
  const A = S.active, prior = {};
  const items = A.items.map(i => ({ ex: i.ex, n: i.n, lo: i.lo, hi: i.hi, sets: i.sets.filter(s => s.done).map(s => ({ w: EX[i.ex].t === 'kg' ? s.w : null, r: s.r })) })).filter(i => i.sets.length);
  items.forEach(i => { const v = S.sessions.flatMap(s => s.items.filter(x => x.ex === i.ex).map(x => best(i.ex, x.sets))); if (v.length) prior[i.ex] = Math.max(...v); });
  // Wer das Beenden vergisst, bekommt keine 5-Stunden-Einheit
  const end = Math.min(Date.now(), (A.lastSet || Date.now()) + 6e5), ses = { day: A.day, start: A.start, end, items };
  S.sessions.push(ses); S.sessions.sort((a, b) => a.start - b.start); S.active = null; save(); awake(false);
  view = 'tabs'; tab = 'heute'; pick = null; slideDay = A.day; render(); scrollTo(0, 0);
  const rec = items.filter(i => i.ex in prior && best(i.ex, i.sets) > prior[i.ex]);
  const up = items.map(i => [i, suggest(i)]).filter(([, g]) => g.kind === 'auf' && g.w);
  sheet(`<h2>${DAYS[ses.day].name} geschafft</h2><div class="facts"><span><b>${Math.max(1, Math.round((end - ses.start) / 6e4))}</b>Minuten</span><span><b>${items.reduce((a, i) => a + i.sets.length, 0)}</b>Sätze</span><span><b>${fmt(Math.round(volume(ses)))}</b>kg bewegt</span></div>
  ${rec.length ? `<ul class="list">${rec.map(i => `<li><span>Neue Bestleistung: ${EX[i.ex].n}</span><span class="num">${fmt(best(i.ex, i.sets))} ${EX[i.ex].t === 'kg' ? 'kg' : unit(EX[i.ex].t)}</span></li>`).join('')}</ul>` : ''}
  ${up.length ? `<p style="margin-top:20px;font-weight:600">Nächstes Mal mehr Gewicht</p><ul class="list" style="margin-top:6px">${up.map(([i, g]) => `<li><span>${EX[i.ex].n}</span><span class="num">${fmt(g.w)} kg</span></li>`).join('')}</ul>` : ''}
  <p style="margin-top:20px">${round().full ? `Runde ${round().n} ist voll. Weiter geht’s mit` : 'Als Nächstes kommt'} Lektion ${DAYS[queue()[0]].no}: ${DAYS[queue()[0]].name}.</p>
  <button class="go ${DAYS[ses.day].c}" data-a="close">Fertig</button>`);
}
async function exportData() {
  const name = `training-sicherung-${new Date().toISOString().slice(0, 10)}.json`, f = new File([JSON.stringify(S)], name, { type: 'application/json' });
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$('#file').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const d = JSON.parse(await f.text()); if (!d || !Array.isArray(d.sessions)) throw 0; const n = clean(d); pend = n;
    sheet(`<h2>Sicherung laden?</h2><p>Trainings darin: ${n.sessions.length}, Essenseinträge: ${n.food.length}. Sie ersetzt alles, was jetzt in der App steht.</p><button class="go" data-a="importok">Sicherung laden</button><button class="plain" data-a="close">Abbrechen</button>`);
  } catch (_) { dlg.close(); toast('Das ist keine Sicherung aus dieser App.'); }
});
let pend = null;
$('#cam').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) photo(f); });

/* ---------- Eingaben ---------- */
const num = v => { const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); return isFinite(n) && n >= 0 && n < 1000 ? n : null; };
function setVal(k, j, f, v) {
  const it = S.active.items[k], old = it.sets[j][f]; it.sets[j][f] = v;
  if (f === 'w') it.sets.forEach((s, x) => { if (x > j && !s.done && (s.w == null || s.w === old)) s.w = v; });
  save();
}
const act = {
  ...foodAct,
  tab: b => { tab = b.dataset.t; openHist = null; foodDay = 0; adding = false; items = []; foodText = ''; render(); scrollTo(0, 0); },
  pick: b => { pick = +b.dataset.i; render(); },
  start: b => { const d = +b.dataset.i; S.active = { day: d, start: Date.now(), open: 'pre', pre: [], post: [], rest: null, items: DAYS[d].plan.map((_, i) => makeItem(d, i)) }; view = 'sess'; save(); unlock(); awake(true); render(); scrollTo(0, 0); },
  resume: () => { view = 'sess'; unlock(); awake(true); render(); scrollTo(0, 0); },
  home: () => { view = 'tabs'; tab = 'heute'; pick = null; awake(false); render(); scrollTo(0, 0); },
  open: b => { const k = isNaN(b.dataset.k) ? b.dataset.k : +b.dataset.k; S.active.open = S.active.open === k ? -1 : k; save(); render(); show(k); },
  flow: b => flowSheet(+b.dataset.i),
  did: b => { const A = S.active, k = b.dataset.k, l = A[k] ||= []; l[b.dataset.i] = !l[b.dataset.i]; unlock(); save(); const n = (k === 'pre' ? PRE : POST)(A.day).length, all = l.filter(Boolean).length === n; if (all && k === 'pre') A.open = 0; save(); render(); if (all) k === 'pre' ? show(0) : $('.end').scrollIntoView({ block: 'center' }); },
  wait: b => { unlock(); awake(true); const ms = b.dataset.n * 1000; S.active.rest = { end: Date.now() + ms, dur: ms, rang: false, label: b.dataset.x }; save(); tick(true); },
  inc: b => step(b, 1), dec: b => step(b, -1),
  add: b => { const it = S.active.items[b.dataset.k], l = it.sets[it.sets.length - 1]; it.sets.push({ w: l.w, r: l.r, done: false }); save(); render(); },
  check: b => {
    unlock(); awake(true);
    const A = S.active, k = +b.dataset.k, it = A.items[k], s = it.sets[b.dataset.j], e = EX[it.ex];
    if (s.done) { s.done = false; save(); render(); return; }
    if (e.t === 'kg' && !s.w) { toast('Trag zuerst das Gewicht ein.'); $(`input[data-k="${k}"][data-j="${b.dataset.j}"][data-f="w"]`).focus(); return; }
    if (!s.r) { toast(`Trag zuerst die ${e.t === 'sek' ? 'Sekunden' : 'Wiederholungen'} ein.`); return; }
    s.done = true; A.lastSet = Date.now();
    const left = A.items.some(i => i.sets.some(x => !x.done)); let moved = false;
    if (it.sets.every(x => x.done)) { let n = A.items.findIndex((i, x) => x > k && i.sets.some(y => !y.done)); if (n < 0) n = A.items.findIndex(i => i.sets.some(y => !y.done)); A.open = n >= 0 ? n : 'post'; moved = true; }
    A.rest = left ? { end: Date.now() + e.rest * 1000, dur: e.rest * 1000, rang: false } : null;
    save(); render(); if (moved) show(A.open);
  },
  more: () => { const r = S.active.rest; r.end += 30000; r.dur += 30000; save(); tick(true); },
  skip: () => { S.active.rest = null; save(); tick(true); },
  ex: b => exSheet(+b.dataset.d, +b.dataset.i, b.dataset.k == null ? null : +b.dataset.k),
  swap: b => {
    const { x, d, i, k } = b.dataset, key = d + '-' + i; if (x === DAYS[d].plan[i][0]) delete S.swaps[key]; else S.swaps[key] = x;
    if (k != null) S.active.items[k] = makeItem(+d, +i);
    else if (S.active && S.active.day === +d && !S.active.items[i].sets.some(s => s.done)) S.active.items[i] = makeItem(+d, +i);
    save(); render(); exSheet(+d, +i, k == null ? null : +k);
  },
  finish: () => {
    const all = S.active.items.flatMap(i => i.sets), n = all.filter(s => s.done).length, o = all.length - n;
    if (!n) return sheet('<h2>Noch kein Satz abgehakt</h2><p>Willst du dieses Training verwerfen?</p><button class="go" data-a="close">Weiter trainieren</button><button class="plain del" data-a="drop">Training verwerfen</button>');
    if (o) return sheet(`<h2>Training beenden?</h2><p>${o === 1 ? 'Ein Satz ist' : o + ' Sätze sind'} noch offen. Gespeichert werden nur die abgehakten.</p><button class="go ${DAYS[S.active.day].c}" data-a="finishok">Training beenden</button><button class="plain" data-a="close">Weiter trainieren</button>`);
    finish();
  },
  finishok: () => { dlg.close(); finish(); },
  drop: () => { S.active = null; save(); awake(false); dlg.close(); act.home(); },
  hist: b => { openHist = openHist === +b.dataset.s ? null : +b.dataset.s; render(); },
  delask: b => sheet(`<h2>Training löschen?</h2><p>Das lässt sich nicht rückgängig machen.</p><button class="go" data-a="close">Behalten</button><button class="plain del" data-a="del" data-s="${esc(b.dataset.s)}">Training löschen</button>`),
  del: b => { S.sessions = S.sessions.filter(s => s.start !== +b.dataset.s); save(); dlg.close(); render(); toast('Training gelöscht.'); },
  settings, close: () => dlg.close(),
  sound: () => { S.sound = !S.sound; save(); if (S.sound) { unlock(); beep(); } settings(); },
  export: exportData, import: () => $('#file').click(),
  importok: () => { S = pend; pend = null; save(); dlg.close(); view = S.active ? 'sess' : 'tabs'; tab = 'heute'; render(); toast('Sicherung geladen.'); },
};
function step(b, dir) {
  const { k, j, f } = b.dataset, it = S.active.items[k], e = EX[it.ex], v = it.sets[j][f];
  const st = f === 'w' ? e.step : e.t === 'sek' ? 5 : 1;
  setVal(+k, +j, f, v == null ? (dir > 0 ? (e.bar || st) : null) : Math.max(0, Math.round((v + dir * st) * 100) / 100));
  sync(+k);
}
function sync(k, skip) {
  const it = S.active.items[k];
  document.querySelectorAll(`#ex${k} input`).forEach(x => { if (x !== skip) { const v = it.sets[x.dataset.j][x.dataset.f]; x.value = v == null ? '' : fmt(v); } });
  const c = it.sets.find(s => !s.done) || it.sets[it.sets.length - 1], l = $('#load' + k); if (l) l.innerHTML = loadHtml(EX[it.ex], c.w);
}
function show(k) { const el = $('#ex' + k), h = $('.sess header'); if (el && h) scrollTo({ top: el.getBoundingClientRect().top + scrollY - h.offsetHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && act[b.dataset.a]) act[b.dataset.a](b); });
document.addEventListener('input', e => {
  const x = e.target; foodInput(x); if (x.dataset.f && S.active) { const v = num(x.value); setVal(+x.dataset.k, +x.dataset.j, x.dataset.f, x.dataset.f === 'r' && v != null ? Math.round(v) : v); sync(+x.dataset.k, x); }
});
document.addEventListener('focusin', e => { if (e.target.dataset && e.target.dataset.f) setTimeout(() => e.target.select && e.target.select(), 0); });
document.addEventListener('change', e => { if (e.target.id === 'exsel') { chartEx = e.target.value; render(); } });
document.addEventListener('submit', e => {
  e.preventDefault(); if (foodSubmit(e.target.id) || e.target.id !== 'bodyform') return;
  const v = num($('#kg').value); if (!v || v < 30 || v > 300) { toast('Trag dein Gewicht in kg ein, zum Beispiel 75,5.'); return; }
  const day = new Date().setHours(0, 0, 0, 0); S.body = S.body.filter(b => new Date(b.t).setHours(0, 0, 0, 0) !== day); S.body.push({ t: Date.now(), kg: v }); save(); render(); toast('Gewicht eingetragen.');
});
addEventListener('resize', () => { if (view === 'tabs' && tab === 'stand') { document.querySelectorAll('.tipbox').forEach(x => x.remove()); draw('kraft'); draw('koerper'); } });
try { localStorage.setItem(KEY + '.t', '1'); localStorage.removeItem(KEY + '.t'); } catch (e) { canSave = false; }
render();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { });
