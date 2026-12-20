const box = document.createElement("pre");
box.style =
  "position:absolute;left:2%;top:32%;background:#102031cc;padding:12px;font:13px monospace;pointer-events:none";
box.hidden = true;
document.body.append(box);
window.addEventListener("keydown", (e) => {
  if (e.code === "F3") {
    e.preventDefault();
    if (!e.repeat) box.hidden = !box.hidden;
  }
});
export function debug(s) {
  if (!box.hidden)
    box.textContent = [
      (s.v * 3.6).toFixed(1) +
        " km/h · " +
        (s.fall ? "CHUTE" : s.air ? "AIR" : "SOL"),
      "Pente " + (-s.pitch * 57.296).toFixed(1) + "°",
      "Réception " + (s.angle || 0).toFixed(1) + "°",
      "Dernière chute · " + (s.reason || "aucune"),
      "X " + s.x.toFixed(1) + " m",
    ].join("\n");
}
