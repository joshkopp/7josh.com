/* Spacion · simulation: moves the world, fires sensors on their own clocks, delivers their data late and unevenly
   (as real links do) to the adapters, and hands standard observations to the engine. It also lets things go wrong.
   No drawing happens here. */
(() => {
  const M = SF.math, DT = .05;
  class Simulation {
    constructor(o = {}) { this.o = { seed: 7, drones: 6, birds: 7, wind: 4, mishaps: true, air: 'clear', res: 8, mode: 'evidence', captureTime: true, mapping: true, heal: true, witness: true, noise: 1, ahead: 2, only: null, ...o }; this.build(); }
    build() {
      const o = this.o; this.t = 0; this.tick = 0; this.acc = 0; this.wire = []; this.lastRaw = {}; this.lastObs = {}; this.news = []; this.live = []; this.env = { wind: o.wind, vec: [0, 0] }; this.net = M.rng(o.seed, 'network'); this.luck = M.rng(o.seed, 'mishaps'); this.nextBad = this.luck.range(9, 16); this.shutter = this.luck.range(20, 40);
      this.world = o.world?.seed === o.seed ? o.world : new SF.World(o.seed); this.sensors = SF.makeSensors(this.world, o.seed); this.adapters = SF.makeAdapters();
      this.drones = Array.from({ length: o.drones }, (_, i) => new SF.Drone(this.world, i, o.seed)); this.birds = Array.from({ length: o.birds }, (_, i) => new SF.Bird(this.world, i, o.seed)); this.cars = [0, 1, 2].map(i => new SF.Car(this.world, i, o.seed));
      this.engine = new SF.Engine({ res: o.res, mode: o.mode, captureTime: o.captureTime, mapping: o.mapping, heal: o.heal, ahead: o.ahead, ground: (x, z) => this.world.height(x, z) }); this.watch = o.witness && SF.Watch ? new SF.Watch(this.engine) : null; this.evaluator = new SF.Evaluator();      // the height map is something you would survey first, like the sensor positions
      for (const s of this.sensors) { if (o.only) s.enabled = o.only.includes(s.id); if (s.id !== 'ACU-1') this.plug(s, this.adapters[s.id]); else if (SF.customAdapter && s.enabled) this.plug(s, this.adapters[s.id] = SF.customAdapter); else s.enabled = false; }
    }
    plug(s, adapter) { this.adapters[s.id] = adapter; this.engine.register({ id: s.id, slot: this.sensors.indexOf(s), name: adapter.name, profile: adapter.profile, latency: s.latency, every: 1 / s.rate, reliability: s.reliability, enabled: s.enabled, coverage: this.coverage(s), calibration: { ...s.survey, p: [...s.survey.p] } }); }
    coverage(s) { return { range: s.range, fovAz: s.fovAz, elLo: s.elLo(), elHi: s.elHi() }; }
    sync(s) { const e = this.engine.sensors.get(s.id); if (e) Object.assign(e, { enabled: s.enabled, reliability: s.reliability, latency: s.latency, coverage: this.coverage(s) }); }
    setDrones(n) { this.o.drones = n; while (this.drones.length > n) this.drones.pop(); while (this.drones.length < n) this.drones.push(new SF.Drone(this.world, this.drones.length, this.o.seed)); this.evaluator.owner.clear(); }
    setBirds(n) { this.o.birds = n; this.birds = this.birds.filter(b => b.until === undefined); while (this.birds.length > n) this.birds.pop(); while (this.birds.length < n) this.birds.push(new SF.Bird(this.world, this.birds.length, this.o.seed)); }
    tell(text, id = null) { this.news.push({ t: this.t, text, id }); if (this.news.length > 60) this.news.shift(); }

    /* ---- things that really happen ---- */
    start(kind, secs, s, extra, text) { const b = { kind, s, until: this.t + secs }; this.live.push(b); if (s) s.trouble[kind] = extra ?? true; this.tell(text, s?.id); return b; }
    mishaps() {
      const t = this.t, r = this.luck; this.live = this.live.filter(b => { if (t < b.until) return true; if (b.s) delete b.s.trouble[b.kind]; if (b.kind === 'link') this.tell(`${b.s.label} is back`, b.s.id); return false; });
      const thm = this.sensors.find(s => s.type === 'thermal'); if (t > this.shutter) { this.shutter = t + r.range(60, 110); if (thm.enabled) this.start('shutter', .9, thm, true, 'Thermal froze to recalibrate itself'); }
      if (!this.o.mishaps || t < this.nextBad) return; this.nextBad = t + r.range(11, 26); const on = this.sensors.filter(s => s.enabled && !Object.keys(s.trouble).length), any = f => { const L = on.filter(f); return L[r() * L.length | 0]; }, k = r(); let s;
      if (k < .3 && (s = any(() => true)) && on.length > 3) this.start('link', r.range(3, 8), s, true, `Lost the link to ${s.label}`);
      else if (k < .5) { const a = r.range(0, 6.28), f = { x: Math.sin(a) * 210, z: Math.cos(a) * 210, head: a + Math.PI + r.range(-.3, .3), agl: r.range(28, 60), until: t + 38, t }; for (let i = 0; i < 6; i++) this.birds.push(new SF.Bird(this.world, i, this.o.seed, f)); this.tell('A flock is crossing'); }
      else if (k < .65) this.start('gust', r.range(6, 11), null, null, 'Strong gust');
      else if (k < .8 && (s = any(q => q.type === 'remoteid'))) this.start('gps', 16, s, true, 'GPS is wandering, so Remote ID positions are off');
      else if (k < .9 && (s = any(q => q.type === 'radar'))) this.start('interference', r.range(3, 6), s, true, 'Another transmitter is interfering with the radar');
      else if (SF.AIR[this.o.air].rain && (s = any(q => q.type === 'camera'))) this.start('drop', r.range(9, 18), s, { u: r.range(.25, .75), v: r.range(.2, .6), r: r.range(.07, .13) }, `A raindrop is sitting on ${s.label}`);
    }
    wind(t) { const g = this.live.some(b => b.kind === 'gust') ? 2.1 : 1, w = this.o.wind * g * (1 + .25 * Math.sin(t * .31) + .15 * Math.sin(t * 1.1 + 1)), a = .9 + .35 * Math.sin(t * .023); this.env.wind = Math.max(0, w); this.env.vec = [Math.sin(a) * w, Math.cos(a) * w]; }

    step() {
      this.t = ++this.tick * DT; const t = this.t, air = SF.AIR[this.o.air], net = this.net; this.mishaps(); this.wind(t);
      for (const d of this.drones) d.step(DT, this.env); for (const b of this.birds) b.step(DT, this.env); if (this.birds.some(b => b.until < t)) this.birds = this.birds.filter(b => !(b.until < t)); for (const c of this.cars) c.step(DT); const things = [...this.drones, ...this.birds, ...this.cars];
      for (const s of this.sensors) while (s.next <= t) {
        s.next += 1 / s.rate; const late = s.latency * (.8 + .6 * net() ** 3), dropped = net() < .012; if (!s.enabled || !this.adapters[s.id]) continue; const own = s.noise; s.noise = own * this.o.noise; s.sway(t, this.env.wind); const raw = s.sample(t, things, air, this.env); s.noise = own;
        if (dropped || s.trouble.link || s.trouble.shutter) { s.stats.lost++; continue; } this.wire.push({ s, at: t + late, raw });
      }
      this.wire = this.wire.filter(w => { if (w.at > t + 1e-9) return true; let f; try { f = this.adapters[w.s.id].toObservations(w.raw); } catch (e) { this.onfault?.(w.s, e); w.s.enabled = false; this.sync(w.s); return false; }
        this.lastRaw[w.s.id] = w.raw; this.lastObs[w.s.id] = { t, observations: f.observations, rays: f.rays }; this.engine.ingest({ sensorId: w.s.id, t: w.raw.t, observations: f.observations, rays: f.rays }, t); return false; });
      const fixed = this.engine.healer.news, had = fixed.length; this.engine.advance(t); this.watch?.step(t); for (const f of fixed.slice(had)) this.tell(`${this.sensors.find(s => s.id === f.id).label} was out of place. Spacion noticed and corrected it`, f.id); if (this.tick % 4 === 0) this.evaluator.step(t, this.drones, [...this.birds, ...this.cars], this.engine.output(), this.sensors, this.o.ahead);
    }
    run(seconds) { for (let n = Math.round(seconds / DT); n--;) this.step(); return this; }
  }
  Simulation.DT = DT; SF.Simulation = Simulation;
})();
