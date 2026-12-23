// node cards-mock.cjs <folder with node_modules/@fontsource> <folder with the three stills: aisle.png, confess.png, wed.png> [out.jpg]
// The card mock-ups (cards-mock.html) as one picture: ../cards.jpg. Fonts: npm install @fontsource/{eb-garamond,cormorant-garamond,spectral,nunito,baloo-2,inter}.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const [fonts, bg, out = path.join(__dirname, "..", "cards.jpg")] = process.argv.slice(2);
(async () => {
  const html = fs.readFileSync(path.join(__dirname, "cards-mock.html"), "utf8")
    .replaceAll("FONTS/", "file://" + path.resolve(fonts, "node_modules/@fontsource") + "/").replaceAll("BG/", "file://" + path.resolve(bg) + "/");
  const tmp = path.join(path.resolve(bg), "cards-mock.built.html"); fs.writeFileSync(tmp, html);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1970, height: 1200 }, deviceScaleFactor: 1 });
  await p.goto("file://" + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  await p.screenshot({ path: out, fullPage: true, type: "jpeg", quality: 88 });
  await b.close(); console.log(out);
})();
