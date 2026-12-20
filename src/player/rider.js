import * as T from "three";
import { scene, renderer } from "../core/view";
const V = (...a) => new T.Vector3(...a);
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function mat(color, opts = {}) {
  return new T.MeshStandardMaterial({ color, roughness: 0.78, ...opts });
}
const shell = mat(0x141d2a, { roughness: 0.32 }),
  rubber = mat(0x10131c),
  edge = mat(0xa6c0c6, { metalness: 0.65 }),
  cyan = mat(0x03e3da),
  trim = mat(0xf14a27),
  pants = mat(0x202c40);
const cloth = document.createElement("canvas");
cloth.width = cloth.height = 1024;
const c = cloth.getContext("2d");
for (let i = 0; i < 2; i++) {
  for (let j = 0; j < 8; j++) {
    c.fillStyle = [
      "#182b4b",
      "#ff3521",
      "#ee5432",
      "#172c49",
      "#ede2da",
      "#185677",
      "#fd5423",
      "#b6271a",
    ][j];
    c.fillRect(j * 128, 0, 128, 1024);
    c.fillStyle = "#061127";
    c.fillRect(j * 128, 0, 12, 1024);
    c.fillRect(j * 128 + 88, 0, 4, 1024);
  }
  c.rotate(Math.PI / 2);
  c.translate(0, -1024);
  c.globalAlpha = 0.46;
}
c.globalAlpha = 0.15;
c.fillStyle = "#fff";
for (let x = 0; x < 1024; x += 4) c.fillRect(x, 0, 1, 1024);
const plaid = new T.CanvasTexture(cloth);
plaid.colorSpace = T.SRGBColorSpace;
plaid.anisotropy = renderer.capabilities.getMaxAnisotropy();
const coat = mat(0xffffff, { map: plaid, bumpMap: plaid, bumpScale: 0.0015 });
function mesh(p, g, m, x = 0, y = 0, z = 0) {
  const a = new T.Mesh(g, m);
  p.add(a);
  a.position.set(x, y, z);
  a.castShadow = a.receiveShadow = true;
  return a;
}
function oval(p, m, x, y, z, w, l, b) {
  const a = mesh(p, new T.SphereGeometry(1, 24, 16), m, x, y, z);
  a.scale.set(w, l, b);
  return a;
}
// Cross sections along a bone. Fold phase varies around the fabric.
function cut(parent, m, profile, depth = 1, fold = 0.006) {
  const pts = [],
    uv = [],
    idx = [],
    N = 28;
  profile.forEach(([y, r], i) => {
    for (let j = 0; j <= N; j++) {
      const a = (j * Math.PI * 2) / N,
        rad = r + fold * Math.sin(2.4 * i + 2 * Math.cos(a * 3 + i * 0.3));
      pts.push(
        Math.sin(a) * rad,
        y + fold * Math.sin(a * 4 + i),
        -Math.cos(a) * rad * depth,
      );
      uv.push(j / N, i / (profile.length - 1));
      if (i && j) {
        const k = i * (N + 1) + j;
        idx.push(k - N - 2, k - N - 1, k, k - N - 2, k, k - 1);
      }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx.reverse());
  g.computeVertexNormals();
  return mesh(parent, g, m);
}
export const rider = group(scene),
  axis = group(rider, 0, 0.62),
  rig = group(axis, 0, -0.62);
const deck = new T.BoxGeometry(1.64, 0.032, 0.315, 64, 1, 16),
  pos = deck.attributes.position;
for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i),
    z = pos.getZ(i),
    t = Math.abs(x);
  pos.setXYZ(
    i,
    x - Math.sign(x) * Math.max(0, t - 0.65) ** 2 * 4 * (z / 0.158) ** 2,
    pos.getY(i) + Math.max(0, t - 0.55) ** 2 * 1.65,
    z * (0.88 + 0.23 * t),
  );
}
deck.computeVertexNormals();
mesh(rig, deck, cyan, 0, 0.03);
const rail = mesh(rig, deck, edge, 0, 0.019);
rail.scale.set(1.003, 0.36, 1.01);
const hips = group(rig),
  chest = group(hips),
  head = group(chest, 0, 0.665, -0.018);
oval(hips, pants, 0, 0.015, 0, 0.235, 0.145, 0.164);
cut(
  chest,
  coat,
  [
    [-0.055, 0.02],
    [-0.045, 0.24],
    [0, 0.253],
    [0.059, 0.234],
    [0.12, 0.243],
    [0.16, 0.22],
    [0.245, 0.23],
    [0.33, 0.236],
    [0.44, 0.259],
    [0.51, 0.255],
    [0.56, 0.198],
    [0.6, 0.126],
    [0.61, 0.01],
  ],
  0.72,
  0.009,
);
cut(
  chest,
  rubber,
  [
    [-0.05, 0.247],
    [-0.026, 0.251],
  ],
  0.72,
  0,
);
oval(chest, coat, 0, 0.54, 0.106, 0.192, 0.117, 0.127);
oval(head, rubber, 0, 0.008, 0, 0.116, 0.172, 0.12);
oval(head, shell, 0, 0.11, 0, 0.149, 0.153, 0.158);
oval(head, trim, 0, 0.077, 0, 0.152, 0.024, 0.16);
oval(
  head,
  mat(0xff9e4f, { roughness: 0.1, metalness: 0.45 }),
  0,
  0.064,
  -0.096,
  0.15,
  0.063,
  0.096,
);
function segment(m, r) {
  return cut(
    rig,
    m,
    [
      [-0.05, 0.01],
      [0, r * 0.86],
      [0.1, r],
      [0.27, r * 0.96],
      [0.44, r * 1.02],
      [0.64, r * 0.93],
      [0.71, r],
      [0.91, r * 0.81],
      [1, r * 0.72],
      [1.04, 0.01],
    ],
    0.96,
    0.005,
  );
}
function span(b, p, q) {
  const delta = q.clone().sub(p);
  b.position.copy(p);
  b.scale.y = delta.length();
  b.quaternion.setFromUnitVectors(V(0, 1, 0), delta.normalize());
}
const sides = [-1, 1].map((side) => {
  const foot = group(rig, side * 0.286, 0.055, 0);
  foot.rotation.y = -side * 0.33;
  oval(foot, rubber, 0, 0.074, -0.039, 0.094, 0.084, 0.173);
  oval(foot, shell, 0, 0.144, 0.032, 0.089, 0.142, 0.093);
  for (const y of [0.04, 0.111])
    mesh(foot, new T.BoxGeometry(0.202, 0.032, 0.138), rubber, 0, y, -0.021);
  mesh(
    foot,
    new T.BoxGeometry(0.18, 0.21, 0.03),
    shell,
    0,
    0.116,
    0.12,
  ).rotation.x = 0.18;
  mesh(
    foot,
    new T.BoxGeometry(0.036, 0.038, 0.075),
    edge,
    side * 0.1,
    0.114,
    -0.013,
  );
  return {
    side,
    thigh: segment(pants, 0.123),
    shin: segment(pants, 0.108),
    arm: segment(coat, 0.087),
    fore: segment(coat, 0.078),
    hand: oval(rig, rubber, 0, 0, 0, 0.062, 0.095, 0.075),
  };
});
let grab = 0,
  squat = 0,
  lean = 0;
export function pose(s, dt = 0.016) {
  const k = 1 - Math.exp(-16 * dt);
  lean += (s.turn - lean) * k;
  grab += ((s.grab ? 1 : 0) - grab) * k;
  squat +=
    (s.charge * 0.14 +
      grab * 0.17 +
      Math.min(1, s.air * 3) * 0.06 +
      Math.max(0, (s.landAt || 0) - s.t) * 0.6 -
      squat) *
    k;
  const down = Math.min(1, s.fall * 4, Math.max(0, 1.2 - s.fall) * 5);
  rider.position.set(s.x, s.y + 0.008, -s.d);
  rider.rotation.set(s.pitch, 0, s.bank, "ZXY");
  axis.rotation.set(
    s.flip,
    (s.switch ? -1 : 1) * -0.96 - lean * 0.57 + s.spin,
    -lean * 0.09,
    "YXZ",
  );
  hips.position.set(
    lean * 0.092,
    0.652 - squat - 0.055 * Math.abs(lean) - down * 0.33,
    0.117,
  );
  chest.rotation.set(
    -0.31 - grab * 0.65 - s.charge * 0.31,
    s.switch ? -0.73 : 0.73,
    -lean * 0.41 - down * 1.25,
    "ZXY",
  );
  head.rotation.set(0.19 + grab * 0.48, s.switch ? -0.43 : 0.43, lean * 0.12);
  for (const { side: a, thigh, shin, arm, fore, hand } of sides) {
    const hip = hips.position.clone().add(V(a * 0.122, 0, 0)),
      ankle = V(a * 0.286, 0.205, 0.02);
    const knee = hip
      .clone()
      .lerp(ankle, 0.5)
      .add(V(a * 0.088 + lean * 0.056, 0.013, -0.238 - squat * 0.43));
    span(thigh, hip, knee);
    span(shin, knee, ankle);
    const shoulder = V(a * 0.207, 0.489, 0.002)
      .applyQuaternion(chest.quaternion)
      .add(hips.position);
    const reach = a < 0 ? grab : 0;
    const glove = shoulder
      .clone()
      .add(
        V(
          a * (0.28 + Math.abs(lean) * 0.18),
          -0.481 + a * lean * 0.21,
          -0.103 + 0.1 * Math.sin(s.t * 3 + a),
        ),
      )
      .lerp(V(-0.47, 0.077, -0.12), reach);
    if (!reach) glove.applyAxisAngle(V(0, 1, 0), s.switch ? -0.33 : 0.33);
    const elbow = shoulder
      .clone()
      .lerp(glove, 0.51)
      .add(V(0.067 * a, 0.011, 0.115));
    span(arm, shoulder, elbow);
    span(fore, elbow, glove);
    hand.position.copy(glove);
  }
}
