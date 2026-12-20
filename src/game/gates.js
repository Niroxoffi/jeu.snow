import * as T from "three";
import { scene } from "../core/view";
import { h, center } from "../terrain/slope";
import { award } from "./style";
const red = new T.MeshBasicMaterial({ color: 0xe8472b });
function box(x, y, z, w, l, material) {
  const m = new T.Mesh(new T.BoxGeometry(w, l, 0.25), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  scene.add(m);
  return m;
}
function sign(x, y, d, w, l, text) {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 192;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e8472b";
  ctx.fillRect(0, 0, 768, 192);
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.font = "italic bold 128px Arial";
  ctx.fillText(text, 384, 145);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  box(x, y, -d, w, l, new T.MeshBasicMaterial({ map }));
}
export const gates = Array.from({ length: 6 }, (_, i) => {
  const d = (i + 1) * 208 - 32,
    x = center(d);
  for (const side of [-1, 1]) {
    const a = x + side * 6,
      y = h(a, d);
    box(a, y + 1.6, -d, 0.13, 4, red);
    sign(a, y + 2, d, 1, 2.4, "❯");
  }
  return { x, d };
});
const y = h(0, 1248);
for (const x of [-10, 10]) box(x, y + 3, -1248, 0.6, 9, red);
sign(0, y + 6, 1248, 20, 2.8, "FINISH");
export function check(s) {
  const gate = gates[s.gate];
  if (gate && s.d >= gate.d) {
    s.gate++;
    if (Math.abs(s.x - gate.x) <= 6) {
      s.gates++;
      award(s, "GATE ✓", 250);
    }
  }
}
