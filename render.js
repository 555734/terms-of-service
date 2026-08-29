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

const argv = process.argv.slice(2);
const flag = (name, fallback = null) => {
  const i = argv.indexOf(name);
  return i === -1 ? fallback : argv[i + 1];
};

const filmName = flag('--film', 'ccp');
const stillAt = argv.includes('--still') ? Number(flag('--still')) : null;
const range = flag('--range');            // e.g. --range 30:45, for spot checks
const fast = argv.includes('--fast');     // JPEG frames: ~3x quicker, preview only
const withAudio = !argv.includes('--no-audio');

// Frames leave the page as data URLs. That is an order of magnitude cheaper
// than a Playwright element screenshot, which dominated the render otherwise.
const MIME = fast ? 'image/jpeg' : 'image/png';
const QUALITY = fast ? 0.94 : undefined;

const { server, port } = await serve(0);
const browser = await chromium.launch({ args: ['--force-color-profile=srgb'] });
const page = await browser.newPage({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});
await page.goto(`http://127.0.0.1:${port}/src/player.html?still&film=${filmName}`, { waitUntil: 'load' });
await page.evaluate(() => window.__ready);

const meta = await page.evaluate(() => window.__meta);

async function grab(t) {
  const url = await page.evaluate(([mime, q, time]) => {
    window.__frame(time);
    return document.getElementById('stage').toDataURL(mime, q);
  }, [MIME, QUALITY, t]);
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
}

if (stillAt !== null) {
  const file = path.join(OUT, `still-${filmName}-${stillAt}.png`);
  const url = await page.evaluate((t) => {
    window.__frame(t);
    return document.getElementById('stage').toDataURL('image/png');
  }, stillAt);
  fs.writeFileSync(file, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  console.log(`still -> ${file}`);
} else {
  const [from, to] = range
    ? range.split(':').map(Number)
    : [0, meta.duration];
  const first = Math.round(from * meta.fps);
  const last = Math.round(to * meta.fps);
  const total = last - first;

  const score = path.join(OUT, `${filmName}-score.wav`);
  const voice = path.join(OUT, `${filmName}-voice.wav`);
  const subs = path.join(OUT, `${filmName}.srt`);
  const useScore = withAudio && !range && fs.existsSync(score);
  const useVoice = withAudio && !range && fs.existsSync(voice);
  // The film burns in no sentences, so the narration also rides along as a
  // soft subtitle track: present for anyone who wants it, invisible by default.
  const useSubs = !range && fs.existsSync(subs);

  // Inputs after the frame pipe, in the order they are passed to ffmpeg.
  const extra = [];
  if (useScore) extra.push(score);
  if (useVoice) extra.push(voice);
  if (useSubs) extra.push(subs);
  const idx = (file) => extra.indexOf(file) + 1;

  // With narration present the score sits well under it.
  const mix = useScore && useVoice
    ? ['-filter_complex',
       `[${idx(score)}:a]volume=0.18[m];[${idx(voice)}:a]volume=1.0[v];`
       + '[m][v]amix=inputs=2:duration=longest:normalize=0[aout]']
    : [];
  const audioMap = useScore && useVoice ? ['-map', '[aout]']
    : useVoice ? ['-map', `${idx(voice)}:a`]
    : useScore ? ['-map', `${idx(score)}:a`]
    : [];

  const target = path.join(OUT, `${filmName}${range ? `-${from}-${to}` : ''}.mp4`);

  const ff = spawn(ffmpegPath(), [
    '-y',
    '-f', 'image2pipe', '-framerate', String(meta.fps), '-i', 'pipe:0',
    ...extra.flatMap((f) => ['-i', f]),
    ...mix,
    '-map', '0:v',
    ...audioMap,
    ...(useSubs ? ['-map', `${idx(subs)}:s`, '-c:s', 'mov_text', '-metadata:s:s:0', 'language=jpn'] : []),
    ...(audioMap.length ? ['-c:a', 'aac', '-b:a', '176k'] : []),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', fast ? '20' : '17',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    '-t', String(to - from),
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
    await write(await grab((first + i) / meta.fps));
    if (i % 120 === 0 || i === total - 1) {
      const el = (Date.now() - t0) / 1000;
      const eta = i > 0 ? (el / (i + 1)) * (total - i - 1) : 0;
      process.stdout.write(
        `\rframe ${i + 1}/${total}  ${(((i + 1) / total) * 100).toFixed(1)}%  ` +
        `${el.toFixed(0)}s elapsed  ~${eta.toFixed(0)}s left   `
      );
    }
  }
  ff.stdin.end();
  await done;
  process.stdout.write(`\nwrote ${target}\n`);
}

await browser.close();
server.close();
