// Contact sheet: renders N evenly spaced (or explicitly listed) frames into a
// single image, inside the page, so a whole film can be eyeballed in seconds.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from './serve.js';

const argv = process.argv.slice(2);
const filmName = argv[0] || 'ccp';
const times = argv[1]
  ? argv[1].split(',').map(Number)
  : null;
const cols = Number(argv[2] || 4);

const { server, port } = await serve(0);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(`http://127.0.0.1:${port}/src/player.html?still&film=${filmName}`, { waitUntil: 'load' });
await page.evaluate(() => window.__ready);
const meta = await page.evaluate(() => window.__meta);

const list = times || Array.from({ length: 24 }, (_, i) => ((i + 0.5) / 24) * meta.duration);

const url = await page.evaluate(([ts, c]) => {
  const stage = document.getElementById('stage');
  const tw = 426, th = 240;
  const rows = Math.ceil(ts.length / c);
  const sheet = document.createElement('canvas');
  sheet.width = tw * c;
  sheet.height = th * rows;
  const g = sheet.getContext('2d');
  g.fillStyle = '#111';
  g.fillRect(0, 0, sheet.width, sheet.height);
  ts.forEach((t, i) => {
    window.__frame(t);
    const x = (i % c) * tw, y = Math.floor(i / c) * th;
    g.drawImage(stage, x, y, tw, th);
    g.fillStyle = 'rgba(0,0,0,0.65)';
    g.fillRect(x, y, 62, 20);
    g.fillStyle = '#fff';
    g.font = '13px monospace';
    g.fillText(t.toFixed(1) + 's', x + 5, y + 15);
  });
  return sheet.toDataURL('image/jpeg', 0.9);
}, [list, cols]);

const out = path.resolve('out', `sheet-${filmName}.jpg`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
console.log(`sheet -> ${out}  (${list.length} frames)`);

await browser.close();
server.close();
