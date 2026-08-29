// The film burns in no sentences, so the narration ships as a sidecar the
// renderer muxes in as a soft subtitle track.
import fs from 'node:fs';
import { loadFilm } from '../src/films.js';

const name = process.argv[2] || 'ccp2';
const { film } = await loadFilm(name);
if (!film.beats) {
  console.error(`${name} has no narration beats`);
  process.exit(1);
}

const stamp = (s) => {
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(Math.floor(s % 60)).padStart(2, '0');
  const ms = String(Math.round((s % 1) * 1000)).padStart(3, '0');
  return `${h}:${m}:${sec},${ms}`;
};

const lines = [];
let n = 0;
for (const b of film.beats) {
  if (!b.text) continue;
  n += 1;
  lines.push(String(n), `${stamp(b.start)} --> ${stamp(b.end)}`, b.text, '');
}
fs.mkdirSync('out', { recursive: true });
const out = `out/${name}.srt`;
fs.writeFileSync(out, lines.join('\n'), 'utf8');
console.log(`wrote ${out} (${n} cues)`);
