/* board 1, the leap: women's share among Saudis in 13 regions, quarter by quarter; the counts behind it; the stations */
import { D, X, YR } from '../core/data.js';
import { st, set } from '../core/state.js';
import { $, el, R, S, T, box, narrow, spread } from '../core/dom.js';
import { C } from '../core/palette.js';
import { BA, KSA } from '../core/stats.js';
import { p1, r1, nf, ltr, ORD } from '../core/format.js';
import { hov, act, keys, tipHtml } from '../tooltip.js';
import { priv, sg } from './private.js';
import { LENS, ODD, HELD, MW } from '../../data/copy.js';

const N = X.Q + 1, qn = j => { const [y, q] = D.aq[j].split('-Q'); return `الربع ${['', 'الأول', 'الثاني', 'الثالث', 'الرابع'][q]} ${y}`; };
export const quarter = qn;
const line = p => 'M' + p.map(a => a.join(' ')).join('L');

function lines() {
  const s = $('#race'), [w, h] = box(s), slim = narrow(), f = slim ? 13 : R(), k = st.lens, pr = 2.9 * f, pl = (slim ? 7.4 : 10) * f, top = 1.6 * f, bot = h - 2 * f;
  const all = X.P.flatMap(i => D.aq.map((_, j) => X.share(k, i, j))), lo = Math.floor(Math.min(...all) / 5) * 5, hi = Math.ceil(Math.max(...all) / 5) * 5;
  const x = j => w - pr - (w - pr - pl) * j / (N - 1), y = v => bot - (bot - top) * (v - lo) / (hi - lo), step = hi - lo > 25 ? 10 : 5;
  const a = X.at(D.aq, 2020), dx = x(0) - x(1);
  S(s, 'rect', { x: x(a.at(-1)) - dx / 2, y: top - f, width: 4 * dx, height: bot - top + f, fill: C.white, 'fill-opacity': .07 });
  T(s, (x(a[0]) + x(a.at(-1))) / 2, top - .3 * f, slim ? 'الجائحة' : 'سنة الجائحة', { c: C.b20, s: slim ? 12 : 0 });
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) { S(s, 'line', { x1: pl, x2: w - pr, y1: y(v), y2: y(v), stroke: C.navy3 }); T(s, w - pr + .5 * f, y(v), v + '%', { at: 'right', c: C.b20 }); }
  // where the source splits the regions inconsistently: a bracket under the plot, and the two regions' lines broken (the civil service is not touched)
  const slip = k === 'c' ? [] : D.odd.q.map(q => D.aq.indexOf(q)).filter(j => j <= st.q), far = slip.at(-1);
  if (slip.length > 1) { const s = S($('#race'), 'g', { class: 'slip' }); S(s, 'path', { d: `M${x(slip[0])} ${bot - 5}V${bot}H${x(far)}V${bot - 5}`, fill: 'none', stroke: C.b60 }); if (far - slip[0] > 8) T(s, (x(slip[0]) + x(far)) / 2, bot - .9 * f, slim ? ODD.slim : ODD.label, { c: C.b20, s: slim ? 12 : 0, halo: C.navy2 }); }
  YR.forEach(yr => { const q = X.at(D.aq, yr), on = q.includes(st.q), x0 = x(q[0]) + dx / 2, x1 = x(q.at(-1)) - dx / 2, g = S(s, 'g', {}); T(g, (x0 + x1) / 2, h - .7 * f, slim ? String(yr).slice(2) : String(yr), { w: on ? 800 : 400, c: on ? C.white : C.b20 });
    const hit = S(g, 'rect', { x: x1, y: top, width: x0 - x1, height: h - top, fill: 'transparent' }), e = X.lastQ(yr); act(hit, 'سنة ' + yr, () => set({ q: e, run: false })); /* while the years play the column is redrawn under the mouse before its button is released */ hit.addEventListener('pointerdown', ev => { if (st.run && ev.pointerType === 'mouse') set({ q: e, run: false }); }); hov(hit, tipHtml(qn(e), `الباحة ${ltr(p1(X.share(k, BA, e)))}، والمملكة ${ltr(p1(X.share(k, KSA, e)))}، والمرتبة ${X.rank(i => X.share(k, i, e))} من 13${k !== 'c' && D.odd.r.some(i => X.oddYear(i, yr)) ? ODD.tip : ''}`)); });
  const path = i => D.aq.slice(0, st.q + 1).map((_, j) => [x(j), y(X.share(k, i, j))]), put = (i, o) => S(s, 'path', { d: line(path(i)), fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'pointer-events': 'none', ...o });
  // a step is broken when either of its ends is an odd quarter
  const run = (i, broken) => { const p = path(i); let d = ''; for (let j = 1, on = false; j < p.length; j++) { const o = X.odd(i, j) || X.odd(i, j - 1); if (o === broken) { d += on ? 'L' + p[j].join(' ') : 'M' + p[j - 1].join(' ') + 'L' + p[j].join(' '); on = true; } else on = false; } return d; };
  X.P.filter(i => i !== BA).forEach(i => { if (k === 'c' || !D.odd.r.includes(i)) return put(i, { stroke: C.b60, 'stroke-width': 1.4, 'stroke-opacity': .8 }); [[false, {}], [true, { 'stroke-dasharray': '2 5', class: 'odd' }]].forEach(([b, o]) => { const d = run(i, b); if (d) S(s, 'path', { d, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'pointer-events': 'none', stroke: C.b60, 'stroke-width': 1.4, 'stroke-opacity': b ? .6 : .8, ...o }); }); });
  put(KSA, { stroke: C.white, 'stroke-width': 2.2, 'stroke-dasharray': '6 5' }); put(BA, { stroke: C.or, 'stroke-width': 4.5 });
  // the names ride at the lines' heads
  const hx = x(st.q), order = [...X.P].sort((p, q) => X.share(k, q, st.q) - X.share(k, p, st.q)), items = [...order.map((i, r) => ({ i, r: r + 1 })), { i: KSA }].filter(d => !slim || d.i === BA || d.i === KSA || d.r === 1 || d.r === 13).map(d => ({ ...d, v: X.share(k, d.i, st.q), y: y(X.share(k, d.i, st.q)) }));
  spread(items, 1.2 * f, top, bot).forEach(d => { const me = d.i === BA, ks = d.i === KSA, c = me ? C.or : ks ? C.white : C.b40;
    S(s, 'line', { x1: hx - 3, y1: d.y, x2: hx - .9 * f, y2: d.ly, stroke: c, 'stroke-opacity': .7 }); if (me) S(s, 'circle', { cx: hx, cy: d.y, r: 6, fill: C.or, stroke: C.navy2, 'stroke-width': 2 });
    const name = ks ? 'المملكة' : D.reg[d.i].replace('المنطقة ', ''), g = S(s, 'g', {}); T(g, hx - 1.2 * f, d.ly, ks ? name : `${d.r}. ${name}`, { at: 'left', s: me ? (slim ? 15 : 1.25 * f) : slim ? 12 : .86 * f, w: me ? 800 : ks ? 600 : 400, c, halo: C.navy2 }); hov(g, tipHtml(name, `${ltr(p1(d.v))} في ${qn(st.q)}${k !== 'c' && X.odd(d.i, st.q) ? ODD.tip : ''}`)); });
}

/* what each register's counts came to at the last quarter */
const all = (k, q) => X.n(k, 'f', BA, q) + X.n(k, 'm', BA, q);
const CAME = {
  g: () => { const n = (s, q) => X.n('g', s, BA, q), t = X.peak(q => n('f', q)), Q = X.Q; return MW.g({ q: qn(t), f0: nf(n('f', t)), f1: nf(n('f', Q)), df: ltr(sg(n('f', Q) - n('f', t))), m0: nf(n('m', t)), m1: nf(n('m', Q)), dm: ltr(sg(n('m', Q) - n('m', t))), s: ltr(p1(X.share('g', BA, Q))) }); },
  c: () => { const a = all('c', X.Q - 1), b = all('c', X.Q); return MW.c({ d: nf(a - b), a: nf(a), b: nf(b), n: nf(D.term.n), early: nf(D.term.early) }); },
  t: () => { const t = X.peak(q => all('t', q)); return MW.t({ q: qn(t), a: nf(all('t', t)), b: nf(all('t', X.Q)) }); },
};
function counts() {
  const s = $('#mw'), [w, h] = box(s), slim = narrow(), f = slim ? 13 : R(), k = st.lens, pr = 3.4 * f, pl = 3.4 * f, top = 1.3 * f, bot = h - 1.5 * f, v = (x, j) => X.n(k, x, BA, j);
  const mx = Math.max(...D.aq.flatMap((_, j) => [v('f', j), v('m', j)])), x = j => w - pr - (w - pr - pl) * j / (N - 1), y = n => bot - (bot - top) * n / mx;
  S(s, 'line', { x1: pl, x2: w - pr, y1: bot, y2: bot, stroke: C.b60 });
  [['m', C.t40, 2.5], ['f', C.or, 4]].forEach(([sx, c, sw]) => {
    S(s, 'path', { d: line(D.aq.slice(0, st.q + 1).map((_, j) => [x(j), y(v(sx, j))])), fill: 'none', stroke: c, 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  });
  [[0, 'right', pr], [st.q, 'left', pl]].forEach(([j, at], n) => { if (n && st.q < 6) return; const it = spread(['f', 'm'].map(sx => ({ sx, y: y(v(sx, j)) })), 1.2 * f, top, bot); it.forEach(d => T(s, x(j) + (n ? -1 : 1) * .5 * f, d.ly, nf(v(d.sx, j)), { at, w: 800, c: d.sx === 'f' ? C.or : C.t40 })); });
  [0, st.q].forEach((j, n) => { if (!n || j > 8) T(s, x(j), h - .5 * f, D.aq[j].slice(0, 4), { c: C.b20 }); });
  // one target over the whole drawing. Nothing of 2026 is said on a chart that has been drawn to an earlier quarter
  const hit = S(s, 'rect', { x: 0, y: 0, width: w, height: h, fill: 'transparent' }), t = MW.n({ f: nf(v('f', st.q)), m: nf(v('m', st.q)) }) + (st.q === X.Q ? ' ' + CAME[k]() : ''); hov(hit, tipHtml(qn(st.q), t)); keys(hit, qn(st.q) + '، ' + t);
}

/* the note under the counts, for the quarter on screen: the share had the men stayed as many as in early 2017 */
function note(k, q) {
  if (!q) return HELD.start(qn(0));
  const { v, rank, turns } = X.held(k, q), place = r => r === 13 ? HELD.last : ORD[r], now = q === X.Q, s = i => X.share(k, i, q);
  return HELD[now ? 'now' : 'past']({ q: qn(q), a: ltr(now ? Math.round(v) + '%' : p1(v)), b: ltr(p1(s(BA))), over: v >= s(KSA), at: place(rank), was: place(X.rank(s)), turns: turns.map(i => D.reg[i]) });
}

const STA = [['2017-Q1', 'مطلع 2017'], ['2019-Q4', 'نهاية 2019'], ['2020-Q4', 'نهاية 2020'], ['2025-Q4', 'نهاية 2025'], ['2026-Q2', 'منتصف 2026']];
function stations() {
  const k = st.lens, js = STA.map(([q]) => D.aq.indexOf(q)), cell = (c, t) => el('div', c, t), row = (n, f, c = '') => [cell('lb', n), ...js.map(j => cell('v ' + c + (j > st.q ? ' off' : ''), ltr(f(j))))];
  $('#sta').replaceChildren(cell('', ''), ...STA.map(([, n]) => cell('hd', n)), ...row('عدد السعوديات', j => nf(X.n(k, 'f', BA, j))), ...row('حصتهن', j => p1(X.share(k, BA, j)), 'o'), ...row('متوسط المملكة', j => p1(X.share(k, KSA, j))), ...row('المرتبة من 13', j => String(X.rank(i => X.share(k, i, j))), 'o'));
}

export function race() {
  $('#b0').classList.toggle('p', st.lens === 'p'); if (st.lens === 'p') return priv();
  const k = st.lens, a = D.aq.indexOf('2019-Q4'), b = D.aq.indexOf('2020-Q4'), up = i => 100 * (X.n(k, 'f', i, b) / X.n(k, 'f', i, a) - 1), since = i => 100 * (X.n(k, 'f', i, X.Q) / X.n(k, 'f', i, 0) - 1), s = i => X.share(k, i, X.Q);
  // both sexes' total since early 2017
  const sum = (i, q) => X.n(k, 'f', i, q) + X.n(k, 'm', i, q), ch = i => 100 * (sum(i, X.Q) / sum(i, 0) - 1), fell = X.P.filter(i => ch(i) < 0);
  $('#rh').textContent = 'حصة النساء من السعوديين: ' + LENS[k].n;
  stations();
  $('#mn').innerHTML = note(k, st.q);
  $('#say').innerHTML = k === 'g' ? `<b>في سنة الجائحة</b> زاد عدد المشتركات ${ltr(r1(up(BA)) + '%')}، وفي المملكة ${ltr(r1(up(KSA)) + '%')}. <b>ومنذ مطلع 2017</b> زاد ${ltr(Math.round(since(BA)) + '%')}، وفي المملكة ${ltr(Math.round(since(KSA)) + '%')}. <b>وفي القطاع الخاص وحده</b>، بعدّ الوزارة في منتصف 2026، حصتهن ${ltr(p1(D.priv.w))}، وفي المملكة ${ltr(p1(D.priv.wk))}.`
    : k === 'c' ? `الثابت هنا هو الترتيب: <b>الباحة في المرتبة الثانية بعد عسير</b> في كل ربع من ${N} ربعاً، وارتفعت الحصة من ${ltr(p1(X.share(k, BA, 0)))} إلى ${ltr(p1(s(BA)))}.`
    : `زاد عدد السعوديات المسجلات ${ltr(nf(X.n('t', 'f', BA, X.Q) - X.n('t', 'f', BA, 0)))} منذ مطلع 2017، ونقص الرجال ${ltr(nf(X.n('t', 'm', BA, 0) - X.n('t', 'm', BA, X.Q)))}، فنقص مجموع السعوديين المسجلين ${ltr(p1(-ch(BA)))}، وزاد في المملكة ${ltr(p1(ch(KSA)))}${fell.length === 1 ? ': الباحة وحدها بين المناطق نقص مجموعها' : ''}. <b>عودة الرجال هي الجبل التالي.</b>`;
  // the charts last: they take the size that the words beside them leave
  lines(); counts();
}
