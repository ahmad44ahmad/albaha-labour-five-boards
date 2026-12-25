import { p1 } from './format.js';
/* Every figure the boards show, computed from src/data/labour.json. No DOM here, so tools can run it too.
   i is a region's index (0..12), BA is Al-Baha, KSA the Kingdom; q is a register quarter's index, y a year. */
export const BA = 11, KSA = -1;
export function stats(D) {
  const P = D.reg.map((_, i) => i), add = (a, b) => a.map((r, i) => r.map((v, j) => v + b[i][j]));
  const sum = a => a.reduce((s, v) => s + v, 0), mean = a => { const v = a.filter(x => x !== null); return sum(v) / v.length; };
  // the registers: g = social insurance (GOSI), c = civil service, t = both
  const REG = { g: D.g, c: D.c, t: { f: add(D.g.f, D.c.f), m: add(D.g.m, D.c.m) } };
  const n = (k, s, i, q) => i === KSA ? sum(P.map(p => REG[k][s][p][q])) : REG[k][s][i][q];
  const share = (k, i, q) => 100 * n(k, 'f', i, q) / (n(k, 'f', i, q) + n(k, 'm', i, q));
  // 1 + the regions strictly better
  const rank = (f, hi = true, i = BA) => 1 + P.filter(p => hi ? f(p) > f(i) : f(p) < f(i)).length;
  const at = (list, y) => list.map((q, j) => q.startsWith(y) ? j : -1).filter(j => j >= 0);
  const lastQ = y => at(D.aq, y).at(-1);
  // yearly averages: of a register's quarters, and of the survey's quarterly rates (2016 starts in Q2). The survey swings with
  // the seasons, so its 2026 is the last four quarters, never two; the registers' 2026 is their two quarters
  const span = (list, y) => y === 2026 ? list.map((_, j) => j).slice(-4) : at(list, y);
  const yn = (k, s, i, y) => mean(at(D.aq, y).map(q => n(k, s, i, q)));
  const yshare = (k, i, y) => 100 * yn(k, 'f', i, y) / (yn(k, 'f', i, y) + yn(k, 'm', i, y));
  const rate = (t, s, i, y) => mean(span(t === 'e' ? D.eq : D.sq, y).map(q => (i === KSA ? D[t + 'k'][s] : D[t][s][i])[q]));
  // employed Saudis to all Saudis of 15 and over, one quarter; the Kingdom's is the total row of the same table
  const emp = (s, i, q) => (i === KSA ? D.ek[s] : D.e[s][i])[D.eq.indexOf(q)];
  // the quarters in which the source splits the regions in a way its own neighbours contradict (tools/data/build-data.mjs finds them)
  const odd = (i, q) => D.odd.r.includes(i) && D.odd.q.includes(D.aq[q]), oddYear = (i, y) => at(D.aq, y).some(q => odd(i, q));
  const grow = (s, i, y) => yn('g', s, i, y) / yn('g', s, i, 2017);
  /* board 1: Al-Baha's share of women in quarter q had its men stayed as many as in the first quarter, and the place it would give among the
     other regions as they were. turns = the regions that take that place from it, or give it, only by the source's inconsistent split: an odd
     quarter puts them on the other side of it than the nearest consistent quarter before or after does */
  const heldShare = (k, q) => { const f = n(k, 'f', BA, q); return 100 * f / (f + n(k, 'm', BA, 0)); };
  const near = (q, d) => { while (D.odd.q.includes(D.aq[q])) q += d; return q; };
  const held = (k, q) => { const v = heldShare(k, q), over = (i, j) => share(k, i, j) > heldShare(k, j); return { v, rank: 1 + P.filter(i => i !== BA && share(k, i, q) > v).length, turns: k === 'c' ? [] : D.odd.r.filter(i => odd(i, q) && [-1, 1].some(d => over(i, near(q, d)) !== over(i, q))) }; };
  // the quarter in which a count of the registers is highest
  const peak = f => D.aq.reduce((a, _, j) => f(j) > f(a) ? j : a, 0);
  /* board 3's indicators. hi: more is better; up: the group "where we lead"; g: counted from social insurance; from: the first year the source has */
  const times = v => '×' + v.toFixed(2);
  const IND = [
    { k: 'wt', g: 1, up: 1, hi: true, f: (i, y) => yshare('t', i, y), fmt: p1 },
    { k: 'wc', up: 1, hi: true, f: (i, y) => yshare('c', i, y), fmt: p1 },
    { k: 'gf', g: 1, up: 1, hi: true, f: (i, y) => grow('f', i, y), fmt: times },
    { k: 'wg', g: 1, up: 1, hi: true, f: (i, y) => yshare('g', i, y), fmt: p1 },
    { k: 'ut', survey: 1, up: 0, hi: false, f: (i, y) => rate('u', 't', i, y), fmt: p1 },
    { k: 'uf', survey: 1, up: 0, hi: false, f: (i, y) => rate('u', 'f', i, y), fmt: p1 },
    { k: 'pt', survey: 1, up: 0, hi: true, f: (i, y) => rate('p', 't', i, y), fmt: p1 },
    { k: 'et', survey: 1, from: 2023, up: 0, hi: true, f: (i, y) => rate('e', 't', i, y), fmt: p1 },
    { k: 'gm', g: 1, up: 0, hi: true, f: (i, y) => grow('m', i, y), fmt: times },
  ];
  /* board 5: Al-Baha's social insurance with aw more women and am more men, the other regions as they are. jobs says where the added
     Saudis work: 'swap' in jobs that exist, so the region's total stays; 'new' in jobs that did not, so the total grows with them.
     Two ladders: share and rank, the women among the Saudis; of and place, the Saudis among all participants */
  const Q = D.aq.length - 1, F0 = n('g', 'f', BA, Q), M0 = n('g', 'm', BA, Q), SA = F0 + M0;
  const sim = (aw, am, jobs = 'swap') => { const sh = i => i === BA ? 100 * (F0 + aw) / (SA + aw + am) : share('g', i, Q); const all = D.all[BA] + (jobs === 'new' ? aw + am : 0); const of = i => 100 * (i === BA ? (SA + aw + am) / all : (n('g', 'f', i, Q) + n('g', 'm', i, Q)) / D.all[i]); return { share: sh, rank: rank(sh), of, place: rank(of), saudi: of(BA), n: SA + aw + am, all }; };
  const KN = n('g', 'f', KSA, Q) + n('g', 'm', KSA, Q), KALL = sum(D.all), weight = KN / SA;
  /* the goals. The women needed to pass region i once am more men are counted; nearest region first */
  const need = (i, am = 0) => { const s = share('g', i, Q) / 100; return Math.max(0, Math.floor((s * (SA + am) - F0) / (1 - s)) + 1); };
  const above = P.filter(i => share('g', i, Q) > share('g', BA, Q)).map(i => ({ i, need: need(i) })).sort((a, b) => a.need - b.need);
  // the Saudis needed to reach the Kingdom's share of Saudis; the men of early 2017; the women who keep today's share beside am more men
  const saudiGoal = (jobs = 'swap') => { const s = KN / KALL, gap = s * D.all[BA] - SA; return Math.ceil(jobs === 'new' ? gap / (1 - s) : gap); };
  const menGoal = n('g', 'm', BA, 0) - M0, keep = am => Math.ceil(F0 * am / M0);
  /* every goal reads the sliders s = { aw, am, jobs }: need = what it asks now, part = how far they are (0..1), done, go = what a press sets */
  const ofNeed = (v, n) => n ? Math.min(1, v / n) : 1, both = menGoal + keep(menGoal);
  const goals = [
    ...above.map(({ i }) => ({ k: 'pass', i, need: s => need(i, s.am), part: s => ofNeed(s.aw, need(i, s.am)), done: s => s.aw >= need(i, s.am), go: s => ({ aw: need(i, s.am), am: s.am }) })),
    { k: 'saudi', need: s => saudiGoal(s.jobs), part: s => ofNeed(s.aw + s.am, saudiGoal(s.jobs)), done: s => s.aw + s.am >= saudiGoal(s.jobs), /* women and men in today's proportion */ go: s => { const g = saudiGoal(s.jobs), aw = Math.round(g * F0 / SA); return { aw, am: g - aw }; } },
    { k: 'men', need: () => menGoal, part: s => ofNeed(s.am, menGoal), done: s => s.am >= menGoal, go: () => ({ aw: 0, am: menGoal }) },
    { k: 'both', need: () => both, part: s => (Math.min(s.am, menGoal) + Math.min(s.aw, keep(menGoal))) / both, done: s => s.am >= menGoal && s.aw >= keep(menGoal), go: () => ({ aw: keep(menGoal), am: menGoal }) },
  ];
  return { P, n, share, rank, at, lastQ, yn, yshare, rate, emp, odd, oddYear, grow, held, peak, IND, Q, F0, M0, SA, sim, KN, KALL, weight, need, above, saudiGoal, menGoal, keep, goals };
}
