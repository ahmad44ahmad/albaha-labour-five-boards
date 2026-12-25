// Every board, in every state the controls give it, on the laptop stage, in the embed's sizes, in print and on phones:
// no chart label on another, no dot under another, nothing outside its card or the screen, no text wider than its box, no sideways
// scroll, every chart drawn for the size it is shown at, a percent sign on the right side of its number,
// no text under 12 px on a phone, no button or heading too pale for its ground, no number that could not be worked out, nothing requested, nothing in the console.
//   node tools/verify/layout.mjs [--part wide|phone] [--new FILE|URL] [--engines chromium,webkit] [--shots DIR] [--self-test]
// The laptop stage is one drawing scaled to the window, so every state is measured at 1560x900 and the opening at the other
// sizes; a phone's width changes the drawing, so every state is measured at each width.
// On board 4 the sheet of events is measured too, and on every board every tooltip; on board 1 in each register, where they say other things.
// --self-test spoils the page ten ways and passes only when each is caught by the measure made for it.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ENGINES, launch, counter, calm, context, opt, framed } from './common.mjs';

const SHOTS = opt('shots', ''); if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const WIDE = [[1560, 900], [1366, 768], [1200, 640], [1920, 900], /* small laptops and a low window: the stage scrolls */ [1366, 650], [1280, 585], [1920, 500]], PHONES = [[440, 780], [390, 664], [360, 600], [932, 380], [820, 1180]],
  /* a window beside another one, and half an office screen: the column too, with a mouse */ NARROW = [[682, 601], [960, 945]];

/* the states of each board, reached as a reader reaches them; true: the tooltips there are others than when the board opens, and are measured, at every size */
const press = (q, i) => p => p.evaluate(([q, i]) => document.querySelectorAll(q)[i].click(), [q, i]);
const slide = (id, v) => p => p.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
const yrs = n => Array.from({ length: n }, (_, i) => ['year ' + (i + 1), press('.yrs button', i)]);
const seek = v => p => p.evaluate(v => { const n = document.querySelector('#dq'); n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const STATES = [
  [...yrs(10), ['civil service', press('.lens button', 1), true], ...yrs(10).map(([n, f]) => ['civil ' + n, f]), ['both registers', press('.lens button', 2), true], ...yrs(10).map(([n, f]) => ['both ' + n, f]), ['the private sector', press('.lens button', 3)], ['back to social insurance', press('.lens button', 0)]],
  [['women', press('.sex button', 1), true], ['men', press('.sex button', 2), true], ['participation, men', press('.view button', 1), true], ['participation, all', press('.sex button', 0), true], ['participation, women', press('.sex button', 1), true], ['the gap again', press('.view button', 0)]],
  [...yrs(10), ...Array.from({ length: 9 }, (_, i) => ['indicator ' + (i + 1), press('.ind .nm', i)]), ['the ninth indicator', press('.ind .nm', 7)], ...yrs(10).map(([n, f]) => ['the ninth indicator, ' + n, f])],
  [['the sheet of all events', press('#list', 0)], ['the sheet, four found', seek('قلوة')], ['the sheet, none found', seek('زززز')], ['the sheet closed', press('#dx', 0)], ['the sheet of a governorate', press('.gov button', 0)], ['closed again', press('#dx', 0)], ['with a figure', press('.kind button', 1)], ['all again', press('.kind button', 0)], ...yrs(11).flatMap(([n, f], i) => [[n, f], [n + ' off', press('.yrs button', i)]]), ['one topic', p => p.selectOption('#topic', 'w')]],
  [['women +6', slide('aw', 6)], ['women +3300', slide('aw', 3300)], ['every man of 2017', slide('am', 2194)], ['reset', press('#clear', 0)], ['men of 2017', press('#goal button', 6)], ['balanced growth', press('#goal button', 7)], ['in new jobs', press('.jobs button', 1)], ['the ladder of Saudis, balanced growth in new jobs', press('.by button', 1)], ['the same in jobs that exist', press('.jobs button', 0)], ['the ladder of Saudis, both sliders at their end', slide('aw', 3300)], ['the women\'s ladder again', press('#clear', 0)], ['the ladder of Saudis', press('.by button', 1)]],
];

const MEASURE = phone => {
  const root = document.documentElement, W = root.clientWidth, K = window.__K || 1, b = document.querySelector('#b' + document.body.dataset.b), seen = n => { const r = n.getBoundingClientRect(), c = getComputedStyle(n); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden'; };
  const name = n => (n.textContent || n.getAttribute('aria-label') || (n.className?.baseVal ?? n.className) || n.tagName).trim().replace(/\s+/g, ' ').slice(0, 30), svg = n => n.namespaceURI.endsWith('svg');
  /* an open sheet is what the reader sees: it is measured, not the board under it */ const sheet = document.querySelector('#dlg[open]');
  const all = (sheet ? [sheet, ...sheet.querySelectorAll('*')] : [...document.body.querySelectorAll('*')].filter(n => !n.closest('.logo,dialog,script,select'))).filter(seen), words = all.filter(n => [...n.childNodes].some(c => c.nodeType === 3 && c.data.trim()));
  const over = (g, share) => { const o = []; g.forEach(([a, r], i) => g.slice(i + 1).forEach(([c, q]) => { const x = Math.min(r.right, q.right) - Math.max(r.left, q.left), y = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (x > 2 * K && y > share * Math.min(r.height, q.height)) o.push(`«${a}» on «${c}»`); })); return o; };
  const inside = (n, box, slack) => { const r = n.getBoundingClientRect(); return r.left >= box.left - slack && r.right <= box.right + slack && r.top >= box.top - slack && r.bottom <= box.bottom + slack; };
  const range = n => { const g = document.createRange(); g.selectNodeContents(n); return g.getBoundingClientRect(); };
  const out = {
    // a line box is taller than its letters, so labels may share a third of it
    'chart labels on one another': [...b.querySelectorAll('svg')].filter(seen).flatMap(s => over([...s.querySelectorAll('text')].filter(seen).map(n => [name(n), n.getBoundingClientRect()]), .34)),
    'words on one another': over(words.filter(n => !svg(n) && !words.some(m => m !== n && m.contains(n)) && !n.closest('.dock,.top')).map(n => [name(n), range(n)]), .4),
    'outside its card': [...b.querySelectorAll('.card')].flatMap(c => { const box = c.getBoundingClientRect(); return [...c.querySelectorAll('*')].filter(n => seen(n) && (!svg(n) || n.tagName === 'text' || n.tagName === 'circle') && !inside(n, box, 2)).map(name); }),
    'wider than its box': words.filter(n => !svg(n) && getComputedStyle(n).display !== 'inline' && n.scrollWidth > n.clientWidth + 2).map(name),
    'sideways scroll': [root.scrollWidth > W ? 'the page' : '', ...all.filter(n => /auto|scroll/.test(getComputedStyle(n).overflowX) && n.scrollWidth > n.clientWidth + 1).map(name)].filter(Boolean),
    'past the edge of its button': [...b.querySelectorAll('button')].filter(seen).flatMap(q => { const e = q.getBoundingClientRect(); return [...q.children].filter(n => n.getBoundingClientRect().bottom > e.bottom - 2 * K).map(() => name(q)); }),
    'dots on one another': (d => d.flatMap(([n, x, y, r], i) => d.slice(i + 1).filter(([, u, v]) => Math.hypot(x - u, y - v) < 1.9 * r).map(([m]) => `«${n}» on «${m}»`)))([...b.querySelectorAll('#field circle.hit')].map(n => [n.getAttribute('aria-label').slice(0, 24), ...['cx', 'cy', 'r'].map(a => +n.getAttribute(a))])),
    'a ring that cannot be seen': (rings => rings.flatMap(g => { const r = g.getBoundingClientRect(), after = [...g.ownerSVGElement.querySelectorAll('text,line,path,circle:not(.ring):not(.dot)')].filter(n => { const q = n.tagName === 'text' ? (t => ({ left: t.left, right: t.right, top: t.top + .28 * t.height, bottom: t.bottom - .28 * t.height }))(n.getBoundingClientRect()) : n.getBoundingClientRect(), x = Math.min(r.right, q.right) - Math.max(r.left, q.left), y = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); return x > K && y > K && (n.tagName === 'text' || g.compareDocumentPosition(n) & 4); }); return after.map(n => 'under ' + (name(n) || n.tagName)); }))([...b.querySelectorAll('.ring')]),
    'drawn for another size': [...b.querySelectorAll('svg[viewBox]')].filter(seen).filter(s => { const v = s.viewBox.baseVal, r = s.getBoundingClientRect(); return Math.abs(v.width - r.width / K) > 2 || Math.abs(v.height - r.height / K) > 2; }).map(s => `#${s.id} drawn ${Math.round(s.viewBox.baseVal.width)}x${Math.round(s.viewBox.baseVal.height)}, shown ${Math.round(s.getBoundingClientRect().width / K)}x${Math.round(s.getBoundingClientRect().height / K)}`),
    'the percent sign on the left of its number': words.filter(n => !svg(n)).flatMap(n => [...n.childNodes].filter(t => t.nodeType === 3).flatMap(t => [...t.data.matchAll(/[\d.]+%/g)].filter(m => { const at = i => { const g = document.createRange(); g.setStart(t, i); g.setEnd(t, i + 1); return g.getBoundingClientRect(); }, d = at(m.index), q = at(m.index + m[0].length - 1); return d.width && Math.abs(d.top - q.top) < 4 && q.left < d.left; }).map(m => m[0]))),
    /* WCAG AA: 4.5 to 1, or 3 for large words. The ground is the nearest one that is painted; a button at rest is let be */
    'too little contrast': (() => { /* and the bar of the chosen year in the dock */ const rgb = s => s.match(/[\d.]+/g).map(Number), lum = c => { const [r, g, b] = c.map(v => v / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, ground = n => { for (; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length < 4 || c[3] > .5) return c; } return [255, 255, 255]; };
      return words.filter(n => !svg(n) && n.closest('button,h1,h2,h3,.gr') && !n.closest(':disabled')).map(n => { const s = getComputedStyle(n), z = K * parseFloat(s.fontSize), [a, b] = [lum(rgb(s.color).slice(0, 3)), lum(ground(n).slice(0, 3))].sort((p, q) => q - p); return [n, (a + .05) / (b + .05), z >= 24 || z >= 18.66 && s.fontWeight >= 700 ? 3 : 4.5]; }).concat([...document.querySelectorAll('.dock .yrs button[aria-pressed=true]')].filter(seen).map(n => { const [a, b] = [lum(rgb(getComputedStyle(n, '::before').backgroundColor).slice(0, 3)), lum(ground(n).slice(0, 3))].sort((p, q) => q - p); return [n, (a + .05) / (b + .05), 3]; })).filter(([, r, least]) => r < least).map(([n, r]) => `${name(n)} ${r.toFixed(2)}`); })(),
    'a number that is not one': words.filter(n => [...n.childNodes].some(t => t.nodeType === 3 && /NaN|undefined|Infinity/.test(t.data))).map(n => `${name(n.parentElement)}: ${name(n)}`),
    // check() is also true when no face has the name: so the faces themselves must be there and loaded, and every word must ask for them
    'a font other than the ministry face': [...new Set([...words, ...document.querySelectorAll('select,input[type=search]')].map(n => getComputedStyle(n)).filter(s => parseFloat(s.fontSize)).map(s => [s.fontFamily.split(',')[0].replace(/["']/g, ''), s.fontWeight].join(' ')))].filter(w => ![...document.fonts].some(f => f.status === 'loaded' && f.family.replace(/["']/g, '') + ' ' + f.weight === w)),
  };
  if (phone) Object.assign(out, {
    'outside the screen': all.filter(n => (!svg(n) || n.tagName === 'text')).filter(n => { const r = n.getBoundingClientRect(); return r.left < -1 || r.right > W + 1; }).map(name),
    'under 12 px': words.filter(n => { const z = K * parseFloat(getComputedStyle(n).fontSize); /* 0: the play button's words give way to its icon */ return z && z < 12; }).map(name),
    'a field that makes Safari enlarge the page': [...document.querySelectorAll('select,input:not([type=range])')].filter(seen).filter(n => parseFloat(getComputedStyle(n).fontSize) < 16).map(name),
    'too small to press': [...document.querySelectorAll('button,select,input')].filter(seen).filter(n => { const r = n.getBoundingClientRect(); return r.height < 24 || r.width < 24; }).map(name),
    'tabs out of view': [...document.querySelectorAll('nav button')].filter(n => { const r = n.getBoundingClientRect(); return r.left < 0 || r.right > W; }).map(name),
  }); else { const f = document.querySelector('.foot').getBoundingClientRect(), s = document.querySelector('.stage').getBoundingClientRect(), t = document.querySelector('.head').getBoundingClientRect(), k = document.querySelector('.kpi').getBoundingClientRect(), h = document.querySelector('.head p').getBoundingClientRect(), /* the stage's own height, not the page's, which grows with whatever hangs out of it */ end = root.classList.contains('tall') ? 900 * K : innerHeight;
    out['off the stage'] = [f.bottom + scrollY > end + 1 || root.scrollHeight > Math.ceil(end) + 1 || end - innerHeight > 400 ? `the foot ends at ${Math.round(f.bottom + scrollY)}, the page at ${root.scrollHeight}, the stage at ${Math.round(end)}, the window at ${innerHeight}` : '', end > innerHeight + 1 && !sheet && !/auto|scroll/.test(getComputedStyle(root).overflowY) ? 'the foot is under the edge, and the page does not scroll' : '', /* no smaller than the window's width asks for */ K < Math.min(.8, W / 1560) - .021 ? 'drawn at ' + K.toFixed(2) + ': too small to read' : '', s.height < 560 * K ? 'the board is squeezed to ' + Math.round(s.height / K) : '', h.left < k.right && document.querySelector('h1').getClientRects().length && h.left < k.right - 1 ? 'the lead runs under the numbers' : '', t.height > 130 * K ? 'the headline is too tall' : ''].filter(Boolean); }
  return Object.entries(out).filter(([, v]) => v.length).map(([k, v]) => `${k}: ${[...new Set(v)].slice(0, 4).join(' | ')}${v.length > 4 ? ` … ${v.length}` : ''}`);
};

/* every tooltip of the board, opened as a mouse opens it: inside the window, as wide as its words, in letters that can be read */
const TIPS = () => {
  const t = document.querySelector('#tip'), b = document.querySelector('#b' + document.body.dataset.b), bad = []; let n = 0; const Y = scrollY;
  for (const g of b.querySelectorAll('[aria-label]')) { if (!g.isConnected || !g.getBoundingClientRect().width) continue; if (document.body.scrollHeight > innerHeight + 2) g.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = g.getBoundingClientRect(), o = { pointerType: 'mouse', clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    g.dispatchEvent(new PointerEvent('pointerenter', o)); if (getComputedStyle(t).display === 'none') continue; n++;
    const q = t.getBoundingClientRect(), z = Math.min(...[t, ...t.querySelectorAll('*')].map(m => parseFloat(getComputedStyle(m).fontSize))), why = [z < 12 && ![1366, 1280, 1200].includes(innerWidth) ? z + ' px' : '', q.left < 0 || q.right > innerWidth + 1 || q.top < 0 || q.bottom > innerHeight + 1 ? 'outside the window' : '', t.scrollWidth > t.clientWidth + 1 ? 'wider than its box' : '', /NaN|undefined|Infinity/.test(t.textContent) ? 'a number that is not one' : ''].filter(Boolean); if (why.length) bad.push(`${why.join(', ')} («${t.textContent.slice(0, 30)}»)`);
    g.dispatchEvent(new PointerEvent('pointerleave', o)); }
  scrollTo({ top: Y, behavior: 'instant' }); return { n, bad: bad.length ? [`a tooltip: ${[...new Set(bad)].slice(0, 3).join(' | ')} … ${bad.length} of ${n}`] : [] };
};

const c = counter();
const PART = opt('part', '');
async function sweep(browser, tag, size, touch, spoil, column = touch) {
  const found = [], log = [];
  // one page at a time in each window: the browser slows the drawing of a tab that is not in front
  for (const n of [0, 1, 2, 3, 4]) await framed(`${tag} ${size.join('x')} board ${n + 1}`, async () => {
    const { ctx, at, log: said } = await context(browser, size, { touch }), p = await at(n + 1); if (spoil) await spoil(p);
    for (const [state, f, tips = !f] of [['as it opens', null], ...(spoil ? n === 3 && touch ? STATES[3].slice(0, 1) : [] : !column && size[0] !== 1560 ? STATES[n].filter(s => s[2]) : STATES[n])]) { if (f) { await f(p); await calm(p); } const m = await p.evaluate(MEASURE, column), who = `${tag} ${size.join('x')} board ${n + 1}, ${state}`; if (spoil) found.push(...m); else c.check(!m.length, who, m.join('\n        ')); if (tips) { const t = await p.evaluate(TIPS); if (spoil) found.push(...t.bad); else c.check((t.n > 0 || n === 4 /* board 5 says everything in words */) && !t.bad.length, `${who}, its ${t.n} tooltips`, t.bad.join()); await calm(p); } if (SHOTS && !f) await p.screenshot({ path: join(SHOTS, `${tag}-${size[0]}-${n + 1}.png`) }); }
    // a board is mostly reached by its tab, not by its address: the first time it is drawn, its texts are not there yet
    if (!spoil && [1560, 390].includes(size[0])) { const q = await at(n === 2 ? 5 : 3); await press('nav button', n)(q); await calm(q); const m = await q.evaluate(MEASURE, column); c.check(!m.length, `${tag} ${size.join('x')} board ${n + 1}, by its tab`, m.join('\n        ')); await q.close(); await p.bringToFront(); }
    if (!touch && !spoil && size[0] === 1560) { await p.emulateMedia({ media: 'print' }); await calm(p); const m = await p.evaluate(MEASURE, false); c.check(!m.length, `${tag} board ${n + 1}, in print`, m.join('\n        ')); }
    // printed from the column, the paper has the laptop's stage, and the charts are drawn for it; then the column is back
    if (!spoil && size[0] === 960) { const look = async () => { await calm(p); await calm(p); return p.evaluate(MEASURE, true); }; await p.emulateMedia({ media: 'print' }); const m = (await look()).filter(x => /^(drawn for|chart labels|words on|outside its card)/.test(x)), stage = await p.evaluate(() => !document.querySelector('.dock') && document.documentElement.classList.contains('fit')); await p.emulateMedia({ media: 'screen' }); const back = await look(); c.check(stage && !m.length && !back.length && await p.evaluate(() => !!document.querySelector('.dock')), `${tag} board ${n + 1}, printed from a ${size.join('x')} window`, [stage ? '' : 'not the stage', ...m, ...back.map(x => 'afterwards, ' + x)].filter(Boolean).join('\n        ')); }
    log.push(...said); await ctx.close();
  });
  if (!spoil) c.check(!log.length, `${tag} ${size.join('x')}: no console errors, no outside requests`, log.join(' | '));
  return found;
}

for (const e of ENGINES) {
  const browser = await launch(e);
  if (process.argv.includes('--self-test')) {
    const css = t => p => p.addStyleTag({ content: t }), SPOIL = { 'a label moved onto another': ['chart labels on one another', p => p.evaluate(() => { document.querySelectorAll('.board svg').forEach(s => { const [a, b] = s.querySelectorAll('text'); if (a && b) ['x', 'y'].forEach(k => a.setAttribute(k, b.getAttribute(k))); }); })], 'a headline too long for its box': ['wider than its box', p => p.evaluate(() => { document.querySelectorAll('.board h2').forEach(n => { n.style.whiteSpace = 'nowrap'; n.textContent = n.textContent.repeat(9); }); })], 'text pushed out of its card': ['outside its card', p => p.evaluate(() => { document.querySelectorAll('.card').forEach(n => { n.style.height = '6rem'; }); })],
      /* the value the headline numbers cannot miss: they stay right without it */ "the Kingdom's employment ratio lost from the data": ['a number that is not one', async p => { await p.addInitScript(() => { const read = JSON.parse; JSON.parse = (...a) => { const d = read(...a); if (d?.ek) d.ek.t = d.ek.t.map(() => null); return d; }; }); await p.reload(); await p.waitForFunction(() => document.querySelector('.kpi')?.childElementCount > 0); if (await p.evaluate(() => document.body.dataset.b) === '2') await press('.ind .nm', 7)(p); await calm(p); }],
      'the face under another name': ['a font other than the ministry face', p => p.evaluate(() => { for (const f of [...document.fonts]) f.family = 'HRSD Gow'; })], 'the sheet of events in tiny letters': ['under 12 px', css('dialog li p{font-size:8px!important}'), true], 'a search field in small letters': ['a field that makes Safari enlarge the page', css('#dq{font-size:14px!important}'), true], 'the sheet of events wider than the screen': ['sideways scroll', css('dialog li p{white-space:nowrap}'), true], 'white words on the green again': ['too little contrast', css('.seg button[aria-pressed=true]{background:#269798!important;color:#FFF!important}')], 'a tooltip in tiny letters': ['a tooltip', css('#tip{font-size:7px!important}'), true] };
    // a fault counts as caught only by the measure made for it: another one that happens to notice does not prove it alive
    await Promise.all([...Object.entries(SPOIL).map(async ([k, [by, f, touch = false]]) => { const m = await sweep(browser, e, touch ? [390, 664] : [1560, 900], touch, f); c.check(m.some(x => x.startsWith(by + ':')), `self-test: «${k}» was not caught as «${by}»`, m.slice(0, 2).join(' | ')); }),
      ...[false, true].map(async touch => { const m = await sweep(browser, e, touch ? [390, 664] : [1560, 900], touch, async () => {}); c.check(!m.length, `self-test: the untouched ${touch ? 'phone' : 'laptop'} page is clean`, m.join(' | ')); })]);
  } else { if (PART !== 'phone') await Promise.all(WIDE.map(s => sweep(browser, e, s, false))); if (PART !== 'wide') await Promise.all([...PHONES.map(s => sweep(browser, e, s, true)), ...NARROW.map(s => sweep(browser, e, s, false, null, true))]); }
  await browser.close();
}
c.end('layout' + (PART ? ', ' + PART : ''));
