#!/usr/bin/env node
/**
 * Image pipeline for the Al-Anayat site.
 *
 * Converts the original assets downloaded from alanayat.com into web-ready WebP files under
 * `src/assets/images/**` so they can be statically imported by `next/image` (automatic width/height
 * and blur placeholders). Transparent padding is trimmed so every product render sits on a
 * consistent bounding box, which keeps grids visually aligned.
 *
 * Usage: node scripts/optimize-images.mjs <path-to-raw-assets>
 *   <path-to-raw-assets> mirrors https://www.alanayat.com/assets/images/ (incl. product_list/).
 */
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RAW = process.argv[2];

if (!RAW) {
  console.error("Usage: node scripts/optimize-images.mjs <path-to-raw-assets>");
  process.exit(1);
}

const OUT = {
  products: path.join(ROOT, "src/assets/images/products"),
  clients: path.join(ROOT, "src/assets/images/clients"),
  brand: path.join(ROOT, "src/assets/images/brand"),
  app: path.join(ROOT, "src/app"),
};

/** Original filename → output slug. */
const PRODUCTS = {
  "fan.png": "axial-fan",
  "Carbon Hybrid Fibre Fan.png": "carbon-hybrid-fibre-fan",
  "packet-type-ac.png": "housing-type-package-ac",
  "showering system.png": "air-washer",
  "RADIAL FAN.png": "radial-fan",
  "radial-fan-down-direction.png": "radial-fan-down-direction",
  "radial-fan-comber-fan.png": "radial-fan-comber",
  "fibre compactor.png": "fibre-compactor",
  "PRE-FILTER.png": "pre-filter-top-suction",
  "waste collection system.png": "housing-type-package-filter",
  "Electrical Panel.png": "electrical-panel",
  "damper.png": "air-damper",
  "rotary filter.png": "rotary-air-filter",
  "DIFFUSER FOR WEAVING UNITS.png": "weaving-diffuser",
  "dust collection system.png": "dust-collection-system",
  "manual-bale-press.png": "hydraulic-bale-press",
  "1_automation_panel.png": "automation-panel",
  "fibre-separator-condenser.png": "fibre-separator-condenser",
  "pressure-transmitter.png": "electrical-instruments",
  "tv-fan.png": "btf-fan",
  "ROTARY WATER FILTER.png": "rotary-water-filter",
  "AIR DISTRIBUTING PLATES.png": "air-baffle-plate",
  "1_high-capacity-material-transport-fan.png": "high-capacity-transport-fan",
  "waste-conveyor-fan.png": "material-transport-fan",
  "AIR TIGHT STEEL DOOR.png": "air-tight-steel-doors",
  "aura 5.0 .png": "aura-5",
  "water supply pump.png": "water-supply-pump",
  "hmi.png": "hmi",
  "HUMIDITY CONTROL.png": "humidity-control",
  "spinning duct.png": "spinning-duct",
  "FLOOR SUCTION GRILL.png": "floor-suction-grill",
};

/** Renders that ship with their own (non-transparent) background and must not be trimmed. */
const NO_TRIM = new Set(["aura-5"]);

const CLIENTS = {
  "adamjee.png": "adamjee",
  "alkaram.png": "alkaram",
  "alrahim.jpg": "al-rahim",
  "alrazzaq.png": "al-razzaq",
  "anjum.gif": "anjum",
  "artistic.jpg": "artistic-milliners",
  "artistic1.png": "artistic-denim",
  "cme.png": "acme",
  "frozee.png": "feroze-1888",
  "gulahmed.png": "gul-ahmed",
  "hajra.jpg": "hajra",
  "hantex.png": "hantex",
  "itl.png": "international-textile",
  "marffani.jpg": "marffani",
  "mekotex.png": "mekotex",
  "mirtex.jpg": "mirtex",
  "orient.png": "orient-textile",
  "premium.jpg": "premium",
  "redco (1).png": "redco",
  "sadiq.png": "sadiq-towel",
  "saya.png": "saya-weaving",
  "taxworld.png": "tex-world",
  "tulip.jpg": "tulip-towel",
  "union.png": "union-fabrics",
  "untowel.jpg": "united-towel",
  "wintex.jpg": "wintex",
  "zahra.jpg": "zahra-textile",
  "zaman.png": "zaman-textile",
  "zeenat.png": "new-zeenat",
};

const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

async function hasTransparency(file) {
  const { channels, isOpaque } = await sharp(file).stats();
  return channels.length === 4 && !isOpaque;
}

/** Trim transparent edges (alpha) or near-white edges (opaque logos), never both. */
async function trimmed(file, crop) {
  const transparent = await hasTransparency(file);
  const background = transparent ? { r: 0, g: 0, b: 0, alpha: 0 } : "#ffffff";
  // sharp applies trim before extract within one pipeline, so crop into a buffer first.
  const input = crop ? await sharp(file, { pages: 1 }).extract(crop).toBuffer() : file;
  const buffer = await sharp(input, { pages: 1 })
    .ensureAlpha()
    .trim({ background, threshold: transparent ? 1 : 12 })
    .toBuffer();
  return sharp(buffer);
}

async function writeWebp(pipeline, outFile, options) {
  const info = await pipeline.webp(options).toFile(outFile);
  const { size } = await stat(outFile);
  return `${path.relative(ROOT, outFile)}  ${info.width}x${info.height}  ${kb(size)}`;
}

async function products() {
  await mkdir(OUT.products, { recursive: true });
  for (const [source, slug] of Object.entries(PRODUCTS)) {
    const file = path.join(RAW, source);
    const base = NO_TRIM.has(slug) ? sharp(file) : await trimmed(file);
    const pipeline = base.resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true });
    console.log(
      await writeWebp(pipeline, path.join(OUT.products, `${slug}.webp`), {
        quality: 88,
        alphaQuality: 95,
        effort: 6,
        smartSubsample: true,
      }),
    );
  }
}

/**
 * Source logos that contain a partially cut-off line (cropped in the original upload) — keep only the
 * clean wordmark. Hajra: rows 37-38 hold a sliver of a tagline below "HAJRA".
 */
const LOGO_CROP = { hajra: { left: 0, top: 0, width: 167, height: 31 } };

/** Logos whose artwork uses white ink on transparency (made for dark backgrounds). */
const LIGHT_INK_LOGOS = new Set(["acme"]);
const INK = [38, 41, 43]; // steel-900

/**
 * Normalises a logo for light surfaces: white artwork becomes dark ink (LIGHT_INK_LOGOS), and
 * off-white JPEG backgrounds (e.g. #EFECF3) become pure white so they disappear on white sections.
 */
async function normaliseLogo(pipeline, slug) {
  const { data, info } = await pipeline.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const recolorInk = LIGHT_INK_LOGOS.has(slug);
  for (let i = 0; i < data.length; i += 4) {
    const light = data[i] > 200 && data[i + 1] > 200 && data[i + 2] > 200;
    if (recolorInk && light && data[i + 3] > 0) {
      [data[i], data[i + 1], data[i + 2]] = INK;
    } else if (!recolorInk && data[i] > 233 && data[i + 1] > 233 && data[i + 2] > 233) {
      data[i] = data[i + 1] = data[i + 2] = 255;
    }
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
}

async function clients() {
  await mkdir(OUT.clients, { recursive: true });
  for (const [source, slug] of Object.entries(CLIENTS)) {
    const file = path.join(RAW, "product_list", source);
    const base = await normaliseLogo(await trimmed(file, LOGO_CROP[slug]), slug);
    const pipeline = base.resize({ width: 480, height: 160, fit: "inside", withoutEnlargement: true });
    console.log(
      await writeWebp(pipeline, path.join(OUT.clients, `${slug}.webp`), {
        quality: 92,
        alphaQuality: 100,
        effort: 6,
      }),
    );
  }
}

async function brand() {
  await mkdir(OUT.brand, { recursive: true });
  const logo = await (await trimmed(path.join(RAW, "logo.png"))).toBuffer();
  const { width, height } = await sharp(logo).metadata();

  // Full horizontal lockup (mark + wordmark + "AIR WE CARE").
  console.log(
    await writeWebp(
      sharp(logo).resize({ width: 1200, withoutEnlargement: true }),
      path.join(OUT.brand, "logo.webp"),
      { lossless: true, effort: 6 },
    ),
  );

  // Mark only: the fan + "A" symbol sits left of a transparent gap in the trimmed lockup.
  const markWidth = await findMarkWidth(logo, width, height);
  const mark = await sharp(logo)
    .extract({ left: 0, top: 0, width: markWidth, height })
    .toBuffer();
  console.log(
    await writeWebp(sharp(mark).resize({ height: 256 }), path.join(OUT.brand, "logo-mark.webp"), {
      lossless: true,
      effort: 6,
    }),
  );

  // App icons (Next.js metadata file conventions): icon.png (transparent) + apple-icon.png (white).
  const transparent = { r: 0, g: 0, b: 0, alpha: 0 };
  const square = (size, padding, background) => {
    const inner = size - padding * 2;
    let pipeline = sharp(mark)
      .resize({ width: inner, height: inner, fit: "contain", background: transparent })
      .extend({ top: padding, bottom: padding, left: padding, right: padding, background });
    if (background.alpha !== 0) pipeline = pipeline.flatten({ background });
    return pipeline.png({ compressionLevel: 9 });
  };

  await square(512, 40, transparent).toFile(path.join(OUT.app, "icon.png"));
  await square(180, 22, { r: 255, g: 255, b: 255, alpha: 1 }).toFile(path.join(OUT.app, "apple-icon.png"));
  console.log("src/app/icon.png and src/app/apple-icon.png written (favicon.ico: see README)");
}

/** Width of the logo mark: the first fully transparent column run after the symbol. */
async function findMarkWidth(buffer, width, height) {
  const { data } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const columnHasInk = (x) => {
    for (let y = 0; y < height; y += 1) {
      if (data[(y * width + x) * 4 + 3] > 20) return true;
    }
    return false;
  };
  let x = 0;
  while (x < width && columnHasInk(x)) x += 1;
  return Math.max(1, x);
}

await products();
await clients();
await brand();
console.log("Done.");
