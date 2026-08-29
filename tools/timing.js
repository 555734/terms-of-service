// Prints the running order so retimes stay visible without a render.
import { loadFilm } from '../src/films.js';

const name = process.argv[2] || 'ccp2';
const mod = await loadFilm(name);
const film = mod.film;
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;

if (film.scenes) {
  let acc = 0;
  for (const scene of film.scenes) {
    console.log(`${fmt(acc)}  ${scene.name.padEnd(14)} ${scene.duration.toFixed(1)}s  ${scene.beats?.length ?? '-'} beats`);
    acc += scene.duration;
  }
} else {
  for (const b of film.beats) {
    console.log(`${fmt(b.start)}  ${b.name.padEnd(5)} ${b.dur.toFixed(1)}s  ${b.text.slice(0, 40)}`);
  }
}
console.log(`\ntotal ${fmt(film.duration)}  (${Math.round(film.duration * 30)} frames)`);
