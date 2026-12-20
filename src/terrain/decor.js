import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { scene } from "../core/view";
import { h, center } from "./slope";
let seed = 731;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const obstacles = [];
function tint(g, color) {
  const c = new T.Color(color);
  g.setAttribute(
    "color",
    new T.Float32BufferAttribute(
      Array(g.attributes.position.count).fill(c.toArray()).flat(),
      3,
    ),
  );
  return g;
}
function fir(variant, coarse) {
  const parts = [
    tint(
      new T.CylinderGeometry(0.036, 0.189, 8, 7)
        .translate(0, 4, 0)
        .toNonIndexed(),
      0x483a31,
    ),
  ];
  const layers = coarse ? 10 : 17;
  for (let i = 0; i < layers; i++) {
    const t = i / layers;
    const y = 1.48 + 6.84 * t;
    for (let j = 0; j < (coarse ? 5 : 7); j++) {
      const a = i * 2.39 + j * (coarse ? 1.26 : 0.9) + rand() * 0.41;
      const l =
        (1.45 + variant * 0.18) * (0.95 - t * 0.85) * (0.76 + rand() * 0.48);
      const slope = 0.29 + rand() * 0.39,
        base = y + 0.32 * rand();
      for (let snow = 0; snow < 2; snow++) {
        const g = new T.OctahedronGeometry(1).scale(
          l * 0.65,
          (coarse ? 0.29 : 0.135) * (1 - 0.4 * t),
          l * (coarse ? 0.62 : 0.35),
        );
        g.rotateZ(-slope)
          .translate(l * 0.41, base + snow * 0.115, 0)
          .rotateY(a);
        parts.push(tint(g, snow ? 0xf3f6ff : 0x26373a));
      }
      if (!coarse)
        for (const side of [-1, 1]) {
          const g = new T.OctahedronGeometry(1)
            .scale(0.32 * l, 0.108, 0.174 * l)
            .rotateY(side * 0.64)
            .rotateZ(-slope - 0.25)
            .translate(0.64 * l, base - l * 0.14 + 0.06, side * 0.18 * l)
            .rotateY(a);
          parts.push(tint(g, 0xd3dfed));
        }
    }
  }
  return mergeGeometries(parts);
}
const atlas = document.createElement("canvas");
atlas.width = 192;
atlas.height = 384;
const pen = atlas.getContext("2d");
pen.fillStyle = "#50403a";
pen.fillRect(92, 35, 8, 349);
for (let i = 0; i < 96; i++) {
  const t = i / 96,
    dir = i % 2 ? 1 : -1,
    y = 322 - 309 * t,
    l = dir * (1 - t) * 80 * (0.48 + 0.63 * rand());
  for (let j = 0; j < 2; j++) {
    pen.strokeStyle = j ? "#e1ebf3" : "#314052";
    pen.lineWidth = (1 - t) * 10 + 3;
    pen.beginPath();
    pen.moveTo(96, y - j * 5);
    pen.lineTo(96 + l, y + Math.abs(l) * 0.46 - j * 5);
    pen.stroke();
  }
}
const map = new T.CanvasTexture(atlas);
map.colorSpace = T.SRGBColorSpace;
const card = new T.PlaneGeometry(4.5, 8.5).translate(0, 4.25, 0);
const imp = mergeGeometries([card, card.clone().rotateY(Math.PI / 2)]);
const distant = new T.MeshBasicMaterial({
  map,
  alphaTest: 0.42,
  side: T.DoubleSide,
});
const near = [0, 1, 2].map((i) => fir(i, false)),
  mid = fir(1, true);
const mat = new T.MeshStandardMaterial({ vertexColors: true });
const rock = new T.DodecahedronGeometry(1, 2),
  p = rock.attributes.position,
  c = [];
for (let i = 0; i < p.count; i++) {
  const x = p.getX(i),
    y = p.getY(i),
    z = p.getZ(i);
  p.setXYZ(
    i,
    x + 0.21 * y + 0.07 * Math.sin(7 * z + y),
    y + 0.12 * Math.sin(x * 5 + z * 4),
    z + 0.083 * Math.sin(x * 8 + y),
  );
  c.push(...new T.Color(y > 0.39 ? 0xf2f5fc : 0x655f59).toArray());
}
rock.computeVertexNormals();
rock.setAttribute("color", new T.Float32BufferAttribute(c, 3));
const ice = new T.MeshStandardMaterial({ color: 0x99c3da, flatShading: true });
const groups = [];
for (let z = 0; z < 1370; z += 32) {
  const forest = z >= 800 && z < 1100;
  for (let type = 0; type < 3; type++) {
    if (type === 2 && !((z >= 240 && z < 400) || (z >= 640 && z < 800)))
      continue;
    const count = type === 0 ? (forest ? 119 : 39) : type === 1 ? 10 : 3;
    const cells = new Map();
    for (let i = 0; i < count; i++) {
      const d = z + rand() * 32,
        k = 0.58 + rand() * 0.76;
      const x =
        center(d) +
        (i % 2 ? 1 : -1) *
          ((type === 2 ? 64 : forest ? 5 : 12) + rand() ** 1.45 * 158);
      if (
        Math.abs(x) < (type === 1 ? 6 : 4) ||
        (Math.abs(x) < 18 &&
          [146, 370, 526, 730, 933, 1130, 1248].some(
            (l) => Math.abs(d - l) < 16,
          ))
      )
        continue;
      const obj = new T.Object3D();
      obj.position.set(x, h(x, d) - 0.24, -d);
      obj.rotation.set(0, rand() * 6, type ? 0 : (rand() - 0.5) * 0.064);
      obj.scale.set(
        ...(type === 2
          ? [8, 7 + rand() * 11, 9]
          : type
            ? [2.6 * k, 1.8 * k, 2 * k]
            : [k, k, k]),
      );
      const key = Math.floor(x / 32);
      if (!cells.has(key)) {
        const batch = new T.InstancedMesh(
          type ? rock : mid,
          type === 2 ? ice : mat,
          count,
        );
        batch.count = 0;
        cells.set(key, batch);
      }
      const m = cells.get(key);
      obj.updateMatrix();
      m.setMatrixAt(m.count++, obj.matrix);
      obstacles.push({
        x,
        d,
        name: type ? "rocher" : "tronc",
        top: obj.position.y + (type ? obj.scale.y : 8 * k),
        r: type === 2 ? 7 : type ? 1.9 * k : 0.16 * k + 0.18,
      });
    }
    for (const [key, m] of cells) {
      m.receiveShadow = true;
      scene.add(m);
      groups.push({ m, type, z, x: key * 32 + 16 });
    }
  }
}
export function cull(d, riderX) {
  for (const m of scene.children)
    if (m.userData.snow != null)
      m.visible = m.userData.snow > d - 95 && m.userData.snow < d + 370;
  for (const { m, z, type, x } of groups) {
    const dist = z - d,
      range = Math.hypot(x - riderX, dist + 16);
    m.visible = dist > -70 && dist < 275;
    m.castShadow = range < 60;
    if (!type) {
      m.geometry = range > 102 ? imp : range > 36 ? mid : near[(z / 32) % 3];
      m.material = range > 102 ? distant : mat;
    }
  }
}
