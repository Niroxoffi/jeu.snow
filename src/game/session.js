import { debug } from "../ui/debug";
import { recover } from "../physics/contact";
import { chase } from "../render/chase";
import { controls, read } from "../core/input";
import { fresh, step } from "../physics/run";
import { pose } from "../player/rider";
import { illuminate } from "../render/sky";
import { stats, style } from "./style";
import { check } from "./gates";
import { hud } from "../ui/hud";
import { screen } from "../ui/screens";
let k;
const reset = () => ({ ...fresh(), ...stats() });
export let s = reset(),
  mode = "intro";
controls((code) => {
  if (code === "KeyR" && mode === "run") {
    recover(s);
    return;
  }
  if (code === "KeyR" || code === "Enter") {
    s = reset();
    rest = 0;
    mode = "run";
  }
  if (code === "Escape")
    mode = mode === "pause" ? "run" : mode === "run" ? "pause" : mode;
  if (code === "blur" && mode === "run") mode = "pause";
});
function event(name, value) {
  name = style(s, k, name, value);
  if (name === "crash")
    Object.assign(s, { fall: 1.2, v: 0, vx: 0, air: 0, vy: 0 });
  if (name === "finish") mode = "end";
}
let rest = 0;
export function frame(dt) {
  k = read();
  rest += dt;
  while (rest >= 1 / 120) {
    if (mode === "intro") {
      s.t += 1 / 120;
      s.d = s.t * 9;
      s.y = h(0, s.d);
      if (s.t >= 6) {
        mode = "run";
        s = reset();
        rest = 0;
      }
    } else if (mode === "run") {
      event("tick", 1 / 120);
      step(s, k, 1 / 120, event);
      check(s);
    }
    rest -= 1 / 120;
  }
  drift(s);
  cull(s.d, s.x);
  hud(s, mode);
  pose(s, mode === "pause" ? 0 : dt || 0.016);
  illuminate(s.x, s.y, s.d);
  chase(s, mode === "run" ? dt : 0);
  screen(s, mode);
  debug(s);
  if (mode === "run")
    document.querySelector("canvas").style.opacity = 1 - s.fade;
  audio(s, mode);
}

import { h } from "../terrain/slope";
document.querySelector("section").onclick = () => {
  s = reset();
  rest = 0;
  mode = "run";
};
import { audio } from "../audio/mix";
import { cull } from "../terrain/decor";
import { drift } from "../render/flakes";
