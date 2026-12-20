import * as T from "three";
import { scene } from "../core/view";
import { h } from "../terrain/slope";
export const rider = new T.Group();
scene.add(rider);
const canvas = document.createElement("canvas");
canvas.width = canvas.height = 256;
const ctx = canvas.getContext("2d");
for (let i = 0; i < 2; i++) {
  for (let j = 0; j < 8; j++) {
    ctx.fillStyle = [
      "#ff1005",
      "#172449",
      "#f16b37",
      "#162441",
      "#ff4030",
      "#146084",
      "#c93227",
      "#141a34",
    ][j];
    ctx.fillRect(32 * j, 0, 32, 256);
    ctx.fillStyle = "#141629";
    ctx.fillRect(32 * j, 0, 3, 256);
  }
  ctx.rotate(Math.PI / 2);
  ctx.translate(0, -256);
  ctx.globalAlpha = 0.54;
}
const coat = new T.MeshStandardMaterial({ map: new T.CanvasTexture(canvas) });
const dark = new T.MeshStandardMaterial({ color: 0x202533 }),
  black = new T.MeshStandardMaterial({ color: 0x10131a });
function part(
  parent,
  material,
  x,
  y,
  z,
  w,
  l,
  b,
  geo = new T.SphereGeometry(1, 18, 14),
) {
  const o = new T.Mesh(geo, material);
  o.position.set(x, y, z);
  o.scale.set(w, l, b);
  o.castShadow = true;
  parent.add(o);
  return o;
}
const board = part(
  rider,
  new T.MeshStandardMaterial({ color: 0x00e3dd }),
  0,
  0.043,
  0,
  0.81,
  0.032,
  0.168,
);
for (const s of [-1, 1]) {
  part(
    rider,
    board.material,
    s * 0.69,
    0.066,
    0,
    0.15,
    0.025,
    0.13,
  ).rotation.z = s * 0.24;
  part(rider, black, s * 0.28, 0.154, 0, 0.115, 0.118, 0.185);
  part(rider, dark, s * 0.29, 0.325, -0.08, 0.114, 0.24, 0.124).rotation.x =
    -0.5;
  part(rider, dark, s * 0.21, 0.55, -0.037, 0.136, 0.26, 0.14).rotation.set(
    0.98,
    0,
    -s * 0.44,
  );
}
const body = new T.Group();
body.position.set(0, 0.63, 0.084);
rider.add(body);
part(body, dark, 0, 0, 0, 0.265, 0.162, 0.183);
part(
  body,
  coat,
  0,
  0.305,
  0,
  0.277,
  0.399,
  0.205,
  new T.CapsuleGeometry(0.86, 0.64, 6, 20),
);
part(body, coat, 0, 0.64, 0.07, 0.224, 0.128, 0.176);
part(body, black, 0, 0.796, 0, 0.166, 0.183, 0.163);
part(
  body,
  new T.MeshStandardMaterial({ color: 0xff6935, metalness: 0.45 }),
  0,
  0.793,
  -0.08,
  0.172,
  0.074,
  0.122,
);
const arms = [-1, 1].map((s) => {
  const a = new T.Group();
  body.add(a);
  a.position.set(0.212 * s, 0.496, 0);
  part(a, coat, 0, -0.158, 0, 0.096, 0.222, 0.103);
  part(a, coat, 0, -0.433, -0.058, 0.09, 0.19, 0.09).rotation.x = 0.29;
  part(a, black, 0, -0.62, -0.116, 0.074, 0.117, 0.075);
  return a;
});
export function pose({
  x,
  d,
  y,
  switch: reverse,
  turn = 0,
  spin = 0,
  flip = 0,
  grab = false,
  charge = 0,
  fall = 0,
}) {
  rider.position.set(x, y + 0.035, -d);
  rider.rotation.set(
    Math.atan((h(x, d + 1) - h(x, d - 1)) / 2) + flip,
    (reverse ? -0.76 : 0.76) - turn * 0.8 + spin,
    -0.12 * turn + Math.min(1, fall * 4) * 1.5,
    "XYZ",
  );
  body.rotation.set(
    -0.31 - charge * 0.43 - (grab ? 0.75 : 0),
    -0.59,
    -turn * 0.43,
  );
  arms.forEach((a, i) => {
    a.rotation.z = (i ? 1 : -1) * (0.59 + Math.abs(turn) * 0.48) + turn * 0.34;
    if (grab && i === 0) a.rotation.z = -0.1;
    a.rotation.x = grab ? 0.94 : -0.47 + 0.25 * Math.sin(d * 0.18 + i);
  });
}
pose({ x: 0, d: 0, y: h(0, 0) });
