/* the heavy sums, off to one side so the picture never stutters */
import { solve } from './geo.js';
onmessage = e => { let r; try { r = solve(e.data.frames, e.data.o); } catch (x) { r = { ok: false, why: "fit" }; } postMessage({ n: e.data.n, r }); };
