import { sections } from "../terrain/slope";
import "./hud.css";
const node = document.createElement("div");
node.id = "hud";
node.innerHTML =
  '<header><b></b><small></small><em></em></header><aside>STYLE <b></b><div>FLOW <meter min="0" max="1"></meter></div><strong></strong></aside><footer><div></div><b></b> KM/H</footer><article></article>';
document.body.append(node);
const [left, right, bottom, center] = node.children;
export function time(t) {
  const pad = (v) => String(Math.floor(v)).padStart(2, "0");
  return pad(t / 60) + ":" + pad(t % 60) + "." + pad((t * 100) % 100);
}
export function hud(s, mode) {
  const i = Math.min(5, Math.floor(s.d / 208));
  left.children[0].textContent = time(s.t);
  left.children[1].textContent =
    "▰".repeat(s.gates) + "▱".repeat(6 - s.gates) + " GATES " + s.gates + "/6";
  left.children[2].textContent =
    "⚑ " + sections[i] + " · " + Math.ceil((i + 1) * 208 - s.d) + " M";
  right.firstChild.textContent = "STYLE ";
  right.children[0].textContent = s.score.toLocaleString("en-US");
  right.querySelector("meter").value = s.flow;
  right.lastChild.textContent =
    s.air > 0.33
      ? Math.round(s.spin * 57.296) +
        "° " +
        (s.grab ? "GRAB " : "") +
        "AIR " +
        s.air.toFixed(2) +
        " S"
      : s.until > s.t
        ? s.message
        : "";
  bottom.firstChild.textContent = s.switch ? "SWITCH" : "";
  bottom.children[1].textContent = Math.round(s.v * 3.6);
  bottom.style.setProperty("--v", (s.v / 39) * 100 + "%");
  center.textContent = mode === "pause" ? "PAUSE" : s.t < 1.6 ? "GO" : "";
}
