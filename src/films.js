// Two films share one engine: the first proves the technique, the second uses
// it for a full-length script.
export async function loadFilm(name) {
  if (name === 'pope') return import('./scenes.js');
  return import('./ccp.js');
}
