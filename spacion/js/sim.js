/* Spacion · simulation: advances the world, fires sensors on their own clocks, delivers their data late
   (as real links do) to the adapters, and hands standard observations to the engine. No drawing happens here. */
(() => {
  const DT = .05;
  class Simulation {
    constructor(o = {}) { this.o = { seed: 7, drones: 6, air: 'clear', res: 8, mode: 'evidence', captureTime: true, mapping: true, noise: 1, only: null, ...o }; this.build(); }
    build() {
      const o = this.o; this.t = 0; this.tick = 0; this.acc = 0; this.wire = []; this.lastRaw = {}; this.lastObs = {};
      this.world = o.world?.seed === o.seed ? o.world : new SF.World(o.seed); this.sensors = SF.makeSensors(this.world, o.seed); this.adapters = SF.makeAdapters();
      this.drones = Array.from({ length: o.drones }, (_, i) => new SF.Drone(this.world, i, o.seed));
      this.engine = new SF.Engine({ res: o.res, mode: o.mode, captureTime: o.captureTime, mapping: o.mapping }); this.evaluator = new SF.Evaluator();
      for (const s of this.sensors) { if (o.only) s.enabled = o.only.includes(s.id); if (s.id !== 'ACU-1') this.plug(s, this.adapters[s.id]); else if (SF.customAdapter && s.enabled) this.plug(s, this.adapters[s.id] = SF.customAdapter); else s.enabled = false; }
    }
    plug(s, adapter) { this.adapters[s.id] = adapter; this.engine.register({ id: s.id, slot: this.sensors.indexOf(s), name: adapter.name, profile: adapter.profile, latency: s.latency, reliability: s.reliability, enabled: s.enabled, coverage: this.coverage(s), calibration: { ...s.survey, p: [...s.survey.p] } }); }
    coverage(s) { return { range: s.range, fovAz: s.fovAz, elLo: s.elLo(), elHi: s.elHi() }; }
    /* Push a settings change from the control panel to the device and to what the engine is told about it. */
    sync(s) { const e = this.engine.sensors.get(s.id); if (e) Object.assign(e, { enabled: s.enabled, reliability: s.reliability, latency: s.latency, coverage: this.coverage(s) }); }
    setDrones(n) { this.o.drones = n; while (this.drones.length > n) this.drones.pop(); while (this.drones.length < n) this.drones.push(new SF.Drone(this.world, this.drones.length, this.o.seed)); this.evaluator.owner.clear(); }
    step() {
      this.t = ++this.tick * DT; const t = this.t, air = SF.AIR[this.o.air]; for (const d of this.drones) d.step(DT);
      for (const s of this.sensors) { while (s.next <= t) { s.next += 1 / s.rate; if (!s.enabled || !this.adapters[s.id]) continue; const own = s.noise; s.noise = own * this.o.noise; this.wire.push({ s, at: t + s.latency, raw: s.sample(t, this.drones, air) }); s.noise = own; } }
      this.wire = this.wire.filter(w => { if (w.at > t + 1e-9) return true; let f; try { f = this.adapters[w.s.id].toObservations(w.raw); } catch (e) { this.onfault?.(w.s, e); w.s.enabled = false; this.sync(w.s); return false; }
        this.lastRaw[w.s.id] = w.raw; this.lastObs[w.s.id] = { t, observations: f.observations, rays: f.rays }; this.engine.ingest({ sensorId: w.s.id, t: w.raw.t, observations: f.observations, rays: f.rays }, t); return false; });
      this.engine.advance(t); if (this.tick % 4 === 0) this.evaluator.step(t, this.drones, this.engine.output(), this.sensors);
    }
    run(seconds) { for (let n = Math.round(seconds / DT); n--;) this.step(); return this; }
  }
  Simulation.DT = DT; SF.Simulation = Simulation;
})();
