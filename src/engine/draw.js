import { PALETTE } from './palette.js';

export function outlined(g, path, fill, lw = 7, stroke = PALETTE.ink) {
  g.lineJoin = 'round';
  g.lineCap = 'round';
  if (fill) { g.fillStyle = fill; g.fill(path); }
  if (lw > 0) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(path); }
}

export function line(g, x1, y1, x2, y2, lw = 7, color = PALETTE.ink) {
  g.lineCap = 'round';
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

// Chunky cut-out arrow: a shaft plus a triangular head, as one filled outline.
export function arrow(g, x, y, len, angle, thick = 26, scale = 1) {
  const L = len * scale, T = thick * scale;
  const head = T * 1.9;
  const p = new Path2D();
  p.moveTo(0, -T / 2);
  p.lineTo(L - head, -T / 2);
  p.lineTo(L - head, -head / 2 - 2);
  p.lineTo(L, 0);
  p.lineTo(L - head, head / 2 + 2);
  p.lineTo(L - head, T / 2);
  p.lineTo(0, T / 2);
  p.closePath();
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  outlined(g, p, PALETTE.ink, 0);
  g.restore();
}

export function cross(g, x, y, h, color = PALETTE.gold, lw = 6, bar = 0.62) {
  const w = h * 0.30;
  const p = new Path2D();
  const barY = -h * (0.5 - bar * 0.5) - h * 0.06;
  const armW = h * 0.36;
  p.moveTo(-w / 2, -h / 2);
  p.lineTo(w / 2, -h / 2);
  p.lineTo(w / 2, barY);
  p.lineTo(armW, barY);
  p.lineTo(armW, barY + w);
  p.lineTo(w / 2, barY + w);
  p.lineTo(w / 2, h / 2);
  p.lineTo(-w / 2, h / 2);
  p.lineTo(-w / 2, barY + w);
  p.lineTo(-armW, barY + w);
  p.lineTo(-armW, barY);
  p.lineTo(-w / 2, barY);
  p.closePath();
  g.save();
  g.translate(x, y);
  outlined(g, p, color, lw);
  g.restore();
}

// Rounded speech balloon with a tail pointing at (tx, ty).
export function balloon(g, x, y, w, h, tx, ty, lines, fontSize = 26) {
  const r = 18;
  const p = new Path2D();
  p.moveTo(x - w / 2 + r, y - h / 2);
  p.arcTo(x + w / 2, y - h / 2, x + w / 2, y + h / 2, r);
  p.arcTo(x + w / 2, y + h / 2, x - w / 2, y + h / 2, r);
  p.arcTo(x - w / 2, y + h / 2, x - w / 2, y - h / 2, r);
  p.arcTo(x - w / 2, y - h / 2, x + w / 2, y - h / 2, r);
  p.closePath();

  // Tail: a wedge rooted on the balloon's near edge, so it always reads as a
  // solid triangle instead of a sliver hidden under the body.
  const edgeY = ty > y ? y + h / 2 : y - h / 2;
  const half = 22;
  const bx = Math.min(Math.max(tx, x - w / 2 + half + r), x + w / 2 - half - r);
  const t = new Path2D();
  t.moveTo(bx - half, edgeY);
  t.lineTo(bx + half, edgeY);
  t.lineTo(tx, ty);
  t.closePath();

  outlined(g, t, PALETTE.paperLight, 5);
  outlined(g, p, PALETTE.paperLight, 5);

  g.fillStyle = PALETTE.text;
  g.font = `${fontSize}px "Bitstream Charter", Charter, Georgia, serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const lh = fontSize * 1.25;
  lines.forEach((ln, i) => {
    g.fillText(ln, x, y + (i - (lines.length - 1) / 2) * lh);
  });
}

// Hand-drawn-looking scroll of "writing": a parchment with squiggle lines.
export function scroll(g, x, y, w, h, rows = 7, seedPhase = 0) {
  const p = new Path2D();
  p.moveTo(x - w / 2, y - h / 2);
  p.bezierCurveTo(x - w * 0.2, y - h / 2 - 10, x + w * 0.2, y - h / 2 + 8, x + w / 2, y - h / 2 - 4);
  p.lineTo(x + w / 2, y + h / 2);
  p.bezierCurveTo(x + w * 0.2, y + h / 2 + 10, x - w * 0.2, y + h / 2 - 8, x - w / 2, y + h / 2 + 4);
  p.closePath();
  outlined(g, p, PALETTE.cream, 4, '#8a7350');

  g.strokeStyle = '#7a5f3a';
  g.lineWidth = Math.max(1.5, h * 0.018);
  g.lineCap = 'round';
  for (let i = 0; i < rows; i++) {
    const ry = y - h / 2 + (h / (rows + 1)) * (i + 1);
    g.beginPath();
    g.moveTo(x - w * 0.36, ry);
    const steps = 22;
    for (let s = 1; s <= steps; s++) {
      const px = x - w * 0.36 + (w * 0.72 * s) / steps;
      const wob = Math.sin(s * 1.7 + i * 2.3 + seedPhase) * h * 0.012;
      g.lineTo(px, ry + wob);
    }
    g.stroke();
  }
}

// Five-pointed star, point up.
export function starPath(g, x, y, r, fill, lw = 0, stroke = PALETTE.ink) {
  const p = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.404 : r;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) p.moveTo(px, py); else p.lineTo(px, py);
  }
  p.closePath();
  outlined(g, p, fill, lw, stroke);
  return p;
}

export const JP = '"IPAPGothic", "IPAGothic", "Noto Sans CJK JP", sans-serif';
export const SERIF = '"Bitstream Charter", Charter, Georgia, serif';

// Break a Japanese string to fit a width. No spaces to break on, so it breaks
// between characters, with a minimal kinsoku pass to keep closing punctuation
// off the start of a line.
const NO_LINE_START = '、。，．・：；！？」』）】〉》”’ぁぃぅぇぉっゃゅょゎヵヶァィゥェォッャュョー';
export function wrapJa(g, str, maxWidth) {
  const out = [];
  let line = '';
  for (const ch of str) {
    if (ch === '\n') { out.push(line); line = ''; continue; }
    if (g.measureText(line + ch).width > maxWidth && line) {
      if (NO_LINE_START.includes(ch) && line.length > 1) {
        const moved = line.slice(-1);
        out.push(line.slice(0, -1));
        line = moved + ch;
      } else {
        out.push(line);
        line = ch;
      }
    } else {
      line += ch;
    }
  }
  if (line) out.push(line);
  return out;
}

export function text(g, str, x, y, {
  size = 40, color = PALETTE.text, align = 'left', weight = 'bold',
  baseline = 'alphabetic', font = SERIF,
} = {}) {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = baseline;
  g.fillText(str, x, y);
  // IPA Gothic ships no bold face, so weight is thickened with a hairline
  // stroke rather than left to the browser's synthetic bold.
  if (weight === 'bold' && font === JP) {
    g.strokeStyle = color;
    g.lineWidth = size * 0.035;
    g.lineJoin = 'round';
    g.strokeText(str, x, y);
  }
}

export function jp(g, str, x, y, opts = {}) {
  text(g, str, x, y, { font: JP, ...opts });
}
