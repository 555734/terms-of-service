import fs from 'node:fs';

// A small additive-synthesis score written straight to PCM. No samples, no
// instrument library: every value below is computed.
const SR = 44100;
const BAR = 2.4;                       // 100 bpm, four beats to the bar
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

// Two four-bar turnarounds, alternated every eight bars so a five-minute
// score does not settle into one loop.
const PROGRESSIONS = [
  [[57, 60, 64, 69], [53, 57, 60, 65], [60, 64, 67, 72], [55, 59, 62, 67]], // Am F C G
  [[57, 60, 64, 69], [52, 55, 59, 64], [53, 57, 60, 65], [55, 59, 62, 67]], // Am Em F G
];

// Arpeggio shapes, swapped every four bars.
const FIGURES = [
  [0, 1, 2, 3, 2, 1, 2, 3],
  [0, 2, 1, 3, 2, 0, 1, 2],
];

// Duration and cut points come from the film itself, so a retimed script
// retimes the music with it.
const filmName = process.argv[2] || 'ccp';
const { loadFilm } = await import('../films.js');
const { film } = await loadFilm(filmName);
const DURATION = film.duration;
const CUTS = film.marks.map((m) => m.start).filter((v) => v > 0);

function pluck(t, f) {
  if (t < 0) return 0;
  const env = Math.exp(-t / 0.34) * (1 - Math.exp(-t / 0.004));
  const w = 2 * Math.PI * f * t;
  return env * (Math.sin(w) + 0.34 * Math.sin(2 * w) + 0.14 * Math.sin(3 * w));
}

function bass(t, f) {
  if (t < 0) return 0;
  const env = Math.exp(-t / 1.05) * (1 - Math.exp(-t / 0.010));
  return env * (Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(4 * Math.PI * f * t));
}

function padEnv(t) {
  const a = Math.min(1, t / 0.9);
  const r = Math.min(1, Math.max(0, (BAR - t) / 0.7));
  return a * r;
}

function build() {
  const n = Math.ceil(DURATION * SR);
  const L = new Float64Array(n);
  const R = new Float64Array(n);

  // --- melodic voices ---
  for (let bar = 0; bar * BAR < DURATION; bar++) {
    const prog = PROGRESSIONS[Math.floor(bar / 8) % PROGRESSIONS.length];
    const chord = prog[bar % prog.length];
    const t0 = bar * BAR;

    // Arpeggio: eight notes per bar, walking around the chord.
    const order = FIGURES[Math.floor(bar / 4) % FIGURES.length];
    order.forEach((step, i) => {
      const start = t0 + i * (BAR / 8);
      const f = midi(chord[step] + (i >= 4 ? 12 : 0));
      const amp = 0.16 * (i % 2 ? 0.72 : 1);
      const s0 = Math.floor(start * SR);
      const len = Math.floor(1.1 * SR);
      for (let s = 0; s < len && s0 + s < n; s++) {
        const v = amp * pluck(s / SR, f);
        L[s0 + s] += v * 0.44;
        R[s0 + s] += v * 0.56;
      }
    });

    // Root note, an octave down, on beats one and three.
    for (const beat of [0, 2]) {
      const s0 = Math.floor((t0 + beat * (BAR / 4)) * SR);
      const f = midi(chord[0] - 12);
      const len = Math.floor(2.2 * SR);
      for (let s = 0; s < len && s0 + s < n; s++) {
        const v = 0.20 * bass(s / SR, f);
        L[s0 + s] += v; R[s0 + s] += v;
      }
    }

    // Sustained pad, lightly detuned across the stereo field. Dropped every
    // fourth bar so the texture breathes.
    if (bar % 4 === 3) continue;
    const s0 = Math.floor(t0 * SR);
    const len = Math.floor(BAR * SR);
    for (let s = 0; s < len && s0 + s < n; s++) {
      const t = s / SR;
      const e = 0.030 * padEnv(t);
      for (let ci = 0; ci < chord.length; ci++) {
        const f = midi(chord[ci]);
        L[s0 + s] += e * Math.sin(2 * Math.PI * (f - 0.4) * t);
        R[s0 + s] += e * Math.sin(2 * Math.PI * (f + 0.4) * t);
      }
    }
  }

  // --- transition sweeps: filtered noise with a moving cutoff ---
  let seed = 12345;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };
  for (const cut of CUTS) {
    const s0 = Math.floor((cut - 0.30) * SR);
    const len = Math.floor(0.55 * SR);
    let lp = 0;
    for (let s = 0; s < len && s0 + s >= 0 && s0 + s < n; s++) {
      const p = s / len;
      const env = Math.sin(Math.PI * p) ** 2;
      const k = 0.02 + 0.30 * p;          // cutoff opens as the sweep rises
      lp += k * (rnd() - lp);
      const v = 0.085 * env * lp;
      L[s0 + s] += v; R[s0 + s] += v * 0.9;
    }
  }

  // --- a pair of delay lines standing in for room reverb ---
  const taps = [[0.087, 0.30], [0.131, 0.24], [0.191, 0.16]];
  for (const [time, gain] of taps) {
    const d = Math.floor(time * SR);
    for (let s = d; s < n; s++) {
      L[s] += L[s - d] * gain * 0.5;
      R[s] += R[s - d] * gain * 0.5;
    }
  }

  // --- fades and normalisation ---
  const fadeIn = Math.floor(1.2 * SR);
  const fadeOut = Math.floor(1.8 * SR);
  let peak = 0;
  for (let s = 0; s < n; s++) peak = Math.max(peak, Math.abs(L[s]), Math.abs(R[s]));
  const g = peak > 0 ? 0.72 / peak : 1;
  for (let s = 0; s < n; s++) {
    let f = g;
    if (s < fadeIn) f *= s / fadeIn;
    if (s > n - fadeOut) f *= (n - s) / fadeOut;
    L[s] *= f; R[s] *= f;
  }
  return { L, R, n };
}

function wav({ L, R, n }) {
  const bytes = n * 4;
  const buf = Buffer.alloc(44 + bytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + bytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);   // PCM
  buf.writeUInt16LE(2, 22);   // stereo
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(bytes, 40);
  const clip = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  for (let s = 0; s < n; s++) {
    buf.writeInt16LE(clip(L[s]), 44 + s * 4);
    buf.writeInt16LE(clip(R[s]), 46 + s * 4);
  }
  return buf;
}

const out = `out/${filmName}-score.wav`;
fs.mkdirSync(out.replace(/\/[^/]+$/, ''), { recursive: true });
fs.writeFileSync(out, wav(build()));
console.log(`wrote ${out} (${DURATION.toFixed(1)}s, ${SR} Hz stereo, ${CUTS.length} cuts)`);
