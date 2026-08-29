import { PALETTE } from './palette.js';
import { outlined, cross, starPath } from './draw.js';

// Every figure is described in units of the head radius R, with the head
// centre at the local origin. Proportions were measured off the reference
// frames, so `R` is the only size knob a scene ever has to touch.
const M = {
  hipY: 3.05,
  shoulderY: 1.5,
  armX: 1.85, armY: 2.15,
  legX: 1.55, legY: 4.6,
  stroke: 0.135,
};

export const figureHeight = (R) => (M.legY + 1) * R;

function head(g, R, { mouth = 'flat', ink = PALETTE.ink } = {}) {
  const lw = M.stroke * R;
  g.lineCap = 'round';
  g.strokeStyle = ink;
  g.lineWidth = lw;
  g.beginPath();
  g.arc(0, 0, R, 0, Math.PI * 2);
  g.stroke();

  g.fillStyle = ink;
  for (const ex of [-0.42, 0.42]) {
    g.beginPath();
    g.arc(ex * R, -0.20 * R, 0.17 * R, 0, Math.PI * 2);
    g.fill();
  }

  g.lineWidth = lw * 0.85;
  g.beginPath();
  if (mouth === 'smile') {
    g.arc(0, 0.20 * R, 0.42 * R, 0.15 * Math.PI, 0.85 * Math.PI);
  } else if (mouth === 'frown') {
    g.arc(0, 0.78 * R, 0.42 * R, 1.2 * Math.PI, 1.8 * Math.PI);
  } else {
    g.moveTo(-0.38 * R, 0.42 * R);
    g.lineTo(0.38 * R, 0.42 * R);
  }
  g.stroke();
}

function body(g, R, ink = PALETTE.ink) {
  const lw = M.stroke * R;
  g.strokeStyle = ink;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, R);
  g.lineTo(0, M.hipY * R);
  g.moveTo(0, M.shoulderY * R); g.lineTo(-M.armX * R, M.armY * R);
  g.moveTo(0, M.shoulderY * R); g.lineTo(M.armX * R, M.armY * R);
  g.moveTo(0, M.hipY * R); g.lineTo(-M.legX * R, M.legY * R);
  g.moveTo(0, M.hipY * R); g.lineTo(M.legX * R, M.legY * R);
  g.stroke();
}

// --- Headwear -------------------------------------------------------------

// Cardinal's biretta: a deliberately lopsided pentagon, traced off the frame.
function cardinalCap(g, R) {
  const p = new Path2D();
  p.moveTo(-1.04 * R, -0.67 * R);
  p.lineTo(-1.31 * R, -1.37 * R);
  p.lineTo(-0.05 * R, -2.02 * R);
  p.lineTo(1.27 * R, -1.12 * R);
  p.lineTo(1.04 * R, -0.65 * R);
  p.closePath();
  outlined(g, p, PALETTE.red, M.stroke * R);
}

function nuncioCap(g, R) {
  const p = new Path2D();
  p.moveTo(-1.00 * R, -0.66 * R);
  p.lineTo(-1.24 * R, -1.30 * R);
  p.lineTo(-0.03 * R, -1.86 * R);
  p.lineTo(1.20 * R, -1.08 * R);
  p.lineTo(1.00 * R, -0.64 * R);
  p.closePath();
  outlined(g, p, PALETTE.magenta, M.stroke * R);
}

function diamond(g, x, y, s) {
  const p = new Path2D();
  p.moveTo(x, y - s); p.lineTo(x + s, y); p.lineTo(x, y + s); p.lineTo(x - s, y);
  p.closePath();
  g.fillStyle = PALETTE.gold;
  g.fill(p);
  g.strokeStyle = PALETTE.goldDeep;
  g.lineWidth = s * 0.28;
  g.stroke(p);
}

function mitre(g, R) {
  const p = new Path2D();
  p.moveTo(-1.55 * R, -0.88 * R);
  p.lineTo(1.30 * R, -0.88 * R);
  p.quadraticCurveTo(1.52 * R, -1.55 * R, 1.45 * R, -2.05 * R);
  p.quadraticCurveTo(1.20 * R, -3.20 * R, -0.30 * R, -3.95 * R);
  p.quadraticCurveTo(-1.75 * R, -3.10 * R, -1.95 * R, -2.05 * R);
  p.quadraticCurveTo(-1.90 * R, -1.45 * R, -1.55 * R, -0.88 * R);
  p.closePath();
  outlined(g, p, PALETTE.cream, M.stroke * R);

  g.save();
  g.clip(p);
  // Gold orphrey: the vertical band plus the band around the brim.
  g.fillStyle = PALETTE.gold;
  g.beginPath();
  g.moveTo(-0.52 * R, -0.88 * R);
  g.lineTo(-0.18 * R, -3.95 * R);
  g.lineTo(0.10 * R, -3.95 * R);
  g.lineTo(0.02 * R, -0.88 * R);
  g.closePath();
  g.fill();
  g.fillRect(-2.0 * R, -1.42 * R, 4.0 * R, 0.54 * R);

  // Jewel clusters on each side panel.
  for (const cx of [-1.05, 0.75]) {
    const cy = -2.30;
    diamond(g, cx * R, cy * R, 0.20 * R);
    diamond(g, (cx - 0.34) * R, (cy - 0.05) * R, 0.11 * R);
    diamond(g, (cx + 0.34) * R, (cy - 0.05) * R, 0.11 * R);
    diamond(g, cx * R, (cy - 0.40) * R, 0.11 * R);
    diamond(g, cx * R, (cy + 0.36) * R, 0.11 * R);
  }
  // Shaded back edge of the mitre.
  g.strokeStyle = 'rgba(70,30,20,0.55)';
  g.lineWidth = 0.10 * R;
  g.beginPath();
  g.moveTo(-0.34 * R, -3.92 * R);
  g.quadraticCurveTo(-1.68 * R, -3.05 * R, -1.88 * R, -2.05 * R);
  g.stroke();
  g.restore();

  g.strokeStyle = PALETTE.ink;
  g.lineWidth = M.stroke * R;
  g.stroke(p);
}

function mortarboard(g, R) {
  const brim = new Path2D();
  brim.moveTo(-1.35 * R, -1.10 * R);
  brim.lineTo(1.35 * R, -1.10 * R);
  brim.lineTo(1.10 * R, -0.86 * R);
  brim.lineTo(-1.10 * R, -0.86 * R);
  brim.closePath();
  const top = new Path2D();
  top.moveTo(-1.45 * R, -1.28 * R);
  top.lineTo(1.45 * R, -1.28 * R);
  top.lineTo(1.35 * R, -1.10 * R);
  top.lineTo(-1.35 * R, -1.10 * R);
  top.closePath();
  outlined(g, brim, PALETTE.ink, M.stroke * R * 0.7);
  outlined(g, top, PALETTE.ink, M.stroke * R * 0.7);
  g.strokeStyle = PALETTE.ink;
  g.lineWidth = M.stroke * R * 0.7;
  g.beginPath();
  g.moveTo(1.20 * R, -1.19 * R);
  g.quadraticCurveTo(1.65 * R, -1.10 * R, 1.60 * R, -0.55 * R);
  g.stroke();
}

function halo(g, R) {
  g.strokeStyle = PALETTE.gold;
  g.lineWidth = 0.16 * R;
  g.beginPath();
  g.ellipse(0, -1.45 * R, 0.85 * R, 0.22 * R, 0, 0, Math.PI * 2);
  g.stroke();
}

// --- Vestments ------------------------------------------------------------

function cape(g, R, color) {
  const p = new Path2D();
  p.moveTo(-1.15 * R, 1.46 * R);
  p.lineTo(-0.95 * R, 1.30 * R);
  p.lineTo(-0.32 * R, 1.44 * R);
  p.lineTo(-0.32 * R, 1.26 * R);
  p.lineTo(0.30 * R, 1.26 * R);
  p.lineTo(0.30 * R, 1.44 * R);
  p.lineTo(0.96 * R, 1.30 * R);
  p.lineTo(1.18 * R, 1.46 * R);
  p.quadraticCurveTo(1.34 * R, 2.15 * R, 1.30 * R, 2.70 * R);
  p.quadraticCurveTo(0, 2.86 * R, -1.42 * R, 2.72 * R);
  p.quadraticCurveTo(-1.32 * R, 2.10 * R, -1.15 * R, 1.46 * R);
  p.closePath();
  outlined(g, p, color, M.stroke * R);

  g.strokeStyle = 'rgba(150,25,5,0.55)';
  g.lineWidth = 0.045 * R;
  for (let i = 0; i < 8; i++) {
    const y = (1.60 + i * 0.145) * R;
    g.beginPath();
    g.arc(-0.02 * R, y, 0.062 * R, 0, Math.PI * 2);
    g.stroke();
  }
}

function crozier(g, R) {
  const topX = -2.05 * R, topY = -0.10 * R;
  const botX = 0.45 * R, botY = 5.15 * R;
  g.strokeStyle = PALETTE.gold;
  g.lineWidth = 0.24 * R;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(topX + 0.35 * R, topY + 0.75 * R);
  g.lineTo(botX, botY);
  g.stroke();
  g.strokeStyle = 'rgba(120,95,0,0.5)';
  g.lineWidth = 0.05 * R;
  g.beginPath();
  g.moveTo(topX + 0.35 * R, topY + 0.75 * R);
  g.lineTo(botX, botY);
  g.stroke();

  // Orb below the cross.
  const og = g.createRadialGradient(topX + 0.28 * R, topY + 0.82 * R, 0.03 * R,
                                    topX + 0.35 * R, topY + 0.9 * R, 0.42 * R);
  og.addColorStop(0, '#fffbb0');
  og.addColorStop(1, PALETTE.gold);
  g.fillStyle = og;
  g.strokeStyle = PALETTE.goldDeep;
  g.lineWidth = 0.05 * R;
  g.beginPath();
  g.arc(topX + 0.35 * R, topY + 0.9 * R, 0.38 * R, 0, Math.PI * 2);
  g.fill();
  g.stroke();

  cross(g, topX, topY, 1.35 * R, PALETTE.gold, 0.09 * R);
}

// --- Public API -----------------------------------------------------------

// A red star worn on the chest: rank in this film is carried by badges and by
// which tier of the pyramid a figure stands on, not by costume.
function starBadge(g, R, color) {
  starPath(g, 0, 1.72 * R, 0.42 * R, color, 0.05 * R);
}

const ROLES = {
  plain:    {},
  member:   { badge: (g, R) => starBadge(g, R, PALETTE.red) },
  leader:   { badge: (g, R) => starBadge(g, R, PALETTE.gold) },
  pope:     { hat: mitre,        cape: null,           prop: crozier },
  cardinal: { hat: cardinalCap,  capeColor: PALETTE.red },
  nuncio:   { hat: nuncioCap,    capeColor: PALETTE.magenta, chestCross: PALETTE.gold },
  bishop:   { hat: mitre },
  scholar:  { hat: mortarboard },
  saint:    { hat: halo },
};

/**
 * Draw one figure.
 * @param {CanvasRenderingContext2D} g
 * @param {number} x  horizontal centre
 * @param {number} y  y of the head centre
 * @param {number} R  head radius; everything else scales from it
 */
export function figure(g, x, y, R, {
  role = 'plain', mouth = 'flat', alpha = 1, scale = 1, tilt = 0,
  ink = PALETTE.ink, arms = null,
} = {}) {
  const spec = ROLES[role] || {};
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  if (scale !== 1) g.scale(scale, scale);
  if (tilt) g.rotate(tilt);

  body(g, R, ink);
  if (arms) arms(g, R, ink);
  if (spec.capeColor) cape(g, R, spec.capeColor);
  if (spec.chestCross) cross(g, 0, 1.95 * R, 0.9 * R, spec.chestCross, 0.05 * R);
  if (spec.badge) spec.badge(g, R);
  head(g, R, { mouth, ink });
  if (spec.hat) spec.hat(g, R);
  if (spec.prop) spec.prop(g, R);

  g.restore();
}

export { ROLES };
