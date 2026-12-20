import { h, length } from "../terrain/slope";
import { support, impact, recover } from "./contact";
export const fresh = () => ({
  x: 0,
  pitch: -0.27,
  bank: 0,
  fade: 0,
  d: 0,
  y: h(0, 0),
  v: 5.7,
  vx: 0,
  vy: -1.6,
  t: 0,
  turn: 0,
  fall: 0,
  air: 0,
  charge: 0,
  spin: 0,
  flip: 0,
});
export function step(s, k, dt, event) {
  s.t += dt;
  s.fade = Math.max(0, s.fade - dt * 2);
  if (Math.abs(s.x) > 169) {
    s.exit = (s.exit || 0) + dt;
    s.fade = Math.min(1, s.exit * 2);
    if (s.exit >= 0.5) {
      recover(s);
      s.exit = 0;
    }
    return;
  }
  if (s.fall > 0) {
    s.fall = Math.max(0, s.fall - dt);
    if (!s.fall) recover(s);
    return;
  }
  const slope = (h(s.x, s.d - 1) - h(s.x, s.d + 1)) * 0.5;
  s.turn += (k.axis - s.turn) * (1 - Math.exp(-7 * dt));
  if (!s.air) {
    s.v = Math.max(
      4,
      Math.min(
        39,
        s.v +
          dt *
            ((9.81 * slope) / Math.hypot(1, slope) +
              1.2 -
              0.0022 * s.v * s.v -
              0.94 * s.turn ** 2 -
              (s.d > 1040 ? 0.73 : 0.23) -
              (k.brake ? 13 : 0)),
      ),
    );
    s.vx += (s.turn * s.v * 0.66 - s.vx) * dt * 4;
    if (k.jump) s.charge = Math.min(1, s.charge + dt * 1.9);
    if (s.charge && !k.jump) {
      s.manual = true;
      s.vy += 5 + 4 * s.charge;
      s.air = dt;
      s.charge = 0;
    }
    if (k.pump && !s.pumped && slope < 0.23) {
      s.v = Math.min(39, s.v + 1.39);
      event("pump");
    }
    s.pumped = k.pump;
  } else event("air", dt);
  const speed = Math.sqrt(Math.max(1, s.v * s.v - s.vx * s.vx));
  s.x += dt * s.vx;
  s.d = Math.min(length, s.d + dt * speed);
  const floor = support(s, dt);
  s.vy -= dt * 14;
  const next = s.y + s.vy * dt;
  if (next > floor + (s.air ? 0 : 0.013)) {
    s.air += dt;
    s.y = next;
  } else {
    if (s.air > 0) event("land");
    s.vy = (floor - s.y) / dt;
    if (s.air) s.vy = (h(s.x + s.vx * 0.01, s.d + speed * 0.01) - floor) * 100;
    s.air = 0;
    s.manual = false;
    s.y = floor;
  }
  const hit = impact(s, speed);
  if (hit) {
    s.reason = hit;
    event("crash");
  }
  if (s.d >= length) event("finish");
}
