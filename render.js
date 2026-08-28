import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from './tools/serve.js';

const OUT = path.resolve('out');
fs.mkdirSync(OUT, { recursive: true });

function ffmpegPath() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  const guesses = [
    '/usr/local/lib/python3.11/dist-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v7.0.2',
    '/usr/bin/ffmpeg',
    '/usr/local/bin/ffmpeg',
  ];
  return guesses.find((p) => fs.existsSync(p)) || 'ffmpeg';
}

const args = process.argv.slice(2);
const stillAt = args.includes('--still') ? Number(args[args.indexOf('--still') + 1]) : null;
const audio = args.includes('--no-audio') ? null : path.join(OUT, 'score.wav');

const { server, port } = await serve(0);
const browser = await chromium.launch({ args: ['--force-color-profile=srgb'] });
const page = await browser.newPage({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});
await page.goto(`http://127.0.0.1:${port}/src/player.html?still`, { waitUntil: 'load' });
await page.evaluate(() => window.__ready);

const meta = await page.evaluate(() => window.__meta);
const stage = page.locator('#stage');

if (stillAt !== null) {
  await page.evaluate((t) => window.__frame(t), stillAt);
  const file = path.join(OUT, `still-${stillAt}.png`);
  await stage.screenshot({ path: file });
  console.log(`still -> ${file}`);
} else {
  const total = Math.round(meta.duration * meta.fps);
  const target = path.join(OUT, 'you-can-never-become-pope.mp4');
  const ff = spawn(ffmpegPath(), [
    '-y',
    '-f', 'image2pipe', '-framerate', String(meta.fps), '-i', 'pipe:0',
    ...(audio && fs.existsSync(audio) ? ['-i', audio, '-c:a', 'aac', '-b:a', '160k', '-shortest'] : []),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    target,
  ], { stdio: ['pipe', 'ignore', 'pipe'] });

  let ffErr = '';
  ff.stderr.on('data', (d) => { ffErr += d.toString(); });
  const done = new Promise((res, rej) => {
    ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}\n${ffErr.slice(-2000)}`))));
  });

  const write = (buf) => new Promise((res) => {
    if (ff.stdin.write(buf)) res();
    else ff.stdin.once('drain', res);
  });

  const t0 = Date.now();
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.__frame(t), i / meta.fps);
    await write(await stage.screenshot({ type: 'png' }));
    if (i % 60 === 0 || i === total - 1) {
      const pct = (((i + 1) / total) * 100).toFixed(1);
      process.stdout.write(`\rframe ${i + 1}/${total}  ${pct}%  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
  ff.stdin.end();
  await done;
  process.stdout.write(`\nwrote ${target}\n`);
}

await browser.close();
server.close();
