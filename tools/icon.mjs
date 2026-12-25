// Draws src/assets/apple-touch-icon.png (180x180), the picture an iPhone puts on its home screen: the ministry's mark as it is (src/assets/mark.svg,
// from the HRSD design system, the form its guide gives for icons), on white, for iOS paints what is transparent black. Rerun if the mark changes:
//   npm run icon
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './build.mjs';
import { launch } from './verify/common.mjs';

const browser = await launch('chromium'), page = await browser.newPage({ viewport: { width: 180, height: 180 } });
const mark = 'data:image/svg+xml;base64,' + readFileSync(join(ROOT, 'src', 'assets', 'mark.svg')).toString('base64');
await page.setContent(`<body style="margin:0;height:180px;display:grid;place-items:center;background:#FFF"><img src="${mark}" width="128" alt=""></body>`);
await page.locator('img').evaluate(n => n.decode());
await page.screenshot({ path: join(ROOT, 'src', 'assets', 'apple-touch-icon.png') });
await browser.close();
