import * as T from "three";
import { scene, renderer } from "../core/view";
import { h } from "../terrain/slope";
const tv = new T.WebGLRenderTarget(480, 270);
const screen = new T.Mesh(
  new T.PlaneGeometry(15, 8.44),
  new T.MeshBasicMaterial({ map: tv.texture }),
);
screen.position.set(17, h(0, 1248) + 9, -1256);
screen.rotation.y = -0.37;
const frame = new T.Mesh(
  new T.BoxGeometry(15.45, 8.89, 0.2),
  new T.MeshBasicMaterial({ color: 0xc83824 }),
);
screen.add(frame);
frame.position.z = -0.2;
scene.add(screen);
const cam = new T.PerspectiveCamera(43, 16 / 9, 0.2, 2200);
let frameNo = 0;
export function broadcast(s) {
  if (s.d < 1130 || frameNo++ % 3) return;
  screen.visible = false;
  cam.position.set(s.x + 6, s.y + 3, -s.d + 5);
  cam.lookAt(s.x, s.y + 1, -s.d);
  renderer.setRenderTarget(tv);
  renderer.render(scene, cam);
  renderer.setRenderTarget(null);
  screen.visible = true;
}
