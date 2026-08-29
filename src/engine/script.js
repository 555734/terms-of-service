import { clamp, span } from './util.js';

// Pace a Japanese narration line: roughly seven characters a second plus a
// breath. The film has no burnt-in captions, so these times are what a
// voice track would need; the .srt export uses the same numbers.
const paceOf = (str) => Math.max(1.8, 0.9 + [...str].length * 0.105);

export class Narration {
  constructor() {
    this.beats = [];
    this.byName = new Map();
    this.cursor = 0;
  }

  /** Append a line. `d` overrides the computed pace; `gap` adds silence after. */
  beat(name, text, d, gap = 0) {
    const dur = d ?? paceOf(text);
    const b = { name, text, start: this.cursor, dur, end: this.cursor + dur };
    this.cursor += dur + gap;
    this.beats.push(b);
    this.byName.set(name, b);
    return this;
  }

  get duration() { return this.cursor; }

  t(name) {
    const b = this.byName.get(name);
    if (!b) throw new Error(`unknown beat: ${name}`);
    return b.start;
  }

  /** Seconds since a beat began; negative before it. */
  since(t, name) { return t - this.t(name); }

  /** 0..1 reveal for something entering with a beat. */
  in(t, name, dur = 0.45, delay = 0) {
    return span(t - this.t(name) - delay, 0, dur);
  }

  /** True once a beat has started. */
  past(t, name) { return t >= this.t(name); }

  /** 0..1 across the whole span from one beat's start to another's. */
  between(t, from, to) {
    const a = this.t(from), b = this.t(to);
    return clamp((t - a) / (b - a));
  }
}
