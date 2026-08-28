import { PALETTE, STAGE } from './palette.js';
import { mulberry32 } from './util.js';

// The paper is generated once into an offscreen canvas and then blitted every
// frame. Fibre noise + blotches + vignette, all procedural.
let cached = null;

export function paperTexture() {
  if (cached) return cached;

  const c = new OffscreenCanvas(STAGE.w, STAGE.h);
  const g = c.getContext('2d');
  const rand = mulberry32(20130313);

  g.fillStyle = PALETTE.paper;
  g.fillRect(0, 0, STAGE.w, STAGE.h);

  // Broad tonal blotches: wide, very low-contrast stains. Kept faint so the
  // sheet reads as one even tone rather than as clouds.
  for (let i = 0; i < 40; i++) {
    const x = rand() * STAGE.w;
    const y = rand() * STAGE.h;
    const r = 180 + rand() * 320;
    const up = rand() > 0.45;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, up ? 'rgba(255,248,232,0.055)' : 'rgba(140,110,68,0.032)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Paper fibres: very short strokes at random angles.
  g.lineWidth = 1;
  for (let i = 0; i < 9000; i++) {
    const x = rand() * STAGE.w;
    const y = rand() * STAGE.h;
    const a = rand() * Math.PI * 2;
    const len = 1 + rand() * 4;
    g.strokeStyle = rand() > 0.5
      ? `rgba(255,250,238,${0.035 + rand() * 0.06})`
      : `rgba(120,95,62,${0.025 + rand() * 0.05})`;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }

  // Per-pixel grain, cheap version: sparse dots.
  for (let i = 0; i < 26000; i++) {
    const x = rand() * STAGE.w;
    const y = rand() * STAGE.h;
    g.fillStyle = rand() > 0.5
      ? 'rgba(255,252,244,0.05)'
      : 'rgba(105,82,52,0.035)';
    g.fillRect(x, y, 1, 1);
  }

  // Vignette towards the sampled edge tone.
  const vg = g.createRadialGradient(
    STAGE.w / 2, STAGE.h / 2, STAGE.h * 0.28,
    STAGE.w / 2, STAGE.h / 2, STAGE.w * 0.72
  );
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(112,84,46,0.13)');
  g.fillStyle = vg;
  g.fillRect(0, 0, STAGE.w, STAGE.h);

  cached = c;
  return c;
}

// Faint watermark in the lower-left, like the channel bug in the original:
// a ring with an inner arch, drawn as outline only.
export function cornerMark(g) {
  g.save();
  g.translate(56, STAGE.h - 54);
  g.globalAlpha = 0.13;
  g.strokeStyle = '#6b5230';
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.beginPath();
  g.arc(0, 2, 21, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(0, -9); g.lineTo(0, 14);
  g.moveTo(-8, -2); g.lineTo(8, -2);
  g.stroke();
  g.restore();
}

export function drawBackground(g) {
  g.drawImage(paperTexture(), 0, 0);
  cornerMark(g);
}
