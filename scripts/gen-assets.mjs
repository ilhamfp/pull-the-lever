// Generate and dither the visual assets for Moral Twin.
//
//   npm i -D openai sharp
//   node --env-file=.env scripts/gen-assets.mjs              # generate missing images, then dither + compose all
//   node --env-file=.env scripts/gen-assets.mjs --only trolley,logo
//   node scripts/gen-assets.mjs --process-only                # no API calls: re-dither and re-compose from raw files
//   IMAGE_MODEL=gpt-image-1 node --env-file=.env scripts/gen-assets.mjs
//
// Outputs (commit these):
//   public/illustrations/<id>.png   1-bit black ink on transparent, for CSS masks (tints with currentColor)
//   public/brand/logo-mark.png      dithered generated logo (the inline SVG logo stays the primary logo)
//   public/brand/og.png             1200x630 social card on cream
//   public/brand/icon-512.png, apple-icon.png (180)
//   public/photos/<name>.png        dithered versions of photos the owner put in assets/photos/
// Not committed: assets/raw/ (originals), assets/contact-sheet.png (review only)

import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { createJiti } from "jiti";

const ROOT = process.cwd();
const RAW = path.join(ROOT, "assets/raw");
const PHOTOS_IN = path.join(ROOT, "assets/photos");
const ILLO = path.join(ROOT, "public/illustrations");
const BRAND = path.join(ROOT, "public/brand");
const PHOTOS_OUT = path.join(ROOT, "public/photos");
const MODEL = process.env.IMAGE_MODEL || "gpt-image-2";
const QUALITY = process.env.IMAGE_QUALITY || "medium";
const { QUADRANTS } = await createJiti(import.meta.url).import("../lib/game.ts");
const { color: CREAM, ink: INK } = QUADRANTS.center;
const QUADRANT_COLORS = [QUADRANTS.tl.color, QUADRANTS.tr.color, QUADRANTS.bl.color, QUADRANTS.br.color];

// One shared style so every image looks like it came from the same book.
const STYLE = [
  "Editorial illustration. Bold black ink shapes and confident linework on a pure white background.",
  "High contrast, strong silhouettes, some cross-hatching for shadow, no grey wash, no gradients, no color.",
  "One clear focal subject, simple symbolic composition, generous empty white space around it.",
  "People are small, faceless and anonymous with no facial features. Calm, slightly surreal mood.",
  "Absolutely no text, letters, numbers, logos, or watermarks anywhere in the image.",
].join(" ");

const ITEMS = [
  // Brand and landing
  { id: "logo", kind: "brand", size: "1024x1024", scene: "A minimal icon: a single railway track seen from above that splits into a fork shaped like the letter Y, inside a thick circle. A small lever with a round knob stands at the fork. Flat, centered, bold, readable at small sizes." },
  { id: "hero-trolley", kind: "illo", size: "1536x1024", scene: "A small old-fashioned tram rolling toward a fork in the railway track. A tall lever stands beside the fork. Five tiny faceless figures stand on one branch, one figure stands alone on the other branch. High three-quarter view, lots of sky." },

  // The 12 questions (ids match lib/questions.ts)
  { id: "trolley", kind: "illo", size: "1024x1024", scene: "A tram rolling toward a fork in the railway track, a lever beside the fork, five tiny faceless figures on one branch and one figure on the other. High three-quarter view." },
  { id: "news-ceo-affair", kind: "illo", size: "1024x1024", scene: "A faceless silhouetted executive in a leather jacket standing alone on an empty keynote stage under one spotlight. A giant microchip glows behind him. An empty office chair lies tipped over beside him." },
  { id: "news-sg-scam-mule", kind: "illo", size: "1024x1024", scene: "A courtroom railway switch: a young faceless person in a hoodie stands at a fork in a track, one branch leading to a prison gate, the other to an open door. A bank card lies on the ground. A small elderly figure holds an empty open purse in the background." },
  { id: "news-sg-lorries", kind: "illo", size: "1024x1024", scene: "Side view of a small flatbed lorry on a highway. A row of faceless workers in hard hats sit on the open back deck, wind lines streaming past. Tall public housing blocks on the horizon." },
  { id: "sg-jaywalk-2am", kind: "illo", size: "1024x1024", scene: "A wide, completely empty road at night under street lamps. A pedestrian signal shows the standing figure. One lone faceless person waits at the kerb. A crescent moon. Nobody else anywhere." },
  { id: "sg-mrt-gantry-toddler", kind: "illo", size: "1024x1024", scene: "A metro station fare gate seen from the side. A faceless father inside the barrier lifts a toddler over the closed gate toward a faceless grandmother waiting on the other side with open arms." },
  { id: "sg-hire-local-vs-foreigner", kind: "illo", size: "1024x1024", scene: "Thumbnail for a hiring dilemma: one job offer, two applicants. A close, straight-on still life of two large upright tabbed personnel folders, side by side; a single sealed envelope rests exactly between their lower edges. Each folder has the same small featureless bust-shaped ID tab. The whole front cover of the left folder carries one bold location pin with a house cut out of its center. The whole front cover of the right folder carries one unmistakable round globe with two meridians and an equator, and a small award ribbon clipped to that folder's outer corner. Make the home pin and globe huge with thick simple outlines; they must read as two different choices even when the image is the size of a postage stamp. Crop close, plain white ground, no desks or chairs, no faces, flags, typography, form lines or scenery." },
  { id: "sg-bonus-parents-vs-strangers", kind: "illo", size: "1024x1024", scene: "A short seesaw seen straight from the side, drawn as one freestanding object with all its ends entirely visible in a white margin. At the left end sits a miniature apartment window framing a pair of elderly people with completely featureless heads. At the right end sits an equally large miniature medical clinic with a bold medical cross and three tiny figures queuing at its door. At the triangular pivot sits a cash envelope with a blank banknote protruding. Both destinations must be equally easy to recognize in a thumbnail." },
  { id: "ai-deceptive-launch", kind: "illo", size: "1024x1024", scene: "An extreme close-up of one articulated robot hand secretly making the fingers-crossed gesture behind its back while passing a test. The hand and wrist fill two thirds of the square. Show exactly two long mechanical fingers extended and clearly crossing into a bold X, open white space between their tips; thumb holds the other fingers folded against the palm. Expose the round knuckle hinges and metal plates. At the far left edge show only a sliver of the robot's back where it conceals its hand. In the distance on the opposite side, a small faceless tester studies a clipboard with one large check mark, unaware of the gesture. Make the crossed fingers instantly recognizable in silhouette at thumbnail size; spare white background. No second hand near the gesture, no robot face, text or elaborate machinery." },
  { id: "ai-military-redline", kind: "illo", size: "1024x1024", scene: "A small laptop on a plain desk, with the giant looming shadow of a military drone falling across it. A contract and a pen lie next to the laptop." },
  { id: "ai-pause", kind: "illo", size: "1024x1024", scene: "A giant hand pressing a large round pause button on top of a glowing brain made of network nodes. On one side an empty hospital bed waiting, on the other side an empty crib." },
  { id: "ai-welfare-shutdown", kind: "illo", size: "1024x1024", scene: "An old desktop computer alone in a dark empty office, a small speech bubble with only a heart symbol floating above it. A faceless hand holds a power plug half pulled out of the wall." },
];

const exists = (p) => fs.access(p).then(() => true, () => false);

async function generate(item) {
  const rawPath = path.join(RAW, `${item.id}.png`);
  if (await exists(rawPath)) return rawPath;
  const { default: OpenAI } = await import("openai");
  const client = new OpenAI();
  const res = await client.images.generate({
    model: MODEL,
    prompt: `${STYLE}\n\nScene: ${item.scene}`,
    size: item.size,
    quality: QUALITY,
    n: 1,
  });
  const b64 = res.data?.[0]?.b64_json;
  if (!b64) throw new Error("no image returned");
  await fs.writeFile(rawPath, Buffer.from(b64, "base64"));
  return rawPath;
}

// Floyd-Steinberg to 1 bit at low resolution, then a nearest-neighbour upscale for chunky crisp dots.
// Dark pixels become opaque ink, light pixels become transparent.
async function dither(input, output, { width, upscale = 1, paperWhite = 255 }) {
  const { data, info } = await sharp(input)
    .flatten({ background: "#ffffff" })
    .resize({ width })
    .grayscale()
    .normalise()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  // Discard near-white paper grain before it can diffuse into isolated ink dots.
  const lum = Float32Array.from(data, value => value >= paperWhite ? 255 : value);
  const rgba = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const ink = lum[i] < 128;
      const err = lum[i] - (ink ? 0 : 255);
      if (ink) rgba[i * 4 + 3] = 255;
      if (x + 1 < w) lum[i + 1] += (err * 7) / 16;
      if (y + 1 < h) {
        if (x > 0) lum[i + w - 1] += (err * 3) / 16;
        lum[i + w] += (err * 5) / 16;
        if (x + 1 < w) lum[i + w + 1] += (err * 1) / 16;
      }
    }
  }
  await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
    .resize({ width: w * upscale, kernel: "nearest" })
    .png({ compressionLevel: 9 })
    .toFile(output);
}

// Flatten a transparent ink PNG onto a solid color (for the review contact sheet).
async function onColor(inkPng, color, size) {
  const layer = await sharp(inkPng)
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 }, kernel: "nearest" })
    .toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: color } }).composite([{ input: layer }]).png();
}

async function compose() {
  // Icons from the dithered logo
  const logo = path.join(BRAND, "logo-mark.png");
  if (await exists(logo)) {
    const inkBuf = await sharp(logo).toBuffer();
    const layer = async (size) => sharp(inkBuf).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 }, kernel: "nearest" }).toBuffer();
    await sharp({ create: { width: 512, height: 512, channels: 4, background: CREAM } }).composite([{ input: await layer(440) }]).png().toFile(path.join(BRAND, "icon-512.png"));
    await sharp({ create: { width: 180, height: 180, channels: 4, background: CREAM } }).composite([{ input: await layer(156) }]).png().toFile(path.join(BRAND, "apple-icon.png"));
  }

  // OG card: four quadrant color bands on the left, dithered trolley, serif wordmark
  const hero = path.join(ILLO, "hero-trolley.png");
  if (await exists(hero)) {
    const W = 1200, H = 630;
    const heroBuf = await sharp(hero).resize(640, 427, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 }, kernel: "nearest" }).toBuffer();
    const bands = QUADRANT_COLORS.map((c, i) => `<rect x="0" y="${i * (H / 4)}" width="24" height="${H / 4}" fill="${c}"/>`).join("");
    const text = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${bands}
      <text x="72" y="250" font-family="Georgia, 'Times New Roman', serif" font-size="88" fill="${INK}">Moral</text>
      <text x="72" y="350" font-family="Georgia, 'Times New Roman', serif" font-size="88" fill="${INK}">Twin</text>
      <text x="76" y="430" font-family="Helvetica, Arial, sans-serif" font-size="28" fill="${INK}">Meet your moral twin in this room.</text></svg>`);
    await sharp({ create: { width: W, height: H, channels: 4, background: CREAM } })
      .composite([{ input: heroBuf, left: 540, top: 101 }, { input: text, left: 0, top: 0 }])
      .png()
      .toFile(path.join(BRAND, "og.png"));
  }

  // Contact sheet for review: every illustration on a rotating quadrant color
  const files = (await fs.readdir(ILLO)).filter((f) => f.endsWith(".png")).sort();
  const cell = 240, cols = 4, rows = Math.ceil(files.length / cols);
  const tiles = await Promise.all(
    files.map(async (f, i) => ({
      input: await (await onColor(path.join(ILLO, f), QUADRANT_COLORS[i % 4], cell)).toBuffer(),
      left: (i % cols) * cell,
      top: Math.floor(i / cols) * cell,
    }))
  );
  if (tiles.length) {
    await sharp({ create: { width: cols * cell, height: rows * cell, channels: 4, background: CREAM } })
      .composite(tiles)
      .png()
      .toFile(path.join(ROOT, "assets/contact-sheet.png"));
  }
}

async function main() {
  const processOnly = process.argv.includes("--process-only");
  const onlyIdx = process.argv.indexOf("--only");
  const only = onlyIdx > -1 ? new Set(process.argv[onlyIdx + 1].split(",")) : null;
  const items = only ? ITEMS.filter((i) => only.has(i.id)) : ITEMS;
  for (const d of [RAW, PHOTOS_IN, ILLO, BRAND, PHOTOS_OUT]) await fs.mkdir(d, { recursive: true });
  if (!processOnly && !process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY missing (run with --env-file=.env)");

  const queue = [...items];
  const failed = [];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (queue.length) {
        const item = queue.shift();
        try {
          const raw = processOnly ? path.join(RAW, `${item.id}.png`) : await generate(item);
          if (!(await exists(raw))) throw new Error("raw image missing");
          const out = item.kind === "brand" ? path.join(BRAND, "logo-mark.png") : path.join(ILLO, `${item.id}.png`);
          // Preserve fine linework at the quiz's largest size (256 CSS pixels at 3x).
          const size = item.kind === "brand" ? { width: 320, upscale: 3 }
            : item.id === "hero-trolley" ? { width: 480, upscale: 2 } : { width: 768, paperWhite: 248 };
          await dither(raw, out, size);
          console.log(`ok    ${item.id}`);
        } catch (e) {
          failed.push(item.id);
          console.error(`fail  ${item.id}: ${e.message}`);
        }
      }
    })
  );

  // Owner-supplied photos (for example assets/photos/jensen.jpg): dither only, never generated or downloaded.
  for (const f of (await fs.readdir(PHOTOS_IN)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) {
    const name = f.replace(/\.[^.]+$/, "");
    await dither(path.join(PHOTOS_IN, f), path.join(PHOTOS_OUT, `${name}.png`), { width: 360, upscale: 2 });
    console.log(`photo ${name}`);
  }

  await compose();
  console.log("\nReview assets/contact-sheet.png and public/brand/og.png.");
  if (failed.length) {
    console.error(`${failed.length} failed: ${failed.join(", ")}. Re-run to retry (finished ones are skipped).`);
    process.exitCode = 1;
  }
}

main();
