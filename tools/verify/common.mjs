// Shared by the browser checks: the launch flags, one way to open a board, the counter.
import { AsyncLocalStorage } from 'node:async_hooks';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as pw from 'playwright';
import { ROOT } from '../build.mjs';

const args = process.argv.slice(2);
export const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
export const FILE = opt('new', join(ROOT, 'dist', 'index.html')), HREF = /^https?:/.test(FILE) ? FILE : pathToFileURL(resolve(FILE)).href;
export const ENGINES = opt('engines', process.env.ENGINES || 'chromium').split(',');
const ARGS = ['--disable-gpu', '--disable-partial-raster', '--disable-skia-runtime-opts'];
/* bars: with the scrollbars of an office computer, which Playwright hides; WebKit has no such switch */
export const launch = (e, bars) => pw[e].launch(e === 'chromium' ? { channel: process.env.PW_CHANNEL || 'chromium', args: ARGS, ...(bars ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {}) } : {});

export const counter = () => { const c = { bad: 0, good: 0, check(ok, what, detail = '') { if (ok) c.good++; else { c.bad++; console.log(`FAIL  ${what}${detail !== '' ? ': ' + detail : ''}`); } }, end(name) { if (!c.good && !c.bad) c.check(false, 'nothing was checked: is the name or the size right?'); console.log(`${c.bad ? 'FAIL' : 'PASS'}: ${name} in ${ENGINES.join(' and ')}, ${c.good} checks passed, ${c.bad} failed.`); process.exitCode = c.bad ? 1 : 0; } }; return c; };
/* three drawn frames; a window that draws none for twenty seconds is an error, not a wait: the suite once stood still for an hour on one */
export const calm = p => Promise.race([p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))), new Promise((_, no) => setTimeout(() => no(new Error('no frame drawn in 20 s')), 20000).unref())]);

/* a few windows at a time: with dozens open, Playwright's WebKit now and then stops sending one of them its frames. The page there still answers and
   can be photographed, but a tap waits for two frames and never comes. Seen once in 1,150 taps with 48 windows open, never in 1,920 with seven */
export const lanes = (jobs, f, n = 6) => { const left = [...jobs]; return Promise.all(Array.from({ length: n }, async () => { while (left.length) await f(left.shift()); })); };

/* one run of a check. Where WebKit left one of its windows without frames, the run is done once more in new ones, and says so; a run that fails while its
   windows draw is a failure, and a check that failed is never done again. The page answers, yet two frames do not come in three seconds: a script that hangs does
   not answer at all. Seen on Windows with six windows open, once in about 200 openings of board 4's sheet, and on the page as it was before that sheet had a search */
const windows = new AsyncLocalStorage(), still = ctx => Promise.all(ctx.pages().map(p => Promise.race([p.evaluate(() => Promise.race([new Promise(d => requestAnimationFrame(() => requestAnimationFrame(() => d(false)))), new Promise(d => setTimeout(() => d(true), 3000))])), new Promise(d => setTimeout(() => d(false), 6000))]).catch(() => false))).then(a => a.some(Boolean));
export const framed = async (who, run) => {
  const mine = []; try { return await windows.run(mine, run); } catch (x) {
    const dead = (await Promise.all(mine.filter(c => c.browser().browserType().name() === 'webkit').map(still))).some(Boolean); await Promise.all(mine.map(c => c.close().catch(() => {}))); if (!dead) throw x; }
  console.log(`NOTE  ${who}: the engine stopped sending a window its frames; once more in a new one`); return run();
};

/* a context that records every console error and refuses, and records, every request outside the file */
export async function context(browser, [w, h], { touch = false, motion = 'reduce' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: motion, locale: 'ar-SA', timezoneId: 'Asia/Riyadh', ...(touch ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}) }), log = [], origin = /^https?:/.test(HREF) ? new URL(HREF).origin : 'file:';
  windows.getStore()?.push(ctx); ctx.setDefaultTimeout(30000); /* how long to wait on a slow machine, not what is accepted */ ctx.on('page', p => { p.on('pageerror', e => log.push(e.message)); p.on('console', m => m.type() === 'error' && log.push(m.text())); });
  await ctx.route('**/*', r => { const u = r.request().url(); if (/^(file|data):/.test(u) || u.startsWith(origin)) return r.continue(); log.push('outside request ' + u); return r.abort(); });
  const at = async (n, before) => { const p = await ctx.newPage(); if (before) await before(p); await p.goto(HREF + '#' + n); await p.waitForFunction(() => document.querySelector('.kpi')?.childElementCount > 0); await calm(p); return p; };
  return { ctx, at, log };
}
export const kpi = p => p.locator('.kpi b').allTextContents().then(a => a.join(' | '));
