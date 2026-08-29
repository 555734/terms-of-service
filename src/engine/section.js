import { PALETTE, STAGE } from './palette.js';
import { jp, wrapJa, JP } from './draw.js';
import { clamp, span, ease } from './util.js';

// Reading pace for a burnt-in caption, derived from its length. Keeping the
// timing in one place means a rewrite retimes the film automatically, and the
// visuals follow because they key off beat indices rather than seconds.
export const beatDuration = (str, override) =>
  override ?? Math.max(2.3, 1.25 + [...str].length * 0.088);

export const ART = { top: 66, bottom: 556, cx: STAGE.w / 2, cy: 300 };

/**
 * A section owns a run of narration beats plus the drawing that goes with
 * them. `draw` receives (g, local, sec) and asks `sec` which beat is live.
 */
export function makeSection(name, beats, draw) {
  let acc = 0;
  const times = beats.map((b) => {
    const d = beatDuration(b.text, b.d);
    const t = { start: acc, end: acc + d };
    acc += d;
    return t;
  });

  const sec = {
    name,
    beats,
    times,
    duration: acc,
    // Time since beat `i` began; negative while it is still in the future.
    on: (local, i) => local - times[i].start,
    // 0..1 reveal for something that enters with beat `i`.
    in: (local, i, dur = 0.42, delay = 0) => span(local - times[i].start - delay, 0, dur),
    index(local) {
      for (let i = times.length - 1; i >= 0; i--) if (local >= times[i].start) return i;
      return 0;
    },
  };

  sec.draw = (g, local) => {
    draw(g, local, sec);
    caption(g, sec, local);
  };
  return sec;
}

// Burnt-in subtitle. There is no narration track, so the script itself has to
// carry the words; the band keeps them legible over busy artwork.
function caption(g, sec, local) {
  const i = sec.index(local);
  const str = sec.beats[i].text;
  if (!str) return;

  const inP = ease.out(span(sec.on(local, i), 0, 0.22));
  const maxW = 1010;
  let size = 32;
  let lines = [];
  for (const candidate of [32, 28, 25]) {
    size = candidate;
    g.font = `${size}px ${JP}`;
    lines = wrapJa(g, str, maxW);
    if (lines.length <= 2) break;
  }

  const lh = size * 1.34;
  const h = lines.length * lh + 30;
  const cy = 654;

  g.save();
  g.globalAlpha *= inP;
  const p = new Path2D();
  p.roundRect(STAGE.w / 2 - (maxW + 60) / 2, cy - h / 2, maxW + 60, h, 14);
  g.fillStyle = 'rgba(247,240,226,0.80)';
  g.fill(p);
  g.strokeStyle = 'rgba(90,70,45,0.28)';
  g.lineWidth = 2;
  g.stroke(p);

  lines.forEach((ln, k) => {
    jp(g, ln, STAGE.w / 2, cy - h / 2 + 15 + lh * (k + 0.72), {
      size, align: 'center', weight: 'normal', color: PALETTE.text,
    });
  });
  g.restore();
}

// Full-width step card: the "ステップ N" beats.
export function stepCard(g, p, kicker, title) {
  g.save();
  g.globalAlpha *= clamp(p * 2.2);
  const slide = (1 - ease.out(clamp(p * 1.6))) * 60;
  g.translate(slide, 0);
  jp(g, kicker, ART.cx, 288, { size: 46, align: 'center', color: '#a3160f' });
  jp(g, title, ART.cx, 372, { size: 62, align: 'center' });
  g.restore();
}

// Section heading that sits above the artwork.
export function heading(g, p, str, { y = 118, size = 46 } = {}) {
  if (p <= 0) return;
  g.save();
  g.globalAlpha *= ease.out(p);
  jp(g, str, ART.cx, y, { size, align: 'center' });
  g.restore();
}
