/* board 5, the weight of one job: two sliders move Al-Baha on a ladder while the other regions stay as they are. Two ladders: the women
   among the Saudis, and the Saudis among all participants, with the Kingdom's average as a line.
   What the goals ask and how far the sliders are from each is computed in core/stats.js; here they are drawn */
import { D, X } from '../core/data.js';
import { st, set } from '../core/state.js';
import { $, el } from '../core/dom.js';
import { BA } from '../core/stats.js';
import { p1, nf, ltr, ORD } from '../core/format.js';
import { act } from '../tooltip.js';
import { JOBS, LADDER, MEAN } from '../../data/copy.js';

let rows = null, goals = null;
const W = Math.round(X.weight), short = i => D.reg[i].replace('المنطقة ', ''), K = p1(100 * X.KN / X.KALL);
/* each goal in words: h its name, t what it counts */
const WORDS = {
  pass: g => ({ h: `تجاوز ${short(g.i)}`, t: 'من السعوديات' }),
  saudi: () => ({ h: `بلوغ متوسط المملكة في حصة السعوديين من المشتركين (${ltr(K)})`, t: JOBS[st.jobs].t }),
  men: () => ({ h: 'عودة عدد الرجال المشتركين إلى مطلع 2017', t: `سعودياً، ووحدهم يخفضون حصة النساء إلى ${ltr(p1(X.sim(0, X.menGoal).share(BA)))}` }),
  both: () => ({ h: 'نمو متوازن: استعادة عدد الرجال مع حفظ حصة النساء الحالية', t: `منهم ${ltr(nf(X.menGoal))} سعودياً و${ltr(nf(X.keep(X.menGoal)))} سعودية` }),
};
function build() {
  rows = X.P.map(i => { const e = el('div', 'l' + (i === BA ? ' me' : ''), `<span class="n"></span><span class="nm">${short(i)}</span><span class="bar"><i></i></span><span class="v"></span>`); $('#cl').append(e); return e; });
  [['aw', '#aw'], ['am', '#am']].forEach(([k, q]) => { $(q).oninput = ev => set({ [k]: +ev.target.value });
    // a thumb that lands on the slider and scrolls the page has not chosen a value: the browser cancels the pointer, the value returns
    let was = 0; $(q).onpointerdown = () => { was = st[k]; }; $(q).onpointercancel = () => set({ [k]: was }); });
  $('#ck').innerHTML = `<li><i class="l" style="--k:#FFF"></i><span>${MEAN(ltr(K))}</span></li>`;
  $('#wh').innerHTML = `وظيفة هنا تساوي ${W} في المملكة`;
  $('#sq').innerHTML = '<i class="o"></i>' + '<i></i>'.repeat(W - 1); $('#sq').setAttribute('aria-label', `مربع واحد من ${W} مربعاً`);
  $('#wn').innerHTML = `لكل مشترك سعودي في الباحة ${W} مشتركاً سعودياً في المملكة. فعقود مبادرة واحدة لمئة شاب وشابة تعادل، نسبةً إلى عدد المشتركين، نحو ${nf(W * 100)} عقد على مستوى المملكة.`;
  goals = X.goals.map(g => { const b = el('button', g.k === 'pass' ? '' : 'w', '<b></b><span class="t"></span><span class="h"></span><i><u></u></i>'); act(b, '', () => set({ ...g.go(st), ...(g.k === 'pass' && { by: 'w' }) /* a region is passed on the women's ladder */ })); $('#goal').append(b); return { ...g, b }; });
}
const saudis = () => st.by === 's', place = s => saudis() ? s.place : s.rank;
export function weight() {
  if (!rows) build();
  const s = X.sim(st.aw, st.am, st.jobs), v = X.P.map(saudis() ? s.of : s.share), mx = Math.max(...v), o = [...X.P].sort((a, b) => v[b] - v[a]);
  $('#ch').textContent = LADDER[st.by].h; $('#b4 .big').classList.toggle('s', saudis()); $('#cm').style.insetInlineStart = 1e4 * X.KN / X.KALL / mx + '%';
  $('#aw').value = st.aw; $('#am').value = st.am; $('#awo').innerHTML = ltr('+' + nf(st.aw)); $('#amo').innerHTML = ltr('+' + nf(st.am));
  ['aw', 'am'].forEach(k => $('#' + k).style.setProperty('--v', 100 * st[k] / $('#' + k).max + '%'));
  rows.forEach((e, i) => { const n = o.indexOf(i); e.style.setProperty('--i', n); e.children[0].textContent = n + 1; e.querySelector('.bar i').style.width = 100 * v[i] / mx + '%'; e.children[3].innerHTML = ltr(p1(v[i])); });
  // what a goal asks moves with the sliders: men who join raise the number of women needed to pass a region
  goals.forEach(g => { const d = g.done(st), n = nf(g.need(st)), { h, t } = WORDS[g.k](g), [b, tx, hx, i] = g.b.children;
    b.textContent = n; tx.innerHTML = t; hx.innerHTML = h; g.b.setAttribute('aria-label', `${h}: ${n} ${t}${d ? '، تحقق' : ''}`.replace(/<[^>]+>/g, ''));
    g.b.classList.toggle('ok', d); i.firstChild.style.width = (d ? 100 : Math.min(99, 100 * g.part(st))) + '%'; });
}
/* what the sliders did, in words; empty while both stand at zero. Fewer women than FEW are not asked for: the goal of 870 rounds its two halves, and
   would ask for one */
const FEW = 10;
export const result = () => { if (!st.aw && !st.am) return ''; const s = X.sim(st.aw, st.am, st.jobs), was = X.sim(0, 0), more = X.keep(st.am) - st.aw;
  return `النتيجة: المرتبة ${ORD[place(s)]}${place(s) === place(was) ? ' كما هي' : ` بدل ${ORD[place(was)]}`} في ${LADDER[st.by].at}، والسعوديون المشتركون أكثر بنسبة ${ltr(p1(100 * (s.n / was.n - 1)))}، وحصتهم${saudis() ? '' : ' من المشتركين'} ${ltr(p1(s.saudi))}.` + (more >= FEW && s.share(BA) < was.share(BA) ? ` ولحفظ حصة النساء الحالية تلزم معهم ${ltr(nf(more))} من السعوديات.` : ''); };
