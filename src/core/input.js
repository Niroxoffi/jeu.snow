const keys = new Set();
export function controls(action) {
  window.addEventListener("keydown", (e) => {
    keys.add(e.code);
    if (!e.repeat) action(e.code);
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  window.onblur = () => {
    keys.clear();
    action("blur");
  };
  for (const [id, label] of Object.entries({
    KeyG: "G",
    KeyF: "↻",
    Space: "↑",
    Escape: "Ⅱ",
  })) {
    const b = document.createElement("button");
    b.className = "touch";
    b.textContent = label;
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      keys.add(id);
      action(id);
    };
    b.onlostpointercapture = () => keys.delete(id);
    document.body.append(b);
  }
}
export function read() {
  const pad = navigator.getGamepads?.()[0],
    key = (...a) => a.some((c) => keys.has(c)),
    btn = (i) => pad?.buttons[i]?.pressed;
  return {
    axis:
      stick.axis ||
      +key("ArrowRight", "KeyD") - key("ArrowLeft", "KeyA") ||
      (Math.abs(pad?.axes[0]) > 0.14 ? pad.axes[0] : 0),
    jump: key("Space") || btn(0),
    pump: stick.pump || key("ArrowUp", "KeyW", "KeyZ") || btn(3),
    brake: stick.brake || key("ArrowDown", "KeyS") || btn(6),
    grab: key("KeyG") || btn(2),
    flip: key("KeyF") || btn(1),
  };
}
import * as stick from "./stick";
