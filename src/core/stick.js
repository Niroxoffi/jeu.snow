export let axis = 0,
  pump = false,
  brake = false;
const stick = document.createElement("div");
stick.id = "stick";
stick.innerHTML = "<i></i>";
document.body.append(stick);
function move(e) {
  if (!stick.hasPointerCapture(e.pointerId)) return;
  const r = stick.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * 2 - 1,
    y = ((e.clientY - r.top) / r.height) * 2 - 1;
  axis = Math.abs(x) < 0.1 ? 0 : Math.min(1, Math.max(-1, x * 1.35));
  pump = y < -0.55;
  brake = y > 0.55;
  stick.firstChild.style.transform =
    "translate(" + axis * 70 + "%," + Math.max(-1, Math.min(1, y)) * 70 + "%)";
}
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId);
  move(e);
};
stick.onpointermove = move;
stick.onlostpointercapture = () => {
  axis = 0;
  pump = brake = false;
  stick.firstChild.style.transform = "";
};
