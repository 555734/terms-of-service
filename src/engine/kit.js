import { INK } from './ink.js';
import { figure } from './figure.js';
import { hammerSickle } from './props.js';
import { JP, outlined, starPath } from './draw.js';
import { clamp, lerp, ease, mulberry32 } from './util.js';

// --- people ---------------------------------------------------------------

/** A figure whose feet rest on `groundY`, which is how the world is laid out. */
export function stand(g, x, groundY, R, opts = {}) {
  figure(g, x, groundY - 4.6 * R, R, opts);
}

/** Arms raised, for the running gag of volunteering for a job. */
export function handUp(g, R, ink) {
  g.strokeStyle = ink;
  g.lineWidth = 0.135 * R;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, 1.5 * R);
  g.lineTo(1.55 * R, -0.35 * R);
  g.stroke();
}

const rowCache = new Map();

/**
 * A population standing on a slab. Rows stack upward from `baseY` so the
 * bottom row's feet land exactly on the surface, whatever the count.
 */
export function group(g, {
  cx = 0, baseY, w, n, R, cols, reveal = 1,
  color = INK.line, badge = null, mark = -1, seed = 3,
}) {
  const rows = Math.ceil(n / cols);
  const pitch = R * 5.8;
  const key = `${cx},${baseY},${w},${n},${R},${cols},${seed}`;
  let pts = rowCache.get(key);
  if (!pts) {
    const rand = mulberry32(seed);
    pts = [];
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      pts.push({
        i,
        x: cx - w / 2 + ((c + 0.5) / cols) * w,
        y: baseY - 4.4 * R - (rows - 1 - r) * pitch,
      });
    }
    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    rowCache.set(key, pts);
  }

  const shown = Math.round(clamp(reveal) * n);
  g.lineCap = 'round';
  g.lineWidth = Math.max(1.2, R * 0.38);
  for (let k = 0; k < shown; k++) {
    const p = pts[k];
    const hero = p.i === mark;
    g.strokeStyle = hero ? INK.hero : color;
    g.beginPath();
    g.arc(p.x, p.y, R, 0, Math.PI * 2);
    g.moveTo(p.x, p.y + R); g.lineTo(p.x, p.y + R * 3.0);
    g.moveTo(p.x - R * 1.5, p.y + R * 2.3); g.lineTo(p.x, p.y + R * 1.5);
    g.lineTo(p.x + R * 1.5, p.y + R * 2.3);
    g.moveTo(p.x - R * 1.3, p.y + R * 4.4); g.lineTo(p.x, p.y + R * 3.0);
    g.lineTo(p.x + R * 1.3, p.y + R * 4.4);
    g.stroke();
    if (badge && !hero) starPath(g, p.x, p.y + R * 1.8, R * 0.5, badge, 0);
  }
  return { top: baseY - 4.4 * R - (rows - 1) * pitch - R, rows };
}

// --- the tower ------------------------------------------------------------

/**
 * One rung of the hierarchy: a slab people stand on, which is also the
 * ceiling of the rung below.
 */
export function slab(g, cx, y, w, {
  label = '', count = '', reveal = 1, h = 58, live = false,
} = {}) {
  if (reveal <= 0) return;
  const ww = w * ease.out(reveal);
  const body = new Path2D();
  body.roundRect(cx - ww / 2, y, ww, h, 9);
  outlined(g, body, live ? INK.party : '#ffffff', 7, INK.line);

  // Red top surface: the thing people stand on.
  g.save();
  g.clip(body);
  g.fillStyle = INK.party;
  g.fillRect(cx - ww / 2, y, ww, 14);
  g.restore();

  if (reveal > 0.7 && label) {
    g.save();
    g.globalAlpha *= (reveal - 0.7) / 0.3;
    g.font = `bold 34px ${JP}`;
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillStyle = live ? '#fff4e4' : INK.line;
    g.fillText(label, cx - ww / 2 + 26, y + h / 2 + 7);
    if (count) {
      g.textAlign = 'right';
      g.fillStyle = live ? '#ffe9c4' : INK.party;
      g.fillText(count, cx + ww / 2 - 26, y + h / 2 + 7);
    }
    g.restore();
  }
}

/** The barrier that drops when the protagonist tries to skip a step. */
export function wall(g, cx, y, w, h, { label = '', drop = 1, sub = '' } = {}) {
  if (drop <= 0) return;
  const yy = y - (1 - ease.out(drop)) * (h + 420);
  g.save();
  const p = new Path2D();
  p.roundRect(cx - w / 2, yy, w, h, 10);
  outlined(g, p, INK.block, 8, INK.line);
  g.save();
  g.clip(p);
  g.strokeStyle = 'rgba(20,22,26,0.30)';
  g.lineWidth = 26;
  for (let i = -h; i < w + h; i += 62) {
    g.beginPath();
    g.moveTo(cx - w / 2 + i, yy + h);
    g.lineTo(cx - w / 2 + i + h, yy);
    g.stroke();
  }
  g.restore();
  if (label) {
    g.font = `bold ${sub ? 46 : 56}px ${JP}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 9;
    g.lineJoin = 'round';
    g.strokeStyle = INK.line;
    g.strokeText(label, cx, yy + h / 2 - (sub ? 22 : 0));
    g.fillStyle = '#fff8ec';
    g.fillText(label, cx, yy + h / 2 - (sub ? 22 : 0));
    if (sub) {
      g.font = `bold 30px ${JP}`;
      g.lineWidth = 7;
      g.strokeText(sub, cx, yy + h / 2 + 30);
      g.fillStyle = '#fff8ec';
      g.fillText(sub, cx, yy + h / 2 + 30);
    }
  }
  g.restore();
}

// --- marks and words ------------------------------------------------------

export function bigX(g, x, y, s, p = 1) {
  if (p <= 0) return;
  const k = lerp(1.9, 1, ease.pop(clamp(p * 1.6)));
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.translate(x, y);
  g.scale(k, k);
  g.strokeStyle = INK.block;
  g.lineWidth = s * 0.30;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-s, -s); g.lineTo(s, s);
  g.moveTo(s, -s); g.lineTo(-s, s);
  g.stroke();
  g.restore();
}

export function check(g, x, y, s, p = 1) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.strokeStyle = INK.ok;
  g.lineWidth = s * 0.28;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const e = ease.out(clamp(p));
  g.beginPath();
  g.moveTo(x - s, y);
  g.lineTo(x - s + s * 0.75 * Math.min(1, e / 0.4), y + s * 0.7 * Math.min(1, e / 0.4));
  if (e > 0.4) {
    g.lineTo(x - s * 0.25 + (s * 1.25) * ((e - 0.4) / 0.6),
             y + s * 0.7 - (s * 1.45) * ((e - 0.4) / 0.6));
  }
  g.stroke();
  g.restore();
}

/** A single word or number, big, with a pop. */
export function word(g, x, y, str, {
  size = 90, color = INK.line, p = 1, align = 'center', from = 0.7, weight = 'bold',
} = {}) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.translate(x, y);
  const k = lerp(from, 1, ease.pop(clamp(p * 1.3)));
  g.scale(k, k);
  g.font = `${weight} ${size}px ${JP}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(str, 0, 0);
  if (weight === 'bold') {
    g.strokeStyle = color;
    g.lineWidth = size * 0.03;
    g.lineJoin = 'round';
    g.strokeText(str, 0, 0);
  }
  g.restore();
}

/** Number that counts up to its value. */
export function tally(g, x, y, value, { size = 130, color = INK.party, p = 1, suffix = '' } = {}) {
  if (p <= 0) return;
  const shown = Math.round(value * ease.out(clamp(p * 1.4)));
  word(g, x, y, shown.toLocaleString('en-US') + suffix, { size, color, p: clamp(p * 4), from: 0.85 });
}

// --- objects --------------------------------------------------------------

export function partyMark(g, x, y, r, p = 1) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.translate(x, y);
  const k = lerp(0.6, 1, ease.pop(clamp(p * 1.3)));
  g.scale(k, k);
  const disc = new Path2D();
  disc.arc(0, 0, r, 0, Math.PI * 2);
  outlined(g, disc, INK.party, r * 0.10, INK.line);
  hammerSickle(g, 0, 0, r * 0.62, INK.gold, 0.05);
  g.restore();
}

/** The job itself: an empty chair on a dais. */
export function chair(g, x, groundY, s, { p = 1, occupied = false } = {}) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.translate(x, groundY);
  g.scale(s, s);
  const seat = new Path2D();
  seat.roundRect(-60, -60, 120, 26, 6);
  const back = new Path2D();
  back.roundRect(-58, -180, 116, 128, 10);
  const legL = new Path2D(); legL.roundRect(-52, -36, 18, 36, 5);
  const legR = new Path2D(); legR.roundRect(34, -36, 18, 36, 5);
  outlined(g, back, INK.party, 7, INK.line);
  outlined(g, seat, INK.party, 7, INK.line);
  outlined(g, legL, INK.party, 7, INK.line);
  outlined(g, legR, INK.party, 7, INK.line);
  starPath(g, 0, -130, 30, INK.gold, 5, INK.line);
  if (occupied) starPath(g, 0, -230, 22, INK.gold, 4, INK.line);
  g.restore();
}

/** Name plate used for the real office-holders in the career section. */
export function plate(g, x, y, title, sub, { p = 1, w = 420 } = {}) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.translate(x, y + lerp(24, 0, ease.out(clamp(p))));
  const box = new Path2D();
  box.roundRect(-w / 2, -52, w, 104, 10);
  outlined(g, box, '#ffffff', 6, INK.line);
  g.font = `bold 38px ${JP}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = INK.line;
  g.fillText(title, 0, -18);
  g.font = `bold 26px ${JP}`;
  g.fillStyle = INK.party;
  g.fillText(sub, 0, 24);
  g.restore();
}

export function arrowUp(g, x, y, len, thick = 30, color = INK.line, p = 1) {
  if (p <= 0) return;
  const L = len * ease.out(clamp(p));
  const head = thick * 1.9;
  const q = new Path2D();
  q.moveTo(-thick / 2, 0);
  q.lineTo(-thick / 2, -(L - head));
  q.lineTo(-head / 2 - 6, -(L - head));
  q.lineTo(0, -L);
  q.lineTo(head / 2 + 6, -(L - head));
  q.lineTo(thick / 2, -(L - head));
  q.lineTo(thick / 2, 0);
  q.closePath();
  g.save();
  g.translate(x, y);
  if (L > head) outlined(g, q, color, 0);
  g.restore();
}

export function arrowRight(g, x, y, len, thick = 30, color = INK.line, p = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(Math.PI / 2);
  arrowUp(g, 0, 0, len, thick, color, p);
  g.restore();
}

/** Great Hall of the People, as a flat silhouette. */
export function hall(g, cx, baseY, w, p = 1) {
  if (p <= 0) return;
  const h = w * 0.40;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.fillStyle = INK.line;
  g.fillRect(cx - w / 2, baseY - h * 0.12, w, h * 0.12);
  g.fillRect(cx - w * 0.46, baseY - h * 0.72, w * 0.92, h * 0.60);
  g.fillRect(cx - w * 0.50, baseY - h * 0.80, w, h * 0.10);
  g.fillRect(cx - w * 0.20, baseY - h * 1.00, w * 0.40, h * 0.22);
  g.fillRect(cx - w * 0.24, baseY - h * 1.06, w * 0.48, h * 0.07);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 16; i++) {
    const x = cx - w * 0.43 + (i / 15) * w * 0.86;
    g.fillRect(x - w * 0.008, baseY - h * 0.66, w * 0.016, h * 0.50);
  }
  g.globalCompositeOperation = 'source-over';
  starPath(g, cx, baseY - h * 1.24, w * 0.038, INK.party, w * 0.006, INK.line);
  g.restore();
}

/** Spinning year, for the closing arithmetic. */
export function yearDial(g, x, y, value, { size = 150, p = 1 } = {}) {
  word(g, x, y, String(Math.round(value)), { size, color: INK.line, p, from: 0.9 });
}

export function spotlight(g, x, y, r, alpha = 0.5) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, `rgba(242,194,48,${alpha})`);
  grad.addColorStop(1, 'rgba(242,194,48,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
