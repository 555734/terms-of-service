// A film is an ordered list of scenes. Each scene owns a duration and a draw
// function that receives *local* time, so scenes can be reordered or retimed
// without touching their internals.
export class Film {
  constructor(scenes) {
    this.scenes = scenes;
    let acc = 0;
    this.marks = scenes.map((s) => {
      const start = acc;
      acc += s.duration;
      return { start, end: acc, scene: s };
    });
    this.duration = acc;
  }

  at(t) {
    const clamped = Math.min(Math.max(t, 0), this.duration - 1e-6);
    for (const m of this.marks) {
      if (clamped >= m.start && clamped < m.end) {
        return { scene: m.scene, local: clamped - m.start, mark: m };
      }
    }
    const last = this.marks[this.marks.length - 1];
    return { scene: last.scene, local: last.scene.duration, mark: last };
  }

  draw(g, t) {
    const { scene, local } = this.at(t);
    scene.draw(g, local, t);
  }
}
