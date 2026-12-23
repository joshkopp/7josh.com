// From a thumb to a flight path, for whoever flies red by hand. Left and right turn, up and down climb and dive, and let go flies level.
// It only says where to go. Getting there is up to the same flight controller and motors every other drone here has.
import { clamp, DEG } from './geom.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Stick {
  constructor(yaw = 0) { this.yaw = yaw; this.pitch = 0; this.x = this.y = 0; this.brake = false; this.go = [Math.cos(yaw), Math.sin(yaw), 0]; this.speed = 1; }
  // x: right, y: up, both -1 to 1. v: how the drone moves right now. dt: seconds in the sky
  step(v, dt) {
    const h = Math.hypot(v[0], v[1]), x = clamp(this.x, -1, 1), y = clamp(this.y, -1, 1);
    if (h > 6) this.yaw += wrap(Math.atan2(v[1], v[0]) - this.yaw) * (1 - Math.exp(-dt / 0.12)); else this.yaw -= x * 3.4 * dt; // which way is forward. Almost standing still, it turns on the spot
    this.yaw = wrap(this.yaw); this.pitch += (y * 68 * DEG - this.pitch) * (1 - Math.exp(-dt / 0.09)); const a = this.yaw - x * 84 * DEG, c = Math.cos(this.pitch);
    this.go = [Math.cos(a) * c, Math.sin(a) * c, Math.sin(this.pitch)]; this.speed = this.brake ? 0.1 : 1; return this;
  }
}
