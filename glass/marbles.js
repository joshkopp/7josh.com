// Heavy glass marbles on a table. Every one is a link: you can roll them around, throw them, and a tap opens one. The text inside always finds its way back up.
export class Marbles {
  constructor(els, heard) { this.heard = heard; this.B = els.map((el, i) => ({ el, i, x: 0, y: 0, vx: 0, vy: 0, turn: 0, heat: 0, on: false, wait: 0 })); this.x0 = 0; this.x1 = 1; this.table = 0; this.r = 60; this.G = 2600; this.awake = false; this.held = null; this.down = false; this.still = 0; this.quiet = false; }
  place(x0, x1, table, r) { if (x0 === this.x0 && x1 === this.x1 && table === this.table && r === this.r) return; const was = this.down, k = (x1 - x0) / (this.x1 - this.x0 || 1); for (const b of this.B) { if (was) { b.x = x0 + (b.x - this.x0) * k; b.y = table - (this.table - b.y) * r / this.r; } } Object.assign(this, { x0, x1, table, r }); if (was) this.settle(); this.show(); }
  /* they come in from above the screen, one after the other */
  drop(top) { this.down = this.awake = true; this.still = 0; const n = this.B.length, w = this.x1 - this.x0; [2, 0, 4, 1, 3].slice(0, n).forEach((k, i) => { const b = this.B[k % n]; b.x = this.x0 + w * ((k + .5) / n * .8 + .1) + (Math.random() - .5) * this.r * .5; b.y = top - this.r * 1.3; b.vx = (Math.random() - .5) * 240; b.vy = 500; b.turn = (Math.random() - .5) * 2; b.wait = i * .13; b.on = true; }); this.fresh = 2.6; }
  /* on a phone they make a pile: three below, two on top. While they're coming in, each one drifts a little toward its place in it */
  spot(b) { const r = this.r, w = this.x1 - this.x0, n = this.B.length; return w < 2 * r * n ? this.x0 + [r, (r + w / 2) / 2, w / 2, w - (r + w / 2) / 2, w - r][b.i] : b.x; }
  /* straight to how they'd lie if they had fallen long ago */
  settle() { if (!this.down) { const n = this.B.length, w = this.x1 - this.x0; this.B.forEach((b, i) => { b.x = this.x0 + w * ((i + .5) / n * .8 + .1); b.x = this.spot(b); b.y = this.table - this.r * (1.2 + (i % 2) * 2.2); b.vx = b.vy = b.wait = 0; b.on = true; }); this.down = true; } this.quiet = true; this.awake = true; this.fresh = 3; for (let i = 0; i < 900; i++) this.tick(1 / 180); for (const b of this.B) { b.vx = b.vy = b.turn = 0; } this.quiet = false; this.awake = false; this.show(); }
  at(x, y) { return this.B.find(b => b.on && Math.hypot(b.x - x, b.y - y) < this.r) || null; }
  grab(b, x, y) { this.held = { b, x, y, ox: b.x - x, oy: b.y - y }; this.awake = true; this.still = 0; }
  drag(x, y) { if (this.held) { this.held.x = x; this.held.y = y; } }
  let() { this.held = null; }
  nudge(b, vx, vy) { b.vx += vx; b.vy += vy; this.awake = true; this.still = 0; }
  step(dt) { if (!this.awake) return; for (let left = Math.min(dt, .05); left > 1e-6; left -= 1 / 240) this.tick(Math.min(1 / 240, left)); this.show(); }
  tick(dt) {
    const r = this.r, B = this.B, h = this.held; let most = 0; this.fresh = Math.max(0, (this.fresh || 0) - dt);
    for (const b of B) { b.heat *= Math.exp(-dt * 3); if (!b.on) continue; if (b.wait > 0) { b.wait -= dt; most = 99; continue; }
      if (h && h.b === b) { const k = 260, c = 26; b.vx += ((h.x + h.ox - b.x) * k - b.vx * c) * dt; b.vy += ((Math.min(h.y + h.oy, this.table - r) - b.y) * k - b.vy * c) * dt; } else { b.vy += this.G * dt; if (this.fresh > 0) b.vx += (this.spot(b) - b.x) * 22 * dt; }
      b.x += b.vx * dt; b.y += b.vy * dt; const low = b.y + r - this.table; if (low > 0) { b.y -= low; if (b.vy > 0) { const v = b.vy; b.vy = v > 90 ? -v * .34 : 0; if (v > 90) this.hear('table', v, b); } b.vx *= Math.exp(-dt * .9); if (Math.abs(b.vx) < 3 && !h) b.vx *= Math.exp(-dt * 12); }
      if (b.x - r < this.x0) { b.x = this.x0 + r; if (b.vx < 0) b.vx *= -.5; } else if (b.x + r > this.x1) { b.x = this.x1 - r; if (b.vx > 0) b.vx *= -.5; }
      if (b.rests && Math.abs(b.vx) < 46) { b.vx *= Math.exp(-dt * 9); if (b.vy < 0 && b.vy > -46) b.vy *= Math.exp(-dt * 30); } b.rests = low > -.6; const v = Math.hypot(b.vx, b.vy), slow = 1 / (1 + (v / 70) ** 2); b.turn += b.vx / r * dt; b.turn -= Math.round(b.turn / 6.2832) * 6.2832; b.turn *= Math.exp(-dt * 6 * slow); most = Math.max(most, v > 30 || Math.abs(b.turn) > .02 ? v + 9 : 0); }
    for (let k = 0; k < 4; k++) for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j]; if (!a.on || !b.on || a.wait > 0 || b.wait > 0) continue; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 2 * r) continue; if (d < .01) { dx = .01; d = .01; } dx /= d; dy /= d; a.rests = b.rests = true; const o = Math.max(0, 2 * r - d - .05) * .42; a.x -= dx * o; a.y -= dy * o; b.x += dx * o; b.y += dy * o; const v = (a.vx - b.vx) * dx + (a.vy - b.vy) * dy; if (v <= 0) continue; const p = v * (v > 80 ? .76 : .5); a.vx -= p * dx; a.vy -= p * dy; b.vx += p * dx; b.vy += p * dy; if (v > 80 && !k) this.hear('glass', v, a, b); }
    this.still = most < 8 && !h ? this.still + dt : 0; if (this.still > .4 && !this.quiet) this.awake = false;
  }
  hear(what, v, a, b) { if (!this.quiet) this.heard(what, Math.min(1, v / 1500), a, b); }
  show() { for (const b of this.B) { const on = b.on && b.wait <= 0; if (on !== b.shown) { b.shown = on; b.el.style.opacity = on ? 1 : 0; b.el.style.pointerEvents = on ? '' : 'none'; } b.el.style.transform = `translate3d(${((on ? b.x : (this.x0 + this.x1) / 2) - this.r).toFixed(2)}px,${((on ? b.y : this.table - this.r) - this.r).toFixed(2)}px,0) rotate(${b.turn.toFixed(4)}rad)`; } }
}

/* little bits of glass that fly off, fall and are gone */
import { spin } from './pane.js?v=7';
export class Crumbs {
  constructor(gl, max = 260) { this.gl = gl; this.max = max; this.L = []; this.d = new Float32Array(max * 12); this.b = gl.createBuffer(); this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, this.d.byteLength, gl.DYNAMIC_DRAW); [0, 1, 2].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); }
  /* n of them from one spot, size px across, with so much of a kick */
  burst(x, y, n, size, kick) { const r = Math.random; for (let i = 0; i < n && this.L.length < this.max; i++) { const a = r() * 6.2832, v = kick * (.25 + r() * .9), s = size * Math.exp((r() + r() - 1) * .9); this.L.push({ p: [x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4], v: [Math.cos(a) * v, Math.sin(a) * v - kick * .35, kick * r() * 1.1], q: [r() - .5, r() - .5, r() - .5, r() - .5].map((v, _, q) => v / Math.hypot(...q)), w: [r() - .5, r() - .5, r() - .5].map(v => v * 26), s: [s, s * (.6 + r()), s * (r() - .5)], k: r(), t: 1.1 + r() * .6 }); } }
  step(dt) { if (!this.L.length) return; for (const c of this.L) { c.t -= dt; c.v[1] += 2100 * dt; for (let i = 0; i < 3; i++) c.p[i] += c.v[i] * dt; c.q = spin(c.q, c.w, dt); } this.L = this.L.filter(c => c.t > 0); }
  draw() { const gl = this.gl, n = this.L.length; if (!n) return; this.L.forEach((c, i) => this.d.set([...c.p, Math.min(1, c.t * 4), ...c.q, ...c.s, c.k], i * 12)); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d, 0, n * 12); gl.bindVertexArray(this.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, n); gl.bindVertexArray(null); }
}
