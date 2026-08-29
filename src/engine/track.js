import { ease as EASE, lerp } from './util.js';

/**
 * Keyframed value. Everything that persists across the film - the camera, the
 * protagonist - is a Track, so position is a function of time rather than
 * something each scene re-establishes.
 */
export class Track {
  constructor(initial) {
    this.keys = [{ t: -1e9, v: { ...initial }, e: 'inOut' }];
  }

  get last() { return this.keys[this.keys.length - 1].v; }

  /** Value becomes `v` at time `t`, interpolating from the previous key. */
  to(t, v, e = 'inOut') {
    this.keys.push({ t, v: { ...this.last, ...v }, e });
    return this;
  }

  /** Stay put until `t`. */
  hold(t) { return this.to(t, {}, 'linear'); }

  /** Hold until `t0`, then arrive at `v` by `t1`. */
  move(t0, t1, v, e = 'inOut') { return this.hold(t0).to(t1, v, e); }

  at(t) {
    const k = this.keys;
    for (let i = k.length - 1; i >= 0; i--) {
      if (t >= k[i].t) {
        if (i === k.length - 1) return k[i].v;
        const a = k[i], b = k[i + 1];
        const p = b.t === a.t ? 1 : (t - a.t) / (b.t - a.t);
        const f = (EASE[b.e] || EASE.inOut)(Math.min(1, Math.max(0, p)));
        const out = {};
        for (const key of Object.keys(b.v)) out[key] = lerp(a.v[key] ?? b.v[key], b.v[key], f);
        return out;
      }
    }
    return k[0].v;
  }
}

/** Camera over a world larger than the frame. */
export class Camera extends Track {
  constructor() { super({ x: 0, y: 0, zoom: 1 }); }

  apply(g, t, view) {
    const c = this.at(t);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.translate(view.w / 2, view.h / 2);
    g.scale(c.zoom, c.zoom);
    g.translate(-c.x, -c.y);
    return c;
  }

  /** World-space rectangle currently on screen, for cheap culling. */
  window(t, view) {
    const c = this.at(t);
    const w = view.w / c.zoom, h = view.h / c.zoom;
    return { x0: c.x - w / 2, x1: c.x + w / 2, y0: c.y - h / 2, y1: c.y + h / 2 };
  }
}
