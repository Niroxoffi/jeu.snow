import { readFileSync } from "node:fs";
export async function compare(p, stage) {
  const shots = [];
  for (const d of [0, 530, 1210, 897]) {
    await p.keyboard.press("Enter");
    await p.evaluate(async (d) => {
      const game = await import("/src/game/session.js"),
        { renderer } = await import("/src/core/view.js"),
        { h } = await import("/src/terrain/slope.js"),
        { draw } = await import("/src/render/speed.js"),
        { broadcast } = await import("/src/render/jumbotron.js");
      renderer.setAnimationLoop(null);
      let s = game.s;
      for (let i = 0; i < 24; i++) {
        Object.assign(s, {
          d,
          t: d / 30,
          v: d ? 31 : 6,
          y: h(0, d) + (d === 530 ? 4 : 0),
          air: d === 530 ? 0.9 : 0,
          grab: d === 530,
          spin: d === 530 ? 1.7 : 0,
          flip: d === 530 ? 1 : 0,
        });
        game.frame(0);
      }
      broadcast(s);
      draw(s);
    }, d);
    shots.push(await p.screenshot({ path: ".qa/" + stage + "-" + d + ".jpg" }));
  }
  await p.keyboard.press("F3");
  console.log(
    await p.evaluate(async () => {
      const game = await import("/src/game/session.js"),
        { impact } = await import("/src/physics/contact.js"),
        { obstacles } = await import("/src/terrain/decor.js");
      const tree = obstacles.find((o) => o.name === "tronc");
      const test = {
        x: tree.x,
        d: tree.d - 0.12,
        v: 25,
        y: tree.top - 6,
        vx: 0,
      };
      if (
        !impact(test, 25) ||
        impact({ ...test, v: 5 }, 5) ||
        impact({ ...test, x: tree.x + 0.28 }, 25)
      )
        throw Error("impact");
      const { check } = await import("/src/game/gates.js");
      const miss = { x: 75, d: 188, gate: 0, gates: 0 };
      check(miss);
      if (miss.gates || miss.gate !== 1) throw Error("gate");
      game.s.x = 170;
      for (let i = 0; i < 13; i++) game.frame(0.05);
      if (game.s.fall || game.s.x !== 0) throw Error("respawn");
      return document.querySelector("pre").textContent;
    }),
  );
  const board = await p.context().browser().newPage();
  await board.setViewportSize({ width: 1280, height: 360 });
  const url = (b) => "data:image/jpeg;base64," + b.toString("base64");
  await board.setContent(
    '<style>body{margin:0;display:flex}div{width:640px}</style><img width=640 src="' +
      url(readFileSync("reference/589a64db-f274-4a46-96b2-a3c2b6a76789.jpg")) +
      '"><div>' +
      shots
        .map(
          (b) =>
            '<img style="vertical-align:top" width=320 src="' + url(b) + '">',
        )
        .join("") +
      "</div>",
  );
  await board.screenshot({ path: ".qa/compare" + stage + ".jpg" });
  await board.close();
}
