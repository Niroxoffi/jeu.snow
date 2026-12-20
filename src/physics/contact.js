import { h } from "../terrain/slope";
import { obstacles } from "../terrain/decor";
// Vertical intersections with the same two triangles used by PlaneGeometry.
export function down(x, d) {
  const i = Math.floor(x),
    j = Math.floor(d),
    u = x - i,
    v = d - j;
  const a = h(i, j),
    b = h(i + 1, j),
    c = h(i, j + 1),
    e = h(i + 1, j + 1);
  return u > v
    ? a * (1 - u) + b * (u - v) + e * v
    : a * (1 - v) + c * (v - u) + e * u;
}
export function support(s, dt) {
  const { x, d } = s;
  const l = down(x - 0.52, d),
    r = down(x + 0.52, d),
    f = down(x, d + 0.67),
    b = down(x, d - 0.67);
  const k = 1 - Math.exp(-dt * 23);
  s.pitch += k * (Math.atan2(f - b, 1.34) - s.pitch);
  s.bank += k * (Math.atan2(r - l, 1.04) - s.bank);
  return (down(x, d) * 4 + l + r + f + b) / 8;
}
export function impact(s, speed) {
  if (s.v < 10 || s.fall) return;
  for (const o of obstacles) {
    const dz = o.d - s.d;
    if (Math.abs(dz) > o.r) continue;
    const dx = o.x - s.x,
      dist = Math.hypot(dx, dz);
    if (dist >= o.r || s.y > o.top) continue;
    const normalSpeed = (dx * s.vx + dz * speed) / Math.max(0.001, dist);
    if (normalSpeed > Math.max(9, s.v * 0.72)) return o.name;
    if (normalSpeed > 0) s.v *= 0.994;
  }
}
export function recover(s) {
  Object.assign(s, {
    manual: false,
    neutral: false,
    exit: 0,
    x: 0,
    v: 7,
    vx: 0,
    vy: 0,
    air: 0,
    spin: 0,
    flip: 0,
    turn: 0,
    fall: 0,
    charge: 0,
    grab: false,
    held: false,
    pitch: 0,
    bank: 0,
    fade: 1,
  });
  s.y = support(s, 1);
  s.vy = Math.tan(s.pitch) * s.v;
}
