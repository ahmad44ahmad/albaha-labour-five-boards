/* board 3, where we stand: nine indicators across 13 regions, one region ladder, and the pay ratio */
import { D, X, YR } from '../core/data.js';
import { st, set } from '../core/state.js';
import { $, el } from '../core/dom.js';
import { BA, KSA } from '../core/stats.js';
import { r1, ltr, nf, ORD } from '../core/format.js';
import { hov, act, tipHtml } from '../tooltip.js';
import { INDN, GROUP, HALF, L4, ODD, UNRANKED, NONE, PAID } from '../../data/copy.js';

/* the registers' 2026 is its first half, the survey's the last four quarters */
export const yname = (y, d) => y < 2026 ? 'متوسط ' + y : !d ? 'آخر قراءة' : d.survey ? L4 : HALF;
export const rankOf = (d, y) => X.rank(i => d.f(i, y), d.hi);
/* growth is measured from 2017, so that year is the starting line and has no rank */
export const start = (d, y) => d.k[0] === 'g' && y === 2017;
/* and none in a year whose counts the source splits inconsistently: Al-Baha's place in growth would turn on two regions that jump over it
   and back. Its places in the women's share do not: both regions keep their side of it (tools/verify/check-copy.mjs) */
export const unranked = (d, y) => start(d, y) || d.k[0] === 'g' && X.P.some(i => X.oddYear(i, y));
/* a year before the indicator's first in the source: no value, no dots, no place, and not among the measured. It is no fault of a count, so
   not one of unranked()'s: the lead does not explain it as it explains growth */
export const missing = (d, y) => y < (d.from || 0);
/* a region in a year whose social insurance count the source splits inconsistently */
const odd = (d, i, y) => !!d.g && i !== KSA && X.oddYear(i, y);
/* each indicator keeps one scale for all years, so a dot that moves has really moved; 0 = the worst end, 1 = the best. The odd values
   do not stretch it: one of them would squeeze every other region's growth in men into half the row */
const scale = new Map(X.IND.map(d => { const v = YR.filter(y => !missing(d, y)).flatMap(y => [KSA, ...X.P].filter(i => !odd(d, i, y)).map(i => d.f(i, y))), lo = Math.min(...v), hi = Math.max(...v); return [d.k, x => Math.min(1, Math.max(0, (d.hi ? x - lo : hi - x) / (hi - lo)))]; }));
let rows = null;

function build() {
  const g = $('#ind'); rows = [];
  [1, 0].forEach(up => { g.append(el('div', 'gr' + (up ? '' : ' nx'), GROUP[up])); X.IND.filter(d => d.up === up).forEach(d => {
    const r = el('div', 'r'), b = el('button', 'nm', `<b>${INDN[d.k][0]}</b><span>${INDN[d.k][1]}</span>`), t = el('div', 'tk'), k = el('i', 'k'), dots = X.P.map(i => { const n = el('i', i === BA ? 'me' : ''); if (i !== BA) hov(n, () => tipHtml(D.reg[i], `${ltr(d.fmt(d.f(i, st.yr)))}، ${yname(st.yr, d)}${odd(d, i, st.yr) ? ODD.tip : ''}`)); return n; });
    act(b, INDN[d.k][0], () => set({ ind: d.k })); t.append(k, ...dots); if (d.from) t.append(el('span', 'na', NONE.row)); const v = el('div', 'v'), rk = el('div', 'rk'); r.append(b, t, v, rk); g.append(r); rows.push({ d, r, k, dots, v, rk }); }); });
}

export function ranks() {
  if (!rows) build();
  const y = st.yr;
  $('#ih').textContent = 'موقع الباحة بين 13 منطقة، ' + yname(y);
  rows.forEach(({ d, r, k, dots, v, rk }) => { r.classList.toggle('on', st.ind === d.k); r.firstChild.setAttribute('aria-pressed', st.ind === d.k); r.classList.toggle('none', missing(d, y)); if (missing(d, y)) { v.replaceChildren(); rk.replaceChildren(); return; }
    const pos = i => 100 * scale.get(d.k)(d.f(i, y)) + '%', n = rankOf(d, y); k.style.insetInlineStart = pos(KSA); dots.forEach((e, i) => { e.style.insetInlineStart = pos(i); e.classList.toggle('odd', odd(d, i, y)); });
    v.innerHTML = ltr(d.fmt(d.f(BA, y))); rk.innerHTML = unranked(d, y) ? `<span>${UNRANKED[start(d, y) ? 'start' : 'odd']}</span>` : `<b>${n}</b> <span>من 13</span>`; rk.className = 'rk' + (unranked(d, y) ? '' : n <= 3 ? ' best' : n >= 11 ? ' last' : ''); });
  // the ladder of the chosen indicator
  const d = X.IND.find(a => a.k === st.ind); $('#lh').textContent = INDN[d.k][0] + '، ' + yname(y, d);
  if (missing(d, y)) $('#lad').replaceChildren(el('p', 'na', NONE.ladder(d.from))); else ladder(d, y);
  pay();
}

function ladder(d, y) {
  const o = [KSA, ...X.P].map(i => ({ i, v: d.f(i, y) })).sort((a, b) => d.hi ? b.v - a.v : a.v - b.v), mx = Math.max(...o.map(a => a.v)); let n = 0;
  $('#lad').replaceChildren(...o.map(a => { const ks = a.i === KSA; if (!ks) n++; const e = el('div', 'l' + (a.i === BA ? ' me' : ks ? ' ks' : odd(d, a.i, y) ? ' odd' : ''), `<span class="n">${ks || unranked(d, y) ? '' : n}</span><span class="nm">${ks ? 'المملكة' : D.reg[a.i]}</span><span class="bar"><i style="width:${100 * a.v / mx}%"></i></span><span class="v">${ltr(d.fmt(a.v))}</span>`);
    // a hatched bar says why, to a pointer, to the keyboard and to a screen reader
    if (a.i !== BA && odd(d, a.i, y)) { const t = d.fmt(a.v) + ODD.tip; e.tabIndex = 0; e.setAttribute('role', 'img'); e.setAttribute('aria-label', `${D.reg[a.i]}: ${t}`); hov(e, tipHtml(D.reg[a.i], ltr(d.fmt(a.v)) + ODD.tip)); } return e; }));
}

/* Al-Baha's two averages from 2016 on, in its column's tooltip: the years run from the right, as on every chart here */
const paid = () => `<table>${[['y', String], ['f', nf], ['m', nf]].map(([k, f]) => `<tr><th>${PAID[k]}</th>${D.payHist[k].map(v => `<td>${ltr(f(v))}</td>`).join('')}</tr>`).join('')}</table>`;
function pay() {
  if ($('#pay').childElementCount) return;
  const o = D.pay.map(a => ({ ...a, r: 100 * a.f / a.m })).sort((a, b) => b.r - a.r), me = o.find(a => a.b), at = o.indexOf(me) + 1;
  $('#ph').innerHTML = `أجر المرأة في الباحة ${ltr(Math.round(me.r) + '%')} من أجر الرجل: المرتبة ${ORD[at]} بين ${o.length} مكتباً للتأمينات`;
  $('#pay').append(...o.map((a, i) => { const b = el('div', 'c' + (a.b ? ' me' : a.n === 'الرياض' ? ' mid' : '')); b.append(el('i')); b.firstChild.style.height = a.r + '%'; if (a.b || ['الرياض', 'الجبيل'].includes(a.n)) b.append(el('span', '', `${a.n} ${ltr(Math.round(a.r) + '%')}`)); b.tabIndex = 0; hov(b, tipHtml(`${i + 1}. ${a.n}`, `متوسط الأجر بالريال: النساء ${nf(a.f)}، والرجال ${nf(a.m)}، والنسبة ${ltr(r1(a.r) + '%')}${a.b ? paid() : ''}`)); b.setAttribute('role', 'img'); b.setAttribute('aria-label', `${a.n}: ${Math.round(a.r)}%${a.b ? '. ' + PAID.say(D.payHist) : ''}`); return b; }));
  const pos = k => 1 + o.filter(a => a[k] > me[k]).length;
  $('#pp').innerHTML = `متوسط أجور السعوديين في القطاع الخاص، ${D.payYear}، لا أجر العمل نفسه. النسبة مرتفعة والأجران منخفضان: أجر المرأة ${nf(me.f)} ريالاً، المرتبة ${pos('f')} من ${o.length}، وأجر الرجل ${nf(me.m)} ريالاً، المرتبة ${pos('m')}. وكانت النسبة ${ltr(Math.round(D.pay16) + '%')} في 2016.`;
}
