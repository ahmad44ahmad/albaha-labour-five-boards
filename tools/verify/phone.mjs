// On a phone, the chart that plays comes between the tabs and the dock before its years go on, and the first visit's opening waits
// until the chart has been scrolled into view (src/scripts/core/frame.js). The layout of the phone view is layout.mjs --part phone.
//   node tools/verify/phone.mjs [--new FILE|URL] [--engines chromium,webkit] [--size 390x664]
import { ENGINES, launch, counter, context, lanes, opt, framed as redo } from './common.mjs';

/* iPhone Pro Max and a common iPhone, the whole screen and what Safari's bars leave of it; and one held on its side */
const SIZES = [[430, 932], [430, 740], [390, 844], [390, 664], [844, 340]], c = counter(), check = c.check;
/* the boards that play: drawing, card, does the drawing count when the card is too tall, which way it leans; the first step's numbers; how long a step takes */
const CHARTS = { 1: ['#race', '#b0>.card', true, 1], 3: ['#ind', '#b2>.card', false, 0], 4: ['#field', '#b3>.card', false, 0] }, TICKS = { 1: 170, 3: 1200, 4: 1000 }, KEY = 'albaha-labour-intro', ENDS = '.lens button';
const FIRST = { 1: '17.4% 29.0% 13 1,481', 3: '2 2 2 6', 4: '11 1 3 1' }, LAST = '45.4% 40.6% 6 4,039';
const phone = (browser, size, motion) => context(browser, size, { touch: true, motion });
/* what drops the opening: one press each, that leaves the whole decade on screen */
const TAKEN = { 'a play to its end': p => p.locator('#play').tap().then(() => playing(p, true)).then(() => playing(p, false, 9000)), 'a year picked in the dock': p => p.locator('.yrs button', { hasText: '2026' }).tap(), 'a year picked on the chart': p => p.locator('#race [aria-label="سنة 2026"]').dispatchEvent('click') };
/* the last step, played from the year before it: the chart is brought into place for it too, and stays */
const OWN = (page, who) => [3, 4].map(n => async () => {
  const { p, done } = await page(n, { old: true, pace: TICKS[n] / 250 }); if (n === 3) { await p.locator('.yrs button', { hasText: '2025' }).tap(); await p.locator('#play').tap(); await p.waitForTimeout(900); const z = await nowAt(p); check(!z.run && framed(n, z), who(n, 'the last year played by itself is brought into place'), say(z)); await p.evaluate(() => scrollTo(0, 0)); }
  /* held from within the page, in the moment it draws 2025: seen from here, that moment can be missed */ await p.evaluate(() => { const o = new MutationObserver(() => { if ([...document.querySelectorAll('.yrs [aria-pressed=true]')].at(-1)?.textContent === '2025' && __now().run) { o.disconnect(); document.querySelector('#play').click(); } }); o.observe(document.querySelector('.yrs'), { subtree: true, attributes: true }); });
  await p.locator('#play').tap(); await playing(p, true); await playing(p, false, 20000); const a = await nowAt(p); await press(p); await p.waitForTimeout(700); const z = await nowAt(p); check(near(a.card, z.card) && !z.run, who(n, 'held one year before the end and played on, the chart keeps its place'), `${a.card} then ${z.card}`); await done();
});

/* The chart that plays, brought between the tabs and the dock. The page writes down every step it draws, and where the chart stood in that
   very moment: a slow machine cannot make the check miss one, or see it late. Options: visited (the opening is spent), pace (the steps
   faster or slower than they are), old (an older Safari: no scrollend, nothing that keeps the page in place when a line above it comes or
   goes), stuck (a glide that stops after its first pixel), busy (a phone with its hands full: the glide starts 250 ms late, then one long frame
   hides it until after the look at 420 ms; what fell due meanwhile runs first, and the next frame comes that many ms later. Chromium then adds
   the way it has glided unseen to wherever a jump has put the page), past (the first jump lands that far beyond its place, in any engine),
   grab (and a finger takes the page there) */
const WATCH = ([svg, card, key, { visited = true, pace = 1, old, stuck, busy, past, grab }]) => {
  if (location.protocol === 'about:') return;
  const every = window.setInterval, to = window.scrollTo; window.setInterval = (f, ms) => every(f, ms / pace);
  if (visited) sessionStorage.setItem(key, 1);
  window.__glides = 0; window.scrollTo = (...a) => {
    const glide = a[0]?.behavior === 'smooth'; if (glide) { __glides++; __aim = a[0].top; }
    if (glide && stuck) to.call(window, 0, scrollY + 1); else if (!glide && __glides && past) { to.call(window, 0, a[1] + past); past = 0; if (grab) document.querySelector('.stage').dispatchEvent(new Event('touchstart', { bubbles: true })); } else to.apply(window, a);
    if (glide && busy) hog();
  };
  /* __far: the furthest the page was seen before the years went on */
  window.__aim = window.__far = 0; addEventListener('scroll', () => { if (__steps.length < 3) __far = Math.max(__far, Math.round(scrollY)); });
  const due = new Map(), set = window.setTimeout, clear = window.clearTimeout, spin = until => { while (performance.now() < until); };
  if (busy) { window.setTimeout = (f, ms = 0, ...a) => { const id = set(() => { due.delete(id); f(...a); }, ms); due.set(id, { at: performance.now() + ms, f: () => f(...a) }); return id; }; window.clearTimeout = id => { due.delete(id); clear(id); }; }
  const hog = () => {
    const t0 = performance.now(), { port1, port2 } = new MessageChannel(), overdue = () => { for (const [id, x] of [...due]) if (performance.now() >= x.at) { clearTimeout(id); x.f(); } };
    port1.onmessage = () => { const end = performance.now() + busy; do overdue(); while (performance.now() < end); }; spin(t0 + 250); requestAnimationFrame(() => requestAnimationFrame(() => { port2.postMessage(0); spin(t0 + 440); }));
  };
  if (old) { addEventListener('scrollend', e => e.stopImmediatePropagation(), true); addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: '*{overflow-anchor:none!important}' }))); }
  window.__steps = []; window.__now = () => {
    const q = s => document.querySelector(s).getBoundingClientRect(), s = q(svg), c = q(card), sticky = getComputedStyle(document.querySelector('.top')).position === 'sticky';
    return { at: Math.round(performance.now()), y: Math.round(scrollY), top: Math.round(s.top), foot: Math.round(s.bottom), h: Math.round(s.height), card: Math.round(c.top), cardH: Math.round(c.height), nav: sticky ? Math.round(q('nav').bottom) : 0, dock: Math.round(q('.dock').top), run: document.querySelector('#play').textContent === 'إيقاف', kpi: [...document.querySelectorAll('.kpi b')].map(n => n.textContent).join(' ') };
  };
  new MutationObserver(() => { if (!document.querySelector('.dock .yrs button')) return; const k = [...document.querySelectorAll('.yrs [aria-pressed=true]')].map(n => n.textContent).join() + document.querySelector('.kpi').textContent; if (k !== __steps.at(-1)?.k) __steps.push({ k, ...__now() }); }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
};
/* asked by the clock, not at every drawn frame: Safari's engine on a slow machine may draw none for seconds */
const steps = (p, n) => p.waitForFunction(n => __steps.length >= n, n, { polling: 50, timeout: 30000 }).then(() => p.evaluate(() => __steps)), nowAt = p => p.evaluate(() => __now()), fresh = p => p.evaluate(() => { __steps.splice(0, __steps.length - 1); });
/* the button pressed from within the page, in one moment with what is read after it: on a slow machine Playwright's tap may take longer than the years */
const press = (p, top) => p.evaluate(top => { if (top) scrollTo(0, 0); document.querySelector('#play').click(); return __now(); }, top);
const playing = (p, on, ms = 4000) => p.waitForFunction(on => __now().run === on, on, { timeout: ms, polling: 50 }).then(() => true, () => false), toChart = p => p.evaluate(q => document.querySelector(q).scrollIntoView({ block: 'center' }), CHARTS[1][0]);
const room = s => s.dock - s.nav - 16, near = (a, b) => Math.abs(a - b) <= 3;
/* where the chart must stand: the card in the middle of the room between the tabs and the dock; of a taller card, its drawing; what is taller than the room leans */
const framed = (n, s) => { const [, , own, lean] = CHARTS[n], [top, h] = s.cardH > room(s) && own ? [s.top, s.h] : [s.card, s.cardH], free = room(s) - h; return near(top, s.nav + 8 + free * (free < 0 ? lean : .5)) || free >= 0 && s.y > 0 && Math.abs(top - (s.nav + 8 + free / 2)) <= 24; };
const inView = s => Math.min(s.foot, s.dock - 8) - Math.max(s.top, s.nav + 8) >= Math.min(.7 * s.h, .95 * room(s)) - 2;
const say = s => JSON.stringify({ y: s.y, chart: [s.top, s.foot], card: s.card, tabs: s.nav, dock: s.dock, run: s.run, kpi: s.kpi });
/* a finger drawn up the screen, from a point: Chromium only, Playwright has no moving finger in WebKit */
const swipe = async (p, x, y, by) => { const cdp = await p.context().newCDPSession(p), send = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await send('touchStart', y); for (let i = 1; i <= 9; i++) { await send('touchMove', y - by * i / 9); await p.waitForTimeout(12); } await send('touchEnd'); };

/* the jobs of one screen size, each with a window of its own */
function framing(browser, tag, size) {
  const who = (n, w) => `${tag} ${size.join('x')} board ${n}: ${w}`, side = size[0] > size[1];
  const page = async (n, o = {}) => {
    const [svg, card] = CHARTS[n], c = await phone(browser, size, o.motion || 'no-preference'); await c.ctx.addInitScript(WATCH, [svg, card, KEY, o]); const p = await c.at(n); await p.waitForFunction(() => __steps.length > 0);
    return { p, done: async () => { check(!c.log.length, who(n, 'no console errors while it is framed'), c.log.join(' | ')); await c.ctx.close(); } };
  };
  const boards = Object.keys(CHARTS).map(Number).flatMap(n => [
    ...[false, true].map(old => async () => {
      // the first step at once, then the way there, then the years to their end, a little faster than they are
      const { p, done } = await page(n, { old, pace: Math.max(1, TICKS[n] / 250) }), note = old ? ' (older Safari)' : ''; await fresh(p); await p.locator('#play').tap(); await p.waitForFunction(() => __steps.length > 5 && !__now().run, null, { polling: 50, timeout: 30000 });
      const s = [...await p.evaluate(() => __steps), await nowAt(p)], [, a, b] = s, rest = s.slice(2), tops = rest.map(x => CHARTS[n][2] ? x.top : x.card);
      check(a.y === 0 && a.run && a.kpi === FIRST[n], who(n, 'the press draws the first step and turns the button at once' + note), say(a));
      check(await p.evaluate(() => __glides) === 1, who(n, 'one glide takes the page there' + note));
      check(framed(n, b), who(n, 'the page has come to the chart before the years go on' + note), say(b));
      if (n === 1 && b.h <= room(b)) check(b.foot <= b.dock - 8 && b.top >= b.nav + 8, who(n, 'with the whole drawing in view, its first year among it' + note), say(b));
      if (n === 1) { const z = s.at(-1), head = await p.evaluate(() => { const r = document.querySelector('#race circle').getBoundingClientRect(); return Math.round(r.top + r.height / 2); }); check(z.kpi === LAST && head > z.nav && head < z.dock, who(n, 'and at the end of the years the head of the line stands between the tabs and the dock' + note), `${head}, between ${z.nav} and ${z.dock}`); }
      check(Math.max(...tops) - Math.min(...tops) <= 1, who(n, `and keeps its place to the end of the ${rest.length} steps${note}`), `its top at ${[...new Set(tops)]}`); await done();
    }),
    async () => {
      // no step shorter than half a second, so that the years are still going when they are held
      const tick = Math.max(500, TICKS[n]), { p, done } = await page(n, { pace: TICKS[n] / tick }); await fresh(p); await p.locator('#play').tap(); const s = await steps(p, 3);
      const held = await press(p); await p.waitForTimeout(tick + 300); const later = await nowAt(p); check(!held.run && later.kpi === held.kpi && near(held.top, s.at(-1).top) && later.top === held.top, who(n, 'a hold holds, and the chart does not move'), say(held));
      await fresh(p); await p.evaluate(() => { __glides = 0; }); await press(p); const g = await steps(p, 3), glides = await p.evaluate(() => __glides);
      check(!glides && g[2].run && Math.abs(g[2].top - g[1].top) <= 1, who(n, 'played on from there it starts at once: the chart is in its place, and nothing is scrolled'), `${glides} glides, ${say(g[2])}`);
      await press(p, true); await p.waitForTimeout(600); const z = await nowAt(p); check(!z.run && z.y === 0, who(n, 'a hold never moves the page, wherever it stands'), say(z)); await done();
    },
    async () => {
      const { p, done } = await page(n); await fresh(p); await p.evaluate(() => new Promise(r => { const b = document.querySelector('#play'); b.click(); setTimeout(() => { b.click(); r(); }, 90); })); await p.waitForTimeout(TICKS[n] + 1100); const s = await p.evaluate(() => __steps), z = await nowAt(p);
      check(s.length === 2 && !z.run && z.kpi === FIRST[n], who(n, 'a second press while the page is on its way calls the start off'), `${s.length} steps, ${say(z)}`);
      await fresh(p); await p.locator('#play').tap(); await steps(p, 3); await p.locator('nav button').nth(n % 5).tap(); await p.waitForTimeout(TICKS[n] + 300); check(!(await nowAt(p)).run, who(n, 'and leaving the board ends it')); await done();
      // and pressed in the moment between a look's clock and the frame it waits for
      const q = await page(n, { stuck: true }); await fresh(q.p); const late = await q.p.evaluate(() => new Promise(r => { const b = document.querySelector('#play'), raf = window.requestAnimationFrame; b.click(); window.requestAnimationFrame = f => { window.requestAnimationFrame = raf; const id = raf(f); b.click(); r(true); return id; }; setTimeout(r, 3000, false); }));
      await q.p.waitForTimeout(TICKS[n] + 300); const w = await nowAt(q.p); check(late && !w.run && w.kpi === FIRST[n], who(n, 'nor does a look that was already due start them after the second press'), `${late ? 'pressed' : 'no look came'}, ${say(w)}`); await q.done();
    },
    async () => {
      const { p, done } = await page(n, { motion: 'reduce' }); const z = await p.evaluate(() => { document.querySelector('#play').click(); return __now(); }); check(z.run && z.kpi === FIRST[n] && framed(n, z), who(n, 'with reduced motion the page is at the chart in the same moment'), say(z)); await done();
      const q = await page(n, { stuck: true }); await fresh(q.p); await q.p.locator('#play').tap(); const s = await steps(q.p, 3); check(framed(n, s[2]), who(n, 'and where the glide stops on its way, it is there before the years go on'), say(s[2])); await q.done();
      const h = await page(n, { stuck: true }); await fresh(h.p); await h.p.evaluate(() => { document.querySelector('#play').click(); document.querySelector('.stage').dispatchEvent(new Event('touchstart', { bubbles: true })); }); const u = await steps(h.p, 3); check(u[2].y === 1, who(n, 'but a finger that has taken the page keeps it'), say(u[2])); await h.done();
    },
    ...[1, 200].map(busy => async () => {
      const { p, done } = await page(n, { busy }); await fresh(p); await p.locator('#play').tap(); const s = await steps(p, 3), [aim, far] = await p.evaluate(() => [__aim, __far]);
      check(framed(n, s[2]), who(n, `on a busy phone too the page stands at the chart before the years go on, the next frame ${busy} ms after the look`), `aimed at ${aim}: ${say(s[2])}`);
      check(far <= aim + 3, who(n, `and is never seen beyond it, the next frame ${busy} ms after the look`), `aimed at ${aim}, seen at ${far}`); await done();
    }),
    async () => {
      const { p, done } = await page(n, { stuck: true, past: 200 }); await fresh(p); await p.locator('#play').tap(); const s = await steps(p, 3); check(framed(n, s[2]), who(n, 'a jump that lands beyond the chart is set right before the years go on'), `aimed at ${await p.evaluate(() => __aim)}: ${say(s[2])}`); await done();
      const g = await page(n, { stuck: true, past: 200, grab: true }); await fresh(g.p); await g.p.locator('#play').tap(); const u = await steps(g.p, 3), at = await g.p.evaluate(() => __far); check(u[2].y === at && !framed(n, u[2]), who(n, 'unless a finger has taken the page there'), `${at}: ${say(u[2])}`); await g.done();
    },
  ]);
  const opening = [
    async () => {
      // the first visit: the whole decade, still, until the chart has been scrolled into view; the opening slowed down, so that all of this happens in its time
      const { p, done } = await page(1, { visited: false, pace: .4 }); await p.waitForTimeout(1300); const s0 = await p.evaluate(() => __steps), z = await nowAt(p), there = inView(z);
      check(there ? s0.length > 1 : s0.length === 1 && !z.run && z.kpi === LAST, who(1, there ? 'the chart is in view at once, and the opening plays' : 'the first visit keeps the whole decade while the chart is behind the dock'), `${s0.length} steps, ${say(z)}`);
      if (!there) {
        const way = z.top - z.nav - 8 - (room(z) - z.h) / 2; if (tag === 'chromium' && !side) await swipe(p, 200, 480, way * .8); else await p.evaluate(y => scrollTo({ top: y, behavior: 'smooth' }), way);
        if (!await playing(p, true, 2500) && !inView(await nowAt(p))) await toChart(p); // on a busy machine the throw is weak, and the page stops short of the chart
        const s = await steps(p, 4), a = s[1]; check(a.run && a.kpi === FIRST[1] && inView(a) && a.y > 0, who(1, 'scrolled into view, the opening plays from the first year'), say(a)); check(inView(s.at(-1)), who(1, 'and is still in view while it plays'), say(s.at(-1)));
      }
      if (tag === 'chromium') { const r = await p.locator('.yrs button').nth(5).boundingBox(); await swipe(p, r.x + r.width / 2, r.y + r.height / 2, 60); await p.waitForTimeout(150); check((await nowAt(p)).run, who(1, 'a scroll that begins on the years of the dock does not end it')); }
      await p.evaluate(() => scrollBy({ top: -40, behavior: 'smooth' })); await p.waitForTimeout(250); await p.evaluate(() => document.querySelector('#b0 .card h2').click()); await p.waitForTimeout(150); check((await nowAt(p)).run, who(1, 'nor does more scrolling, or a touch on the text'));
      await p.locator(ENDS).first().dispatchEvent('click'); await p.waitForTimeout(100); check(!(await nowAt(p)).run, who(1, 'a press on a control does')); await p.waitForTimeout(700); check(!(await nowAt(p)).run, who(1, 'for good')); await done();
    },
    async () => {
      // gliding past the chart, which stands whole in the band for a while: the opening is not spent on a reader who goes by, and plays when they come back
      const { p, done } = await page(1, { visited: false }), z = await nowAt(p); if (inView(z)) return done();
      const past = await p.evaluate(y => new Promise(r => { const to = Math.min(y, document.documentElement.scrollHeight - innerHeight), t0 = performance.now(); const f = setInterval(() => { const y = Math.min(to, .4 * (performance.now() - t0)); scrollTo(0, y); if (y === to) { clearInterval(f); r(to); } }, 8); }), z.foot + 60);
      const passed = await p.evaluate(() => __steps.length);
      await p.waitForTimeout(400); const w = await nowAt(p); check(passed === 1 && (inView(w) || !w.run && w.kpi === LAST), who(1, 'gliding past the chart, the opening is not spent'), `${past}, ${passed} steps: ${say(w)}`);
      await toChart(p); check(await playing(p, true), who(1, 'and plays when the reader comes back to it'), say(await nowAt(p))); await done();
    },
    ...Object.entries(TAKEN).map(([by, press]) => async () => {
      const { p, done } = await page(1, { visited: false, pace: TICKS[1] / 100 }), z = await nowAt(p); if (inView(z)) return done(); // it has played by now
      await press(p); await playing(p, false); await p.waitForTimeout(200); const kept = await nowAt(p); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200); await fresh(p); await toChart(p); await p.waitForTimeout(700); const n = await nowAt(p), drawn = await p.evaluate(() => __steps.length); // counted: a fast opening could have come and gone
      check(kept.kpi === LAST && drawn === 1 && !n.run && n.kpi === LAST && inView(n), who(1, `after ${by}, and the whole decade back, the opening is dropped`), `${kept.kpi}; ${say(n)}`); await done();
    }),
    async () => {
      // turned on its side while the opening waits: the tabs no longer stick, and the chart is taller than the room left to it
      const { p, done } = await page(1, { visited: false }), z = await nowAt(p); if (side || inView(z)) return done();
      await p.setViewportSize({ width: size[1], height: size[0] - 60 }); await p.waitForTimeout(400); const still = !(await nowAt(p)).run; await toChart(p); check(await playing(p, true) && still, who(1, 'turned on its side, the opening still waits for the chart, and plays there'), say(await nowAt(p))); await done();
    },
  ];
  return [...boards, ...opening, ...(typeof OWN === 'function' ? OWN(page, who) : [])];
}

// six windows at a time: with more, Safari's engine stops drawing in some of them
for (const e of ENGINES) { const browser = await launch(e); await lanes(SIZES.filter(s => [s.join('x'), ''].includes(opt('size', ''))).flatMap(s => framing(browser, e, s)), f => redo(`${e}, framing`, f)); await browser.close(); }
c.end('framing on a phone');
