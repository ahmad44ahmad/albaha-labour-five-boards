// Shared by the browser checks: the launch flags, one way to open a board, the counter.
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as pw from 'playwright';
import { ROOT } from '../build.mjs';

const args = process.argv.slice(2);
export const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
export const FILE = opt('new', join(ROOT, 'dist', 'index.html')), HREF = /^https?:/.test(FILE) ? FILE : pathToFileURL(resolve(FILE)).href;
export const ENGINES = opt('engines', process.env.ENGINES || 'chromium').split(',');
const ARGS = ['--disable-gpu', '--disable-partial-raster', '--disable-skia-runtime-opts'];
export const launch = e => pw[e].launch(e === 'chromium' ? { channel: process.env.PW_CHANNEL || 'chromium', args: ARGS } : {});

export const counter = () => { const c = { bad: 0, good: 0, check(ok, what, detail = '') { if (ok) c.good++; else { c.bad++; console.log(`FAIL  ${what}${detail !== '' ? ': ' + detail : ''}`); } }, end(name) { console.log(`${c.bad ? 'FAIL' : 'PASS'}: ${name} in ${ENGINES.join(' and ')}, ${c.good} checks passed, ${c.bad} failed.`); process.exitCode = c.bad ? 1 : 0; } }; return c; };
export const calm = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));

/* a few windows at a time: with dozens open, Playwright's WebKit now and then stops sending one of them its frames. The page there still answers and
   can be photographed, but a tap waits for two frames and never comes. Seen once in 1,150 taps with 48 windows open, never in 1,920 with seven */
export const lanes = (jobs, f, n = 6) => { const left = [...jobs]; return Promise.all(Array.from({ length: n }, async () => { while (left.length) await f(left.shift()); })); };

/* a context that records every console error and refuses, and records, every request outside the file */
export async function context(browser, [w, h], { touch = false, motion = 'reduce' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: motion, locale: 'ar-SA', timezoneId: 'Asia/Riyadh', ...(touch ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}) }), log = [], origin = /^https?:/.test(HREF) ? new URL(HREF).origin : 'file:';
  ctx.setDefaultTimeout(30000); /* how long to wait on a slow machine, not what is accepted */ ctx.on('page', p => { p.on('pageerror', e => log.push(e.message)); p.on('console', m => m.type() === 'error' && log.push(m.text())); });
  await ctx.route('**/*', r => { const u = r.request().url(); if (/^(file|data):/.test(u) || u.startsWith(origin)) return r.continue(); log.push('outside request ' + u); return r.abort(); });
  const at = async (n, before) => { const p = await ctx.newPage(); if (before) await before(p); await p.goto(HREF + '#' + n); await p.waitForFunction(() => document.querySelector('.kpi')?.childElementCount > 0); await calm(p); return p; };
  return { ctx, at, log };
}
export const kpi = p => p.locator('.kpi b').allTextContents().then(a => a.join(' | '));
