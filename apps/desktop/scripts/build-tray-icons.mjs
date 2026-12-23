import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';

const SIZE = 22;
const outputDir = resolve(import.meta.dirname, '../resources/icons');
mkdirSync(outputDir, { recursive: true });

// The Pingu mark: an eye ring with a pupil and a beak pointing right.
const glyph = (color, dot) => `
  <body style="margin:0;background:transparent">
    <div style="width:${SIZE}px;height:${SIZE}px;display:flex;align-items:center;justify-content:center">
      <span style="position:relative;width:17px;height:14px">
        <span style="position:absolute;left:0;top:0.5px;width:13px;height:13px;border:1.6px solid ${color};border-radius:50%;box-sizing:border-box"></span>
        <span style="position:absolute;left:7.2px;top:5.7px;width:2.6px;height:2.6px;border-radius:50%;background:${color}"></span>
        <span style="position:absolute;left:12px;top:4px;width:0;height:0;border-top:3px solid transparent;border-bottom:3px solid transparent;border-left:4.5px solid ${color}"></span>
        ${dot ? `<span style="position:absolute;top:-2px;right:-2px;width:5px;height:5px;border-radius:50%;background:${color}"></span>` : ''}
      </span>
    </div>
  </body>`;

// Every icon is a template image (name ends in "Template"), drawn in black so
// macOS can tint it to match the menu bar and keep it visible on any theme.
// idle and active share the plain mark; attention adds a notice dot.
const ICONS = [
  ['trayTemplate', '#000', false],
  ['trayAttentionTemplate', '#000', true],
];

const browser = await chromium.launch({ channel: 'chrome' });
for (const [name, color, dot] of ICONS) {
  for (const scale of [1, 2]) {
    const page = await browser.newPage({
      viewport: { width: SIZE, height: SIZE },
      deviceScaleFactor: scale,
    });
    await page.setContent(glyph(color, dot));
    await page.screenshot({
      path: join(outputDir, `${name}${scale === 2 ? '@2x' : ''}.png`),
      omitBackground: true,
    });
    await page.close();
  }
}
await browser.close();
