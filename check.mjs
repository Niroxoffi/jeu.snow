import { chromium } from "playwright";
import { createServer } from "vite";
const server = await createServer();
await server.listen();
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 800, height: 450 } });
  for (const e of ["pageerror", "console"])
    p.on(e, (m) => {
      if (e === "pageerror" || m.type() === "error") {
        console.error(String(m.text?.() ?? m).slice(0, 400));
        process.exitCode = 1;
      }
    });
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector("#load", { state: "detached", timeout: 20000 });
  if (+process.argv[2] >= 11) await p.keyboard.press("Enter");
  if (+process.argv[2] >= 12)
    console.log(
      await p.evaluate(async () => {
        let t = performance.now();
        for (let i = 0; i < 12; i++) await new Promise(requestAnimationFrame);
        return [
          12000 / (performance.now() - t),
          document.querySelector("canvas").dataset.quality,
        ];
      }),
    );
  await p.screenshot({ path: ".qa/" + process.argv[2] + ".jpg" });
  if (+process.argv[2] >= 13) await (await import("./replay.mjs")).replay(p);
  if (+process.argv[2] >= 15)
    await (await import("./compare.mjs")).compare(p, process.argv[2]);
  if (+process.argv[2] >= 22)
    await (await import("./resolution.mjs")).verify(p);
  if (+process.argv[2] === 14) {
    const phone = await browser.newPage({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
    });
    phone.on("pageerror", (err) => {
      console.error(err);
      process.exitCode = 1;
    });
    await phone.goto(server.resolvedUrls.local[0]);
    await phone.locator("section button").tap({ timeout: 15000 });
    await phone.locator("#stick").tap({ timeout: 5000 });
    await phone.screenshot({ path: ".qa/mobile.jpg" });
  }
} finally {
  await browser.close();
  await server.close();
}
