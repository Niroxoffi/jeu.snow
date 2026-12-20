import { grain } from "../render/surface";
import * as T from "three";
import { scene } from "../core/view";
export const sections = [
    "North Face",
    "The Gully",
    "Wind Lip",
    "Rock Step",
    "Glades",
    "Powder Bowl",
  ],
  length = 1248;
const { sin, cos, exp, abs, max } = Math;
export const center = (d) => 6 * sin(d * 0.025);
export function h(x, d) {
  const a = x - center(d),
    bank = max(0, abs(a) - 36);
  let y =
    -0.34 * d +
    2 * sin(0.048 * d) +
    0.32 * sin(x * 0.34 + d * 0.12) +
    0.19 * cos(0.72 * x - 0.28 * d) +
    0.5 * cos(0.3 * x + 0.07 * d);
  y +=
    bank *
      bank *
      (0.00019 +
        0.00038 * exp(-(((d - 320) / 106) ** 2)) +
        0.00015 * sin(0.04 * d) ** 2) +
    bank * 0.028 * sin(x * 0.095 + d * 0.043) +
    0.002 * max(0, abs(x) - 146) ** 2;
  for (const lip of [146, 370, 526, 730, 933, 1130])
    if (abs(d - lip) < 32)
      y +=
        (lip === 526 ? 4.6 : 2.55) *
        exp(-(((d - lip) / 10) ** 2)) *
        exp(-(((x - 7 * sin(lip)) / 15) ** 2));
  return (
    y +
    1.6 * sin(x * 0.056) * sin(d * 0.046) +
    1.4 * cos(x * 0.11 + d * 0.09) * Math.min(1, abs(x) / 38)
  );
}
export function terrain() {
  const snow = new T.MeshStandardMaterial({
    color: 0xfff9f1,
    roughness: 0.84,
    normalMap: grain(2048, 1),
    normalScale: new T.Vector2(0.29, 0.29),
  });
  snow.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 ground;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nground=(modelMatrix*vec4(position,1.)).xyz;",
      );
    s.fragmentShader =
      "varying vec3 ground;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
float grain=fract(sin(dot(floor(ground.xz*105.),vec2(12.9898,78.233)))*43758.);
diffuseColor.rgb*=.95+.012*sin(ground.x*8.+sin(ground.z*2.))+.06*grain+step(.998,grain)*.35;`,
      );
  };
  for (let z = -64; z < 1370; z += 64) {
    const g = new T.PlaneGeometry(448, 64, 448, 64).rotateX(-Math.PI / 2),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setY(i, h(p.getX(i), z + 32 - p.getZ(i)));
    for (let i = 0; i < p.count; i++)
      g.attributes.uv.setXY(i, p.getX(i) / 22, (z + 32 - p.getZ(i)) / 22);
    g.computeVertexNormals();
    const m = new T.Mesh(g, snow);
    m.position.z = -z - 32;
    m.receiveShadow = true;
    m.userData.snow = z;
    scene.add(m);
  }
}
