// Palette for the continuous-world film: white paper, black line, and colour
// used only where it carries meaning.
export const INK = {
  paper:  '#f7f5f0',
  line:   '#14161a',
  soft:   '#9aa0a8',
  faint:  '#d9d5cc',
  party:  '#d7231d',   // anything that is the Party itself
  partyDeep: '#9c1710',
  gold:   '#f2c230',
  hero:   '#1f6feb',   // the protagonist, and only the protagonist
  block:  '#f2811d',   // walls, refusals, the word NO
  ok:     '#2f8f3f',
};

export const VIEW = { w: 1280, h: 720 };

let grain = null;
function grainLayer() {
  if (grain) return grain;
  const c = new OffscreenCanvas(VIEW.w, VIEW.h);
  const g = c.getContext('2d');
  let seed = 99991;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 16000; i++) {
    g.fillStyle = rand() > 0.5 ? 'rgba(120,110,95,0.045)' : 'rgba(255,255,255,0.05)';
    g.fillRect(rand() * VIEW.w, rand() * VIEW.h, 1, 1);
  }
  grain = c;
  return c;
}

// Screen-space background. Drawn before the camera transform so the grain does
// not swim around when the camera moves.
export function paper(g) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = INK.paper;
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  g.drawImage(grainLayer(), 0, 0);
}
