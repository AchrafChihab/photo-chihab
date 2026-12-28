/**
 * PhotosMariage — Image Generation Script (ESM)
 *
 * USAGE:
 *   1. Add your OpenAI API key to .env.local:
 *      OPENAI_API_KEY=sk-proj-...
 *
 *   2. Run:
 *      node scripts/generate-images.mjs
 *
 *   Images will be saved to public/images/
 *   Already-generated images are skipped automatically.
 */

import { readFileSync, existsSync, mkdirSync, createWriteStream, unlinkSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import https from "https";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, "..");

// Load .env.local
function loadEnv() {
  const envPath = join(ROOT, ".env.local");
  if (!existsSync(envPath)) return;
  const lines = readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx < 0) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}
loadEnv();

// Dynamic import of openai (ESM)
const { default: OpenAI } = await import("openai");
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const BASE_DIR = join(ROOT, "public");

const IMAGES = [
  // HERO
  { filename: "hero-main.jpg", dir: "images/hero", size: "1792x1024", quality: "hd",
    description: "Main hero — Moroccan wedding couple",
    prompt: "Stunning Moroccan wedding couple walking hand in hand, bride in elegant white French lace gown, groom in tailored dark suit, sunset golden hour light, Casablanca rooftop garden with Atlantic Ocean view in background, bokeh background, romantic photojournalistic style, warm soft light, ultra-sharp, magazine editorial quality" },
  { filename: "hero-portrait.jpg", dir: "images/hero", size: "1792x1024", quality: "hd",
    description: "Hero — Moroccan family portrait outdoor",
    prompt: "Beautiful Moroccan family portrait, mother father and two children, natural outdoor light, park in Casablanca, warm smiles, natural candid moment, lifestyle photography, soft bokeh background, clean editorial style, warm golden tones" },
  { filename: "hero-commercial.jpg", dir: "images/hero", size: "1792x1024", quality: "hd",
    description: "Hero — Commercial product flat lay",
    prompt: "Elegant luxury product flat lay photography, Moroccan argan oil beauty products on white marble surface, minimalist styling, professional studio lighting, soft shadows, commercial photography, clean white background, top-down view" },
  { filename: "hero-event.jpg", dir: "images/hero", size: "1792x1024", quality: "hd",
    description: "Hero — Corporate event Casablanca",
    prompt: "Professional corporate event photography, elegant gala dinner in grand Casablanca hotel ballroom, round tables with white linens, warm ambient lighting, guests in formal attire, wide shot, documentary photojournalism style" },

  // SERVICES
  { filename: "service-mariage.jpg", dir: "images/services", size: "1024x1024", quality: "hd",
    description: "Service card — Wedding",
    prompt: "Intimate Moroccan wedding ceremony moment, bride and groom exchanging vows, tears of joy, sunlit traditional riad courtyard in Casablanca, white flowers, elegant decor, emotional photojournalistic capture, ultra sharp focus on faces" },
  { filename: "service-portrait.jpg", dir: "images/services", size: "1024x1024", quality: "hd",
    description: "Service card — Portrait",
    prompt: "Beautiful Moroccan woman professional portrait, natural window light, minimal background, authentic expression, soft skin tones, professional beauty photography, editorial style" },
  { filename: "service-commercial.jpg", dir: "images/services", size: "1024x1024", quality: "hd",
    description: "Service card — Commercial",
    prompt: "Professional Moroccan business team corporate photo, diverse group of professionals in modern Casablanca office, natural light, clean background, business portraits, editorial corporate photography" },
  { filename: "service-evenements.jpg", dir: "images/services", size: "1024x1024", quality: "hd",
    description: "Service card — Events",
    prompt: "Elegant birthday celebration event photography, decorative table setting with flowers and candles, warm bokeh lights, Moroccan-inspired decor, documentary candid style, event photography" },

  // PORTFOLIO
  { filename: "gallery-01.jpg", dir: "images/portfolio", size: "1024x1024", quality: "hd",
    description: "Portfolio — First dance",
    prompt: "Magical first dance wedding photo, Moroccan couple dancing, warm fairy lights in background, ballroom bokeh, emotional moment, artistic blur motion, cinematic wedding photography" },
  { filename: "gallery-02.jpg", dir: "images/portfolio", size: "1024x1792", quality: "hd",
    description: "Portfolio — Bride getting ready",
    prompt: "Elegant Moroccan bride getting ready, applying lipstick in mirror, white dress, natural window light, intricate gold jewelry, candid bridal photography, soft and dreamy" },
  { filename: "gallery-03.jpg", dir: "images/portfolio", size: "1792x1024", quality: "hd",
    description: "Portfolio — Family beach portrait",
    prompt: "Happy Moroccan family on Ain Diab beach Casablanca, sunset, barefoot on sand, casual linen outfits, golden hour, natural candid laughter, lifestyle family photography" },
  { filename: "gallery-04.jpg", dir: "images/portfolio", size: "1024x1024", quality: "hd",
    description: "Portfolio — Engagement session riad",
    prompt: "Romantic engagement session in traditional Moroccan riad, couple close together, zellige tiles background, warm morning light through courtyard, intimate editorial photography" },
  { filename: "gallery-05.jpg", dir: "images/portfolio", size: "1024x1024", quality: "hd",
    description: "Portfolio — Product cosmetics",
    prompt: "High-end product photography, luxury Moroccan beauty cosmetics collection, rose water and argan serums, dark marble background, dramatic side lighting, shadows, commercial advertising" },
  { filename: "gallery-06.jpg", dir: "images/portfolio", size: "1792x1024", quality: "hd",
    description: "Portfolio — Corporate event",
    prompt: "Dynamic corporate conference photography, speaker on stage at Casablanca business summit, engaged audience, clean lines, professional event documentation, wide angle" },
  { filename: "gallery-07.jpg", dir: "images/portfolio", size: "1024x1024", quality: "hd",
    description: "Portfolio — Bouquet detail",
    prompt: "Macro detail wedding bouquet photography, white roses and eucalyptus, bride's hands holding flowers, soft bokeh background, elegant bridal details, fine art photography" },
  { filename: "gallery-08.jpg", dir: "images/portfolio", size: "1024x1024", quality: "hd",
    description: "Portfolio — Children family candid",
    prompt: "Joyful children portrait in park, Moroccan kids laughing and playing, golden hour backlight, candid natural moment, family lifestyle photography, warm colors" },
  { filename: "gallery-09.jpg", dir: "images/portfolio", size: "1024x1792", quality: "hd",
    description: "Portfolio — Couple night event",
    prompt: "Elegant couple at formal Moroccan gala event, chandeliers in background, formal evening wear, candid emotional connection, low light event photography, cinema style" },

  // TEAM
  { filename: "photographer-main.jpg", dir: "images/team", size: "1024x1024", quality: "hd",
    description: "Main photographer portrait",
    prompt: "Professional Moroccan male photographer in his late 30s, holding a Canon DSLR camera, natural studio light, warm smile, wearing casual dark shirt, professional headshot style, clean light background, confident and approachable" },
  { filename: "studio-behind-scenes.jpg", dir: "images/team", size: "1792x1024", quality: "hd",
    description: "Behind the scenes in studio",
    prompt: "Behind the scenes in professional photography studio, photographer adjusting softbox lights, camera on tripod, modern clean studio space, warm working atmosphere, editorial documentary" },

  // OG
  { filename: "og-default.jpg", dir: "images", size: "1792x1024", quality: "standard",
    description: "OG default social sharing image",
    prompt: "Elegant minimal photography portfolio social media preview, wedding photography, Moroccan couple silhouette at golden sunset over Casablanca skyline, professional photography studio branding, clean typography space on left" },
];

async function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    const file = createWriteStream(filepath);
    https.get(url, (response) => {
      response.pipe(file);
      file.on("finish", () => { file.close(); resolve(); });
    }).on("error", (err) => {
      try { unlinkSync(filepath); } catch {}
      reject(err);
    });
  });
}

async function generate(spec) {
  const outputDir = join(BASE_DIR, spec.dir);
  const outputPath = join(outputDir, spec.filename);

  if (existsSync(outputPath)) {
    console.log(`⏭️  Skip (exists): ${spec.dir}/${spec.filename}`);
    return true;
  }

  console.log(`\n${"─".repeat(55)}`);
  console.log(`🎨  ${spec.description}`);
  console.log(`📁  ${spec.dir}/${spec.filename} [${spec.size}]`);

  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: `Professional photography image for a Moroccan photography studio website. ${spec.prompt}. Ultra high quality, sharp focus, beautiful lighting, award-winning photography, clean composition.`,
      n: 1,
      size: spec.size,
      quality: spec.quality,
      style: "natural",
    });

    const imageUrl = response.data?.[0]?.url;
    if (!imageUrl) throw new Error("No URL returned");

    if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
    await downloadImage(imageUrl, outputPath);
    console.log(`✅  Saved successfully`);
    return true;
  } catch (err) {
    console.error(`❌  Failed: ${err.message}`);
    return false;
  }
}

async function main() {
  console.log("🚀  PhotosMariage — Image Generation");
  console.log(`📊  Images to generate: ${IMAGES.length}`);

  if (!process.env.OPENAI_API_KEY) {
    console.error("❌  OPENAI_API_KEY missing in .env.local");
    process.exit(1);
  }
  console.log(`🔑  API key: ✓ Found\n`);

  const results = [];
  for (const spec of IMAGES) {
    const ok = await generate(spec);
    results.push({ name: `${spec.dir}/${spec.filename}`, ok });
    if (IMAGES.indexOf(spec) < IMAGES.length - 1) {
      await new Promise(r => setTimeout(r, 1500));
    }
  }

  const ok = results.filter(r => r.ok).length;
  const failed = results.filter(r => !r.ok);
  console.log(`\n${"═".repeat(55)}`);
  console.log(`✅  Success: ${ok}/${results.length}`);
  if (failed.length) {
    console.log(`❌  Failed:`);
    failed.forEach(f => console.log(`    - ${f.name}`));
  }
  console.log(`\n🎉  Done! Check public/images/`);
}

main().catch(console.error);
