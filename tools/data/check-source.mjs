// Asks DataSaudi the queries saved in sources/ (key `q`) again and says what changed since they were read: new quarters, revised
// values, rows that are gone. It writes nothing: a person brings the new figures in, by the steps printed below.
// Exit code: 0 the source is as it was read, 10 it has changed, 2 it could not be read, or answers in another shape, or this file failed.
// Never 1: Node ends a file that does not even load with it, and that says nothing about the figures.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.on('uncaughtException', x => { console.error(x); process.exit(2); });
const DIR = fileURLToPath(new URL('../../sources/', import.meta.url)), FILE = readdirSync(DIR).filter(f => /^datasaudi-labour-.*\.json$/.test(f)).sort().at(-1);
const S = JSON.parse(readFileSync(DIR + FILE, 'utf8')), API = 'https://api.datasaudi.sa/tesseract/data.jsonrecords?locale=ar&cube=';
const NAME = { unemp: 'unemployment, regions', unempK: 'unemployment, Kingdom', part: 'participation, regions', partK: 'participation, Kingdom', emp: 'employed to population', gosi: 'social insurance', civil: 'civil service', sal: 'pay in the private sector' };
const STEPS = `
What to do:
1. Save the answers to the eight queries (key "q" of sources/${FILE}) in a new file beside it, in the same form, named by its day.
2. Put its name in tools/data/build-data.mjs (twice), tools/verify/check-copy.mjs and tools/verify/simulator.mjs, and in the table of docs/SOURCES.md.
   Then delete the old file from sources/: git keeps it, and npm test refuses a file there that the seal does not list.
3. npm run data, then npm test: it names each sentence whose figure is no longer right.
4. Read the headlines and docs/SOURCES.md against the new figures, then publish.
5. Close this issue. A later change opens another one, whether this one is closed or not.`;
const ask = async q => { for (let n = 1; ; n++) try { const r = await fetch(API + q, { signal: AbortSignal.timeout(90000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return (await r.json()).data; } catch (x) { if (n === 3) throw x; await new Promise(d => setTimeout(d, 5000 * n)); } };
const columns = r => Object.keys(r).filter(a => !a.endsWith(' ID')).sort().join(', ');
let changed = false, cells = 0;
for (const [k, q] of Object.entries(S.q)) {
  const m = q.split('measures=')[1].replaceAll('+', ' '), key = r => Object.keys(r).filter(a => a !== m && !a.endsWith(' ID')).sort().map(a => a + '=' + r[a]).join('|');
  const read = async () => {
    const rows = await ask(q); if (!rows?.length) throw new Error('no rows');
    const want = columns(S[k][0]), other = rows.map(columns).find(c => c !== want); if (other !== undefined) throw new Error(`its columns were ${want}, and are ${other}`);
    const was = new Map(S[k].map(r => [key(r), r[m]])), now = new Map(rows.map(r => [key(r), r[m]]));
    return { rows, was, now, added: [...now.keys()].filter(a => !was.has(a)), gone: [...was.keys()].filter(a => !now.has(a)), moved: [...was].filter(([a, v]) => now.has(a) && now.get(a) !== v) };
  };
  let d; try { d = await read(); /* an answer cut short looks like rows that are gone: ask once more */ if (d.gone.length) d = await read(); } catch (x) { console.error(`${k} (${NAME[k]}): not read (${x.message})`); process.exit(2); }
  const { rows, was, now, added, gone, moved } = d, t = 'Quarter' in rows[0] ? 'Quarter' : 'Year', last = a => a.map(r => String(r[t])).sort().at(-1), some = (what, a) => a.slice(0, 5).forEach(x => console.log(`   ${what}: ${x}`));
  cells += was.size; if (added.length || gone.length || moved.length) changed = true;
  console.log(`${k} (${NAME[k]}): ${was.size} cells, ${added.length} new, ${moved.length} revised, ${gone.length} gone; last ${last(S[k])}, at the source ${last(rows)}`);
  some('new', added); some('revised', moved.map(([a, v]) => `${a}: ${v} is now ${now.get(a)}`)); some('gone', gone);
}
console.log(changed ? `CHANGED since ${S.read}\n${STEPS}` : `SAME: ${cells} cells as read on ${S.read.slice(0, 10)}`); process.exitCode = changed ? 10 : 0;
