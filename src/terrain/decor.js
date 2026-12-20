import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { scene } from "../core/view";
import { h, center } from "./slope";
let seed = 731;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const obstacles = [];
function pine(far = false) {
  const parts = [];
  function layer(r, b, y, color) {
    const g = new T.ConeGeometry(r, b, far ? 5 : 8, 1).toNonIndexed(),
      p = g.attributes.position,
      c = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      p.setY(i, p.getY(i) + y + 0.15 * Math.sin(16 * x + z * 13));
      c.push(...new T.Color(color).toArray());
    }
    g.computeVertexNormals();
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    parts.push(g);
  }
  layer(0.23, 8, 4, 0x382a26);
  if (far) {
    for (let i = 0; i < 4; i++) {
      layer(1.7 - 0.36 * i, 3, 2 + i * 1.6, 0xc0cbd8);
    }
    return mergeGeometries(parts);
  }
  for (let i = 0; i < 9; i++) {
    const r = 1.6 - 0.115 * i,
      y = 2 + i * 0.72;
    for (let j = 0; j < 6; j++) {
      const a = j * 1.047 + i * 2.4;
      const L = r * (0.74 + 0.36 * rand());
      for (let snow = 0; snow < 2; snow++) {
        const g = new T.OctahedronGeometry(1)
          .scale(L * 0.63, 0.19, 0.38 * r)
          .rotateZ(-0.42)
          .translate(0.47 * L, y + snow * 0.17, 0)
          .rotateY(a);
        const c = new T.Color(snow ? 0xf3f4fa : 0x374245);
        g.setAttribute(
          "color",
          new T.Float32BufferAttribute(Array(24).fill(c.toArray()).flat(), 3),
        );
        parts.push(g);
      }
    }
    layer(r * 0.39, 1.73, y + 0.19, 0xe3ecf4);
  }
  return mergeGeometries(parts);
}
const small = pine(true),
  tree = pine(),
  stone = new T.DodecahedronGeometry(1, 0);
const mat = new T.MeshStandardMaterial({ vertexColors: true }),
  rock = new T.MeshStandardMaterial({ color: 0x736e69, flatShading: true }),
  ice = new T.MeshStandardMaterial({ color: 0xabcee2 });
for (let z = 0; z < 1370; z += 80) {
  const forest = z >= 800 && z < 1120;
  for (let type = 0; type < 3; type++) {
    if (type === 2 && !((z >= 240 && z < 400) || (z >= 640 && z < 800)))
      continue;
    const count = type === 0 ? (forest ? 222 : 49) : type === 1 ? 22 : 9;
    const mesh = new T.InstancedMesh(
      type ? stone : tree,
      [mat, rock, ice][type],
      count,
    );
    for (let i = 0; i < count; i++) {
      const d = z + rand() * 80,
        k = 0.53 + rand() * 0.83;
      const x =
        center(d) +
        (i % 2 ? 1 : -1) * ((type === 2 ? 34 : forest ? 5 : 11) + rand() ** 1.65 * 155);
      if (Math.abs(x) < 4) {
        mesh.setMatrixAt(i, new T.Matrix4().makeScale(0, 0, 0));
        continue;
      }
      const obj = new T.Object3D();
      obj.position.set(x, h(x, d) - 0.32, -d);
      obj.rotation.y = rand() * 6;
      obj.scale.set(
        ...(type === 2
          ? [9, 5 + rand() * 7, 11]
          : type
            ? [3 * k, 2 * k, 2 * k]
            : [k, k, k]),
      );
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
      obstacles.push({ x, d, name:type?"rocher":"tronc",top:obj.position.y+(type?obj.scale.y:8*k),r: type === 2 ? 8 : type ? 1.95 * k : .19*k+.18 });
    }
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.chunk = z;
    mesh.userData.pine = !type;
    scene.add(mesh);
  }
}

export function cull(d) {
  for (const m of scene.children) {
    const tile=m.userData.snow;if(tile!=null)m.visible=tile>d-95&&tile<d+370;const z = m.userData.chunk;
    if (z != null) {
      m.visible = z > d - 105 && z < d + 215;
      m.castShadow = z < d + 65;
      if (m.userData.pine) m.geometry = z > d + 46 ? small : tree;
    }
  }
}
