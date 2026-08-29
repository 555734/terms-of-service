import { PALETTE, STAGE } from './palette.js';
import { outlined, starPath, jp, text, JP } from './draw.js';
import { mulberry32, clamp, lerp } from './util.js';

export const CCP = {
  red: '#d7231d',
  redDeep: '#a3160f',
  gold: '#ffcf3a',
  goldDeep: '#c99a00',
  grey: '#8d8378',
};

// --- emblem ---------------------------------------------------------------

// Hammer and sickle, stylised. Built at unit scale and scaled by the caller.
export function hammerSickle(g, x, y, s, color = CCP.gold, lw = 0.04) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);

  // Crescent blade: the band between two arcs sharing a centre.
  const blade = new Path2D();
  blade.arc(0, 0.34, 0.78, Math.PI, Math.PI * 2);
  blade.arc(0, 0.34, 0.54, Math.PI * 2, Math.PI, true);
  blade.closePath();
  outlined(g, blade, color, lw, CCP.goldDeep);

  // Handle, hanging off the blade's left tip.
  g.save();
  g.translate(-0.66, 0.34);
  g.rotate(-0.30);
  const grip = new Path2D();
  grip.roundRect(-0.10, 0, 0.20, 0.58, 0.08);
  outlined(g, grip, color, lw, CCP.goldDeep);
  g.restore();

  // Hammer laid across the blade.
  g.save();
  g.rotate(0.62);
  const shaft = new Path2D();
  shaft.roundRect(-0.085, -0.52, 0.17, 1.12, 0.07);
  outlined(g, shaft, color, lw, CCP.goldDeep);
  const head = new Path2D();
  head.roundRect(-0.31, -0.78, 0.62, 0.28, 0.06);
  outlined(g, head, color, lw, CCP.goldDeep);
  g.restore();

  g.restore();
}

// Party flag: red field, emblem in the hoist, edge rippling over time.
export function flag(g, x, y, w, h, phase = 0, { pole = true } = {}) {
  g.save();
  g.translate(x, y);

  if (pole) {
    g.strokeStyle = '#6b5230';
    g.lineWidth = w * 0.035;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, -h * 0.18);
    g.lineTo(0, h * 2.1);
    g.stroke();
    starPath(g, 0, -h * 0.26, w * 0.05, CCP.gold, w * 0.012);
  }

  const wave = (u) => Math.sin(u * 5.2 + phase) * h * 0.075 * u;
  const p = new Path2D();
  p.moveTo(0, 0);
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    p.lineTo(u * w, wave(u));
  }
  for (let i = 24; i >= 0; i--) {
    const u = i / 24;
    p.lineTo(u * w, h + wave(u) * 1.15);
  }
  p.closePath();
  outlined(g, p, CCP.red, Math.max(2, w * 0.012), PALETTE.ink);

  g.save();
  g.clip(p);
  hammerSickle(g, w * 0.30, h * 0.5 + wave(0.30), h * 0.36);
  g.restore();
  g.restore();
}

// --- crowds ---------------------------------------------------------------

const crowdCache = new Map();

function crowdPoints(key, n, box, seed) {
  if (crowdCache.has(key)) return crowdCache.get(key);
  const rand = mulberry32(seed);
  const pts = [];
  const cols = Math.ceil(Math.sqrt(n * (box.w / box.h)));
  const rows = Math.ceil(n / cols);
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    pts.push({
      x: box.x + ((c + 0.5) / cols) * box.w + (rand() - 0.5) * (box.w / cols) * 0.35,
      y: box.y + ((r + 0.5) / rows) * box.h + (rand() - 0.5) * (box.h / rows) * 0.25,
      row: r,
      seed: rand(),
    });
  }
  // Shuffle so a partial reveal fills the box evenly instead of sweeping
  // across it row by row.
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  crowdCache.set(key, pts);
  return pts;
}

// A simplified figure: the full one is too heavy to draw hundreds of times.
export function tinyFigure(g, x, y, R, color = PALETTE.ink, badge = null) {
  g.strokeStyle = color;
  g.lineWidth = Math.max(1, R * 0.34);
  g.lineCap = 'round';
  g.beginPath();
  g.arc(x, y, R, 0, Math.PI * 2);
  g.moveTo(x, y + R);
  g.lineTo(x, y + R * 3.0);
  g.moveTo(x - R * 1.6, y + R * 2.2); g.lineTo(x, y + R * 1.5);
  g.lineTo(x + R * 1.6, y + R * 2.2);
  g.moveTo(x - R * 1.4, y + R * 4.5); g.lineTo(x, y + R * 3.0);
  g.lineTo(x + R * 1.4, y + R * 4.5);
  g.stroke();
  if (badge) starPath(g, x, y + R * 1.75, R * 0.5, badge, 0);
}

/**
 * Draw `n` small figures inside a box, revealing them progressively.
 * @param {number} reveal 0..1 fraction of the crowd already in place
 */
export function crowd(g, box, n, R, {
  reveal = 1, seed = 7, color = PALETTE.ink, badge = null, highlight = null,
} = {}) {
  const key = `${box.x},${box.y},${box.w},${box.h},${n},${seed}`;
  const pts = crowdPoints(key, n, box, seed);
  const shown = Math.round(clamp(reveal) * n);
  for (let i = 0; i < shown; i++) {
    const p = pts[i];
    const on = highlight ? highlight(i) : false;
    tinyFigure(g, p.x, p.y, R, on ? CCP.red : color, on ? CCP.gold : badge);
  }
}

// --- diagrams -------------------------------------------------------------

/**
 * The narrowing pyramid. Tiers are given top-first; `reveal` walks them in
 * from the bottom, which is the direction the film climbs.
 */
export function pyramid(g, cx, baseY, tiers, {
  reveal = tiers.length, tierH = 62, gap = 8, maxW = 900, minW = 150,
  labelSize = 26, activeIndex = -1,
} = {}) {
  const n = tiers.length;
  for (let i = n - 1; i >= 0; i--) {
    const fromBottom = n - 1 - i;
    const shown = clamp(reveal - fromBottom);
    if (shown <= 0) continue;
    const w = lerp(minW, maxW, i / Math.max(1, n - 1));
    const y = baseY - fromBottom * (tierH + gap);
    const isActive = i === activeIndex;

    g.save();
    g.globalAlpha *= shown;
    const p = new Path2D();
    p.roundRect(cx - (w * shown) / 2, y - tierH, w * shown, tierH, 10);
    outlined(g, p, isActive ? CCP.red : '#e9d9bd', 4, PALETTE.ink);

    if (shown > 0.6) {
      g.globalAlpha *= (shown - 0.6) / 0.4;
      // Narrow upper tiers cannot hold the full-size label, so shrink it to
      // whatever fits inside the bar rather than letting it spill over.
      const avail = w / 2 - 24;
      let ls = labelSize;
      g.font = `bold ${ls}px ${JP}`;
      while (ls > 15 && g.measureText(tiers[i].label).width > avail) {
        ls -= 1;
        g.font = `bold ${ls}px ${JP}`;
      }
      jp(g, tiers[i].label, cx - 14, y - tierH / 2 + labelSize * 0.36, {
        size: ls, align: 'right',
        color: isActive ? '#fff6e0' : PALETTE.text,
      });
      jp(g, tiers[i].count, cx + 14, y - tierH / 2 + labelSize * 0.36, {
        size: labelSize, align: 'left',
        color: isActive ? PALETTE.gold : CCP.redDeep,
      });
    }
    g.restore();
  }
}

// Great Hall of the People, as an ink silhouette.
export function hall(g, cx, baseY, w) {
  const h = w * 0.40;
  g.save();
  g.fillStyle = PALETTE.ink;

  g.fillRect(cx - w / 2, baseY - h * 0.12, w, h * 0.12);            // plinth
  g.fillRect(cx - w * 0.46, baseY - h * 0.72, w * 0.92, h * 0.60);  // main block
  g.fillRect(cx - w * 0.50, baseY - h * 0.80, w, h * 0.10);         // cornice
  g.fillRect(cx - w * 0.20, baseY - h * 1.00, w * 0.40, h * 0.22);  // centre bay
  g.fillRect(cx - w * 0.24, baseY - h * 1.06, w * 0.48, h * 0.07);

  // Columns are cut out of the block so the paper shows through.
  g.globalCompositeOperation = 'destination-out';
  const cols = 16;
  for (let i = 0; i < cols; i++) {
    const x = cx - w * 0.43 + (i / (cols - 1)) * w * 0.86;
    g.fillRect(x - w * 0.008, baseY - h * 0.66, w * 0.016, h * 0.50);
  }
  g.globalCompositeOperation = 'source-over';

  starPath(g, cx, baseY - h * 1.24, w * 0.038, CCP.gold, w * 0.006);
  g.restore();
}

// --- small objects --------------------------------------------------------

export function stamp(g, x, y, label, { angle = -0.22, scale = 1, alpha = 0.92 } = {}) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(scale, scale);
  g.globalAlpha *= alpha;
  g.strokeStyle = CCP.red;
  g.lineWidth = 7;
  const w = 240, h = 92;
  const p = new Path2D();
  p.roundRect(-w / 2, -h / 2, w, h, 10);
  g.stroke(p);
  const q = new Path2D();
  q.roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 6);
  g.lineWidth = 3;
  g.stroke(q);
  jp(g, label, 0, 16, { size: 52, align: 'center', color: CCP.red });
  g.restore();
}

export function card(g, x, y, w, h, title, { open = 1 } = {}) {
  g.save();
  g.translate(x, y);
  const p = new Path2D();
  p.roundRect(-w / 2, -h / 2, w, h, 12);
  outlined(g, p, CCP.red, 5, PALETTE.ink);
  g.save();
  g.clip(p);
  hammerSickle(g, -w * 0.30, 0, h * 0.30);
  jp(g, title, w * 0.06, h * 0.02, { size: h * 0.19, align: 'left', color: '#fff2d8' });
  g.strokeStyle = 'rgba(255,240,210,0.65)';
  g.lineWidth = 3;
  for (let i = 0; i < 2; i++) {
    const ly = h * (0.16 + i * 0.14);
    g.beginPath();
    g.moveTo(w * 0.06, ly);
    g.lineTo(w * 0.06 + (w * 0.34) * open, ly);
    g.stroke();
  }
  g.restore();
  g.restore();
}

export function tick(g, x, y, s, color = '#2f8f3f', lw = 9) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x - s, y);
  g.lineTo(x - s * 0.25, y + s * 0.7);
  g.lineTo(x + s, y - s * 0.75);
  g.stroke();
  g.restore();
}

export function ex(g, x, y, s, color = CCP.red, lw = 9) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - s, y - s); g.lineTo(x + s, y + s);
  g.moveTo(x + s, y - s); g.lineTo(x - s, y + s);
  g.stroke();
  g.restore();
}

// A doorway that a candidate has to pass through.
export function gate(g, x, y, w, h, label, { passed = 0 } = {}) {
  g.save();
  const p = new Path2D();
  p.moveTo(x - w / 2, y);
  p.lineTo(x - w / 2, y - h * 0.62);
  p.quadraticCurveTo(x, y - h * 1.12, x + w / 2, y - h * 0.62);
  p.lineTo(x + w / 2, y);
  outlined(g, p, '#e9d9bd', 5, PALETTE.ink);
  jp(g, label, x, y + 34, { size: 24, align: 'center' });
  if (passed > 0) {
    g.globalAlpha *= passed;
    tick(g, x, y - h * 0.55, 26 * passed, '#2f8f3f', 10);
  }
  g.restore();
}

// Calendar grid; `mark` highlights one cell.
export function calendar(g, x, y, w, h, cols, rows, { mark = -1, fill = 1, label = '' } = {}) {
  g.save();
  const p = new Path2D();
  p.roundRect(x - w / 2, y - h / 2, w, h, 10);
  outlined(g, p, PALETTE.cream, 4, PALETTE.ink);
  const headH = h * 0.22;
  g.save();
  g.clip(p);
  g.fillStyle = CCP.red;
  g.fillRect(x - w / 2, y - h / 2, w, headH);
  if (label) {
    jp(g, label, x, y - h / 2 + headH * 0.72, {
      size: headH * 0.62, align: 'center', color: '#fff2d8',
    });
  }
  g.restore();

  const gx = w * 0.06, gy = headH + h * 0.06;
  const cw = (w - gx * 2) / cols, ch = (h - gy - h * 0.06) / rows;
  const cells = Math.round(cols * rows * fill);
  for (let i = 0; i < cells; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    const cx = x - w / 2 + gx + c * cw + cw / 2;
    const cy = y - h / 2 + gy + r * ch + ch / 2;
    const on = i === mark;
    const q = new Path2D();
    q.roundRect(cx - cw * 0.36, cy - ch * 0.34, cw * 0.72, ch * 0.68, 4);
    outlined(g, q, on ? CCP.red : '#dfcdad', on ? 3 : 2, on ? PALETTE.ink : '#a89478');
  }
  g.restore();
}

// Large count-up number with a caption underneath.
export function counter(g, x, y, value, caption, {
  size = 96, progress = 1, suffix = '', color = CCP.redDeep,
} = {}) {
  const shown = Math.round(value * clamp(progress));
  const str = shown.toLocaleString('en-US') + suffix;
  text(g, str, x, y, { size, align: 'center', color, font: JP });
  if (caption) jp(g, caption, x, y + size * 0.55, { size: size * 0.33, align: 'center' });
}

export function arrowRight(g, x, y, len, thick = 22, color = PALETTE.ink) {
  const p = new Path2D();
  const head = thick * 1.8;
  p.moveTo(0, -thick / 2);
  p.lineTo(len - head, -thick / 2);
  p.lineTo(len - head, -head / 2 - 4);
  p.lineTo(len, 0);
  p.lineTo(len - head, head / 2 + 4);
  p.lineTo(len - head, thick / 2);
  p.lineTo(0, thick / 2);
  p.closePath();
  g.save();
  g.translate(x, y);
  outlined(g, p, color, 0);
  g.restore();
}

export function arrowDown(g, x, y, len, thick = 22, color = PALETTE.ink) {
  const p = new Path2D();
  const head = thick * 1.8;
  p.moveTo(-thick / 2, 0);
  p.lineTo(thick / 2, 0);
  p.lineTo(thick / 2, len - head);
  p.lineTo(head / 2 + 4, len - head);
  p.lineTo(0, len);
  p.lineTo(-head / 2 - 4, len - head);
  p.lineTo(-thick / 2, len - head);
  p.closePath();
  g.save();
  g.translate(x, y);
  outlined(g, p, color, 0);
  g.restore();
}

export { STAGE };
