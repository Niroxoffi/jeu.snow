import * as T from "three";
import { CSM } from "three/addons/csm/CSM.js";
import { camera, scene } from "../core/view";
import { light } from "./sky";
let cascades,
  oldFov = 0,
  oldAspect = 0;
// Cascades are reserved for the two highest presets.
export function shadows(active) {
  if (!active && !cascades) return;
  if (active && !cascades) {
    cascades = new CSM({
      camera,
      parent: scene,
      cascades: 3,
      maxFar: 150,
      mode: "practical",
      shadowMapSize: 1536,
      lightDirection: new T.Vector3(60, -34, 24).normalize(),
      lightIntensity: light.intensity,
      lightNear: 1,
      lightFar: 550,
      lightMargin: 190,
    });
    for (const sun of cascades.lights) {
      sun.color.copy(light.color);
      sun.shadow.normalBias = 0.018;
    }
    const materials = new Set();
    scene.traverse((o) => {
      if (o.material?.isMeshStandardMaterial) materials.add(o.material);
    });
    for (const m of materials) {
      const before = m.onBeforeCompile;
      cascades.setupMaterial(m);
      const setup = m.onBeforeCompile;
      m.onBeforeCompile = function (shader, r) {
        before.call(m, shader, r);
        setup.call(m, shader, r);
      };
      m.needsUpdate = true;
    }
  }
  light.visible = !active;
  for (const sun of cascades.lights) sun.visible = active;
  if (!active) return;
  camera.updateMatrixWorld();
  if (Math.abs(camera.fov - oldFov) > 0.8 || camera.aspect !== oldAspect) {
    oldFov = camera.fov;
    oldAspect = camera.aspect;
    cascades.updateFrustums();
  }
  cascades.update();
}
