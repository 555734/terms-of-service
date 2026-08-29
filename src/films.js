// Films sharing one engine.
export async function loadFilm(name) {
  if (name === 'pope') return import('./scenes.js');
  if (name === 'ccp') return import('./ccp.js');
  if (name === 'ccp2') return import('./ccp2.js');
  return import('./ccp3.js');
}
