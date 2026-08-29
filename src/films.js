// Three films share one engine.
export async function loadFilm(name) {
  if (name === 'pope') return import('./scenes.js');
  if (name === 'ccp') return import('./ccp.js');
  return import('./ccp2.js');
}
