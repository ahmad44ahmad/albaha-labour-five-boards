// Asks DataSaudi the queries saved in sources/ (key `q`) again and says what changed since they were read: new quarters, revised
// values, rows that are gone. It reads only: a new quarter is brought in by a person, with `npm run data` and the claims beside it.
// Exit code: 0 the source is as it was read, 1 it has changed, 2 it could not be read, or this file failed.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// left alone, Node ends a failed script with 1, which here would say that the figures have changed
process.on('uncaughtException', x => { console.error(x); process.exit(2); });
const DIR = fileURLToPath(new URL('../../sources/', import.meta.url)), FILE = readdirSync(DIR).filter(f => /^datasaudi-labour-.*\.json$/.test(f)).sort().at(-1);
const S = JSON.parse(readFileSync(DIR + FILE, 'utf8')), API = 'https://api.datasaudi.sa/tesseract/data.jsonrecords?locale=ar&cube=';
const ask = async q => { for (let n = 1; ; n++) try { const r = await fetch(API + q, { signal: AbortSignal.timeout(90000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return (await r.json()).data; } catch (x) { if (n === 3) throw x; await new Promise(d => setTimeout(d, 5000 * n)); } };
let changed = false, cells = 0;
for (const [k, q] of Object.entries(S.q)) {
  const m = q.split('measures=')[1].replaceAll('+', ' '), key = r => Object.keys(r).filter(a => a !== m && !a.endsWith(' ID')).sort().map(a => a + '=' + r[a]).join('|');
  let rows; try { rows = await ask(q); if (!rows?.length) throw new Error('no rows'); } catch (x) { console.error(`${k}: not read (${x.message})`); process.exit(2); }
  const was = new Map(S[k].map(r => [key(r), r[m]])), now = new Map(rows.map(r => [key(r), r[m]])), t = 'Quarter' in rows[0] ? 'Quarter' : 'Year', last = a => a.map(r => String(r[t])).sort().at(-1);
  const added = [...now.keys()].filter(a => !was.has(a)).length, gone = [...was.keys()].filter(a => !now.has(a)).length, moved = [...was].filter(([a, v]) => now.has(a) && now.get(a) !== v);
  cells += was.size; if (added || gone || moved.length) changed = true;
  console.log(`${k}: ${was.size} cells, ${added} new, ${moved.length} revised, ${gone} gone; last ${last(S[k])}, at the source ${last(rows)}`); moved.slice(0, 5).forEach(([a, v]) => console.log(`   ${a}: ${v} is now ${now.get(a)}`));
}
console.log(changed ? 'CHANGED since ' + S.read : `SAME: ${cells} cells as read on ${S.read.slice(0, 10)}`); process.exitCode = changed ? 1 : 0;
