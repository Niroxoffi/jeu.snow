import { renderer } from "./view";
import { light } from "../render/sky";
export let tier =
  navigator.hardwareConcurrency <= 4 || matchMedia("(pointer:coarse)").matches
    ? 1
    : 2;
function apply() {
  renderer.setPixelRatio([0.65, 0.85, Math.min(devicePixelRatio, 1.35)][tier]);
  light.shadow.mapSize.setScalar([512, 768, 1024][tier]);
  light.shadow.map?.dispose();
  light.shadow.map = null;
  renderer.domElement.dataset.quality = ["Low", "Medium", "High"][tier];
}
apply();
let elapsed = 0,
  frames = 0;
export function adapt(dt) {
  elapsed += dt;
  frames++;
  if (elapsed > 2) {
    if (frames / elapsed < 46 && tier > 0) {
      tier--;
      apply();
    }
    elapsed = frames = 0;
  }
}
