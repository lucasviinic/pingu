/* global document */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

// Renders the dev banner (the "pingu" wordmark next to the mascot) as
// half-block ANSI pixel art, mirroring how build-tray-icons.mjs works.
const CREAM = [237, 231, 218];
const ORANGE = [246, 140, 16];

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
const { width, height, data } = await page.evaluate(
  ({ cream, orange }) => {
    const W = 80;
    const H = 20;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

    // Mascot: eye ring + pupil + beak, matching the tray glyph.
    g.strokeStyle = rgb(cream);
    g.fillStyle = rgb(cream);
    g.lineWidth = 2;
    g.beginPath();
    g.arc(10, 10, 6, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(12, 9, 1.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = rgb(orange);
    g.beginPath();
    g.moveTo(15, 7);
    g.lineTo(20, 10);
    g.lineTo(15, 13);
    g.closePath();
    g.fill();

    // Wordmark.
    g.fillStyle = rgb(cream);
    g.font = '700 15px "Arial Rounded MT Bold","SF Pro Rounded",system-ui,sans-serif';
    g.textBaseline = 'middle';
    g.fillText('pingu', 25, 11);

    return { width: W, height: H, data: Array.from(g.getImageData(0, 0, W, H).data) };
  },
  { cream: CREAM, orange: ORANGE },
);
await browser.close();

const at = (x, y) => {
  const i = (y * width + x) * 4;
  const a = data[i + 3];
  if (a < 110) return null;
  const [r, gc, b] = [data[i], data[i + 1], data[i + 2]];
  const dCream = (r - CREAM[0]) ** 2 + (gc - CREAM[1]) ** 2 + (b - CREAM[2]) ** 2;
  const dOrange = (r - ORANGE[0]) ** 2 + (gc - ORANGE[1]) ** 2 + (b - ORANGE[2]) ** 2;
  return dOrange < dCream ? ORANGE : CREAM;
};

const RESET = `${String.fromCharCode(27)}[0m`;
const sgr = (...codes) => `${String.fromCharCode(27)}[${codes.join(';')}m`;
const fg = (c) => `38;2;${c[0]};${c[1]};${c[2]}`;
const bg = (c) => `48;2;${c[0]};${c[1]};${c[2]}`;

const lines = [];
const preview = [];
for (let y = 0; y < height; y += 2) {
  let line = '';
  let pv = '';
  for (let x = 0; x < width; x++) {
    const top = at(x, y);
    const bottom = at(x, y + 1);
    if (!top && !bottom) {
      line += `${RESET} `;
      pv += ' ';
    } else if (top && !bottom) {
      line += `${RESET}${sgr(fg(top))}▀`;
      pv += top === ORANGE ? 'o' : '#';
    } else if (!top && bottom) {
      line += `${RESET}${sgr(fg(bottom))}▄`;
      pv += bottom === ORANGE ? 'o' : '#';
    } else {
      line += `${RESET}${sgr(fg(top), bg(bottom))}▀`;
      pv += top === ORANGE || bottom === ORANGE ? 'o' : '#';
    }
  }
  lines.push(`${line}${RESET}`);
  preview.push(pv.replace(/\s+$/, ''));
}

const outPath = resolve(import.meta.dirname, 'dev-banner.txt');
writeFileSync(outPath, `${lines.join('\n')}\n`);
process.stdout.write(`${preview.join('\n')}\n`);
