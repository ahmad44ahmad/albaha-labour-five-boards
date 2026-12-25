// Every check, side by side: each is its own process with its own browser, no more at once than half the processor's threads (JOBS=n
// to choose), so that a small runner is not slowed until a wait runs out. ENGINES=chromium,webkit adds Safari's engine.
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';

const RUN = [['check-copy.mjs'], ['simulator.mjs'], ['simulator.mjs', '--self-test'], ['layout.mjs', '--self-test', '--engines', 'chromium'], ...(process.env.ENGINES || 'chromium').split(',').flatMap(e => [['layout.mjs', '--part', 'wide'], ['layout.mjs', '--part', 'phone'], ['phone.mjs'], ['behave.mjs'], ['keyboard.mjs']].map(a => [...a, '--engines', e]))];
const one = ([f, ...a]) => new Promise(done => { const t = Date.now(), p = spawn(process.execPath, [fileURLToPath(new URL(f, import.meta.url)), ...a], { stdio: ['ignore', 'pipe', 'pipe'], timeout: 480000 /* the longest takes three minutes or so: one that stands still is stopped, and fails */ }); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', (code, signal) => { /* a check that was killed has no code: it did not pass */ if (code !== 0) out += `\nFAIL: ended with ${signal || 'code ' + code}`; console.log(`${out.trim()}  [${f} ${a.join(' ')}, ${Math.round((Date.now() - t) / 1000)} s]`); done(code === 0); }); });
const queue = [...RUN], codes = [], lane = async () => { while (queue.length) codes.push(await one(queue.shift())); };
await Promise.all(Array.from({ length: +process.env.JOBS || Math.max(2, availableParallelism() >> 1) }, lane));
const pass = codes.length === RUN.length && codes.every(c => c === true); console.log(pass ? 'PASS: all checks' : 'FAIL'); process.exitCode = pass ? 0 : 1;
