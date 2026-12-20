import * as T from "three";
import { scene } from "../core/view";
const flakes = new T.BufferGeometry();
const positions = Float32Array.from(
  { length: 810 },
  () => Math.random() * 32 - 16,
);
flakes.setAttribute("position", new T.BufferAttribute(positions, 3));
const cloud = new T.Points(
  flakes,
  new T.PointsMaterial({
    color: 0xffffff,
    size: 0.033,
    opacity: 0.66,
    transparent: true,
    depthWrite: false,
  }),
);
scene.add(cloud);
export function drift(s) {
  cloud.position.set(s.x, s.y, -s.d - 9);
  for (let i = 0; i < positions.length; i += 3) {
    const shift = i * 0.37;
    positions[i + 1] = ((((shift + 16 - s.t * 0.48) % 32) + 32) % 32) - 16;
    positions[i + 2] = ((shift * 7 + s.d) % 32) - 16;
  }
  flakes.attributes.position.needsUpdate = true;
}
