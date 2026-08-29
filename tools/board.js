// Storyboard sheet: one representative frame per cut, with its number,
// duration and the narration it carries. Built for approval before rendering.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from './serve.js';

const filmName = process.argv[2] || 'ccp3';
const perSheet = Number(process.argv[3] || 20);

const { server, port } = await serve(0);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(`http://127.0.0.1:${port}/src/player.html?still&film=${filmName}`, { waitUntil: 'load' });
await page.evaluate(() => window.__ready);

const cuts = await page.evaluate(() => (window.__film.cuts || []).map((c) => ({
  id: c.id, dur: c.dur, start: c.start, says: c.says,
})));
if (!cuts.length) {
  console.error(`${filmName} has no cut list`);
  await browser.close(); server.close(); process.exit(1);
}

const sheets = Math.ceil(cuts.length / perSheet);
fs.mkdirSync('out', { recursive: true });

for (let s = 0; s < sheets; s++) {
  const slice = cuts.slice(s * perSheet, (s + 1) * perSheet);
  const url = await page.evaluate(([list, idx, total]) => {
    const stage = document.getElementById('stage');
    const tw = 384, th = 216, cap = 96, cols = 5;
    const rows = Math.ceil(list.length / cols);
    const sheet = document.createElement('canvas');
    sheet.width = tw * cols;
    sheet.height = (th + cap) * rows + 56;
    const g = sheet.getContext('2d');
    const JP = '"IPAPGothic","IPAGothic",sans-serif';

    g.fillStyle = '#1b1a18';
    g.fillRect(0, 0, sheet.width, sheet.height);
    g.fillStyle = '#f0ece2';
    g.font = `bold 26px ${JP}`;
    g.textBaseline = 'middle';
    g.fillText(`絵コンテ ${idx + 1} / ${total}  —  カット${list[0].id}〜${list[list.length - 1].id}`, 16, 30);

    const wrap = (str, max) => {
      const out = []; let line = '';
      for (const ch of str) {
        if (g.measureText(line + ch).width > max && line) { out.push(line); line = ch; }
        else line += ch;
      }
      if (line) out.push(line);
      return out;
    };

    list.forEach((c, i) => {
      const x = (i % cols) * tw;
      const y = Math.floor(i / cols) * (th + cap) + 56;
      // Land on a moment where every reveal in the cut has finished.
      window.__frame(c.start + c.dur * 0.82);
      g.drawImage(stage, x + 4, y + 4, tw - 8, th - 8);
      g.strokeStyle = '#4a453d';
      g.lineWidth = 2;
      g.strokeRect(x + 4, y + 4, tw - 8, th - 8);

      g.fillStyle = '#ffd76e';
      g.font = `bold 20px ${JP}`;
      g.fillText(`CUT ${c.id}`, x + 12, y + th + 16);
      g.fillStyle = '#9aa0a8';
      g.font = `18px ${JP}`;
      g.fillText(`${c.dur.toFixed(1)}s`, x + 96, y + th + 16);

      g.fillStyle = '#ded8cc';
      g.font = `16px ${JP}`;
      const lines = wrap(c.says.filter(Boolean).join(' / '), tw - 28).slice(0, 4);
      lines.forEach((ln, k) => g.fillText(ln, x + 12, y + th + 40 + k * 19));
    });
    return sheet.toDataURL('image/jpeg', 0.9);
  }, [slice, s, sheets]);

  const out = path.resolve('out', `board-${filmName}-${s + 1}.jpg`);
  fs.writeFileSync(out, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  console.log(`board -> ${out}  (cuts ${slice[0].id}-${slice[slice.length - 1].id})`);
}

await browser.close();
server.close();
