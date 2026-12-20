import { writeFileSync } from "node:fs";
export async function verify(p) {
  await p.keyboard.press("F3");
  const data = await p.evaluate(async () => {
    const game = await import("/src/game/session.js");
    const { draw } = await import("/src/render/speed.js");
    const [q, r] = document.querySelectorAll("#settings select");
    q.value = "4K";
    q.onchange();
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "Enter" }));
    game.frame(0.016);
    draw(game.s);
    const c = document.querySelector("canvas");
    if (c.width !== 3840 || c.height !== 2160)
      throw Error(c.width + "x" + c.height);
    const image = c.toDataURL("image/jpeg", 0.92).split(",")[1];
    q.value = "High";
    r.value = "Auto";
    q.onchange();
    draw(game.s);
    return image;
  });
  writeFileSync(".qa/3840.jpg", Buffer.from(data, "base64"));
  console.log("3840 × 2160 OK");
}
