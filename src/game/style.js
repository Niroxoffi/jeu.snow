export const stats = () => ({
  flow: 0,
  score: 0,
  best: 0,
  trick: "—",
  grades: Array(6).fill(0),
  gates: 0,
  gate: 0,
  combo: 0,
  carve: 0,
});
export function award(s, label, base) {
  const points = Math.round(base * (1 + s.flow));
  s.score += points;
  s.combo++;
  s.flow = Math.min(1, s.flow + 0.18);
  s.message = label + " +" + points;
  s.until = s.t + 1.6;
  s.grades[Math.min(5, Math.floor(s.d / 208))] += points;
  if (points > s.best && label !== "GATE ✓") {
    s.best = points;
    s.trick = s.message;
  }
}
export function style(s, k, name, dt) {
  if (name === "tick") {
    s.flow = Math.max(0, s.flow - dt * 0.043);
    if (!s.flow) s.combo = 0;
    if (!s.air && Math.abs(s.turn) > 0.5) {
      s.carve += dt;
      s.side = Math.sign(s.turn);
    } else if (s.carve) {
      if (s.carve > 0.36 && s.v > 10)
        award(
          s,
          s.lastSide === -s.side ? "PERFECT CARVE" : "CARVE",
          Math.round(65 * s.carve),
        );
      s.lastSide = s.side;
      s.carve = 0;
    }
  }
  if (name === "air") {
    if (s.air > 0.04 && Math.abs(k.axis) < 0.12) s.neutral = true;
    if (s.air > 0.18 && (s.manual || s.neutral)) s.spin += k.axis * dt * 4.8;
    if (k.flip) s.flip += dt * 5.6;
    s.grab = !!k.grab;
    s.held ||= s.grab;
  }
  if (name === "pump") {
    s.message = "PUMP +5 KM/H";
    s.until = s.t + 1;
  }
  if (name === "land") {
    s.landAt = s.t + 0.22;
    const half = Math.round(s.spin / Math.PI),
      full = Math.round(s.flip / (2 * Math.PI));
    const error = Math.max(
      Math.abs(s.spin - half * Math.PI),
      Math.abs(s.flip - full * 2 * Math.PI),
    );
    s.angle = (error * 180) / Math.PI;
    if (s.air > 0.32 && error > 1.2) {
      s.reason = "rotation inachevée";
      name = "crash";
    } else if (error > 0.8) {
      s.v *= 0.91;
    } else {
      if (s.air > 0.46) {
        const label = [
          error < 0.26 ? "PERFECT" : "CLEAN",
          half ? Math.abs(half) * 180 + "°" : "",
          full ? "FRONT FLIP" : "",
          s.held ? "GRAB" : "",
          "AIR " + s.air.toFixed(2) + " S",
        ]
          .filter(Boolean)
          .join(" · ");
        award(
          s,
          label,
          Math.round(
            100 * s.air +
              Math.abs(half) * 180 +
              full * 490 +
              (s.held ? 215 : 0) +
              (error < 0.26 ? 180 : 60),
          ),
        );
      }
      if (half % 2) s.switch = !s.switch;
    }
  }
  if (name === "land" || name === "crash")
    Object.assign(s, {
      spin: 0,
      flip: 0,
      neutral: false,
      held: false,
      grab: false,
    });
  if (name === "crash")
    Object.assign(s, {
      flow: 0,
      combo: 0,
      message: "WIPEOUT",
      until: s.t + 1.2,
    });
  return name;
}
