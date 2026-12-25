/* navigation, filters, playback and the one render() every change goes through */
import { D, X, EV, TP, YS, YR } from './core/data.js';
import { BA, KSA } from './core/stats.js';
import { st, F, allYears, hooks, set } from './core/state.js';
import { $, $$, el, narrow } from './core/dom.js';
import { p1, pp, nf, cnt, bd } from './core/format.js';
import { frame, whenSeen } from './core/frame.js';
import { open } from './evidence.js';
import { B, FT, LENS, SEX, VIEW, JOBS, LADDER, UNRANKED, KINDS, ALL_TOPICS, ALL_EVENTS, NEXT } from '../data/copy.js';
import { race, quarter } from './boards/race.js';
import { gap, both } from './boards/gap.js';
import { ranks, rankOf, start, missing, unranked, yname } from './boards/ranks.js';
import { field } from './boards/field.js';
import { weight, result } from './boards/weight.js';
import { TWO, saudis } from './boards/private.js';

const DRAW = [race, gap, ranks, field, weight];
const PLAY = 'تشغيل السنوات', STOP = 'إيقاف';
let timer = 0, grown = false, opened = false;
/* on a phone: wait calls off a start that waits for the page to arrive; unwatch ends the watch for the opening */
let wait = null, unwatch = null;
/* the private sector's count has two dates, not a line of quarters: that view has no years and nothing to play */
const timeless = () => ![0, 2, 3].includes(st.b) || st.b === 0 && st.lens === 'p';
const stop = () => { clearInterval(timer); timer = 0; wait?.(); wait = null; st.run = false; $('#play').textContent = PLAY; $('#play').classList.remove('run'); $('.kpi').removeAttribute('aria-busy'); };
const desc = () => [st.k === 'n' && KINDS[1][1], st.t && D.topics[st.t], st.y0 === st.y1 ? st.y0 : allYears() ? '' : 'من ' + st.y0 + ' إلى ' + st.y1].filter(Boolean).join('، ') || ALL_EVENTS;

/* each board's headline numbers: [value, label, orange] */
const KPI = [
  () => { if (st.lens === 'p') { const a = TWO[1]; return [[p1(a.w), 'حصة النساء في الباحة', 1], [p1(a.kw), 'في المملكة'], [p1(saudis(a)), 'السعوديون من العاملين'], [nf(a.s), 'عدد السعوديين']]; } const k = st.lens, q = st.q; return [[p1(X.share(k, BA, q)), 'حصة النساء في الباحة', 1], [p1(X.share(k, KSA, q)), 'في المملكة'], [X.rank(i => X.share(k, i, q)), 'المرتبة من 13'], [nf(X.n(k, 'f', BA, q)), 'عدد السعوديات']]; },
  () => { const y = SEX[st.sex].base, a = both(y), b = both(2026); return [[p1(b.a), 'الباحة، آخر 4 أرباع', 1], [p1(b.k), 'المملكة'], [pp(b.d), 'الفارق'], [pp(a.d), 'الفارق في ' + y]]; },
  () => { const y = st.yr, live = X.IND.filter(d => !start(d, y) && !missing(d, y)), n = f => live.filter(f).length, place = f => n(d => !unranked(d, y) && f(rankOf(d, y))); return [[place(r => r <= 3), 'ضمن الثلاث الأولى', 1], [n(d => d.hi ? d.f(BA, y) > d.f(KSA, y) : d.f(BA, y) < d.f(KSA, y)), 'أفضل من المملكة'], [place(r => r >= 11), 'ضمن الثلاث الأخيرة'], [live.length, 'مؤشرات مقيسة']]; },
  () => { const e = F(); return [[e.length, 'الأحداث'], [e.filter(a => a.n).length, 'تحمل رقماً', 1], [new Set(e.map(a => a.t)).size, 'أنواع العمل'], [new Set(e.map(a => a.y)).size, 'السنوات']]; },
  () => { const s = X.sim(st.aw, st.am, st.jobs); return [[st.by === 's' ? s.place : s.rank, LADDER[st.by].k, 1], [p1(s.share(BA)), 'حصة النساء'], [nf(s.n), 'المشتركون السعوديون'], [p1(s.saudi), 'السعوديون من المشتركين']]; },
];

/* The phone view: the play button and the years move into a dock under the thumb, and a last button leads to the next board */
let dock = null, next = null, home = [];
const tabs = f => $$('nav button').forEach((n, i) => { n.innerHTML = f(B[i]); });
function phone() {
  if (narrow() === !!dock) return;
  if (dock) { home.forEach(([n, before]) => $('.ctl').insertBefore(n, before)); dock.remove(); next.remove(); dock = next = null; tabs(b => b.n); return; }
  dock = el('div', 'dock', '<div class="time"></div>');
  home = ['.yrs', '#play'].map(q => [$(q), $(q).nextSibling]); dock.firstChild.append($('#play'), $('.yrs'));
  next = el('button', 'next'); next.onclick = () => go((st.b + 1) % B.length); $('.stage').after(next); $('.foot').after(dock);
  tabs(b => b.n.replace(/ (?=\S+$)/, ' <br>'));
}
function phoneRender() {
  dock.hidden = timeless();
  // the years' bars: what the board counts in each year
  const v = years().map(y => dock.hidden ? 0 : st.b === 0 ? X.share(st.lens, BA, X.lastQ(y)) : st.b === 2 ? (d => unranked(d, y) || missing(d, y) ? 0 : 14 - rankOf(d, y))(X.IND.find(d => d.k === st.ind)) : F('y').filter(e => e.y === y).length), mx = Math.max(1, ...v);
  $$('.yrs button').forEach((n, i) => n.setAttribute('style', '--h:' + (v[i] / mx).toFixed(3)));
  next.innerHTML = `<span>${st.b < B.length - 1 ? NEXT.next : NEXT.first}</span><b>${B[(st.b + 1) % B.length].n}</b>`;
}

const years = () => st.b === 3 ? YS : YR;
const pressed = y => st.b === 0 ? D.aq[st.q].startsWith(y) : st.b === 2 ? y === st.yr : y >= st.y0 && y <= st.y1;
let shown = '';
function yearButtons() {
  const ys = years(), key = ys.join(); if (key !== shown) { shown = key; $('.yrs').replaceChildren(...ys.map(y => { const b = el('button', '', String(y)); b.onclick = () => pickYear(y); return b; })); }
  $$('.yrs button').forEach((n, i) => n.setAttribute('aria-pressed', pressed(ys[i]))); $('.yrs').classList.toggle('all', st.b === 3 && allYears());
}

function go(i) {
  if (st.b === 3 && grown) { st.y0 = 2016; st.y1 = 2026; grown = false; }
  // the address changed while the opening plays: it ends on today, as a press ends it
  if (opened) { opened = false; if (timer) st.q = X.Q; }
  stop(); st.b = i; document.body.dataset.b = i; try { history.replaceState(null, '', '#' + (i + 1)); } catch { /* a page written into a frame has no address of its own */ } render();
  // a new board starts at its headline: on a phone under the tabs that stay in view, on a laptop's short window at the top of the stage
  scrollTo(0, narrow() ? Math.min(scrollY, $('.top').offsetHeight - $('nav').offsetHeight) : 0);
}
function render() {
  if (!st.run && (timer || wait)) stop(); // a year chosen on the chart ends the playback
  if (!st.run) $('#tip').style.display = 'none';
  phone(); yearButtons();
  const b = st.b, c = b === 0 ? LENS[st.lens] : b === 1 ? SEX[st.sex] : B[b];
  $('h1').innerHTML = bd(c.h); $('.head p').innerHTML = b === 0 && st.lens !== 'p' && st.q < X.Q ? `الأرقام الآن: ${quarter(st.q)}.` : b === 2 && st.yr < 2026 ? `العنوان يصف آخر قراءة، والأرقام الآن: ${yname(st.yr)}.${X.IND.some(d => unranked(d, st.yr) && !start(d, st.yr)) ? UNRANKED.why : ''}` : b === 3 && desc() !== ALL_EVENTS && !st.run ? 'المعروض الآن: ' + desc() + '.' : b === 4 && result() || bd(c.p); $('.foot').innerHTML = bd(b === 0 ? c.ft : (b === 4 ? FT[b] + JOBS[st.jobs].ft : FT[b]));
  $$('nav button').forEach((n, i) => n.setAttribute('aria-current', i === b)); $$('[data-on]').forEach(n => n.style.display = n.dataset.on.split(' ').includes(String(b)) ? '' : 'none');
  if (timeless()) ['.yrs', '#play'].forEach(q => { $(q).style.display = 'none'; });
  const press = (q, v) => $$(q + ' button').forEach(n => n.setAttribute('aria-pressed', n.dataset.v === v));
  press('.lens', st.lens); press('.sex', st.sex); press('.view', st.view); press('.kind', st.k); press('.jobs', st.jobs); press('.by', st.by); $('#topic').value = st.t;
  $('#list').textContent = 'اعرض الأحداث (' + F().length + ')'; $('#list').disabled = !F().length;
  $('#clear').hidden = b === 3 && (st.run || allYears() && !st.t && st.k === 'all'); $('#clear').disabled = b === 4 && !(st.aw || st.am || st.by === 's'); $('#clear').textContent = b === 4 ? 'إعادة السلّم والمؤشرين' : 'مسح الاختيار';
  $('.kpi').replaceChildren(...KPI[b]().map(([n, l, o]) => el('div', o ? 'o' : '', `<b dir="ltr">${n}</b><span>${l}</span>`)));
  if (narrow()) phoneRender();
  // a chart redrawn under the keyboard's focus gives it back to the target in the same place
  const a = document.activeElement, sv = a.matches(':focus-visible') && a.closest('svg'), ix = sv ? [...sv.querySelectorAll('rect.hit')].indexOf(a) : -1; DRAW[b](); if (ix >= 0) sv.querySelectorAll('rect.hit')[ix].focus({ preventScroll: true });
}
/* a year button. Board 1: the end of that year; board 3: that year. Board 4: from the whole decade it picks one year, a second
   year makes a range, the same year again resets */
function pickYear(y) {
  taken(); stop(); grown = false;
  if (st.b === 0) st.q = X.lastQ(y); else if (st.b === 2) st.yr = y;
  else if (allYears()) st.y0 = st.y1 = y;
  else if (st.y0 === st.y1 && st.y0 !== y) { const a = st.y0; st.y0 = Math.min(a, y); st.y1 = Math.max(a, y); }
  else if (st.y0 === y && st.y1 === y) { st.y0 = 2016; st.y1 = 2026; }
  else st.y0 = st.y1 = y;
  render();
}
/* Board 4: a finger or the mouse drawn along the years picks that period; from an end of the chosen period it moves that end.
   The other boards show one year at a time, so there a drag stays a press */
function dragYears() {
  const bar = $('.yrs'); let from = 0, moved = false;
  const at = x => { const r = $$('.yrs button').map(n => n.getBoundingClientRect()), i = r.findIndex(q => x >= q.left && x < q.right); return i >= 0 ? YS[i] : x >= r[0].right ? YS[0] : x < r.at(-1).left ? YS.at(-1) : 0; };
  bar.addEventListener('pointerdown', ev => { moved = false; if (ev.button || st.b !== 3) return; from = at(ev.clientX); });
  addEventListener('pointermove', ev => {
    if (st.b !== 3 || ev.pointerType === 'mouse' && !ev.buttons) from = 0; // the board was changed under the drag, or released outside the window
    if (!from) return;
    const y = at(ev.clientX); if (!y || (!moved && y === from)) return;
    if (!moved) { moved = true; taken(); stop(); grown = false; if (!allYears() && st.y0 !== st.y1) from = from === st.y0 ? st.y1 : from === st.y1 ? st.y0 : from; }
    const a = Math.min(from, y), b = Math.max(from, y); if (a !== st.y0 || b !== st.y1) { st.y0 = a; st.y1 = b; render(); }
  });
  const end = () => { from = 0; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
  // a finger along the years is never a scroll, on any board: left to the browser, it glides on and swallows a tap that follows soon after
  let t0 = null; bar.addEventListener('touchstart', ev => { t0 = ev.touches[0]; }, { passive: true });
  bar.addEventListener('touchmove', ev => { const t = ev.touches[0], dx = Math.abs(t.clientX - t0.clientX), dy = Math.abs(t.clientY - t0.clientY); if (ev.cancelable && (moved || dx > 8 && dx > dy)) ev.preventDefault(); }, { passive: false });
  // a drag that ends on the button it began on is still a drag, not a click; a key press (detail 0) is never one
  bar.addEventListener('click', ev => { if (moved && ev.detail) { ev.stopPropagation(); moved = false; } }, true);
}
/* The years one by one: board 1 draws quarter after quarter, board 3 slides the dots, board 4 adds each year's events.
   Stopped part way it goes on from there; from the end it starts again. */
const RUN = { 0: { tick: 170, end: () => st.q >= X.Q, first: () => { st.q = 0; }, step: () => { st.q++; } }, 2: { tick: 1200, end: () => st.yr >= 2026, first: () => { st.yr = 2017; }, step: () => { st.yr++; } },
  3: { tick: 1000, end: () => !grown || st.y1 >= 2026, first: () => { st.y0 = st.y1 = 2016; grown = true; }, step: () => { st.y1++; } } };
/* by = the press that asked for it; the opening has none, and never moves the page under a finger that is scrolling it */
const FRAME = { 0: { card: '#b0>.card', draw: '#race', lean: 1 /* the line starts at the chart's foot */ }, 2: { card: '#b2>.card', lean: 0 }, 3: { card: '#b3>.card', lean: 0 } };
/* on a phone the lead above the chart gains and loses a line while the years go by: out of sight, it must not push the chart out of its place */
const steady = f => {
  const n = narrow() && $(FRAME[st.b].card), y = q => $(q).getBoundingClientRect(); if (!n || y('.head p').bottom > Math.max(0, y('nav').bottom)) return f();
  const at = n.getBoundingClientRect().top; f(); const by = n.getBoundingClientRect().top - at; if (by) scrollBy(0, by);
};
function play(by) {
  if (by) taken();
  if (timer || wait) { stop(); steady(render); return; }
  const r = RUN[st.b]; if (r.end()) r.first(); else { r.step(); /* held one step before the end: this was the last one */ if (st.b === 3 ? st.y1 >= 2026 : r.end()) { steady(render); if (by && narrow()) frame(FRAME[st.b], () => {}); return; } }
  // aria-busy: a screen reader is told the numbers once the years stop, not at every step
  st.run = true; $('#play').textContent = STOP; $('#play').classList.add('run'); $('.kpi').setAttribute('aria-busy', 'true');
  const run = () => { wait = null; timer = setInterval(() => { r.step(); if (st.b === 3 ? st.y1 >= 2026 : r.end()) stop(); steady(render); }, r.tick); };
  // on a phone the first step is drawn at once, then the chart is brought between the tabs and the dock, then the years go on
  if (by && narrow()) { steady(render); wait = frame(FRAME[st.b], run); } else { run(); steady(render); }
}
/* The first visit opens on the race drawing itself: it shows what the orange line did, and that the page moves.
   Once per visit; never with reduced motion; the first tap, click or key ends it. On a phone it waits, the whole decade drawn, until the
   chart has been scrolled into view, and is dropped if the reader has played or picked the years before that */
const INTRO = 'albaha-labour-intro';
const taken = () => { if (!unwatch) return; unwatch(); unwatch = null; try { sessionStorage.setItem(INTRO, 1); } catch { /* a private window may refuse: the button must still work */ } };
function intro() {
  const slim = narrow();
  try { if (sessionStorage.getItem(INTRO)) return; if (!slim || st.b) sessionStorage.setItem(INTRO, 1); } catch { return; }
  if (st.b || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if (slim) for (const by of ['click', 'keydown']) $('#race').addEventListener(by, () => taken(), { once: true }); // a year picked on the chart itself
  if (slim) unwatch = whenSeen('#race', .7, () => { if (st.lens !== 'g' || st.q < X.Q) return false; taken(); opening(); return true; });
  else opening();
}
function opening() {
  opened = true; play();
  const end = ev => { if (narrow() && ev.type === 'click' && !ev.target.closest('button,select,a,svg')) return; /* a touch on the text is not an order */ removeEventListener('click', end, true); removeEventListener('keydown', end, true); opened = false; if (timer && !ev.target.closest?.('#play')) { stop(); st.q = X.Q; render(); } };
  addEventListener('click', end, true); addEventListener('keydown', end, true);
}

export function initControls() {
  hooks.render = render;
  $('nav').append(...B.map((b, i) => { const n = el('button', '', b.n); n.setAttribute('aria-controls', 'b' + i); n.onclick = () => go(i); return n; }));
  $$('.board').forEach((s, i) => s.setAttribute('aria-label', B[i].n));
  const seg = (q, items, f) => $(q).append(...items.map(([v, l]) => { const b = el('button', '', l); b.dataset.v = v; b.onclick = () => f(v); return b; }));
  seg('.lens', Object.entries(LENS).map(([k, v]) => [k, v.n]), v => { stop(); set({ lens: v }); });
  seg('.sex', Object.entries(SEX).map(([k, v]) => [k, v.n]), v => set({ sex: v }));
  seg('.view', Object.entries(VIEW).map(([k, v]) => [k, v.n]), v => set({ view: v }));
  seg('.kind', KINDS, v => set({ k: v }));
  seg('.by', Object.entries(LADDER).map(([k, v]) => [k, v.n]), v => set({ by: v }));
  seg('.jobs', Object.entries(JOBS).map(([k, v]) => [k, v.n]), v => set({ jobs: v }));
  $('#topic').append(...[['', ALL_TOPICS], ...TP.map(t => [t, `${D.topics[t]} (${EV.filter(e => e.t === t).length})`])].map(([v, l]) => new Option(l, v))); $('#topic').onchange = ev => set({ t: ev.target.value });
  $('#list').onclick = () => open(desc(), F());
  $('#clear').onclick = () => { stop(); grown = false; set(st.b === 4 ? { aw: 0, am: 0, by: 'w' } : { y0: 2016, y1: 2026, t: '', k: 'all' });
    // the button is gone, or at rest, once pressed: the focus goes to what stands beside it
    $(st.b === 4 ? '#aw' : '#list').focus({ preventScroll: true }); };
  $('#play').onclick = play; dragYears();
  // arrows move between boards (in RTL, left is next); not while the dialog, a select or a slider has the keys
  addEventListener('keydown', ev => { if ($('#dlg').open || /SELECT|INPUT/.test(ev.target.tagName)) return; const d = { ArrowLeft: 1, ArrowRight: -1 }[ev.key]; if (d && B[st.b + d]) go(st.b + d); });
  // the stage's size changes with the frame: redraw the board on screen once a frame; on a phone only the width counts, but for board 1's chart, which a short window makes lower
  const lower = () => { const s = $('#race'), h = s.getBoundingClientRect().height; return narrow() && st.b === 0 && h > 0 && Math.abs(s.viewBox.baseVal.height - h) > 1; };
  let rs = 0, size = ''; const watch = new ResizeObserver(([{ contentRect: r }]) => { const now = narrow() ? 'w' + r.width : r.width + 'x' + r.height; if (now === size && !lower()) return; size = now; cancelAnimationFrame(rs); rs = requestAnimationFrame(() => narrow() === !!dock ? DRAW[st.b]() : render()); });
  // paper takes the laptop's stage, whatever the window: from the column, the charts are drawn for the stage while it prints, and for the column again after, with
  // the reader's place and focus. Only where the paper is as wide as the stage: in a frame of another page, or in a browser that keeps its own paper, it would be cut
  let back = null, y = 0; addEventListener('beforeprint', () => { y = scrollY; });
  const place = () => { const a = document.activeElement, s = a.closest('svg[id]'), all = () => [...s.querySelectorAll('[tabindex]')], i = s ? all().indexOf(a) : -1; return () => { (i >= 0 ? all()[i] : a.matches('.next') ? next : a)?.focus({ preventScroll: true }); scrollTo(0, y); }; };
  matchMedia('print').addEventListener('change', ev => {
    const root = document.documentElement;
    if (ev.matches && narrow() && root.clientWidth >= 1560) { back = place(); root.classList.add('fit'); window.__K = 1; render(); } else if (back && !ev.matches) { dispatchEvent(new Event('resize')); render(); back(); back = null; }
  });
  // the first draw waits for the fonts, so every measured label has its final width; #2 .. #5 opens that board
  const asked = () => Math.min(4, Math.max(0, (parseInt(location.hash.slice(1)) || 1) - 1));
  // a link to another board, pressed or pasted while the page is open, changes only the hash: nothing reloads. go() itself writes it silently
  addEventListener('hashchange', () => { if (asked() !== st.b) { if ($('#dlg').open) $('#dlg').close(); go(asked()); } });
  document.fonts.ready.then(() => go(asked())).then(() => { watch.observe($('.stage')); intro(); });
}
