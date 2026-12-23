// Draws src/assets/og.jpg (1200x630), the picture WhatsApp and other apps show with the link: the ministry logo as it is, the
// title and board 1's race, taken from the built page itself. Rerun after a change to any of them:
//   npm run build && npm run og
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './build.mjs';
import { launch } from './verify/common.mjs';

const browser = await launch('chromium');
// the phone's drawing of the race: fewer names and larger words, which still read when an app shrinks the picture
const page = await browser.newPage({ viewport: { width: 440, height: 900 }, reducedMotion: 'reduce' });
await page.goto(pathToFileURL(join(ROOT, 'dist', 'index.html')).href + '#1');
await page.waitForFunction(() => document.querySelector('.kpi')?.childElementCount > 0);
const race = await page.evaluate(() => { const s = document.querySelector('#race'); /* the bracket needs its footnote, which the picture has no room for */ s.querySelector('.slip')?.remove(); return { svg: s.outerHTML }; });
await page.setViewportSize({ width: 1560, height: 900 });
await page.waitForFunction(() => document.documentElement.classList.contains('fit'));
await page.evaluate(({ svg }) => {
  const card = document.createElement('div');
  card.innerHTML = `<style>
    #og{position:fixed;left:0;top:0;width:1200px;height:630px;z-index:99;background:var(--navy);color:#FFF;--ink:#FFF;display:grid;
      grid-template-columns:minmax(0,1fr) 600px;gap:36px;align-items:center;padding:30px 60px 30px 30px;font:400 28px/1.5 "HRSD Gov";direction:rtl}
    #og .t{display:flex;flex-direction:column}
    #og .t svg{height:112px;width:auto;align-self:flex-start;margin-bottom:40px}
    #og .t b{font-size:58px;font-weight:800;line-height:1.3}
    #og .t span{color:var(--b20);margin-top:20px}
    #og .t i{width:110px;height:8px;border-radius:4px;background:var(--or);margin-top:28px}
    #og .c{background:var(--navy2);border-radius:14px;padding:18px;height:570px}
    #og .c svg{position:static;width:100%;height:100%}</style>
    <div id="og"><div class="t"><b>قطاع العمل بالباحة</b><span>عشر سنوات في خمس لوحات تفاعلية،<br><span dir="ltr">2016–2026</span></span><i></i></div><div class="c">${svg}</div></div>`;
  card.querySelector('.t').prepend(document.querySelector('.logo svg').cloneNode(true));
  document.documentElement.append(card);
}, race);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
await page.screenshot({ path: join(ROOT, 'src', 'assets', 'og.jpg'), type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
