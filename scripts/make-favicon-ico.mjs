// Renders public/favicon.svg to PNG icons and packs them into public/favicon.ico.
// Also writes apple-touch-icon.png, the 192/512 app icons and site.webmanifest.
// Run: node scripts/make-favicon-ico.mjs
import { chromium } from "playwright";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const svg = await readFile(join(root, "public/favicon.svg"), "utf8");
await writeFile(join(root, "public/favicon-v2.svg"), svg);
const icoSizes = [16, 32, 48];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

async function render(size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<body style="margin:0;background:transparent">${svg.replace(
      "<svg",
      `<svg width="${size}" height="${size}"`,
    )}</body>`,
  );
  return page.locator("svg").screenshot({ omitBackground: true });
}

const icoPngs = [];
for (const size of icoSizes) icoPngs.push(await render(size));

// PNG icons for browsers, iOS and Android.
for (const size of [16, 32, 180, 192, 512]) {
  const name =
    size === 180 ? "apple-touch-icon-v2.png" : size === 16 || size === 32 ? `favicon-${size}.png` : `icon-${size}.png`;
  await writeFile(join(root, "public", name), await render(size));
}

await browser.close();

// ICO container with PNG payloads (supported by all current browsers).
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(icoPngs.length, 4);

const entries = [];
let offset = 6 + icoPngs.length * 16;
icoPngs.forEach((png, i) => {
  const entry = Buffer.alloc(16);
  entry.writeUInt8(icoSizes[i] >= 256 ? 0 : icoSizes[i], 0);
  entry.writeUInt8(icoSizes[i] >= 256 ? 0 : icoSizes[i], 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += png.length;
  entries.push(entry);
});

const ico = Buffer.concat([header, ...entries, ...icoPngs]);
await writeFile(join(root, "public/favicon.ico"), ico);
await writeFile(join(root, "public/favicon-v2.ico"), ico);

await writeFile(
  join(root, "public/site.webmanifest"),
  `${JSON.stringify(
    {
      name: "Aasma",
      short_name: "Aasma",
      description: "Local-first tasks, habits and timelines.",
      start_url: "/",
      display: "standalone",
      background_color: "#f6f8fc",
      theme_color: "#2563eb",
      icons: [
        { src: "/icon-192.png?v=4", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/icon-512.png?v=4", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "/icon-512.png?v=4", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    null,
    2,
  )}\n`,
);

console.log("Wrote favicon.ico, PNG icons and site.webmanifest.");
