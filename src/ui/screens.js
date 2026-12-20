import { camera, renderer } from "../core/view";
import { sections } from "../terrain/slope";
import { time } from "./hud";
const panel = document.createElement("section");
document.body.append(panel);
let last;
export function screen(s, mode) {
  if (mode === "intro") {
    const f = Math.max(0, 1 - s.t / 6) ** 2;
    camera.position.set(f * 9, s.y + 2.35 + f * 13, 4.7 - s.d + f * 17);
    camera.lookAt(s.x, s.y + 1.23, -s.d - 2);
    renderer.domElement.style.opacity = Math.min(1, (6 - s.t) * 3);
  }
  if (last === mode) return;
  last = mode;
  document.querySelector("#hud").hidden = ["intro", "end"].includes(mode);
  renderer.domElement.style.opacity = 1;
  panel.className = mode;
  panel.innerHTML =
    mode === "intro"
      ? "<button>SKIP / ENTER</button>"
      : mode === "end"
        ? "<h1>SÉRAC / FINISH</h1>" +
          time(s.t) +
          " · " +
          s.score +
          " STYLE · " +
          s.gates +
          "/6 GATES<p>" +
          s.trick +
          "</p>" +
          sections
            .map(
              (name, i) =>
                "<div>" +
                name +
                " <b>" +
                Math.min(5, 1 + Math.floor(s.grades[i] / 200)) +
                " / 5</b></div>",
            )
            .join("") +
          "<button>REPLAY / R</button>"
        : "";
}
