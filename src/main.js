import { renderer } from "./core/view";
let last = performance.now();
renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  adapt(dt);
  frame(dt);
  broadcast(s);
  draw(s);
  document.querySelector("#load")?.remove();
});
import "./game/start";
import { frame, s } from "./game/session";
import { adapt } from "./core/quality";
import { draw } from "./render/speed";
import { broadcast } from "./render/jumbotron";
