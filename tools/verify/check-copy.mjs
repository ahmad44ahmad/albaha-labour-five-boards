// Every figure written in the prose, recomputed from sources/ (the DataSaudi tables and the series excerpt) with its own arithmetic
// (not src/scripts/core/stats.js), then looked for in the copy. Also: the page's module against the same numbers, and the
// events' figures against their own wording. Usage: node tools/verify/check-copy.mjs
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url)), json = p => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const S = json('sources/datasaudi-labour-2026-12-23.json'), D = json('src/data/labour.json'), SER = json('sources/series-excerpt.json').rows;
const { B, LENS, SEX, FT, FIG, PRIV, EPQ, JOBS, CTX, UNRANKED } = await import(pathToFileURL(join(ROOT, 'src/data/copy.js')).href);
const { stats } = await import(pathToFileURL(join(ROOT, 'src/scripts/core/stats.js')).href), X = stats(D);
let bad = 0, good = 0; const ok = (c, what) => { if (c) good++; else { bad++; console.log('FAIL  ' + what); } };
const r = (v, k = 1) => (Math.round((v + 1e-9) * 10 ** k) / 10 ** k).toFixed(k), has = (text, ...parts) => parts.forEach(p => ok(text.replace(/<[^>]+>/g, '').includes(p), `"${p}" not in: ${text.slice(0, 90)}`));

const F = 'إناث', M = 'ذكور', A = 'الإجمالي', BAHA = 12, IDS = [...Array(13)].map((_, i) => i + 1);
const get = (t, m, p, s, q) => S[t].filter(x => x.Nationality === 'سعودي' && x.Sex === s && x.Quarter === q && (p === null || x['Province ID'] === p)).reduce((a, x) => a + x[m], 0);
const G = (s, q, p = BAHA) => p ? get('gosi', 'Participants', p, s, q) : IDS.reduce((a, i) => a + get('gosi', 'Participants', i, s, q), 0), V = (s, q, p = BAHA) => p ? get('civil', 'Employees', p, s, q) : IDS.reduce((a, i) => a + get('civil', 'Employees', i, s, q), 0);
const QS = [...new Set(S.gosi.map(x => x.Quarter))].sort(), Q0 = QS[0], Q1 = QS.at(-1), sg = (q, p) => 100 * G(F, q, p) / G(A, q, p), sc = (q, p) => 100 * V(F, q, p) / V(A, q, p), st = (q, p) => 100 * (G(F, q, p) + V(F, q, p)) / (G(A, q, p) + V(A, q, p));
const place = (f, up = true) => 1 + IDS.filter(i => up ? f(i) > f(BAHA) : f(i) < f(BAHA)).length;
ok(Q0 === '2017-Q1' && Q1 === '2026-Q2' && QS.length === 38, 'the register covers 38 quarters');

/* the words of a rank, a quarter and a year, as the prose writes them: a rank or a condition is worked out, put into words, then looked for in its sentence */
const NTH = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة', 'الحادية عشرة', 'الثانية عشرة', 'الأخيرة'], NTHQ = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع'], COUNT = ['', '', '', 'ثلاثة', 'أربعة', 'خمسة', 'ست', 'سبعة', 'ثمانية'];
const MONTH = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], month = iso => MONTH[+iso.slice(5, 7) - 1] + ' ' + iso.slice(0, 4), quarter = q => NTHQ[+q[6]] + ' ' + q.slice(0, 4);

// board 1
{ const above = QS.map(q => sg(q) > sg(q, 0)), from = QS[above.lastIndexOf(false) + 1]; ok(from.endsWith('Q4'), 'above the Kingdom since the end of a year');
  has(LENS.g.h, `الباحة من ${NTH[place(i => sg(Q0, i))]} إلى ${NTH[place(i => sg(Q1, i))]}`, `من ${r(sg(Q0), 0)}% إلى ${r(sg(Q1), 0)}%`); has(LENS.g.p, `أكبر ارتفاع بين المناطق الثلاث عشرة منذ ${Q0.slice(0, 4)}: ${r(sg(Q1) - sg(Q0), 0)} نقطة`, `وفوق متوسط المملكة منذ نهاية ${from.slice(0, 4)}`);
  has(LENS.c.h, 'ثانية المملكة', `في كل ربع منذ ${Q0.slice(0, 4)}`); has(LENS.c.p, `${r(sc(Q1), 0)}%، ومتوسط المملكة ${r(sc(Q1, 0), 0)}%`); has(LENS.t.h, `${r(st(Q1), 0)} امرأة: المرتبة ${NTH[place(i => st(Q1, i))]} في المملكة`); }
has(LENS.g.h, r(sg(Q0), 0) + '%', r(sg(Q1), 0) + '%'); has(LENS.g.p, r(sg(Q1) - sg(Q0), 0) + ' نقطة');
ok(place(i => sg(Q0, i)) === 13 && place(i => sg(Q1, i)) === 6, 'GOSI: 13th, then 6th'); ok(place(i => sg(Q1, i) - sg(Q0, i)) === 1, 'the largest rise of the 13');
ok(QS.every(q => (sg(q) > sg(q, 0)) === (q >= '2023-Q4')), 'above the Kingdom since the end of 2023 and in no earlier quarter');
ok(QS.every(q => place(i => sc(q, i)) === 2), 'civil service: second in every quarter'); has(LENS.c.p, r(sc(Q1), 0) + '%', r(sc(Q1, 0), 0) + '%');
has(LENS.t.h, r(st(Q1), 0) + ' امرأة'); has(LENS.t.p, r(st(Q1, 0)) + '%'); ok(place(i => st(Q1, i)) === 2 && place(i => st(Q0, i)) === 3, 'both registers: 2nd now, 3rd in 2017');
ok(QS.every(q => { const first = IDS.reduce((a, i) => sc(q, i) > sc(q, a) ? i : a, 1); return S.civil.find(x => x['Province ID'] === first).Province === 'عسير'; }), 'Asir leads the civil service in every quarter');
const grown = p => r(100 * (G(F, Q1, p) / G(F, Q0, p) - 1), 0), covid = p => r(100 * (G(F, '2020-Q4', p) / G(F, '2019-Q4', p) - 1)); ok([grown(BAHA), grown(0), covid(BAHA), covid(0)].join() === '173,138,17.6,8.2', 'women in GOSI since 2017 and in the pandemic year: ' + [grown(BAHA), grown(0), covid(BAHA), covid(0)]);
const total15 = (t, k, m) => [...new Set(S.unemp.map(x => x.Quarter))].filter(q => { const f = (T, p) => S[T].find(x => x.Nationality === 'سعودي' && x.Sex === A && x.Quarter === q && (!p || x['Province ID'] === p))[m]; return Math.abs(f(t, 15) - f(k)) > .06; }); ok(total15('unemp', 'unempK', 'Unemployment Rate').join() === ['2021', '2022'].flatMap(y => [1, 2, 3, 4].map(i => `${y}-Q${i}`)).join(), 'the regional table differs from the Kingdom table in 2021 and 2022 only');

// the source's inconsistent quarters: a region whose count of Saudis leaves its level by more than a quarter, and comes back
const tally = q => IDS.map(i => G(A, q, i)), step = (i, j) => G(A, QS[j], i) / G(A, QS[j - 1], i) - 1, jumps = IDS.flatMap(i => QS.map((q, j) => j && Math.abs(step(i, j)) > .25 ? `${i}:${q}` : '').filter(Boolean));
ok(jumps.join(' ') === '3:2019-Q4 3:2021-Q1 3:2021-Q2 3:2022-Q3 9:2019-Q4 9:2021-Q1 9:2021-Q2 9:2022-Q3', 'only Madinah and the Northern Borders leave their level, at the same four quarters: ' + jumps);
const ODDQ = QS.filter(q => q >= '2019-Q4' && q <= '2022-Q2' && q !== '2021-Q1'); ok(D.odd.r.join() === '2,8' && D.odd.q.join() === ODDQ.join() && D.reg[2] === 'المدينة المنورة' && D.reg[8] === 'الحدود الشمالية', 'the page marks those two regions in those ten quarters');
{ const gapq = QS.filter(q => q > ODDQ[0] && q < ODDQ.at(-1) && !ODDQ.includes(q)); ok(gapq.length === 1, 'one consistent quarter inside the span'); has(FT[0], `من الربع ${quarter(ODDQ[0])} إلى ${quarter(ODDQ.at(-1))} عدا ${quarter(gapq[0])}`, `يقفز سعوديو الحدود الشمالية من ${G(A, '2019-Q3', 9).toLocaleString('en-US')} إلى ${G(A, '2019-Q4', 9).toLocaleString('en-US')} ويهبط سعوديو المدينة المنورة من ${G(A, '2019-Q3', 3).toLocaleString('en-US')} إلى ${G(A, '2019-Q4', 3).toLocaleString('en-US')}`, `من الربع ${quarter(Q0)} إلى ${NTHQ[+Q1[6]]} ${Q1.slice(0, 4)}`); }
has(FT[0], ...[[9, '2019-Q3'], [9, '2019-Q4'], [3, '2019-Q3'], [3, '2019-Q4']].map(([i, q]) => G(A, q, i).toLocaleString('en-US')), 'ارتفعت حصة الباحة ' + r(sg('2022-Q3') - sg('2022-Q2')) + ' نقاط دفعة واحدة في الثالث من 2022');
{ const k = QS.map(q => 100 * IDS.reduce((a, i) => a + G(F, q, i), 0) / IDS.reduce((a, i) => a + G(A, q, i), 0)), j = QS.indexOf('2021-Q1'), up = k[j] - k[j - 1], down = k[j] - k[j + 1], rest = k.map((v, i) => i ? Math.abs(v - k[i - 1]) : 0).filter((_, i) => i !== j && i !== j + 1); has(FT[0], 'تعلو حصة النساء في المملكة ' + r(up) + ' نقطة في الربع الأول 2021 وحده'); ok(up > Math.max(...rest) && down > Math.max(...rest), "the Kingdom's share of women leaves its level in 2021-Q1 alone, and comes back"); }
has(LENS.c.ft, 'الخدمة المدنية', 'الربع الثاني 2026'); ok(!/متقطع|4\.6|التأمينات/.test(LENS.c.ft), 'the civil service has no broken line to explain');
const whole = QS.map(q => tally(q).reduce((a, b) => a + b, 0)); ok(whole.every((v, j) => !j || Math.abs(v / whole[j - 1] - 1) < .06), "the Kingdom's total has no such step"); ok(ODDQ.every(q => sg(q, 3) > sg(q) && sg(q, 9) > sg(q)) && ['2019-Q3', '2022-Q3'].every(q => sg(q, 3) > sg(q) && sg(q, 9) > sg(q)), "both regions stand above Al-Baha before, through and after, so its rank does not turn on them");

// where Al-Baha's place turns on the two regions: not in the women's shares (each keeps its side all through), but in growth, where a yearly mean of odd quarters puts them on the other side
{ const YY = [2019, 2020, 2021, 2022], side = (f, i, l) => new Set(l.map(q => f(q, i) > f(q))).size === 1, near = QS.filter(q => q >= '2019-Q1' && q <= '2022-Q4'); ok([3, 9].every(i => side(sg, i, near) && side(st, i, near)), "the women's shares: the two regions keep their side of Al-Baha from 2019 to 2022");
  const mean = (s, y, i) => { const v = QS.filter(q => q.startsWith(y)).map(q => G(s, q, i)); return v.reduce((a, b) => a + b, 0) / v.length; }, gr = (s, y, i) => mean(s, y, i) / mean(s, 2017, i), clean = (s, i) => QS.filter(q => /2019-Q[123]|2022-Q[34]/.test(q)).map(q => G(s, q, i) / mean(s, 2017, i) > G(s, q, BAHA) / mean(s, 2017, BAHA));
  ok([F, M].every(s => YY.some(y => [3, 9].some(i => !clean(s, i).includes(gr(s, y, i) > gr(s, y, BAHA))))), 'growth: in some of those years a region stands where none of its consistent quarters puts it');
  ok(X.IND.length === 8 && FT[2].includes('لا تُحسب مرتبة النمو في تلك السنوات') && UNRANKED.why.includes('من 2019 إلى 2022'), 'and the page says that it gives growth no place in those years'); }

// the private sector's own count, from the series rows copied out of the register
const row = (id, p) => SER.find(x => x.id === id && x['الفترة'] === p), num = (id, p, k = 'قيمة الباحة') => row(id, p)[k], KSA = 'القيمة الوطنية', en = v => v.toLocaleString('en-US'), P2 = '2026-Q2', L = LENS.p, plain = s => s.replace(/<[^>]+>/g, '');
{ const [, w, k] = row('LAB-PRIV-SAU', P2)['التعريف المعتمد'].match(/([\d.]+)%.*?([\d.]+)%/); has(L.h, `${w}% من السعوديين نساء، والمملكة ${k}%`); has(L.ft, `${w}% و${k}%`, 'الربع الثاني 2026 والربع الرابع 2024'); }
has(L.p, `${en(num('LAB-PRIV-SAU', P2))} سعودياً وسعودية من ${en(num('LAB-PRIV', P2))} عاملاً، أي`); ok(row('LAB-PRIV-SAU', P2)['التعريف المعتمد'].includes('47.5%') && row('LAB-PRIV-SAU', P2)['التعريف المعتمد'].includes('41.9%') && D.priv.w === 47.5 && D.priv.wk === 41.9, "the women's shares are those of the series row");
has(L.p, en(num('LAB-PRIV-SAU', P2)), en(num('LAB-PRIV', P2)), r(100 * num('LAB-PRIV-SAU', P2) / num('LAB-PRIV', P2)) + '%', r(100 * num('LAB-PRIV-SAU', P2, KSA) / num('LAB-PRIV', P2, KSA)) + '%'); has(L.ft, '47.5%', '41.9%');
ok(r(100 * num('LAB-PRIV-SAU', P2) / num('LAB-PRIV', P2), 2) === String(num('LAB-PRIV-SAUSH', P2)) && r(100 * num('LAB-PRIV-SAU', P2, KSA) / num('LAB-PRIV', P2, KSA), 2) === String(num('LAB-PRIV-SAUSH', P2, KSA)), "the Saudi share is the series' own: 13.03 and 19.76");
ok([D.priv.n, D.priv.s, D.priv.nk, D.priv.sk, D.priv.was.n, D.priv.was.s].join() === [num('LAB-PRIV', P2), num('LAB-PRIV-SAU', P2), num('LAB-PRIV', P2, KSA), num('LAB-PRIV-SAU', P2, KSA), num('LAB-PRIV', '2024-Q4'), num('LAB-PRIV-SAU', '2024-Q4')].join() && D.priv.s - D.priv.was.s === -154, 'the private sector now and at the end of 2024');
ok([D.est.n, D.est.sme].join() === '26568,11000' && num('REF-EST', '2024') === 26568 && num('REF-EST-SME', '2024') === 11000, 'establishments'); has(plain(PRIV.est), en(num('REF-EST', '2024', KSA)), en(num('REF-EST-SME', '2024', KSA)));
ok(num('LAB-GOSI', P2) === D.all[11] && num('LAB-GOSI', P2, KSA) === D.all.reduce((a, b) => a + b, 0), 'the social insurance total is the same in both sources');

// what the cards of board 1 say in words
const reg = { g: G, c: V, t: (s, q, p) => G(s, q, p) + V(s, q, p) }, women = (k, p) => 100 * reg[k](F, Q1, p) / reg[k](A, Q1, p), held = k => 100 * reg[k](F, Q1) / (reg[k](F, Q1) + reg[k](M, Q0));
ok(Object.keys(reg).map(k => [r(held(k), 0), held(k) < women(k, 0), 1 + IDS.filter(i => i !== BAHA && women(k, i) > held(k)).length].join()).join(' ') === '36,true,12 45,false,9 42,false,10', 'the share had the men stayed as many as in 2017');
const fell = IDS.filter(i => reg.t(A, Q1, i) < reg.t(A, Q0, i)); ok(fell.join() === String(BAHA) && r(100 * (reg.t(A, Q1) / reg.t(A, Q0) - 1)) === '-6.6' && r(100 * (reg.t(A, Q1, 0) / reg.t(A, Q0, 0) - 1)) === '40.1', "registered Saudis: only Al-Baha's total fell, by 6.6%, the Kingdom's rose by 40.1%");

// board 2
const LAST4 = ['2025-Q3', '2025-Q4', '2026-Q1', '2026-Q2']; // the survey's 2026: a full year of seasons
const U = (s, y, k, m = 'Unemployment Rate', t = k ? 'unempK' : 'unemp') => { const v = S[t].filter(x => x.Nationality === 'سعودي' && x.Sex === s && (y === 2026 ? LAST4.includes(x.Quarter) : x.Quarter.startsWith(y)) && (k || x['Province ID'] === BAHA)).map(x => x[m]); return v.reduce((a, b) => a + b, 0) / v.length; };
const gap = (s, y) => U(s, y) - U(s, y, 1), Y = [...Array(11)].map((_, i) => 2016 + i), one = (s, q, k) => S[k ? 'unempK' : 'unemp'].find(x => x.Nationality === 'سعودي' && x.Sex === s && x.Quarter === q && (k || x['Province ID'] === BAHA))['Unemployment Rate'];
has(SEX.t.h, r(gap(A, 2019)) + ' نقاط في 2019', r(gap(A, 2026)) + ' في آخر أربعة'); const Q26 = s => ['2026-Q1', '2026-Q2'].flatMap(q => [r(one(s, q)) + '%', r(one(s, q, 1)) + '%']);
{ const [a, k, b, l] = Q26(A); has(SEX.t.p, r(U(A, 2020)) + '%', `لمست ${a} في الربع الأول 2026، والمملكة ${k}، ثم عادت إلى ${b} في الربع الثاني، والمملكة ${l}`); } ok(Math.max(...Y.map(y => U(A, y))) === U(A, 2020), '2020 is the highest year');
has(SEX.f.h, r(gap(F, 2020)) + ' نقطة في سنة', r(gap(F, 2026)) + ' في آخر أربعة'); { const [a, k, b, l] = Q26(F); has(SEX.f.p, `لمست ${a} في الربع الأول 2026، دون المملكة (${k})، ثم عادت إلى ${b} في الربع الثاني، والمملكة ${l}`); ok(parseFloat(a) < parseFloat(k), 'women: under the Kingdom in 2026-Q1'); } has(SEX.f.p, `${r(U(F, 2026))}%، والمملكة ${r(U(F, 2026, 1))}%`);
has(SEX.m.h, r(gap(M, 2024)) + ' نقطة في 2024', r(gap(M, 2026)) + ' في آخر أربعة'); has(SEX.m.p, `${r(U(M, 2024))}%، والمملكة ${r(U(M, 2024, 1))}%`); ok(Y.every(y => (gap(M, y) < 0) === (y === 2018 || y === 2021)) && Y.every(y => Math.abs(gap(M, y)) <= gap(M, 2024)), 'men: above the Kingdom in every year but 2018 and 2021, the widest gap in 2024');

{ const out = Y.filter(y => gap(M, y) < 0), top = f => Y.reduce((a, y) => f(y) > f(a) ? y : a), PEAK = { t: A, f: F, m: M }; has(SEX.m.p, `في كل سنة إلا ${out.join(' و')}`, `وأوسع فارق سنوي في ${top(y => gap(M, y))}: `); has(SEX.m.h, `في ${top(y => gap(M, y))}،`);
  ok(top(y => U(A, y)) === 2020 && top(y => gap(F, y)) === 2020, "the year of the pandemic holds the peak of unemployment and the women's widest gap"); has(SEX.t.p, `ذروتها السنوية في سنة الجائحة: ${r(U(A, 2020))}%`); has(SEX.f.h, `${r(gap(F, 2020))} نقطة في سنة الجائحة`);
  ok(Object.entries(PEAK).every(([k, s]) => SEX[k].base === top(y => gap(s, y))), "each headline starts from its widest gap: " + Object.entries(PEAK).map(([k, s]) => k + top(y => gap(s, y)))); }
{ const q16 = [...new Set(S.unemp.map(x => x.Quarter))].sort()[0], differ = [...new Set(total15('unemp', 'unempK', 'Unemployment Rate').map(q => q.slice(0, 4)))]; has(FT[1], `و2016 من ربعها ${NTHQ[+q16[6]]}`, `من الربع ${NTHQ[+LAST4[0][6]]} ${LAST4[0].slice(0, 4)} إلى الربع ${NTHQ[+LAST4[3][6]]} ${LAST4[3].slice(0, 4)}`, `فالفارق في ${differ.join(' و')} تقريبي`);
  const p18 = [...new Set(S.part.filter(x => x['Province ID'] === BAHA && x.Nationality === 'سعودي' && x.Sex === A && x.Quarter.startsWith('2018')).map(x => x.Quarter))].sort(); ok(p18.join() === '2018-Q1,2018-Q2', "Al-Baha's participation in 2018, both sexes together: " + p18); has(FT[2], 'والمشاركة في 2018 من ربعيها الأولين', `بين ${ODDQ[0].slice(0, 4)} و${ODDQ.at(-1).slice(0, 4)}`); }

// the employment ratio: the Kingdom's is participation x (1 - unemployment); it must give the published value where there is one
const rateK = (t, m, s, q) => S[t].find(x => x.Nationality === 'سعودي' && x.Sex === s && x.Quarter === q)[m], epK = (s, q) => rateK('partK', 'Participation Rate', s, q) * (1 - rateK('unempK', 'Unemployment Rate', s, q) / 100), epB = (s, q) => S.emp.find(x => x.Nationality === 'سعودي' && x.Sex === s && x.Quarter === q && x['Province ID'] === BAHA).Ratio;
ok(r(epK(A, '2025-Q4'), 2) === String(num('LAB-EMPPOP', '2025-Q4', KSA)), `the Kingdom's ratio in 2025-Q4: ${epK(A, '2025-Q4')}`); ok(r(epB(A, '2025-Q4'), 2) === String(num('LAB-EMPPOP', '2025-Q4')) && r(epB(A, P2), 2) === String(num('LAB-EMPPOP', P2)), "Al-Baha's ratio is the series'");
ok(EPQ.map(a => a[0]).join() === '2025-Q4,2026-Q2' && EPQ.every(([q]) => [['t', A], ['f', F], ['m', M]].every(([k, s]) => Math.abs(X.emp(k, 11, q) - epB(s, q)) < .006 && Math.abs(X.emp(k, -1, q) - epK(s, q)) < 1e-9)), 'module, employment ratio');

has(LENS.t.p, 'ثالثة في مطلع 2017');

// board 3
const top = X.IND.filter(d => X.rank(i => d.f(i, 2026), d.hi) <= 3).length; ok(top === 3 && X.IND.length === 8, 'three of eight indicators in the first three'); has(B[2].h, `بين الثلاث الأولى في ${COUNT[top]} مؤشرات من ${COUNT[X.IND.length]}ة`.replace('ةة', 'ة'));
{ const at = k => { const d = X.IND.find(d => d.k === k); return X.rank(i => d.f(i, 2026), d.hi); }, all = X.IND.map(d => at(d.k)).sort((a, b) => b - a); ok(at('gm') === all[0] && at('pt') === all[1], `men's growth stands lowest, and nothing else is lower than participation: ${X.IND.map(d => d.k + at(d.k))}`); has(B[2].h, 'وأمامنا جبل: المشاركة وعدد المشتركين الرجال'); }
const pay = [...new Set(S.sal.map(x => x['Office ID']))].map(o => { const g = s => S.sal.find(x => x['Office ID'] === o && x.Year === 2022 && x.Nationality === 'سعودي' && x.Sex === s)['Average Salaries']; return [o, g(F) / g(M)]; }).sort((a, b) => b[1] - a[1]);
ok(pay.length === 22 && pay.findIndex(a => a[0] === 19) === 2 && Math.max(...S.sal.map(x => x.Year)) === 2022, 'pay ratio: third of 22 offices, 2022'); const sal = (y, s) => S.sal.find(x => x['Office ID'] === 19 && x.Year === y && x.Nationality === 'سعودي' && x.Sex === s)['Average Salaries'];
ok(r(100 * sal(2016, F) / sal(2016, M), 0) === '97' && D.pay16 === 97.3, 'pay ratio in 2016');
const place22 = s => 1 + pay.filter(([o]) => S.sal.find(x => x['Office ID'] === o && x.Year === 2022 && x.Nationality === 'سعودي' && x.Sex === s)['Average Salaries'] > sal(2022, s)).length; ok(place22(F) === 18 && place22(M) === 19, 'pay itself: women 18th, men 19th of 22');

// board 4: a figure shown for an event stands in the event's own words
const digits = s => s.replace(/[,+]/g, ''); D.ev.filter(e => e.n).forEach(e => { const n = digits(e.n[0]), t = digits(e.e).replace(/30 ألف/, '30000').replace('ثلاثة أسابيع', ''); ok(/^\d+$/.test(n) ? new RegExp(`(^|\\D)${n}(\\D|$)`).test(t) : false, `event ${e.i}: ${e.n[0]} is not in its text`); });
const every = [...D.ev, ...D.ev.flatMap(e => e.also || [])]; ok(new Set(every.map(e => e.u)).size === every.length && [...every, ...D.nat, ...D.nat.flatMap(e => e.also || [])].every(e => /^https:\/\//.test(e.u)), 'every event has its own public source');
ok(D.ev.length === 80 && D.nat.length === 12 && [52, 303, 468, 674].every(i => D.ev.some(e => e.i === i)) && !D.ev.some(e => e.i === 968), '80 events and 12 national decisions, 968 told inside 969');
// each line of the figures card stands on events of its own matter and its own dates; and what the texts say of single events
{ const E = i => D.ev.find(e => e.i === i), KEY = ['جول', 'ملتقى التوظيف', 'التوطين بالاستثمار الاجتماعي', 'وعد الباحة']; FIG.forEach((f, k) => f.ids.forEach(i => ok(E(i)?.e.replace(/[«»]/g, '').includes(KEY[k]), `the figures card: event ${i} is not of the matter of «${f.t}»`))); const iso = FIG[0].ids.map(i => E(i).iso).sort();
  has(FIG[0].t, `${COUNT[iso.length]} إعلانات بين ${month(iso[0])} و${month(iso.at(-1))}`); has(FIG[1].t, `ملتقى التوظيف ${E(1086).y}`); has(FIG[2].t, `(${E(807).y})`, `لمئة عقد (${E(838).y})`); has(FIG[3].t, E(969).n[1]); ok(E(807).n[0] === '100' && E(838).n[0] === '100', 'a hundred hired, then a memorandum for a hundred');
  has(plain(CTX.npo({ n: D.npo })), `${E(807).n[0]} شاب وشابة بعقود سنتين (${E(807).y})`, `${E(838).n[0]} عقد (${E(838).y})`, `${num('NPO-ASSOC', '2026-11')} جمعية`); has(B[3].h, `بأجور ${E(39).n[0]} عاملاً في ${E(39).y}`); has(FT[3], `من ${month(D.ev[0].iso)} إلى ${month(D.ev.at(-1).iso)}`); has(plain(CTX.law({ n: 1, a: 1, k: 1 })), 'من بداية 2026 إلى مطلع يوليو'); ok(row('JUS-CASES', '2026-H1')['التعريف المعتمد'].includes('من بداية 2026 حتى مطلع يوليو'), 'the span of the labour cases'); }
D.ev.filter(e => e.v).forEach(e => e.v.forEach(g => ok([e, ...(e.also || [])].some(a => a.e.includes(g)), `event ${e.i}: tagged ${g}, which its words do not name`))); ok(['المخواة', 'قلوة', 'بلجرشي', 'العقيق', 'المندق', 'الحجرة'].every(g => D.ev.some(e => e.v?.includes(g))), 'six governorates are named');
{ const c = num('JUS-CASES', '2026-H1'), t = plain(CTX.law({ n: c, a: r(1e4 * c / num('LAB-PRIV', P2)), k: r(1e4 * num('JUS-CASES', '2026-H1', KSA) / num('LAB-PRIV', P2, KSA)) })); has(t, '47 قضية', '9.8 لكل 10,000', 'والمملكة 5.5'); ok(D.law.cases === c && D.npo === num('NPO-ASSOC', '2026-11') && D.npo === 199, 'labour cases and associations'); const s = row('JUS-SETTLE', '2020 إلى 2022'), all = s['قيمة الباحة'], done = s['انتهت بالصلح']; has(FT[3], `بين 2020 و2022: ${all} دعوى في المنطقة، انتهت ${done} منها بالصلح (${r(s['نسبتها'])}%)، وفي مكاتب الملف كلها ${r(s['نسبة مكاتب الملف كلها'])}%`); ok(r(100 * done / all) === r(s['نسبتها']), 'settled share'); }
FIG.slice(1).forEach(f => ok(f.ids.some(i => D.ev.find(e => e.i === i).n?.[0] === f.b), `the figures card: ${f.b} is not the figure of any of its events`));
const rounds = FIG[0].ids.map(i => +digits(D.ev.find(e => e.i === i).n[0])).reduce((a, b) => a + b, 0); ok(FIG[0].b === (1000 * Math.floor(rounds / 1000)).toLocaleString('en-US') + '+', `inspection rounds: ${rounds}, the card says ${FIG[0].b}`);
has(B[3].h, '74', '2016', '30 ألف', 'حتى 2028'); has(FT[3], 'فبراير 2016', 'سبتمبر 2026'); ok(D.ev[0].iso.startsWith('2016-02') && D.ev.at(-1).iso.startsWith('2026-09'), 'the events run from February 2016 to September 2026');

// board 5
const sa = G(A, Q1), ks = G(A, Q1, 0), f0 = G(F, Q1); has(B[4].h, r(ks / sa, 0)); has(FT[4], sa.toLocaleString('en-US'), ks.toLocaleString('en-US')); [JOBS.swap.n, JOBS.swap.ft, JOBS.new.ft].forEach(t => has(t, en(D.all[11])));
let need = 0; while (place(i => i === BAHA ? 100 * (f0 + need) / (sa + need) : sg(Q1, i)) >= 6) need++; ok(need === 6 && X.above[0].need === 6, 'six more women pass the next region, got ' + need); has(B[4].h, `${r(ks / sa, 0)} وظيفة في المملكة، و${COUNT[need]} مشتركات يكفين لصعود مرتبة`);
const both = p => S.gosi.filter(x => x.Quarter === Q1 && x.Sex === A && ['سعودي', 'غير سعودي'].includes(x.Nationality) && (!p || x['Province ID'] === p) && x['Province ID'] <= 13).reduce((a, x) => a + x.Participants, 0);
let more = 0; while ((sa + more) / both(BAHA) < ks / both(0)) more++; ok(more === X.saudiGoal(), `the Kingdom's share of Saudis needs ${more}, the page says ${X.saudiGoal()}`); ok(G(M, Q0) - G(M, Q1) === X.menGoal, 'men since early 2017');

/* the whole of the page's data against its sources, cell by cell; and the seal the data build leaves, for the wording that comes from the register */
{ const SEXES = { f: F, m: M, t: A }, cell = (t, m, sx, q, p) => S[t].find(x => x.Nationality === 'سعودي' && x.Sex === SEXES[sx] && x.Quarter === q && (p === undefined || x['Province ID'] === p))?.[m] ?? null, same = (what, got, want) => { const o = got.flatMap((a, i) => a === want[i] ? [] : [i]); ok(got.length === want.length && !o.length, `${what}: ${o.length} of ${want.length} cells differ from the source, the first at ${o[0]}: ${got[o[0]]}, not ${want[o[0]]}`); return want.length; };
  let n = 0; for (const [k, t, m, qs, digits] of [['g', 'gosi', 'Participants', D.aq], ['c', 'civil', 'Employees', D.aq], ['u', 'unemp', 'Unemployment Rate', D.sq], ['p', 'part', 'Participation Rate', D.sq], ['e', 'emp', 'Ratio', D.eq, 2]]) for (const sx of Object.keys(D[k])) n += same(`${t} ${sx}`, D[k][sx].flat(), IDS.flatMap(p => qs.map(q => { const v = cell(t, m, sx, q, p); return digits && v !== null ? +v.toFixed(digits) : v; })));
  for (const [k, t, m] of [['uk', 'unempK', 'Unemployment Rate'], ['pk', 'partK', 'Participation Rate']]) for (const sx of 'fmt') n += same(`${t} ${sx}`, D[k][sx], D.sq.map(q => cell(t, m, sx, q)));
  n += same('all participants', D.all, IDS.map(p => S.gosi.filter(x => x.Quarter === Q1 && x.Sex === A && ['سعودي', 'غير سعودي'].includes(x.Nationality) && x['Province ID'] === p).reduce((a, x) => a + x.Participants, 0))); n += same('pay', D.pay.flatMap(o => [o.f, o.m]), [...new Set(S.sal.map(x => x['Office ID']))].sort((a, b) => a - b).flatMap(o => [F, M].map(s => Math.round(S.sal.find(x => x['Office ID'] === o && x.Year === 2022 && x.Nationality === 'سعودي' && x.Sex === s)['Average Salaries']))));
  ok(n > 5900 && D.reg.join() === IDS.map(p => S.unemp.find(x => x['Province ID'] === p).Province).join(), `the data hold ${n} cells and the source's regions in its order`);
  const LE = json('sources/labour-events.json'); for (const [k, l] of [['ev', LE.ev], ['nat', LE.national]]) { ok(D[k].length === l.length, `${k}: as many as were chosen`); for (const e of l) { const d = D[k].find(a => a.i === e.id); ok(d && (!e.text || d.e === e.text) && (d.t || '') === (e.t || '') && JSON.stringify(d.n || 0) === JSON.stringify(e.n || 0) && (!e.iso || d.iso === e.iso) && (d.also || []).map(a => a.i).join() === (e.also || []).join(), `event ${e.id}: not as sources/labour-events.json has it (run npm run data)`); } }
  for (const [p, h] of Object.entries(json('sources/seal.json'))) ok(createHash('sha256').update(readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n')).digest('hex') === h, `${p} has changed since the data were built: run npm run data`); }

// the page's module against the same source
QS.forEach((q, j) => { ok(Math.abs(X.share('g', 11, j) - sg(q)) < 1e-9 && Math.abs(X.share('t', -1, j) - st(q, 0)) < 1e-9 && X.rank(i => X.share('g', i, j)) === place(i => sg(q, i)), 'module, register ' + q); });
Y.forEach(y => ok([['t', A], ['f', F], ['m', M]].every(([k, s]) => Math.abs(X.rate('u', k, 11, y) - U(s, y)) < 1e-9 && Math.abs(X.rate('u', k, -1, y) - U(s, y, 1)) < 1e-9), 'module, survey ' + y));
console.log(`${good} checks passed${bad ? `, ${bad} FAILED` : ''}`); process.exitCode = bad ? 1 : 0;
