import { renderer } from "./view";
import { light } from "../render/sky";
const menu = document.createElement("details");
menu.id = "settings";
menu.innerHTML =
  '<summary title="Graphismes">⚙</summary>Qualité <select aria-label="Qualité"><option>Auto</option><option>Low</option><option>Medium</option><option>High</option><option>Ultra</option><option>4K</option></select>Définition <select aria-label="Définition"><option>Auto</option><option>1080p</option><option>1440p</option><option>4K</option></select><output></output>';
document.body.append(menu);
const [level, size] = menu.querySelectorAll("select");
const names = ["Low", "Medium", "High", "Ultra", "4K"];
let adaptive =
  navigator.hardwareConcurrency <= 4 || matchMedia("(pointer:coarse)").matches
    ? 1
    : 2;
export let tier = adaptive;
function apply() {
  tier = level.selectedIndex ? level.selectedIndex - 1 : adaptive;
  const target =
    [0, 1080, 1440, 2160][size.selectedIndex] || (tier === 4 ? 2160 : 0);
  const ratio = target
    ? target / innerHeight
    : devicePixelRatio * [0.62, 0.82, 1, 1, 1][tier];
  renderer.setPixelRatio(
    Math.min(
      renderer.capabilities.maxTextureSize / Math.max(innerWidth, innerHeight),
      ratio,
    ),
  );
  const pixels = [512, 768, 1536, 2048, 4096][tier];
  if (light.shadow.mapSize.x !== pixels) {
    light.shadow.mapSize.setScalar(pixels);
    light.shadow.map?.dispose();
    light.shadow.map = null;
  }
  const c = renderer.domElement;
  c.dataset.quality = names[tier];
  menu.lastChild.value = names[tier] + " · " + c.width + " × " + c.height;
}
level.onchange = () => {
  if (level.value === "4K") size.value = "4K";
  else if (size.value === "4K") size.value = "Auto";
  apply();
};
size.onchange = apply;
window.addEventListener("resize", apply);
apply();
let elapsed = 0,
  frames = 0;
export function adapt(dt) {
  elapsed += dt;
  frames++;
  if (elapsed > 3) {
    if (!level.selectedIndex && frames / elapsed < 48 && adaptive > 0) {
      adaptive--;
      apply();
    }
    elapsed = frames = 0;
  }
}
