// Board 5's arithmetic: every goal, in both counts of the total, against a search that tries one job after another on the source
// table and knows nothing of the page's formulas.
//   node tools/verify/simulator.mjs [--self-test]
// --self-test plants five faults in the module, the prototype's progress bar and one in the second ladder among them, and passes only when each is caught.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url)), text = p => readFileSync(join(ROOT, p), 'utf8'), S = JSON.parse(text('sources/datasaudi-labour-2026-12-23.json'));
const { stats } = await import(pathToFileURL(join(ROOT, 'src/scripts/core/stats.js')).href), X = stats(JSON.parse(text('src/data/labour.json')));

/* the source's last quarter and the men of the first; region 12 of the table is Al-Baha */
const Q = '2026-Q2', of = (p, sex, q = Q, nat = 'سعودي') => S.gosi.find(r => r['Province ID'] === p && r.Sex === sex && r.Quarter === q && r.Nationality === nat).Participants, IDS = [...Array(13)].map((_, i) => i + 1), sum = f => IDS.reduce((a, p) => a + f(p), 0);
const F = of(12, 'إناث'), M = of(12, 'ذكور'), ALL = of(12, 'الإجمالي') + of(12, 'الإجمالي', Q, 'غير سعودي'), saudi = p => of(p, 'إناث') + of(p, 'ذكور'), women = p => of(p, 'إناث') / saudi(p);
const NATION = sum(saudi) / sum(p => saudi(p) + of(p, 'الإجمالي', Q, 'غير سعودي')), first = f => { let n = 0; while (!f(n)) n++; return n; };
const share = (aw, am) => (F + aw) / (F + M + aw + am), place = v => 1 + IDS.filter(p => p !== 12 && women(p) > v).length;
const MAX = { aw: +text('src/index.html').match(/id="aw"[^>]*max="(\d+)"/)[1], am: +text('src/index.html').match(/id="am"[^>]*max="(\d+)"/)[1] };

function suite(X) {
  const bad = []; let n = 0; const ok = (c, what) => { n++; if (!c) bad.push(what); }, near = (a, b) => Math.abs(a - b) < 1e-9;
  const pass = X.goals.filter(g => g.k === 'pass'), one = k => X.goals.find(g => g.k === k), at = (aw, am, jobs = 'swap') => ({ aw, am, jobs });
  ok(pass.length === 5 && X.goals.length === 8, 'five regions above, and three wide goals');
  // the regions, with no men added, with some, and with as many as the slider gives
  for (const am of [0, 1, 500, 1000, 2194, MAX.am]) for (const g of pass) {
    const v = women(g.i + 1), need = first(aw => share(aw, am) > v), who = `region ${g.i + 1}, ${am} men: `;
    ok(g.need(at(0, am)) === need, `${who}needs ${need}, the page says ${g.need(at(0, am))}`); ok(!g.done(at(need - 1, am)) && g.done(at(need, am)), who + 'done on the first woman that passes it, not before');
    for (const aw of [0, 6, Math.floor(need / 2), need - 1]) ok(near(g.part(at(aw, am)), aw / need), `${who}${aw} women are ${(100 * aw / need).toFixed(1)}% of the way, the bar says ${(100 * g.part(at(aw, am))).toFixed(1)}%`);
    const to = g.go(at(0, am)); ok(to.am === am && to.aw === need && g.done(at(to.aw, to.am)), who + 'a press reaches it and keeps the men'); ok(need <= MAX.aw, `${who}${need} women do not fit on the slider (${MAX.aw})`);
  }
  // the Kingdom's share of Saudis, with the total held and with the total growing by the same jobs
  for (const [jobs, want, total] of [['swap', 870, k => ALL], ['new', 1125, k => ALL + k]]) {
    const need = first(k => (F + M + k) / total(k) >= NATION), g = one('saudi'), to = g.go(at(0, 0, jobs));
    ok(need === want && g.need(at(0, 0, jobs)) === want, `${jobs}: ${need} by search, ${want} by hand, the page says ${g.need(at(0, 0, jobs))}`); ok(to.aw + to.am === want && place(share(to.aw, to.am)) === 6, `${jobs}: a press keeps the rank`); ok(near(g.part(at(100, 200, jobs)), 300 / want), jobs + ': the bar counts women and men');
    for (const [aw, am] of [[0, 0], [6, 0], [511, 614], [1828, 2194], [MAX.aw, MAX.am]]) { const s = X.sim(aw, am, jobs); ok(near(s.saudi, 100 * (F + M + aw + am) / total(aw + am)) && near(s.share(11), 100 * share(aw, am)) && s.rank === place(share(aw, am)) && s.n === F + M + aw + am, `${jobs}: +${aw} women, +${am} men`); }
  }
  // the men of early 2017, alone and with the women who keep today's share
  const men = of(12, 'ذكور', '2017-Q1') - M, keep = first(aw => share(aw, men) >= share(0, 0)), m = one('men'), b = one('both');
  ok(men === 2194 && m.need() === men && place(share(0, men)) === 12, `${men} men alone: from sixth to twelfth`); ok(keep === 1828 && X.keep(men) === keep, `${keep} women keep the share, the page says ${X.keep(men)}`);
  ok(MAX.am === men, `the men's slider ends at the men of 2017 (${men}), so no goal can be overshot: ${MAX.am}`);
  const to = b.go(at(0, 0)); ok(b.need() === men + keep && to.aw === keep && to.am === men && place(share(to.aw, to.am)) === 6, 'balanced growth keeps the sixth place'); ok(b.done(at(keep, men)) && !b.done(at(keep - 1, men)) && !b.done(at(keep, men - 1)), 'done with both, not with one short'); ok(near(b.part(at(0, men)), men / (men + keep)) && near(b.part(at(MAX.aw, 0)), keep / (men + keep)), 'its bar does not let one side stand for the other');
  // the second ladder, the Saudis among all participants. Worked out by hand: the share and the place, in jobs that exist and in new ones
  const all = p => saudi(p) + of(p, 'الإجمالي', Q, 'غير سعودي'), part = p => saudi(p) / all(p), mine = (k, jobs) => (F + M + k) / (ALL + (jobs === 'new' ? k : 0)), nth = v => 1 + IDS.filter(p => p !== 12 && part(p) > v).length;
  ok(IDS.map(part).filter(v => v > part(12)).sort((a, b) => b - a).map(v => (100 * v).toFixed(2)).join() === '26.45,24.53,23.10,22.06', 'the four regions above Al-Baha');
  for (const [k, ...want] of [[0, '20.62 5', '20.62 5'], [6, '20.64 5', '20.63 5'], [870, '22.64 4', '22.19 4'], [1125, '23.23 3', '22.64 4'], [2194, '25.72 2', '24.47 3'], [MAX.aw + MAX.am, '33.37 1', '29.60 1']]) for (const [i, jobs] of ['swap', 'new'].entries()) {
    const v = mine(k, jobs), got = `${(100 * v).toFixed(2)} ${nth(v)}`; ok(got === want[i], `second ladder, +${k}, ${jobs}: ${got} from the source, ${want[i]} by hand`);
    for (const aw of [0, Math.floor(k / 2), k]) { const s = X.sim(aw, k - aw, jobs); ok(near(s.of(11), 100 * v) && s.place === nth(v) && IDS.every(p => p === 12 || near(s.of(p - 1), 100 * part(p))), `second ladder, +${aw} women, +${k - aw} men, ${jobs}: the page says ${s.of(11).toFixed(2)}, place ${s.place}`); } }
  ok(['swap', 'new'].map(jobs => first(k => nth(mine(k, jobs)) < 5)).join() === '621,797', 'the Saudis who pass Riyadh, as docs/SOURCES.md has them');
  return { bad, n };
}

if (process.argv.includes('--self-test')) {
  const goals = f => ({ ...X, goals: X.goals.map(g => ({ ...g, ...f(g) })) }), FAULTS = {
    "the prototype's bar, women over the need without men": goals(g => g.k === 'pass' ? { part: s => Math.min(1, s.aw / g.need({ am: 0 })) } : {}),
    'one total for both counts': { ...X, sim: (aw, am) => X.sim(aw, am, 'swap') }, 'new jobs asked as if the total stood still': goals(g => g.k === 'saudi' ? { need: () => X.saudiGoal('swap') } : {}), 'a balance one woman short': goals(g => g.k === 'both' ? { go: s => ({ ...g.go(s), aw: g.go(s).aw - 1 }) } : {}),
    'a second ladder whose total stands still in new jobs': { ...X, sim: (...a) => { const s = X.sim(...a), of = i => i === 11 ? 100 * s.n / ALL : s.of(i); return { ...s, of, place: 1 + X.P.filter(i => of(i) > of(11)).length }; } } };
  const missed = Object.entries(FAULTS).filter(([, Y]) => !suite(Y).bad.length).map(([k]) => k); console.log(missed.length ? 'FAIL  not caught: ' + missed.join(' | ') : `PASS: simulator self-test, ${Object.keys(FAULTS).length} planted faults caught.`); process.exitCode = missed.length ? 1 : 0;
} else { const { bad, n } = suite(X); bad.forEach(b => console.log('FAIL  ' + b)); console.log(`${bad.length ? 'FAIL' : 'PASS'}: simulator, ${n - bad.length} checks passed, ${bad.length} failed.`); process.exitCode = bad.length ? 1 : 0; }
