import { INK, VIEW, paper } from './ink.js';
import { figure } from './figure.js';
import { JP } from './draw.js';
import { clamp, ease, lerp, mulberry32 } from './util.js';

// Screen-space vocabulary for a cut-based film. These are drawing tools, not a
// layout: every cut composes them differently and owns its own frame.

export const W = VIEW.w, H = VIEW.h, CX = W / 2, CY = H / 2;

/** Stick figure with its feet on `footY`. */
export function person(g, x, footY, R, opts = {}) {
  figure(g, x, footY - 4.6 * R, R, { ink: INK.line, ...opts });
}

export function raised(g, R, ink) {
  g.strokeStyle = ink;
  g.lineWidth = 0.135 * R;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, 1.5 * R);
  g.lineTo(1.5 * R, -0.4 * R);
  g.stroke();
}

/** `n` figures side by side, centred on `cx`. */
export function row(g, n, cx, footY, R, gap, {
  color = INK.line, badge = null, reveal = 1, mark = -1, mouth = 'flat',
} = {}) {
  const pitch = R * 2 + gap;
  const x0 = cx - ((n - 1) * pitch) / 2;
  const shown = Math.round(clamp(reveal) * n);
  for (let i = 0; i < shown; i++) {
    person(g, x0 + i * pitch, footY, R, {
      ink: i === mark ? INK.hero : color, mouth,
    });
    if (badge && i !== mark) {
      g.fillStyle = badge;
      g.beginPath();
      g.arc(x0 + i * pitch, footY - 4.6 * R + 1.75 * R, R * 0.3, 0, Math.PI * 2);
      g.fill();
    }
  }
}

const packCache = new Map();

/** A dense block of tiny figures, filling a rectangle. */
export function crowd(g, { x, y, w, h, n, R, reveal = 1, color = INK.line, mark = -1, seed = 5 }) {
  const key = `${x},${y},${w},${h},${n},${R},${seed}`;
  let pts = packCache.get(key);
  if (!pts) {
    const cols = Math.max(1, Math.round(Math.sqrt((n * w) / h)));
    const rows = Math.ceil(n / cols);
    const rand = mulberry32(seed);
    pts = [];
    for (let i = 0; i < n; i++) {
      pts.push({
        i,
        x: x + ((i % cols) + 0.5) * (w / cols),
        y: y + (Math.floor(i / cols) + 0.5) * (h / rows),
      });
    }
    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    packCache.set(key, pts);
  }
  g.lineCap = 'round';
  g.lineWidth = Math.max(1.1, R * 0.4);
  const shown = Math.round(clamp(reveal) * n);
  for (let k = 0; k < shown; k++) {
    const p = pts[k];
    g.strokeStyle = p.i === mark ? INK.hero : color;
    g.beginPath();
    g.arc(p.x, p.y, R, 0, Math.PI * 2);
    g.moveTo(p.x, p.y + R); g.lineTo(p.x, p.y + R * 2.9);
    g.moveTo(p.x - R * 1.4, p.y + R * 2.2); g.lineTo(p.x, p.y + R * 1.5);
    g.lineTo(p.x + R * 1.4, p.y + R * 2.2);
    g.moveTo(p.x - R * 1.2, p.y + R * 4.2); g.lineTo(p.x, p.y + R * 2.9);
    g.lineTo(p.x + R * 1.2, p.y + R * 4.2);
    g.stroke();
  }
}

export function text(g, str, x, y, { size = 64, color = INK.line, align = 'center', p = 1, weight = 'bold' } = {}) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.font = `${weight} ${size}px ${JP}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(str, x, y);
  if (weight === 'bold') {
    g.strokeStyle = color;
    g.lineWidth = size * 0.03;
    g.lineJoin = 'round';
    g.strokeText(str, x, y);
  }
  g.restore();
}

/** A number that lands with a pop. */
export function num(g, str, x, y, { size = 200, color = INK.party, p = 1 } = {}) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.translate(x, y);
  g.scale(lerp(0.7, 1, ease.pop(clamp(p * 1.3))), lerp(0.7, 1, ease.pop(clamp(p * 1.3))));
  g.font = `bold ${size}px ${JP}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(str, 0, 0);
  g.restore();
}

export function cross(g, x, y, s, p = 1, color = INK.block) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.translate(x, y);
  const k = lerp(1.8, 1, ease.pop(clamp(p * 1.6)));
  g.scale(k, k);
  g.strokeStyle = color;
  g.lineWidth = s * 0.3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-s, -s); g.lineTo(s, s);
  g.moveTo(s, -s); g.lineTo(-s, s);
  g.stroke();
  g.restore();
}

/** Strike-through: rules a word out without burying it under a mark. */
export function strike(g, x, y, w, p = 1, color = INK.block) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.strokeStyle = color;
  g.lineWidth = 12;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - w / 2, y + 8);
  g.lineTo(x - w / 2 + w * ease.out(clamp(p)), y - 8);
  g.stroke();
  g.restore();
}

export function tick(g, x, y, s, p = 1) {
  if (p <= 0) return;
  const e = ease.out(clamp(p));
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.strokeStyle = INK.ok;
  g.lineWidth = s * 0.28;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x - s, y);
  g.lineTo(x - s + s * 0.75 * Math.min(1, e / 0.4), y + s * 0.7 * Math.min(1, e / 0.4));
  if (e > 0.4) g.lineTo(x - s * 0.25 + s * 1.25 * ((e - 0.4) / 0.6), y + s * 0.7 - s * 1.45 * ((e - 0.4) / 0.6));
  g.stroke();
  g.restore();
}

/** Arrow from a to b, drawing itself in as `p` runs. */
export function arrow(g, x1, y1, x2, y2, { thick = 26, color = INK.line, p = 1 } = {}) {
  if (p <= 0) return;
  const e = ease.out(clamp(p));
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1) * e;
  const head = thick * 1.9;
  if (len < head) return;
  const q = new Path2D();
  q.moveTo(0, -thick / 2);
  q.lineTo(len - head, -thick / 2);
  q.lineTo(len - head, -head / 2 - 5);
  q.lineTo(len, 0);
  q.lineTo(len - head, head / 2 + 5);
  q.lineTo(len - head, thick / 2);
  q.lineTo(0, thick / 2);
  q.closePath();
  g.save();
  g.translate(x1, y1);
  g.rotate(ang);
  g.fillStyle = color;
  g.fill(q);
  g.restore();
}

export function qmark(g, x, y, size, p = 1, color = INK.party) {
  text(g, '？', x, y, { size, color, p });
}

/**
 * A slot for supplied artwork. Draws the image once it is loaded, and a
 * labelled frame with its aspect and purpose until then, so the storyboard
 * doubles as the shopping list.
 */
const images = new Map();
export function useAsset(name, url) { images.set(name, url); }
const loaded = new Map();
export function photo(g, x, y, w, h, caption, { p = 1, fallback = null } = {}) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  const img = loaded.get(caption);
  // Until artwork is supplied the slot draws its own stand-in, so the film is
  // finished rather than full of empty boxes; the photo replaces it later.
  if (!img && fallback) {
    fallback(g, x, y, w, h);
    g.restore();
    return;
  }
  if (img && img.complete && img.naturalWidth) {
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    g.save();
    g.beginPath();
    g.rect(x - w / 2, y - h / 2, w, h);
    g.clip();
    g.drawImage(img, x - (img.naturalWidth * s) / 2, y - (img.naturalHeight * s) / 2,
      img.naturalWidth * s, img.naturalHeight * s);
    g.restore();
    g.strokeStyle = INK.line;
    g.lineWidth = 7;
    g.strokeRect(x - w / 2, y - h / 2, w, h);
  } else {
    g.fillStyle = '#e8e4db';
    g.fillRect(x - w / 2, y - h / 2, w, h);
    g.strokeStyle = INK.soft;
    g.lineWidth = 5;
    g.setLineDash([14, 12]);
    g.strokeRect(x - w / 2, y - h / 2, w, h);
    g.setLineDash([]);
    g.strokeStyle = INK.soft;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x - w / 2, y - h / 2); g.lineTo(x + w / 2, y + h / 2);
    g.moveTo(x + w / 2, y - h / 2); g.lineTo(x - w / 2, y + h / 2);
    g.stroke();
    g.font = `bold 26px ${JP}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#6b6459';
    const pad = 12;
    const tw = g.measureText(caption).width + pad * 2;
    g.fillStyle = '#f7f5f0';
    g.fillRect(x - tw / 2, y - 20, tw, 40);
    g.fillStyle = '#6b6459';
    g.fillText(caption, x, y);
    g.font = `22px ${JP}`;
    g.fillStyle = '#8d8378';
    g.fillText(`実写スロット ${Math.round(w)}×${Math.round(h)}`, x, y + 36);
  }
  g.restore();
}

export { paper, INK, VIEW };

// --- material props -------------------------------------------------------
// Everything below is drawn from geometry: flags, seals, documents, cards.

function starAt(g, x, y, r, rot, fill) {
  const q = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.382 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) q.moveTo(px, py); else q.lineTo(px, py);
  }
  q.closePath();
  g.fillStyle = fill;
  g.fill(q);
}

function cloth(g, x, y, w, h, phase, fill) {
  const wave = (t) => Math.sin(t * 5.4 + phase) * h * 0.07 * t;
  const q = new Path2D();
  q.moveTo(x, y);
  for (let i = 0; i <= 26; i++) q.lineTo(x + (i / 26) * w, y + wave(i / 26));
  for (let i = 26; i >= 0; i--) q.lineTo(x + (i / 26) * w, y + h + wave(i / 26) * 1.15);
  q.closePath();
  g.fillStyle = fill;
  g.fill(q);
  g.strokeStyle = INK.line;
  g.lineWidth = Math.max(3, w * 0.012);
  g.lineJoin = 'round';
  g.stroke(q);
  return { q, wave };
}

function pole(g, x, top, len) {
  g.strokeStyle = '#7b6a4f';
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, top);
  g.lineTo(x, top + len);
  g.stroke();
}

/** The national flag: red field, one large star and four smaller ones. */
export function prcFlag(g, x, y, w, { phase = 0, p = 1, staff = true } = {}) {
  if (p <= 0) return;
  const h = w * (2 / 3);
  g.save();
  g.globalAlpha *= clamp(p * 3);
  const sc = lerp(0.7, 1, ease.pop(clamp(p * 1.3)));
  g.translate(x, y);
  g.scale(sc, sc);
  if (staff) pole(g, -w / 2 - 6, -h / 2 - 26, h + 190);
  const x0 = -w / 2, y0 = -h / 2;
  const { q, wave } = cloth(g, x0, y0, w, h, phase, '#de2910');
  g.save();
  g.clip(q);
  // Canonical layout on a 30 x 20 grid.
  const u = w / 30;
  const big = { x: x0 + 5 * u, y: y0 + 5 * u, r: 3 * u };
  starAt(g, big.x, big.y + wave(5 / 30), big.r, 0, '#ffde00');
  for (const [sx, sy] of [[10, 2], [12, 4], [12, 7], [10, 9]]) {
    const px = x0 + sx * u, py = y0 + sy * u + wave(sx / 30);
    starAt(g, px, py, 1 * u, Math.atan2(big.y - py, big.x - px) + Math.PI / 2, '#ffde00');
  }
  g.restore();
  g.restore();
}

/** The Party flag: red field, hammer and sickle in the hoist. */
export function partyFlag(g, x, y, w, { phase = 0, p = 1, staff = true, emblemFn } = {}) {
  if (p <= 0) return;
  const h = w * (2 / 3);
  g.save();
  g.globalAlpha *= clamp(p * 3);
  const sc = lerp(0.7, 1, ease.pop(clamp(p * 1.3)));
  g.translate(x, y);
  g.scale(sc, sc);
  if (staff) pole(g, -w / 2 - 6, -h / 2 - 26, h + 190);
  const { q, wave } = cloth(g, -w / 2, -h / 2, w, h, phase, '#de2910');
  g.save();
  g.clip(q);
  if (emblemFn) emblemFn(g, -w / 2 + w * 0.3, wave(0.3), h * 0.34);
  g.restore();
  g.restore();
}

/** Red seal, the stamp that says a body has decided something. */
export function seal(g, x, y, r, label, { p = 1, tilt = -0.18 } = {}) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3) * 0.94;
  g.translate(x, y);
  g.rotate(tilt);
  g.scale(lerp(1.9, 1, ease.pop(clamp(p * 1.5))), lerp(1.9, 1, ease.pop(clamp(p * 1.5))));
  g.strokeStyle = '#c0170f';
  g.lineWidth = r * 0.13;
  g.strokeRect(-r, -r, r * 2, r * 2);
  g.lineWidth = r * 0.05;
  g.strokeRect(-r * 0.84, -r * 0.84, r * 1.68, r * 1.68);
  g.fillStyle = '#c0170f';
  g.font = `bold ${r * 0.52}px ${JP}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const chars = [...label];
  const rows = chars.length > 2 ? 2 : 1;
  const per = Math.ceil(chars.length / rows);
  for (let r0 = 0; r0 < rows; r0++) {
    g.fillText(chars.slice(r0 * per, (r0 + 1) * per).join(''), 0,
      (r0 - (rows - 1) / 2) * r * 0.62);
  }
  g.restore();
}

/** Party membership booklet: red cover, emblem, title. */
export function booklet(g, x, y, w, h, title, { p = 1, emblemFn } = {}) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  g.translate(x, y);
  g.scale(lerp(0.8, 1, ease.pop(clamp(p * 1.3))), lerp(0.8, 1, ease.pop(clamp(p * 1.3))));
  const q = new Path2D();
  q.roundRect(-w / 2, -h / 2, w, h, 10);
  g.fillStyle = '#c0170f';
  g.fill(q);
  g.strokeStyle = INK.line;
  g.lineWidth = 6;
  g.stroke(q);
  g.fillStyle = 'rgba(0,0,0,0.16)';
  g.fillRect(-w / 2 + 14, -h / 2, 9, h);
  if (emblemFn) emblemFn(g, 0, -h * 0.16, h * 0.17);
  g.fillStyle = '#ffe9a8';
  g.font = `bold ${h * 0.1}px ${JP}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(title, 0, h * 0.22);
  g.restore();
}

/** Ballot box, for the elections this process does not have. */
export function ballotBox(g, x, y, w, { p = 1 } = {}) {
  if (p <= 0) return;
  const h = w * 0.82;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  const q = new Path2D();
  q.roundRect(x - w / 2, y - h / 2, w, h, 10);
  g.fillStyle = '#ffffff';
  g.fill(q);
  g.strokeStyle = INK.line;
  g.lineWidth = 7;
  g.stroke(q);
  g.fillStyle = INK.line;
  g.fillRect(x - w * 0.22, y - h / 2 - 9, w * 0.44, 14);
  g.save();
  g.translate(x + w * 0.05, y - h / 2 - 42);
  g.rotate(0.22);
  g.fillStyle = '#ffffff';
  g.fillRect(-26, -34, 52, 68);
  g.strokeStyle = INK.line;
  g.lineWidth = 5;
  g.strokeRect(-26, -34, 52, 68);
  g.restore();
  g.restore();
}

/**
 * Schematic panel of where a post sits in the country - deliberately not a
 * map, just relative placement, so it makes no claim about borders.
 */
export function placePanel(g, x, y, w, h, pins, { p = 1 } = {}) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= clamp(p * 3);
  const q = new Path2D();
  q.roundRect(x - w / 2, y - h / 2, w, h, 14);
  g.fillStyle = '#f0ece2';
  g.fill(q);
  g.strokeStyle = INK.soft;
  g.lineWidth = 5;
  g.setLineDash([12, 10]);
  g.stroke(q);
  g.setLineDash([]);
  pins.forEach((pin) => {
    const px = x - w / 2 + pin.u * w, py = y - h / 2 + pin.v * h;
    g.fillStyle = pin.on ? INK.party : INK.soft;
    g.beginPath();
    g.arc(px, py, pin.on ? 17 : 11, 0, Math.PI * 2);
    g.fill();
    g.font = `bold ${pin.on ? 34 : 26}px ${JP}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = pin.on ? INK.party : INK.soft;
    g.fillText(pin.label, px, py + (pin.on ? 44 : 34));
  });
  g.restore();
}
