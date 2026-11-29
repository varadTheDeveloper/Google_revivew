// Makes the print pack for a client's QR + NFC standee (send it to the manufacturer).
// Usage (needs Playwright with Chromium):
//   node scripts/vendor-pack.cjs <live-url> "<Shop Name>" [slug]
//   e.g. node scripts/vendor-pack.cjs https://sharmasweets.thegrowthstep.workers.dev/ "Sharma Sweets"
// The live site must already be deployed: the pack is rendered from its /qr.html.
// Output: print/<Shop-Name>-vendor-pack.zip with 4x4 and 4x6 inch PDFs (exact and 3 mm bleed),
// previews, the QR as SVG and 1200 px PNG, and LINK-for-QR-and-NFC.txt.
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");

const [link, shop, slug] = process.argv.slice(2);
if (!link || !shop || !/^https:\/\//.test(link)) {
  console.log('Usage: node scripts/vendor-pack.cjs <https://live-url/> "<Shop Name>" [slug]');
  process.exit(1);
}
const name = shop.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
const root = path.join(__dirname, "..", "print");
const dir = path.join(root, `${name}-vendor-pack`, name);
const origin = new URL(link).origin;
const q = (extra) => `${origin}/qr.html?${slug ? `b=${encodeURIComponent(slug)}&` : ""}url=${encodeURIComponent(link)}${extra}`;

(async () => {
  fs.rmSync(path.dirname(dir), { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch();
  const ready = async (pg) => {
    await pg.waitForSelector("#qr svg");
    await pg.waitForFunction(() => { const i = document.getElementById("logo"); return !i || !i.getAttribute("src") || (i.complete && i.naturalWidth > 0) || i.hidden; });
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(600);
  };
  for (const size of ["4x4", "4x6"]) for (const bleed of [0, 1]) {
    const pg = await b.newPage({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 3 });
    await pg.goto(q(`&nfc=1&size=${size}${bleed ? "&bleed=1" : ""}`));
    await ready(pg);
    await pg.emulateMedia({ media: "print" });
    const m = await pg.evaluate(() => { const px = 96 / 25.4, r = (s) => document.querySelector(s).getBoundingClientRect(), c = document.getElementById("card");
      return { qr_mm: +(r("#qr").width / px).toFixed(1), overflow: c.scrollHeight > c.clientHeight + 1 }; });
    await pg.pdf({ path: path.join(dir, `${name}-${size}in${bleed ? "-with-3mm-bleed" : "-exact-size"}.pdf`), printBackground: true, preferCSSPageSize: true });
    if (!bleed) { await pg.emulateMedia({ media: "screen" }); await pg.locator("#card").screenshot({ path: path.join(dir, `preview-${size}in.png`) }); }
    console.log(size, bleed ? "bleed" : "exact", JSON.stringify(m), m.overflow ? "  <-- TEXT OVERFLOWS, shorten tagline/name" : "");
    await pg.close();
  }
  const pg = await b.newPage({ viewport: { width: 1300, height: 1300 } });
  await pg.goto(q("")); await ready(pg);
  const svg = await pg.$eval("#qr svg", (s) => s.outerHTML);
  const clean = svg.replace(/xmlns="[^"]*"\s*/g, "").replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/<title>.*?<\/title>/, "");
  fs.writeFileSync(path.join(dir, `${name}-QR.svg`), clean);
  await pg.setContent(`<body style="margin:0;background:#fff"><div id="q" style="width:1200px;height:1200px;padding:100px;box-sizing:border-box;background:#fff">${svg}</div></body>`);
  await pg.addStyleTag({ content: "#q svg{width:100%;height:100%;display:block}" });
  await pg.locator("#q").screenshot({ path: path.join(dir, `${name}-QR-1200px.png`) });
  await b.close();
  fs.writeFileSync(path.join(dir, "LINK-for-QR-and-NFC.txt"),
`${shop}

Put this exact link in the QR code AND write it on the NFC tag:
${link}

- Use a static QR with this link directly. No dynamic QR, short links or redirects.
- NFC: NTAG213 or NTAG215 (use an on-metal tag if the stand is metal). Write one URL record
  with the link above, test it by tapping, then lock the tag.
- Files: *-exact-size.pdf = trim size. *-with-3mm-bleed.pdf = background extends 3 mm past
  the cut line on every side.
- The dashed circle marks where the NFC tag goes (about 30 mm on 4x6, 28 mm on 4x4).
- Please send one sample before bulk production.
`);
  const zip = path.join(root, `${name}-vendor-pack.zip`);
  fs.rmSync(zip, { force: true });
  execFileSync("zip", ["-qr", zip, `${name}-vendor-pack`], { cwd: root });
  console.log("Done:", zip);
})();
