/* board 2, the gap: Saudi unemployment in Al-Baha and the Kingdom, yearly averages, cut where the method changed */
import { D, X, YS } from '../core/data.js';
import { st } from '../core/state.js';
import { $, $$, el, R, S, T, box, narrow } from '../core/dom.js';
import { C } from '../core/palette.js';
import { BA, KSA } from '../core/stats.js';
import { p1, pp, ltr } from '../core/format.js';
import { hov, keys, tipHtml } from '../tooltip.js';
import { SEX, L4, EPQ, VIEW, PART } from '../../data/copy.js';

/* the spans estimated one way: a line never joins two of them. The Kingdom's rates were re-estimated on the census of 2022 from
   2021 on; the regional table holds the first-published rates until 2022 (its own total row says so) */
const SPAN = { k: [[2016, 2020], [2021, 2024], [2025, 2026]], a: [[2016, 2020], [2021, 2022], [2023, 2024], [2025, 2026]] }, CUT = [[2021, 'تحديث تقدير المملكة', 'تحديث المملكة'], [2023, 'ثم تقدير المناطق', 'ثم المناطق'], [2025, 'استبانة جديدة', 'استبانة جديدة']];
const yn = y => y === 2026 ? L4 : 'متوسط ' + y;
/* the quarters behind a year's point, in the tooltip: the reader sees how far they stand from their average */
const LAST = D.sq.length - 1, one = (i, j) => i === KSA ? D.uk[st.sex][j] : D.u[st.sex][BA][j];
/* the year's highest quarter, or quarters, by name: 2016 starts from its second */
const NTH = ['الأول', 'الثاني', 'الثالث', 'الرابع'], highest = js => { const mx = Math.max(...js.map(j => one(BA, j))); return PART.top(js.filter(j => one(BA, j) === mx).map(j => NTH[D.sq[j].at(-1) - 1])); };
const parts = y => y < 2026 ? `. أرباع الباحة: ${X.at(D.sq, y).map(j => ltr(p1(one(BA, j)))).join('، ')}${highest(X.at(D.sq, y))}` : `. ${[LAST - 1, LAST].map((j, i) => `${['الربع الأول', 'والربع الثاني'][i]} 2026: ${ltr(p1(one(BA, j)))}، والمملكة ${ltr(p1(one(KSA, j)))}`).join('. ')}`;
export const both = y => { const a = X.rate('u', st.sex, BA, y), k = X.rate('u', st.sex, KSA, y); return { a, k, d: a - k }; };

function chart() {
  const s = $('#gap'), [w, h] = box(s), slim = narrow(), f = slim ? 13 : R(), pr = 2.7 * f, cw = (w - pr) / 11, x = y => w - pr - cw * (y - 2016 + .5), top = 3.4 * f, bot = h - 2 * f;
  const qv = D.sq.map((q, j) => [q, D.u[st.sex][BA][j]]), mx = Math.ceil(Math.max(...qv.map(a => a[1])) / 5) * 5, Y = v => bot - (bot - top) * v / mx, step = mx > 30 ? 10 : mx > 12 ? 5 : 2.5;
  for (let v = 0; v <= mx; v += step) { S(s, 'line', { x1: 0, x2: w - pr, y1: Y(v), y2: Y(v), stroke: v ? C.line : C.b40 }); T(s, w - pr + .5 * f, Y(v), v + '%', { at: 'right', c: 'var(--mut)' }); }
  const cv = X.at(D.sq, 2020); S(s, 'rect', { x: x(2020) - cw / 2, y: top - 1.2 * f, width: cw, height: bot - top + 1.2 * f, fill: C.b20, 'fill-opacity': .35 }); T(s, x(2020), top - .5 * f, slim ? 'الجائحة' : 'سنة الجائحة', { c: 'var(--mut)', s: slim ? 12 : 0 });
  CUT.forEach(([y, a, b], i) => { const c = x(y) + cw / 2, low = slim && i === 1 ? 1.1 * f : 0; S(s, 'line', { x1: c, x2: c, y1: 1.5 * f + low, y2: bot, stroke: C.b60, 'stroke-dasharray': '3 4' }); T(s, c, .7 * f + low, slim ? b : a, { c: 'var(--mut)', s: slim ? 12 : 0 }); });
  // every quarter of Al-Baha as a faint dot, placed inside its year; the last point stands over all four of its quarters
  [...qv.filter(([q]) => q < '2026').map(([q, v]) => [+q.slice(0, 4), +q.slice(-1), v]), ...qv.slice(-4).map(([, v], i) => [2026, i + 1, v])].forEach(([y, k, v]) => { S(s, 'circle', { cx: x(y) - cw * (k - 2.5) * .2, cy: Y(v), r: slim ? 2 : 3, fill: C.or, 'fill-opacity': .3, 'pointer-events': 'none' }); });
  // the last two quarters: one under the four-quarter average, one over it. Their rings are drawn last, over the lines and points
  const ring = slim ? 4 : 6, last2 = [LAST - 1, LAST].map((j, i) => [x(2026) - cw * (i + .5) * .2, Y(one(BA, j))]);
  YS.forEach(y => { const { a, k, d } = both(y); S(s, 'line', { x1: x(y), x2: x(y), y1: Y(a), y2: Y(k), stroke: d > 0 ? C.o20 : C.t40, 'stroke-width': slim ? 7 : 12 }); });
  [['k', C.navy, 2.5], ['a', C.or, 3.5]].forEach(([k, c, sw]) => SPAN[k].forEach(([a, b]) => { const ys = YS.filter(y => y >= a && y <= b); S(s, 'path', { d: 'M' + ys.map(y => x(y) + ' ' + Y(both(y)[k])).join('L'), fill: 'none', stroke: c, 'stroke-width': sw, 'stroke-linejoin': 'round' }); }));
  // the Kingdom's last label gives way to a ring it would cover
  const clear = v => last2.reduce((t, [cx, cy]) => Math.abs(cx - x(2026)) < ring + 1.1 * f && Math.abs(t - cy) < ring + .8 * f ? cy + ring + .8 * f : t, v);
  YS.forEach(y => { const { a, k, d } = both(y), g = S(s, 'g', {}), up = d >= 0 ? -1 : 1, fs = slim ? 12 : 0, dig = v => slim ? String(Math.round(v)) : p1(v).replace('%', '');
    S(g, 'circle', { cx: x(y), cy: Y(k), r: slim ? 4 : 5.5, fill: C.navy, stroke: C.white, 'stroke-width': 1.5 }); S(g, 'circle', { cx: x(y), cy: Y(a), r: slim ? 5 : 7.5, fill: C.or, stroke: C.white, 'stroke-width': 1.5 });
    T(g, x(y), Y(a) + up * 1.35 * f, dig(a), { w: 800, s: slim ? 13 : 1.15 * f, halo: C.soft }); T(g, x(y), y === 2026 ? clear(Y(k) - up * 1.25 * f) : Y(k) - up * 1.25 * f, dig(k), { c: 'var(--mut)', s: fs, halo: C.soft });
    T(g, x(y), h - .7 * f, slim ? String(y).slice(2) : String(y), { w: 600, s: fs });
    const hit = S(g, 'rect', { x: x(y) - cw / 2, y: top - f, width: cw, height: h - top + f, fill: 'transparent' }), t = `الباحة ${ltr(p1(a))}، والمملكة ${ltr(p1(k))}، والفارق ${ltr(pp(d))}${parts(y)}`; hov(hit, tipHtml(yn(y), t)); keys(hit, yn(y) + '، ' + t); });
  last2.forEach(([cx, cy]) => { S(s, 'circle', { class: 'dot', cx, cy, r: slim ? 1.6 : 2.4, fill: C.or, 'pointer-events': 'none' }); S(s, 'circle', { class: 'ring', cx, cy, r: ring, fill: 'none', stroke: C.or, 'stroke-width': 1.5, 'pointer-events': 'none' }); });
}

function diff() {
  const s = $('#diff'), [w, h] = box(s), slim = narrow(), f = slim ? 13 : R(), cw = w / 11, x = y => w - cw * (y - 2016 + .5), v = YS.map(y => both(y).d), hi = Math.max(...v, 1), lo = Math.min(...v, 0), top = 1.5 * f, bot = h - 1.6 * f - (lo < 0 ? 1.2 * f : 0), Y = d => top + (bot - top) * (hi - d) / (hi - lo);
  YS.forEach((y, i) => { const d = v[i], c = d > 0 ? C.or : C.teal, last = y === 2026; S(s, 'rect', { x: x(y) - cw * .33, width: cw * .66, y: Math.min(Y(d), Y(0)), height: Math.max(2, Math.abs(Y(d) - Y(0))), fill: c, 'fill-opacity': last || d < 0 ? 1 : .55, rx: 2 }); T(s, x(y), Y(d) + (d > 0 ? -.75 : .85) * f, pp(d), { w: last ? 800 : 600, s: slim ? 12 : last ? 1.1 * f : .86 * f }); T(s, x(y), h - .6 * f, slim || cw < 2.6 * f ? String(y).slice(2) : String(y), { c: 'var(--mut)', s: slim ? 12 : .82 * f }); });
  S(s, 'line', { x1: 0, x2: w, y1: Y(0), y2: Y(0), stroke: C.navy, 'stroke-width': 1.5 });
}

/* the same card's other view: participation in Al-Baha and the Kingdom, cut where the lines of unemployment are cut */
const rate = (i, y) => X.rate('p', st.sex, i, y);
function part() {
  const s = $('#diff'), [w, h] = box(s), slim = narrow(), f = slim ? 13 : R(), fs = slim ? 12 : .86 * f, cw = w / 11, x = y => w - cw * (y - 2016 + .5), v = Object.fromEntries(YS.map(y => [y, { a: rate(BA, y), k: rate(KSA, y) }])), vs = YS.flatMap(y => [v[y].a, v[y].k]), hi = Math.max(...vs), lo = Math.min(...vs), top = 1.7 * f, bot = h - 3.1 * f, Y = n => bot - (bot - top) * (n - lo) / (hi - lo);
  CUT.forEach(([y]) => { const c = x(y) + cw / 2; S(s, 'line', { class: 'cut', x1: c, x2: c, y1: 0, y2: h - 1.5 * f, stroke: C.b60, 'stroke-dasharray': '3 4' }); });
  [['k', C.navy, 2], ['a', C.or, 3]].forEach(([k, c, sw]) => SPAN[k].forEach(([a, b]) => { S(s, 'path', { class: k, d: 'M' + YS.filter(y => y >= a && y <= b).map(y => x(y) + ' ' + Y(v[y][k])).join('L'), fill: 'none', stroke: c, 'stroke-width': sw, 'stroke-linejoin': 'round' }); }));
  YS.forEach(y => { const { a, k } = v[y], up = a >= k ? -1 : 1, last = y === 2026, js = last ? D.sq.map((_, j) => j).slice(-4) : X.at(D.sq, y), q = js.map(j => D.p[st.sex][BA][j]).filter(n => n !== null), dig = n => p1(n).replace('%', '');
    [[k, C.navy, 3.5], [a, C.or, 4.5]].forEach(([n, c, r]) => S(s, 'circle', { cx: x(y), cy: Y(n), r: slim ? r - 1 : r, fill: c }));
    T(s, x(y), Y(a) + up * f, dig(a), { w: 800, s: slim ? 12 : .95 * f, halo: C.soft }); T(s, x(y), Y(k) - up * f, dig(k), { c: 'var(--mut)', s: fs, halo: C.soft }); T(s, x(y), h - .6 * f, slim || cw < 2.6 * f ? String(y).slice(2) : String(y), { c: 'var(--mut)', s: slim ? 12 : .82 * f });
    const hit = S(s, 'rect', { x: x(y) - cw / 2, y: 0, width: cw, height: h, fill: 'transparent' }), n = yn(y) + (q.length < js.length ? PART.half : ''), t = PART.y({ a: ltr(p1(a)), k: ltr(p1(k)), last, q: q.map(n => ltr(p1(n))) }); hov(hit, tipHtml(n, t)); keys(hit, n + '، ' + t); });
}

export function gap() {
  $('#gh').textContent = 'معدل بطالة ' + SEX[st.sex].of + ': متوسط كل سنة، و2026 آخر أربعة أرباع';
  const V = VIEW[st.view]; $('#dh').textContent = V.h(SEX[st.sex].of); $('#dn').textContent = V.p; $('#dk').style.display = st.view === 'p' ? '' : 'none'; $('#diff').setAttribute('aria-label', V.a);
  const cell = (c, t) => el('div', c, t);
  $('#pr').replaceChildren(cell('', ''), ...[2019, 2022, 2026].map(y => cell('hd', y === 2026 ? 'آخر 4 أرباع' : String(y))), cell('lb', 'المشاركة في الباحة'), ...[2019, 2022, 2026].map(y => cell('v o', ltr(p1(rate(BA, y))))), cell('lb', 'المشاركة في المملكة'), ...[2019, 2022, 2026].map(y => cell('v', ltr(p1(rate(KSA, y))))));
  // employed out of all Saudis: the same quarter for both, then the latest
  $('#ep').replaceChildren(cell('hd', SEX[st.sex].emp), ...EPQ.map(([, n]) => cell('hd', n)), cell('lb', 'الباحة'), ...EPQ.map(([q]) => cell('v o', ltr(p1(X.emp(st.sex, BA, q))))), cell('lb', 'المملكة'), ...EPQ.map(([q]) => cell('v', ltr(p1(X.emp(st.sex, KSA, q))))));
  // each quarter's place, on Al-Baha's own number
  EPQ.forEach(([q, n], j) => { const c = $$('#ep .v.o')[j], e = i => X.emp(st.sex, i, q), t = PART.ep({ n: SEX[st.sex].emp, a: ltr(p1(e(BA))), k: ltr(p1(e(KSA))), r: X.rank(e) }); hov(c, tipHtml(n, t)); keys(c, n + '، ' + t); });
  $('#pn').innerHTML = 'المشاركة نسبة من يعمل أو يبحث عن عمل. وقد تنخفض البطالة لأن الباحثين قلّوا، لا لأن العاملين زادوا، ولهذا تُقرأ النسب معاً: رفع المشاركة هو الخطوة التالية.';
  // the charts last: they take the size that the words beside them leave
  chart(); (st.view === 'p' ? part : diff)();
}
