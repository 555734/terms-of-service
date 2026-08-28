import { PALETTE, STAGE } from './engine/palette.js';
import { drawBackground } from './engine/paper.js';
import { figure } from './engine/figure.js';
import { balloon, text } from './engine/draw.js';
import { Film } from './engine/timeline.js';
import { span, ease, lerp } from './engine/util.js';

const CX = STAGE.w / 2;

// Cut-out entrance: scale up with overshoot while fading in.
function pop(g, t, start, dur, fn, { from = 0.55, dy = 0 } = {}) {
  const p = span(t, start, dur);
  if (p <= 0) return;
  const e = ease.pop(p);
  g.save();
  g.globalAlpha *= Math.min(1, p * 3);
  if (p < 1) g.translate(0, lerp(dy, 0, e));
  fn(lerp(from, 1, e));
  g.restore();
}

function slideText(g, t, start, str, x, y, opts = {}) {
  const p = span(t, start, opts.dur ?? 0.45);
  if (p <= 0) return;
  const e = ease.out(p);
  g.save();
  g.globalAlpha *= e;
  g.translate(lerp(opts.fromX ?? 48, 0, e), 0);
  text(g, str, x, y, opts);
  g.restore();
}

// --- Scene 1: the requirements list --------------------------------------

const requirements = {
  name: 'requirements',
  duration: 11,
  draw(g, t) {
    drawBackground(g);

    pop(g, t, 0.2, 0.55, (s) => {
      figure(g, 268, 268, 64, { role: 'pope', scale: s });
    }, { from: 0.5, dy: 40 });

    slideText(g, t, 1.0, 'Requirements:', 560, 168, { size: 58 });
    slideText(g, t, 2.6, '1. Be a Catholic', 560, 300, { size: 50 });
    slideText(g, t, 5.0, '2. Be a Man', 560, 404, { size: 50 });
    slideText(g, t, 7.4, '3. Be a Cardinal', 560, 508, { size: 50 });

    // The male symbol punctuates requirement 2.
    const mp = span(t, 5.5, 0.4);
    if (mp > 0) {
      g.save();
      g.globalAlpha *= mp;
      g.translate(892, 392);
      g.strokeStyle = PALETTE.ink;
      g.lineWidth = 8;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(0, 12, 24, 0, Math.PI * 2);
      g.moveTo(17, -5); g.lineTo(40, -28);
      g.moveTo(40, -28); g.lineTo(20, -28);
      g.moveTo(40, -28); g.lineTo(40, -8);
      g.stroke();
      g.restore();
    }

    // A cardinal steps in beside requirement 3.
    pop(g, t, 7.9, 0.5, (s) => {
      figure(g, 1092, 452, 48, { role: 'cardinal', scale: s });
    }, { from: 0.4, dy: 30 });
  },
};

// --- Scene 2: one cardinal is elected ------------------------------------

const CARD_X = [160, 400, 640, 890, 1130];

const election = {
  name: 'election',
  duration: 9,
  draw(g, t) {
    drawBackground(g);

    const labelP = span(t, 0.3, 0.5);
    if (labelP > 0) {
      g.save();
      g.globalAlpha *= ease.out(labelP);
      text(g, 'Cardinals', CX, 92, { size: 54, align: 'center' });
      g.restore();
    }

    // The centre cardinal is promoted: cardinal cross-fades to pope while the
    // others slide outward to make room.
    const promote = ease.inOut(span(t, 4.0, 1.1));

    CARD_X.forEach((baseX, i) => {
      const shift = [-8, -14, 0, 14, 8][i] * promote;
      const x = baseX + shift;
      const isCentre = i === 2;

      pop(g, t, 0.6 + i * 0.3, 0.45, (s) => {
        if (isCentre) {
          if (promote < 1) {
            g.save();
            g.globalAlpha *= 1 - promote;
            figure(g, x, 418, 54, { role: 'cardinal', scale: s });
            g.restore();
          }
          if (promote > 0) {
            g.save();
            g.globalAlpha *= promote;
            figure(g, x, lerp(418, 300, promote), 54, { role: 'pope', scale: s });
            g.restore();
          }
        } else {
          figure(g, x, 418, 54, { role: 'cardinal', scale: s });
        }
      }, { from: 0.45, dy: 34 });
    });

    const say = span(t, 6.0, 0.35);
    if (say > 0) {
      g.save();
      g.globalAlpha *= say;
      balloon(g, 980, 180, 300, 96, 760, 268, ['We like one', 'of these guys.'], 30);
      g.restore();
    }
  },
};

// --- Scene 3: the conclave does arithmetic -------------------------------

const conclave = {
  name: 'conclave',
  duration: 9,
  draw(g, t) {
    drawBackground(g);

    // Twelve electors, two rows. Head radius drives the figure height, so the
    // row pitch is derived from it rather than guessed.
    const cols = 6, rows = 2, R = 30;
    const x0 = 140, dx = 200, y0 = 232, dy = 210;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        pop(g, t, 0.15 + i * 0.06, 0.4, (s) => {
          figure(g, x0 + c * dx, y0 + r * dy, R, { role: 'cardinal', scale: s });
        }, { from: 0.5 });
      }
    }

    // Red highlight ring around eight of the twelve, drawn on rather than
    // faded in: the stroke sweeps around the ellipse.
    const ring = ease.out(span(t, 3.4, 0.9));
    if (ring > 0) {
      g.save();
      g.strokeStyle = '#e0301a';
      g.lineWidth = 12;
      g.lineCap = 'round';
      g.beginPath();
      g.ellipse(444, 374, 382, 232, -0.02, -0.55, -0.55 + ring * Math.PI * 2);
      g.stroke();
      g.restore();
    }

    const say = span(t, 4.7, 0.35);
    if (say > 0) {
      g.save();
      g.globalAlpha *= say;
      balloon(g, 960, 104, 420, 108, 1140, 200,
        ['Someone needs to get', '2/3rds of the vote.'], 32);
      g.restore();
    }

    const tally = span(t, 6.4, 0.5);
    if (tally > 0) {
      g.save();
      g.globalAlpha *= ease.out(tally);
      text(g, '66.6% or Bust!', CX, 672, { size: 58, align: 'center' });
      g.restore();
    }
  },
};

// --- Scene 4: habemus papam ----------------------------------------------

const habemus = {
  name: 'habemus',
  duration: 8,
  draw(g, t) {
    drawBackground(g);

    // Rotating sunburst behind everything.
    const burst = ease.out(span(t, 0.0, 0.8));
    if (burst > 0) {
      g.save();
      g.globalAlpha *= burst;
      g.translate(CX, 330);
      g.rotate(t * 0.22);
      const rays = 24;
      const fade = g.createRadialGradient(0, 0, 60, 0, 0, 780);
      fade.addColorStop(0, 'rgba(255,224,0,0.95)');
      fade.addColorStop(0.55, 'rgba(255,224,0,0.75)');
      fade.addColorStop(1, 'rgba(255,224,0,0.10)');
      g.fillStyle = fade;
      for (let i = 0; i < rays; i += 2) {
        const a0 = (i / rays) * Math.PI * 2;
        const a1 = ((i + 1) / rays) * Math.PI * 2;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, 1000, a0, a1);
        g.closePath();
        g.fill();
      }
      const glow = g.createRadialGradient(0, 0, 0, 0, 0, 340);
      glow.addColorStop(0, 'rgba(255,247,150,0.95)');
      glow.addColorStop(1, 'rgba(255,224,0,0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(0, 0, 340, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    for (const [i, x] of [130, 340, 940, 1150].entries()) {
      pop(g, t, 0.5 + i * 0.12, 0.45, (s) => {
        figure(g, x, 430, 50, { role: 'cardinal', mouth: 'smile', scale: s });
      }, { from: 0.5, dy: 26 });
    }

    pop(g, t, 0.9, 0.6, (s) => {
      figure(g, CX, 330, 66, { role: 'pope', mouth: 'smile', scale: s });
    }, { from: 0.4, dy: 50 });

    const say = span(t, 2.2, 0.35);
    if (say > 0) {
      g.save();
      g.globalAlpha *= say;
      balloon(g, 980, 150, 330, 104, 790, 270, ['Pope AWESOME', 'the first!'], 32);
      g.restore();
    }

    const cardEnd = span(t, 5.4, 1.0);
    if (cardEnd > 0) {
      g.save();
      g.globalAlpha *= ease.out(cardEnd);
      drawBackground(g);
      text(g, 'Rendered entirely from code', CX, 336, { size: 56, align: 'center' });
      text(g, 'no drawing app  ·  no stock art  ·  no microphone', CX, 404, {
        size: 28, align: 'center', color: '#6b5a44', weight: 'normal',
      });
      g.restore();
    }
  },
};

export const film = new Film([requirements, election, conclave, habemus]);
export const FPS = 30;
