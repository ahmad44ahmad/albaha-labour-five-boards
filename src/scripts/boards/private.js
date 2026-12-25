/* board 1's fourth view: the private sector's own count beside social insurance. Two counts by two definitions, so they are drawn
   one under the other on one scale and never added, subtracted or joined into a line */
import { D, X } from '../core/data.js';
import { $, el } from '../core/dom.js';
import { BA, KSA } from '../core/stats.js';
import { p1, pp, nf, ltr } from '../core/format.js';
import { COUNTS, PRIV } from '../../data/copy.js';

const V = D.priv, share = (a, b) => 100 * a / b;
/* both counts in one shape: n workers, s Saudis, w the women's share of them; k = the same of the Kingdom */
export const TWO = [
  { k: 'g', n: D.all[BA], s: X.SA, w: X.share('g', BA, X.Q), kw: X.share('g', KSA, X.Q), ks: share(X.KN, X.KALL) },
  { k: 'p', n: V.n, s: V.s, w: V.w, kw: V.wk, ks: share(V.sk, V.nk) },
];
export const saudis = a => share(a.s, a.n);
/* a count's change, with its sign */
export const sg = n => (n > 0 ? '+' : '−') + nf(Math.abs(n));

let built = false;
export function priv() {
  if (built) return; built = true;
  const mx = Math.max(...TWO.map(a => a.n)), num = (v, t, c = '') => `<div class="${c}"><b dir="ltr">${v}</b><span>${t}</span></div>`;
  // one number against the Kingdom's, with its distance in points, taken before rounding as everywhere on the page
  const vs = (t, a, k) => `<div class="vs"><span>${t}</span><b dir="ltr">${p1(a)}</b><small>المملكة ${ltr(p1(k))}، والفارق ${ltr(pp(a - k))}</small></div>`;
  $('#two').append(...TWO.map(a => { const w = a.s * a.w / 100, seg = (v, c) => `<i class="${c}" style="width:${100 * v / mx}%"></i>`;
    return el('div', 'ct' + (a.k === 'p' ? ' me' : ''), `<h3>${COUNTS[a.k].n}</h3><p class="note">${COUNTS[a.k].d}</p>`
      + `<div class="tot">${num(nf(a.n), COUNTS[a.k].u)}${num(nf(a.s), 'سعودياً وسعودية')}</div>`
      + `<div class="sb" role="img" aria-label="${COUNTS[a.k].n}: ${nf(a.s)} من السعوديين، ${p1(a.w)} منهم نساء، و${nf(a.n - a.s)} من غير السعوديين">${seg(w, 'f')}${seg(a.s - w, 'm')}${seg(a.n - a.s, 'x')}</div>`
      + vs('حصة النساء من السعوديين', a.w, a.kw) + vs('حصة السعوديين من الجميع', saudis(a), a.ks)); }));
  $('#tn').innerHTML = PRIV.note;
  const E = D.est, W = V.was, grew = (a, b) => ltr(pp(100 * (b / a - 1)) + '%');
  $('#pt').innerHTML = `<div></div><div class="hd">نهاية 2024</div><div class="hd">منتصف 2026</div><div class="hd">الفرق</div>`
    // the third row is what the first two leave: all three are the ministry's own count, so here it may be subtracted
    + [['كل العاملين', W.n, V.n], ['السعوديون', W.s, V.s], ['غير السعوديين', W.n - W.s, V.n - V.s]].map(([t, a, b]) => `<div class="lb">${t}</div><div class="v">${ltr(nf(a))}</div><div class="v">${ltr(nf(b))}</div><div class="v o">${ltr(sg(b - a))}</div>`).join('');
  $('#es').innerHTML = num(nf(E.n), `منشأة بفروعها في سجل الوزارة<small>${PRIV.up({ was: nf(E.was.n), y: E.was.y, n: ltr(sg(E.n - E.was.n)), p: grew(E.was.n, E.n), k: grew(E.was.nk, E.nk) })}</small>`) + num(nf(E.sme), 'منشأة متناهية الصغر وصغيرة ومتوسطة في حصر «منشآت»');
  $('#en').innerHTML = PRIV.est; $('#nx').innerHTML = PRIV.next;
}
