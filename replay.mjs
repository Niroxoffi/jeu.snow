import assert from "node:assert/strict";
export async function replay(p) {
  const result = await p.evaluate(async () => {
    const game = await import("/src/game/session.js");
    const { draw } = await import("/src/render/speed.js");
    const { broadcast } = await import("/src/render/jumbotron.js");
    const { renderer, scene, camera } = await import("/src/core/view.js");
    renderer.setAnimationLoop(null);
    const key = (code, down = true) =>
      window.dispatchEvent(
        new KeyboardEvent(down ? "keydown" : "keyup", { code }),
      );
    key("Enter");
    key("Escape");
    game.frame(0.05);
    if (game.s.t !== 0) throw Error("pause");
    key("Escape");
    key("Space");
    for (let i = 0; i < 12; i++) game.frame(0.05);
    key("Space", false);
    game.frame(0.05);
    if (!game.s.air) throw Error("jump" + JSON.stringify(game.s));
    key("Enter");
    for (const x of [-1, 0, 1]) {
      key("Enter");
      game.s.x = x;
      for (let i = 0; i < 1800 && game.mode === "run"; i++) {
        game.frame(0.05);
        if (game.s.fall) throw Error(game.s.reason);
      }
      if (game.mode !== "end") throw Error("DNF");
    }
    key("Enter");
    let v = 0,
      air = 0,
      crashes = 0,
      draws = 0,
      triangles = 0;
    for (let i = 0; i < 2400 && game.mode === "run"; i++) {
      game.frame(0.05);
      const s = game.s;
      v = Math.max(v, s.v);
      air = Math.max(air, s.air);
      if (s.fall) crashes++;
      if (i % 25 === 0 || game.mode === "end") {
        renderer.info.autoReset = false;
        renderer.info.reset();
        broadcast(s);
        draw(s);
        draws++;
        triangles = Math.max(triangles, renderer.info.render.triangles);
      }
    }
    return {
      mode: game.mode,
      t: game.s.t,
      gates: game.s.gates,
      v,
      air,
      crashes,
      draws,
      triangles,
    };
  });
  console.log(result);
  assert.equal(result.mode, "end");
  assert.equal(result.gates, 6);
  await p.screenshot({ path: ".qa/finish.jpg" });
}
