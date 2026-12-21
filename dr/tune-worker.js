// Runs auto-tune off the main thread so the studio keeps animating.
import { autotune } from './engine.js';

self.onmessage = (e) => {
  const { base, opts } = e.data;
  const gen = autotune(base, opts);
  let r = gen.next();
  while (!r.done) {
    self.postMessage({ type: 'p', p: r.value.p, best: r.value.best, start: r.value.start });
    r = gen.next();
  }
  self.postMessage({ type: 'done', gains: r.value.gains, score: r.value.score, start: r.value.start });
};
