/* the heavy sums, off to one side so the picture never stutters */
import { lineUp } from './geo.js';
onmessage = e => { let r; try { r = lineUp(e.data.frames, e.data.height, e.data.o); } catch (x) { r = { ok: false, why: 'fit' }; } postMessage({ n: e.data.n, r }); };
