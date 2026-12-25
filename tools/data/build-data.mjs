// Writes src/data/labour.json from sources/ and the register's rows (never edit that file by hand). It also copies the few rows
// of the register's regional series that the page uses into sources/series-excerpt.json, so that the checks run without the register.
//   node tools/data/build-data.mjs [--rasd C:/dev/rasd-albaha/data]     (read only: nothing is ever written there)
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url)), args = process.argv.slice(2), i = args.indexOf('--rasd'), RASD = i < 0 ? 'C:/dev/rasd-albaha/data' : args[i + 1];
const json = p => JSON.parse(readFileSync(p, 'utf8'));
const S = json(join(ROOT, 'sources', 'datasaudi-labour-2026-12-23.json')), L = json(join(ROOT, 'sources', 'labour-events.json')), TOWNS = json(join(ROOT, 'sources', 'governorates-2022.json'));
const REG = new Map(json(join(RASD, 'register.json')).map(r => [r.id, r]));
const SEX = { f: 'إناث', m: 'ذكور', t: 'الإجمالي' }, SA = 'سعودي', P = [...Array(13)].map((_, k) => k + 1);
const must = (v, what) => { if (v === undefined || v === null || Number.isNaN(v)) throw new Error('missing: ' + what); return v; };
const uniq = a => [...new Set(a)].sort();

// one table as [region][period]; a hole stays null only where `holes` allows it
function table(name, measure, sex, periods, { region = true, nat = SA, holes = false } = {}) {
  const m = new Map(S[name].filter(r => r.Nationality === nat && r.Sex === SEX[sex]).map(r => [(region ? r['Province ID'] : 0) + '|' + r.Quarter, r[measure]]));
  const one = p => periods.map(q => { const v = m.get(p + '|' + q); return v === undefined && holes ? null : must(v, [name, sex, p, q].join(' ')); });
  return region ? P.map(one) : one(0);
}
const aq = uniq(S.gosi.map(r => r.Quarter)), sq = uniq(S.unemp.map(r => r.Quarter)), eq = uniq(S.emp.map(r => r.Quarter));
const both = (n, m, q, o) => ({ f: table(n, m, 'f', q, o), m: table(n, m, 'm', q, o) }), three = (n, m, q, o) => ({ ...both(n, m, q, o), t: table(n, m, 't', q, o) });
const last = aq.at(-1), all = p => S.gosi.filter(r => r.Quarter === last && r.Sex === SEX.t && (r.Nationality === SA || r.Nationality === 'غير سعودي') && r['Province ID'] === p).reduce((s, r) => s + r.Participants, 0);
const round = (t, k) => t.map(a => a.map(v => +v.toFixed(k)));
const emp = three('emp', 'Ratio', eq); for (const k in emp) emp[k] = round(emp[k], 2);
// the Kingdom's ratio is the table's own total row, found by its name: this subject has no table of the Kingdom
const KSA = 'المجموع الكلي', empK = Object.fromEntries(Object.keys(emp).map(k => [k, eq.map(q => +must(S.emp.find(r => r.Province === KSA && r.Nationality === SA && r.Sex === SEX[k] && r.Quarter === q)?.Ratio, `emp ${KSA} ${k} ${q}`).toFixed(2))]));

// GOSI offices' average pay, private sector, Saudis; the platform's Arabic office names are machine translations
const OFF = { 1: 'الرياض', 2: 'القصيم', 3: 'حائل', 4: 'الخرج', 5: 'جدة', 6: 'مكة المكرمة', 7: 'المدينة المنورة', 8: 'تبوك', 9: 'الطائف', 10: 'ينبع', 11: 'الشرقية', 12: 'الأحساء', 13: 'الجوف', 14: 'الجبيل', 15: 'حفر الباطن', 16: 'الحدود الشمالية', 17: 'عسير', 18: 'جازان', 19: 'الباحة', 20: 'نجران', 21: 'بيشة', 22: 'الدوادمي' };
const py = Math.max(...S.sal.map(r => r.Year)), pay = Object.entries(OFF).map(([k, n]) => { const g = s => must(S.sal.find(r => r['Office ID'] === +k && r.Year === py && r.Nationality === SA && r.Sex === SEX[s])?.['Average Salaries'], 'pay ' + n); return { n, f: Math.round(g('f')), m: Math.round(g('m')), b: +k === 19 ? 1 : 0 }; });

// the same ratio in the merger year
const p0 = s => S.sal.find(r => r['Office ID'] === 19 && r.Year === 2016 && r.Nationality === SA && r.Sex === SEX[s])['Average Salaries'], pay16 = +(100 * p0('f') / p0('m')).toFixed(1);
// Al-Baha's two averages, year by year from the merger to the last the table has
const PY = Array.from({ length: py - 2015 }, (_, k) => 2016 + k), wage = s => PY.map(y => Math.round(must(S.sal.find(r => r['Office ID'] === 19 && r.Year === y && r.Nationality === SA && r.Sex === SEX[s])?.['Average Salaries'], `pay ${y} ${s}`))), payHist = { y: PY, f: wage('f'), m: wage('m') };

const names = new Map(S.unemp.map(r => [r['Province ID'], r.Province]));
// the governorates an event names, read from the words the page shows (its own and its later rows'), so a tag cannot outrun the text
const GOV = ['بلجرشي', 'المندق', 'المخواة', 'العقيق', 'قلوة', 'القرى', 'الحجرة', 'غامد الزناد', 'بني حسن'];
const event = e => { const r = must(REG.get(e.id), 'register row ' + e.id); if (!/^https?:/.test(r.url || '')) throw new Error('no public source: ' + e.id);
  const iso = e.iso || r.g, also = (e.also || []).map(id => event({ id })), words = [e.text || r.text, ...also.map(a => a.e)].join(' '), v = GOV.filter(g => words.includes(g));
  return { i: e.id, ...(also.length ? { also } : {}), ...(v.length ? { v } : {}), iso, y: +iso.slice(0, 4), ...(e.t ? { t: e.t } : {}), ...(e.n ? { n: e.n } : {}), e: e.text || r.text.replace(/^الباحة: /, ''), s: r.src.replace(/^X:? @?/, '').replace(/^@/, ''), u: r.url }; };

/* the regional series: the rows the page uses, copied as they stand */
const WANT = [['REF-POP', '2022'], ['REF-EST', '2023'], ['REF-EST', '2024'], ['REF-EST-SME', '2024'], ['LAB-EMPPOP', '2025-Q4'], ['LAB-EMPPOP', '2026-Q2'], ['LAB-PRIV', '2024-Q4'], ['LAB-PRIV', '2026-Q2'], ['LAB-PRIV-SAU', '2024-Q4'], ['LAB-PRIV-SAU', '2026-Q2'], ['LAB-PRIV-SAUSH', '2026-Q2'], ['LAB-GOSI', '2026-Q2'], ['CIV-TERM', '2026-Q2'], ['SOC-SS', '2022'], ['EMP-SS', '2024'], ['NPO-ASSOC', '2026-11'], ['JUS-CASES', '2026-H1'], ['JUS-SETTLE', '2020 إلى 2022']];
const series = json(join(RASD, 'series.json')), cols = ['المؤشر', 'الفترة', 'قيمة الباحة', 'القيمة الوطنية', 'التعريف المعتمد', 'المصدر المرجعي الوحيد', 'درجة التوثيق', 'معرّف المصدر'];
// the register keeps the outcome of the settlements in a remark: only its three figures are copied
const settlement = t => { const m = must(t.match(/بالصلح (\d+) دعوى \(([\d.]+)%\) مقابل ([\d.]+)%/), 'the settlement figures'); return { 'انتهت بالصلح': +m[1], 'نسبتها': +m[2], 'نسبة مكاتب الملف كلها': +m[3] }; };
const at = c => must(series.headers.indexOf(c) + 1 || null, 'series column ' + c) - 1;
const rows = WANT.map(([k, p]) => { const r = must(series.rows.find(r => r[0] === k && r[at('الفترة')] === p), `series row ${k} ${p}`); return { id: k, ...Object.fromEntries(cols.map(c => [c, r[at(c)]])), ...(k === 'JUS-SETTLE' ? settlement(r[at('ملاحظة منهجية')]) : {}) }; });
/* two stops before anything is written: the ten governorates make the region, under the names the events use; the reasons make the 558 */
const people = rows.find(r => r.id === 'REF-POP'), ten = TOWNS.rows.reduce((s, r) => s + r.pop, 0);
if (ten !== people['قيمة الباحة']) throw new Error(`the governorates add up to ${ten}, the region is ${people['قيمة الباحة']}`);
if (uniq(TOWNS.rows.map(r => r.n)).join() !== uniq(['الباحة', ...GOV]).join() || TOWNS.rows.length !== GOV.length + 1) throw new Error('the governorates are not the ten that the events name');
const left = rows.find(r => r.id === 'CIV-TERM'), why = must(left['التعريف المعتمد'].match(/^(\d+) تقاعداً مبكراً \((\d+) تعليمياً\) \+ (\d+) نقلاً لنظام آخر \+ (\d+) أخرى$/), 'the reasons for leaving').slice(1).map(Number);
if (why[0] + why[2] + why[3] !== left['قيمة الباحة'] || why[1] > why[0]) throw new Error('the reasons for leaving do not make the total');
writeFileSync(join(ROOT, 'sources', 'series-excerpt.json'), JSON.stringify({ note: 'Rows of the regional series kept in the unified register, copied by tools/data/build-data.mjs: only the rows and columns the page uses.', rows }, null, 1) + '\n');
const V = (k, p) => { const r = rows.find(r => r.id === k && r['الفترة'] === p); return { b: r['قيمة الباحة'], k: r['القيمة الوطنية'], d: r['التعريف المعتمد'] }; };
const women = V('LAB-PRIV-SAU', '2026-Q2').d.match(/([\d.]+)%.*?([\d.]+)%/), settled = rows.find(r => r.id === 'JUS-SETTLE');
const priv = { q: '2026-Q2', n: V('LAB-PRIV', '2026-Q2').b, nk: V('LAB-PRIV', '2026-Q2').k, s: V('LAB-PRIV-SAU', '2026-Q2').b, sk: V('LAB-PRIV-SAU', '2026-Q2').k, w: +women[1], wk: +women[2], was: { q: '2024-Q4', n: V('LAB-PRIV', '2024-Q4').b, s: V('LAB-PRIV-SAU', '2024-Q4').b } };
const est = { y: 2024, n: V('REF-EST', '2024').b, nk: V('REF-EST', '2024').k, sme: V('REF-EST-SME', '2024').b, smek: V('REF-EST-SME', '2024').k, was: { y: 2023, n: V('REF-EST', '2023').b, nk: V('REF-EST', '2023').k } };
/* who left the government in the quarter (Saudis and others: not board 1's count), by reason; the beneficiaries empowered in a year beside the basic beneficiaries of an earlier one; the census */
const term = { q: '2026-Q2', n: left['قيمة الباحة'], nk: left['القيمة الوطنية'], early: why[0], teach: why[1], move: why[2], other: why[3] };
const ss = { y: 2024, n: V('EMP-SS', '2024').b, nk: V('EMP-SS', '2024').k, by: 2022, base: V('SOC-SS', '2022').b, basek: V('SOC-SS', '2022').k };
const pop = { y: TOWNS.year, n: people['قيمة الباحة'], nk: people['القيمة الوطنية'], g: TOWNS.rows.map(r => [r.n, r.pop]) };
const law = { cases: V('JUS-CASES', '2026-H1').b, casesk: V('JUS-CASES', '2026-H1').k, settle: V('JUS-SETTLE', '2020 إلى 2022').b, ok: settled['انتهت بالصلح'], okp: settled['نسبتها'], okpk: settled['نسبة مكاتب الملف كلها'] }, npo = V('NPO-ASSOC', '2026-11').b;

/* The source's own slip: a region whose count leaves its level by more than a quarter in one quarter of a year, and comes back
   the same way. Between the two steps the page draws it broken. Found by rule, not by name, so a corrected source clears it. */
const odd = {}; P.forEach(p => { let out = false; aq.forEach((q, j) => { if (!j) return; const t = k => S.gosi.find(r => r['Province ID'] === p && r.Nationality === SA && r.Sex === SEX.t && r.Quarter === aq[k]).Participants; if (Math.abs(t(j) / t(j - 1) - 1) > .25) out = !out; if (out) (odd[p - 1] ||= []).push(q); }); if (out) throw new Error('a step out with no step back: region ' + p); });
if (new Set(Object.values(odd).map(a => a.join())).size > 1) throw new Error('the odd quarters differ from region to region');
const by = (a, b) => a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : a.i - b.i;
const out = {
  read: S.read.slice(0, 10), reg: P.map(p => names.get(p)), aq, sq, eq,
  g: both('gosi', 'Participants', aq), c: both('civil', 'Employees', aq), all: P.map(all),
  u: three('unemp', 'Unemployment Rate', sq), uk: three('unempK', 'Unemployment Rate', sq, { region: false }),
  p: three('part', 'Participation Rate', sq, { holes: true }), pk: three('partK', 'Participation Rate', sq, { region: false, holes: true }), e: emp, ek: empK,
  payYear: py, pay, pay16, payHist, priv, est, term, ss, pop, law, npo, odd: { r: Object.keys(odd).map(Number), q: Object.values(odd)[0] || [] }, topics: L.topics, ev: L.ev.map(event).sort(by), nat: L.national.map(event).sort(by),
};
if (new Set(out.ev.map(e => e.i)).size !== out.ev.length) throw new Error('an event is listed twice');
writeFileSync(join(ROOT, 'src', 'data', 'labour.json'), JSON.stringify(out).replace(/(\{"i":)/g, '\n$1') + '\n');
// the seal: check-copy.mjs compares it, so a source changed without a new build, or labour.json changed by hand, fails the checks
const seal = p => createHash('sha256').update(readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n')).digest('hex');
writeFileSync(join(ROOT, 'sources', 'seal.json'), JSON.stringify(Object.fromEntries(['sources/beneficiaries-2022.json', 'sources/datasaudi-labour-2026-12-23.json', 'sources/governorates-2022.json', 'sources/labour-events.json', 'sources/series-excerpt.json', 'src/data/labour.json'].map(p => [p, seal(p)])), null, 1) + '\n');
console.log(`labour.json: ${out.ev.length} events (${out.ev.filter(e => e.n).length} with a figure), ${out.nat.length} national, ${aq.length} register quarters, ${sq.length} survey quarters; odd: ${out.odd.r.map(r => out.reg[r]).join(', ')} in ${out.odd.q.length} quarters, ${out.odd.q[0]} to ${out.odd.q.at(-1)}`);
