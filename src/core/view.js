import * as T from "three";
export const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(58, 1, 0.04, 3200),
  renderer = new T.WebGLRenderer({ antialias: true });
document.body.append(renderer.domElement);
scene.background = new T.Color(0xaccce4);
window.onresize = () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
};
window.onresize();
