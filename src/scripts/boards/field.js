/* board 4, a decade of work: the region's labour events by kind and date, under the national decisions of the same years */
import { D, YS, TP, EV } from '../core/data.js';
import { BA } from '../core/stats.js';
import { st, F, set } from '../core/state.js';
import { $, el, R, S, T, box, narrow } from '../core/dom.js';
import { C } from '../core/palette.js';
import { cnt, day, bd, ltr, nf, p1, r1 } from '../core/format.js';
import { hov, act, keys, tipHtml, finger } from '../tooltip.js';
import { open } from '../evidence.js';
import { FIG, CTX, GOV, NEAREST } from '../../data/copy.js';

const T0 = Date.UTC(2016, 0, 1), T1 = Date.UTC(2027, 0, 1), when = iso => (Date.parse(iso + 'T00:00:00Z') - T0) / (T1 - T0);

/* where a figure may stand: over its dot, under it, beside it, then a step further out */
const NEAR = [[0, -1], [0, 1], [-1, 0], [1, 0], [-.8, -1], [.8, -1], [-.8, 1], [.8, 1], [0, -1.7], [0, 1.7], [-.8, -1.7], [.8, -1.7], [-.8, 1.7], [.8, 1.7], [-1.6, 0], [1.6, 0], [-1.6, -1], [1.6, -1], [-1.6, 1], [1.6, 1]];

/* a finger covers several dots, and Safari may give its tap to a neighbour, or to none: in the phone view a touch on a dot, or beside one, opens
   every event within its reach, the nearest first. The rows' labels and the numbers of the national decisions keep their own touch; a decision's dotted line, which
   runs through the dots, keeps it where no dot is in reach */
const REACH = 22; let shownDots = [];
function touched(ev) {
  const at = finger(); if (!narrow() || !at) return; const hit = ev.target.closest('.hit'); if (hit && hit.tagName !== 'circle' && ev.target.tagName !== 'path') return;
  const b = $('#field').getBoundingClientRect(), far = ([x, y]) => Math.hypot(b.left + x - at[0], b.top + y - at[1]), near = shownDots.filter(d => far(d) <= REACH).sort((p, q) => far(p) - far(q)), es = near.map(d => d[2]);
  // a dot pressed by other means, a screen reader's, long after a touch elsewhere: it opens as itself
  if (!es.length || hit?.tagName === 'circle' && !near.some(d => d[3] === hit)) return;
  ev.stopPropagation(); open(es.length > 1 ? NEAREST : D.topics[es[0].t], es, undefined, true);
}

export function field() {
  // the words first: the chart takes the size they leave
  if (!$('#fig').childElementCount) {
    const ev = new Map(EV.map(e => [e.i, e]));
    $('#fig').append(...FIG.map(a => { const li = el('li'), b = el('button', '', `<b dir="ltr">${a.b}</b><span>${a.t}</span>`); act(b, a.b + ' ' + a.t, () => open(a.t, a.ids.map(i => ev.get(i)))); li.append(b); return li; }));
    $('#nat').append(...D.nat.map((e, i) => { const li = el('li'), b = el('button', '', `<i>${i + 1}</i><span>${bd(e.e)}</span><small>${e.y}</small>`); act(b, `${i + 1}. ${e.e} ${e.y}`, () => open('قرار وطني', [e])); li.append(b); return li; }));
    context(); $('#field').addEventListener('click', touched, true);
  }
  const s = $('#field'), [w, h] = box(s), slim = narrow(), f = slim ? 13 : R(), side = slim ? .6 * f : 8.6 * f, top = 3.6 * f, bot = h - 1.8 * f, lh = (bot - top) / TP.length, x = iso => w - side - (w - side - .6 * f) * when(iso), es = F(), on = new Set(es.map(e => e.i)), /* five dots of one week stand one over another inside a row */ r = slim ? 5 : Math.min(6.5, lh / 11.5);
  YS.forEach(y => { const a = x(y + '-01-01'), b = y === 2026 ? .6 * f : x(y + 1 + '-01-01'), out = y < st.y0 || y > st.y1; S(s, 'rect', { x: b, y: top, width: a - b, height: bot - top, fill: y % 2 ? C.soft : C.white }); T(s, (a + b) / 2, h - .7 * f, slim ? String(y).slice(2) : String(y), { w: 600, c: out ? C.b40 : 'var(--ink)', s: slim ? 12 : 0 }); });
  // the national line and its numbers, spread where they crowd
  S(s, 'line', { x1: .6 * f, x2: w - side, y1: 1.2 * f, y2: 1.2 * f, stroke: C.navy, 'stroke-width': 2 });
  if (!slim) T(s, w - .2 * f, 1.2 * f, 'قرارات وطنية', { at: 'left', w: 600, s: f });
  let px = Infinity; D.nat.forEach((e, i) => { const X0 = x(e.iso), cx = Math.min(X0, px - 1.65 * f), g = S(s, 'g', {}); px = cx; S(g, 'path', { d: `M${cx} ${1.2 * f}L${X0} ${top - .4 * f}V${bot}`, stroke: C.b40, 'stroke-dasharray': '2 4', fill: 'none' }); S(g, 'circle', { cx, cy: 1.2 * f, r: .8 * f, fill: C.navy }); T(g, cx, 1.2 * f, String(i + 1), { c: C.white, w: 600, s: slim ? 12 : .85 * f }); act(g, `${i + 1}. ${e.e}`, () => open('قرار وطني', [e])); hov(g, tipHtml(day(e.iso), bd(e.e))); });
  shownDots = [];
  TP.forEach((t, k) => {
    const y0 = top + lh * k, cy = y0 + lh * (slim ? .62 : .54), v = EV.filter(e => e.t === t), shown = v.filter(e => on.has(e.i)), off = st.t && st.t !== t;
    S(s, 'line', { x1: 0, x2: w, y1: y0, y2: y0, stroke: C.b20 });
    const g = S(s, 'g', off ? { class: 'off' } : {}), words = D.topics[t].split(' '), two = !slim && words.length > 2, ls = two ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : [D.topics[t]];
    if (slim) T(g, w - .3 * f, y0 + .85 * f, `${D.topics[t]}: ${cnt(shown.length)}`, { at: 'left', w: 600, s: f, halo: C.white });
    else { ls.forEach((a, i) => T(g, w - .2 * f, cy + (i - ls.length / 2) * 1.25 * f, a, { at: 'left', w: 600, s: f })); T(g, w - .2 * f, cy + (ls.length / 2) * 1.25 * f, cnt(shown.length), { at: 'left', c: 'var(--mut)' }); }
    act(S(g, 'rect', { x: slim ? w * .4 : w - side + 4, y: y0 + 2, width: slim ? w * .6 : side - 4, height: slim ? 1.7 * f : lh - 4, fill: 'transparent' }), D.topics[t] + ' ' + cnt(shown.length), () => set({ t: st.t === t ? '' : t }));
    // dots: where two would touch, the later one steps up, then down
    const put = [], lab = []; v.forEach(e => { const ex = x(e.iso); let ey = cy; for (const o of [0, -1, 1, -2, 2, -3, 3, -4]) { ey = cy + o * 2.1 * r; if (!put.some(p => Math.hypot(p[0] - ex, p[1] - ey) < 2.05 * r)) break; } put.push([ex, ey, e]); });
    put.forEach(([ex, ey, e]) => { const live = on.has(e.i), c = S(s, 'circle', { cx: ex, cy: ey, r, fill: e.n ? C.or : C.navy, stroke: C.white, 'stroke-width': 1.5 }); if (!live) { c.setAttribute('class', 'dim'); return; } shownDots.push([ex, ey, e, c]); act(c, `${e.e}، ${day(e.iso)}`, () => open(D.topics[t], [e])); hov(c, tipHtml(day(e.iso) + (e.v ? ' · ' + e.v.join('، ') : ''), bd(e.e))); if (st.run && e.y === st.y1) c.classList.add('pop'); if (e.n) lab.push([ex, ey, e]); });
    // the figures: above the dot, or below it, wherever nothing is in the way
    const boxes = put.map(p => [p[0] - r, p[1] - r, p[0] + r, p[1] + r]), fs = slim ? 12 : .95 * f; lab.forEach(([ex, ey, e]) => { const word = e.n[2] ? e.n[0] + ' ' + e.n[2] : e.n[0], tw = word.length * fs * .56 + 4; for (const [dx, dy] of NEAR) { const lx = ex + dx * (r + tw / 2 + 2), ly = ey + dy * (r + .65 * fs), b = [lx - tw / 2, ly - .55 * fs, lx + tw / 2, ly + .55 * fs]; if (b[0] < 0 || b[2] > w - (slim ? 0 : side) + f || /* the letters are shorter than their box: it may cross the row's hairline by a little */ b[1] < y0 + (slim ? 1.6 * f : -3) || b[3] > y0 + lh + (slim ? -1 : 3) || boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) continue; boxes.push(b); T(s, lx, ly, word, { w: 800, s: fs, halo: C.white, st: ';pointer-events:none' }); break; } });
  });
  if (st.run || (st.y0 === 2016 && st.y1 < 2026)) T(s, 1.2 * f, top + 1.1 * f, 'حتى ' + st.y1, { at: 'right', w: 800, s: 1.6 * f, halo: C.white });
}

/* under the chart: what the events do not count (labour cases, the non-profit sector, the beneficiaries empowered) and the governorates they name, or do not */
function context() {
  const L = D.law, per = (n, w) => (1e4 * n / w).toFixed(1), B = D.ss, of = (n, w) => ltr(r1(100 * n / w));
  $('#ctx').append(el('p', '', CTX.law({ n: nf(L.cases), a: ltr(per(L.cases, D.priv.n)), k: ltr(per(L.casesk, D.priv.nk)) })), el('p', '', CTX.npo({ n: nf(D.npo) })), el('p', 'ss', CTX.ss({ n: nf(B.n), y: B.y, by: B.by, a: of(B.n, B.base), k: of(B.nk, B.basek) })));
  const v = [...new Set(EV.flatMap(e => e.v || []))].map(g => [g, EV.filter(e => e.v?.includes(g))]).sort((a, b) => b[1].length - a[1].length), d = el('div', 'gov', `<span class="t">${GOV.named}</span>`);
  d.append(...v.map(([g, es]) => { const b = el('button', '', `${g} <b>${es.length}</b>`); act(b, `${g}: ${cnt(es.length)}`, () => open('محافظة ' + g, es, a => a.v?.includes(g))); return b; }));
  // the rest of the ten: no button, for there is nothing to open. The governorate that bears the region's name cannot be told from it, so it is in neither list
  const none = D.pop.g.filter(([g]) => g !== D.reg[BA] && !v.some(([n]) => n === g)), n = none.reduce((s, [, people]) => s + people, 0), t = GOV.tip({ quiet: EV.filter(e => !e.v).length, n: nf(n), p: ltr(p1(100 * n / D.pop.n)) });
  d.append(el('span', 't', GOV.none), ...none.map(([g]) => { const c = el('span', 'no', g); hov(c, tipHtml(g, t)); keys(c, g + '، ' + t); return c; })); $('#ctx').append(d);
}
