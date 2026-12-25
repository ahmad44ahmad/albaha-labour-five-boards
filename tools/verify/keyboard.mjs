// The keyboard and what a screen reader is told: every Tab stop of every board and view has a name, Tab reaches a chart's targets,
// Enter opens and Escape closes and gives focus back, the arrows move between boards but not out of a slider, and the roles,
// names and states (ARIA) are there and change with the page.
//   node tools/verify/keyboard.mjs [--new FILE|URL] [--engines chromium,webkit]
import { ENGINES, launch, counter, context, lanes, framed } from './common.mjs';

const c = counter();
const dialog = p => p.evaluate(() => document.querySelector('#dlg').open ? document.querySelectorAll('#dl li').length : 0), board = p => p.evaluate(() => document.body.dataset.b);
const tip = p => p.evaluate(() => { const t = document.querySelector('#tip'); return t.style.display === 'block' ? t.textContent : ''; });
const focus = p => p.evaluate(() => { const a = document.activeElement; return { svg: a.closest('svg')?.id || '', id: a.id, label: a.getAttribute('aria-label') || '', role: a.getAttribute('role'), outline: getComputedStyle(a).outlineStyle }; });
const tabTo = async (p, f) => { for (let n = 0; n < 200; n++) { await p.keyboard.press('Tab'); if (f(await focus(p))) return true; } return false; };

for (const e of ENGINES) {
  const browser = await launch(e), open = () => context(browser, [1366, 768]), eq = (a, b, what) => c.check(a === b, `${e}, ${what}`, `got ${a}, expected ${b}`), logs = [];
  const RUNS = [
    // the whole Tab order of each board, and of the private-sector view
    ...[[1], [1, '.lens button:nth-child(4)', 'the private sector'], [2], [2, '.view button:nth-child(2)', 'participation'], [3], [4], [5], [5, '.by button:nth-child(2)', 'the ladder of Saudis']].map(([n, press, name]) => async ({ at }) => {
      const p = await at(n), unnamed = [], who = `board ${n}${name ? ', ' + name : ''}: `; if (press) await p.locator(press).click();
      await p.locator('nav button').first().focus(); await p.evaluate(() => { window.__first = document.activeElement; }); let stops = 0;
      for (; stops < 400; stops++) { const [label, html] = await p.evaluate(() => { const a = document.activeElement; return [a.getAttribute('aria-label') || a.textContent.trim() || a.labels?.[0]?.textContent.trim() || '', a.outerHTML.slice(0, 90)]; }); if (!label) unnamed.push(html); await p.keyboard.press('Tab'); if (await p.evaluate(() => document.activeElement === __first)) break; }
      eq(unnamed.join(), '', who + 'every Tab stop has a name'); eq(stops > 7 && stops < 400, true, `${who}the Tab order closes (${stops + 1} stops)`);
    }),
    async ({ at }) => {
      const p = await at(4); eq(await tabTo(p, f => f.svg === 'field' && f.role === 'button' && /\d{4} م/.test(f.label)), true, 'Tab reaches an event'); const f = await focus(p); eq(f.outline !== 'none' && !!(await tip(p)), true, 'its outline and tooltip show'); await p.keyboard.press('Escape'); eq(await tip(p), '', 'Escape dismisses the tooltip');
      await p.keyboard.press('Enter'); eq(await dialog(p), 1, 'Enter opens it'); await p.keyboard.press('Escape'); eq([await dialog(p), (await focus(p)).label === f.label].join(), '0,true', 'Escape closes it and gives focus back');
      await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('ArrowLeft'); eq(await board(p), '4', 'the left arrow goes to the next board'); await p.keyboard.press('ArrowRight'); eq(await board(p), '3', 'the right arrow comes back');
    },
    async ({ at }) => {
      const p = await at(4), left = () => p.locator('#dl li:visible').count(); eq(await tabTo(p, f => f.label.startsWith('القرى، لم يرد اسمها')), true, 'Tab reaches a governorate no event names'); const f = await focus(p); eq([f.role, f.outline !== 'none', (await tip(p)).includes('وغياب الاسم لا يعني غياب الخدمة')].join(), 'img,true,true', 'a picture whose name is its tooltip, ringed'); await p.keyboard.press('Enter'); eq(await dialog(p), 0, 'with nothing to open');
      await p.locator('#list').focus(); await p.keyboard.press('Enter'); eq([await dialog(p), (await focus(p)).id].join(), '84,dx', 'the list opens on its close button'); await p.keyboard.press('Tab'); const q = await focus(p); eq([q.id, q.label, q.outline !== 'none'].join(), 'dq,ابحث في الأحداث المعروضة,true', 'the next Tab is the search, named and ringed'); eq(await p.locator('#dm').getAttribute('role'), 'status', 'and what it finds is told');
      await p.keyboard.type('1793'); eq(await left(), 1, 'typing searches'); await p.keyboard.press('ArrowLeft'); eq(await board(p), '3', 'an arrow in the field does not leave the board'); await p.keyboard.press('Escape'); eq([await dialog(p), await left(), await p.locator('#dq').inputValue(), (await focus(p)).id].join(), '84,84,,dq', 'Escape empties the field first'); await p.keyboard.press('Escape'); eq([await dialog(p), (await focus(p)).id].join(), '0,list', 'then closes the sheet and gives the focus back');
    },
    async ({ at }) => { const p = await at(1); await tabTo(p, f => f.label === 'سنة 2019'); await p.keyboard.press('Enter'); await p.keyboard.press('Tab'); eq((await focus(p)).label, 'سنة 2020', 'the keyboard keeps its place when the chart is redrawn'); },
    async ({ at }) => {
      const p = await at(1); eq(await tabTo(p, f => f.svg === 'mw'), true, 'Tab reaches the counts of board 1'); const f = await focus(p); eq([f.role, f.outline !== 'none', f.label.startsWith('الربع الثاني 2026، السعوديات 4,039، والسعوديون 4,848. أعلى عدد للمشتركات 4,155')].join(), 'img,true,true', 'a picture whose name is its tooltip, ringed: ' + f.label.slice(0, 40)); eq((await tip(p)).includes('أعلى عدد للمشتركات 4,155'), true, 'the tooltip shows on focus'); await p.keyboard.press('Escape'); eq([await tip(p), (await focus(p)).svg].join(), ',mw', 'Escape dismisses it and leaves the focus');
      await p.locator('.yrs button', { hasText: '2019' }).click(); eq(await p.locator('#mw rect[role=img]').getAttribute('aria-label'), 'الربع الرابع 2019، السعوديات 1,709، والسعوديون 5,833.', 'and the name follows the year');
    },
    async ({ at }) => {
      const p = await at(2); await p.locator('.view button').nth(1).focus(); await p.keyboard.press('Enter'); eq([await p.locator('.view [aria-pressed=true]').innerText(), await p.evaluate(() => document.activeElement.textContent)].join(), 'المشاركة,المشاركة', 'Enter turns the card to participation, and the focus stays on the switch'); await p.keyboard.press('Tab'); const f = await focus(p); eq([f.svg, f.role, f.outline !== 'none', f.label.startsWith('متوسط 2016، المشاركة في الباحة 39.4%، وفي المملكة 41.5%'), !!(await tip(p))].join(), 'diff,img,true,true,true', 'the next Tab is its first year, named, ringed, with its tooltip'); eq(await tabTo(p, a => /^الربع الثاني 2026، المشتغلون من السعوديين: الباحة 37\.4%.*المرتبة 12 من 13/.test(a.label)), true, 'and Tab reaches the place in the employment ratio');
    },
    async ({ at }) => {
      const p = await at(5), rank = () => p.locator('.kpi b').first().innerText(); await p.locator('#aw').focus(); for (let i = 0; i < 6; i++) await p.keyboard.press('ArrowUp'); eq(await rank(), '5', 'the arrow keys move the slider: six women, fifth'); const goal = i => p.locator('#goal button').nth(i).getAttribute('aria-label'); eq(/^تجاوز الجوف: 6 .*تحقق$/.test(await goal(0)), true, 'a goal reached says so: ' + await goal(0)); await p.keyboard.press('ArrowLeft'); eq(await board(p), '4', 'and the left arrow does not leave the board'); await p.locator('#am').focus(); await p.keyboard.press('End'); eq(/^تجاوز الجوف: 1,836 من السعوديات$/.test(await goal(0)), true, 'and its name follows the other slider: ' + await goal(0));
      await p.locator('.jobs button').nth(1).focus(); await p.keyboard.press('Enter'); eq(await p.locator('.jobs [aria-pressed=true]').innerText().then(t => t.startsWith('استحداث')), true, 'Enter turns the count of the total'); eq(/1,125/.test(await goal(5)), true, 'and the goal it changes');
      await p.locator('.by button').nth(1).focus(); await p.keyboard.press('Enter'); eq([await p.locator('.by [aria-pressed=true]').innerText(), await p.evaluate(() => document.activeElement.textContent), await p.locator('.by').getAttribute('aria-label'), await board(p)].join('|'), 'حصة السعوديين من جميع المشتركين|حصة السعوديين من جميع المشتركين|ما يرتّبه السلّم|4', 'Enter changes the ladder, whose switch is named, and the focus stays on it');
      await p.locator('#clear').focus(); await p.keyboard.press('Enter'); eq((await focus(p)).id, 'aw', 'the reset button hands the focus to the first slider'); const q = await at(4); await q.locator('.kind button').nth(1).click(); await q.locator('#clear').focus(); await q.keyboard.press('Enter'); eq((await focus(q)).id, 'list', 'and on board 4 to the list beside it');
      const r = await at(3); await r.locator('.yrs button', { hasText: '2021' }).click(); await r.locator('.ind .nm').nth(8).click(); eq(await r.locator('#lad .odd').evaluateAll(a => a.length === 2 && a.every(n => n.getAttribute('role') === 'img' && /تنبيه/.test(n.getAttribute('aria-label')))), true, 'a value the source contradicts says so to a screen reader');
    },
    async ({ at }) => {
      const p = await at(3); await p.locator('.ind .nm').nth(7).focus(); await p.keyboard.press('Enter'); eq([await p.locator('.ind [aria-pressed=true] b').innerText(), (await p.locator('#lh').innerText())].join(), 'المشتغلون السعوديون إلى السكان,المشتغلون السعوديون إلى السكان، متوسط آخر أربعة أرباع', 'Enter opens the ladder of the ninth indicator');
      eq(await tabTo(p, f => f.label.startsWith('الباحة: 89%')), true, "Tab reaches Al-Baha's column of pay"); const f = await focus(p); eq([f.label, f.role, f.outline !== 'none'].join(' | '), 'الباحة: 89%. متوسط الأجر بالريال: في 2016 النساء 3,219 والرجال 3,309، في 2017 النساء 3,172 والرجال 3,333، في 2018 النساء 3,145 والرجال 3,429، في 2019 النساء 3,135 والرجال 3,527، في 2020 النساء 3,286 والرجال 3,693، في 2021 النساء 3,896 والرجال 4,334، في 2022 النساء 4,025 والرجال 4,540 | img | true', 'and its name tells the path of both'); eq(await p.locator('#tip td').count(), 21, 'the tooltip shows it as a table on focus'); await p.keyboard.press('Escape'); eq(await tip(p), '', 'Escape dismisses it');
    },
    // the column in a window with a keyboard: what has the focus is not under the tabs or the dock
    ...(e === 'chromium' ? [1, 2, 3, 4, 5] : []).map(n => async () => {
      const o = await context(browser, [682, 601]), p = await o.at(n), hidden = []; let stops = 0; await p.locator('nav button').first().focus();
      for (const [key, times] of [['Tab', 400], ['Shift+Tab', 400]]) { await p.evaluate(() => { window.__first = document.activeElement; }); for (let i = 0; i < times; i++) { await p.keyboard.press(key); const [name, first] = await p.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), top = document.querySelector('nav').getBoundingClientRect().bottom, d = document.querySelector('.dock'), foot = d.hidden ? innerHeight : d.getBoundingClientRect().top; return [!a.closest('.top,.dock') && a !== document.body && (r.top < top - 1 && r.height < foot - top || r.bottom > foot + 1 && r.height < foot - top) ? (a.getAttribute('aria-label') || a.textContent).slice(0, 24) : '', a === __first]; }); stops++; if (name) hidden.push(key + ' ' + name); if (first) break; } }
      eq([stops > 14, hidden.length, hidden.slice(0, 3).join(' | ')].join(), 'true,0,', `board ${n} in a 682x601 window: nothing that has the focus is under the tabs or the dock`); logs.push(...o.log); await o.ctx.close();
    }),
    // roles, names, states
    ...[1, 2, 3, 4, 5].map(n => async ({ at }) => {
      const p = await at(n); eq(await p.evaluate(() => [...document.querySelectorAll('section.board,nav,.logo,[role=group],[role=img],[role=button],select,input')].filter(n => n.getClientRects().length && !(n.getAttribute('aria-label') || n.labels?.[0]?.textContent)).map(n => n.id || n.outerHTML.slice(0, 80)).join()), '', `board ${n}: every group, picture and control on screen has a name`);
    }),
    async ({ at }) => {
      const p = await at(1), A = await p.evaluate(() => { const q = s => [...document.querySelectorAll(s)];
        return { lang: document.documentElement.lang + document.documentElement.dir, nav: q('nav button').every((b, i) => b.getAttribute('aria-controls') === 'b' + i && document.getElementById('b' + i)), current: q('nav [aria-current=true]').length, dialog: !!document.getElementById(document.querySelector('#dlg').getAttribute('aria-labelledby')), live: document.querySelector('.kpi').getAttribute('aria-live') + document.querySelector('#tip').getAttribute('role'), ids: q('[id]').map(n => n.id).filter((v, i, a) => a.indexOf(v) !== i).join() }; });
      eq(JSON.stringify(A), JSON.stringify({ lang: 'arrtl', nav: true, current: 1, dialog: true, live: 'politestatus', ids: '' }), 'language, tabs, names, live regions, no id twice');
      eq(await p.locator('.lens [aria-pressed=true]').count(), 1, 'one register pressed'); await p.locator('.lens button').nth(3).click(); eq((await p.locator('.sb').evaluateAll(a => a.map(n => n.getAttribute('aria-label')))).every(t => /من السعوديين، [\d.]+% منهم نساء، و[\d,]+ من غير السعوديين/.test(t)), true, 'the two bars are told in words');
      await p.locator('.lens button').nth(0).click(); await p.locator('#play').click(); eq(await p.locator('.kpi').getAttribute('aria-busy'), 'true', 'while the years play the numbers are not read out one by one'); await p.locator('#play').click(); eq(await p.locator('.kpi').getAttribute('aria-busy'), null, 'and are, once they stop');
    },
  ];
  // each run has its own window, so none is slowed as a background tab
  await lanes(RUNS.map((f, i) => [f, i]), async ([f, i]) => { const who = `${e}, run ${i + 1}`; try { await framed(who, async () => { const o = await open(); try { await f(o); } finally { logs.push(...o.log); } await o.ctx.close(); }); } catch (x) { c.check(false, `${who} to its end`, x.message.split('\n').slice(0, 3).join(' ')); } });
  c.check(!logs.length, `${e}, no console errors, no outside requests`, logs.join(' | ')); await browser.close();
}
c.end('keyboard and ARIA');
