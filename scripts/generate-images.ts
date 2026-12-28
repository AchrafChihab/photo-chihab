/**
 * Image Generation Script — PhotosMariage
 * Run: npx ts-node scripts/generate-images.ts
 * Requires: OPENAI_API_KEY in .env.local
 */

import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import OpenAI from "openai";
import fs from "fs";
import path from "path";
import https from "https";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const BASE_DIR = path.join(process.cwd(), "public");

interface ImageSpec {
  filename: string;
  dir: string;
  prompt: string;
  size: "1024x1024" | "1792x1024" | "1024x1792";
  quality: "standard" | "hd";
  description: string;
}

const IMAGES: ImageSpec[] = [
  // ── HERO ──────────────────────────────────────────────────────────────────
  {
    filename: "hero-main.jpg",
    dir: "images/hero",
    description: "Main hero — Moroccan wedding couple, golden hour",
    prompt:
      "Stunning Moroccan wedding couple walking hand in hand, bride in elegant white French lace gown, groom in tailored dark suit, sunset golden hour light, Casablanca rooftop garden with Atlantic Ocean view in background, bokeh background, romantic photojournalistic style, warm soft light, ultra-sharp, magazine editorial quality",
    size: "1792x1024",
    quality: "hd",
  },
  {
    filename: "hero-portrait.jpg",
    dir: "images/hero",
    description: "Hero — Moroccan family portrait outdoor",
    prompt:
      "Beautiful Moroccan family portrait, mother father and two children, natural outdoor light, park in Casablanca, warm smiles, natural candid moment, lifestyle photography, soft bokeh background, clean editorial style, warm golden tones",
    size: "1792x1024",
    quality: "hd",
  },
  {
    filename: "hero-commercial.jpg",
    dir: "images/hero",
    description: "Hero — Commercial product flat lay",
    prompt:
      "Elegant luxury product flat lay photography, Moroccan argan oil beauty products on white marble surface, minimalist styling, professional studio lighting, soft shadows, commercial photography, clean white background, top-down view",
    size: "1792x1024",
    quality: "hd",
  },
  {
    filename: "hero-event.jpg",
    dir: "images/hero",
    description: "Hero — Corporate event Casablanca",
    prompt:
      "Professional corporate event photography, elegant gala dinner in grand Casablanca hotel ballroom, round tables with white linens, warm ambient lighting, guests in formal attire, wide shot, documentary photojournalism style",
    size: "1792x1024",
    quality: "hd",
  },

  // ── SERVICES ──────────────────────────────────────────────────────────────
  {
    filename: "service-mariage.jpg",
    dir: "images/services",
    description: "Service card — Wedding",
    prompt:
      "Intimate Moroccan wedding ceremony moment, bride and groom exchanging vows, tears of joy, sunlit traditional riad courtyard in Casablanca, white flowers, elegant decor, emotional photojournalistic capture, ultra sharp focus on faces",
    size: "1024x1024",
    quality: "hd",
  },
  {
    filename: "service-portrait.jpg",
    dir: "images/services",
    description: "Service card — Portrait",
    prompt:
      "Beautiful Moroccan woman professional portrait, natural window light, minimal background, authentic expression, soft skin tones, professional beauty photography, editorial style, Canon 85mm bokeh",
    size: "1024x1024",
    quality: "hd",
  },
  {
    filename: "service-commercial.jpg",
    dir: "images/services",
    description: "Service card — Commercial",
    prompt:
      "Professional Moroccan business team corporate photo, diverse group of professionals in modern Casablanca office, natural light, clean background, business portraits, editorial corporate photography",
    size: "1024x1024",
    quality: "hd",
  },
  {
    filename: "service-evenements.jpg",
    dir: "images/services",
    description: "Service card — Events",
    prompt:
      "Elegant birthday celebration event photography, decorative table setting with flowers and candles, warm bokeh lights, Moroccan-inspired decor, documentary candid style, event photography",
    size: "1024x1024",
    quality: "hd",
  },

  // ── PORTFOLIO GALLERY ─────────────────────────────────────────────────────
  {
    filename: "gallery-01.jpg",
    dir: "images/portfolio",
    description: "Portfolio — First dance",
    prompt:
      "Magical first dance wedding photo, Moroccan couple dancing, warm fairy lights in background, ballroom bokeh, emotional moment, artistic blur motion, cinematic wedding photography",
    size: "1024x1024",
    quality: "hd",
  },
  {
    filename: "gallery-02.jpg",
    dir: "images/portfolio",
    description: "Portfolio — Bride getting ready",
    prompt:
      "Elegant Moroccan bride getting ready, applying lipstick in mirror, white dress, natural window light, intricate gold jewelry, candid bridal photography, soft and dreamy",
    size: "1024x1792",
    quality: "hd",
  },
  {
    filename: "gallery-03.jpg",
    dir: "images/portfolio",
    description: "Portfolio — Family beach portrait",
    prompt:
      "Happy Moroccan family on Ain Diab beach Casablanca, sunset, barefoot on sand, casual linen outfits, golden hour, natural candid laughter, lifestyle family photography",
    size: "1792x1024",
    quality: "hd",
  },
  {
    filename: "gallery-04.jpg",
    dir: "images/portfolio",
    description: "Portfolio — Engagement session riad",
    prompt:
      "Romantic engagement session in traditional Moroccan riad, couple close together, zellige tiles background, warm morning light through courtyard, intimate editorial photography",
    size: "1024x1024",
    quality: "hd",
  },
  {
    filename: "gallery-05.jpg",
    dir: "images/portfolio",
    description: "Portfolio — Product cosmetics",
    prompt:
      "High-end product photography, luxury Moroccan beauty cosmetics collection, rose water and argan serums, dark marble background, dramatic side lighting, shadows, commercial advertising",
    size: "1024x1024",
    quality: "hd",
  },
  {
    filename: "gallery-06.jpg",
    dir: "images/portfolio",
    description: "Portfolio — Corporate event crowd",
    prompt:
      "Dynamic corporate conference photography, speaker on stage at Casablanca business summit, engaged audience, clean lines, professional event documentation, wide angle",
    size: "1792x1024",
    quality: "hd",
  },
  {
    filename: "gallery-07.jpg",
    dir: "images/portfolio",
    description: "Portfolio — Bouquet detail",
    prompt:
      "Macro detail wedding bouquet photography, white roses and eucalyptus, bride's hands holding flowers, soft bokeh background, elegant bridal details, fine art photography",
    size: "1024x1024",
    quality: "hd",
  },
  {
    filename: "gallery-08.jpg",
    dir: "images/portfolio",
    description: "Portfolio — Children family candid",
    prompt:
      "Joyful children portrait in park, Moroccan kids laughing and playing, golden hour backlight, candid natural moment, family lifestyle photography, warm colors",
    size: "1024x1024",
    quality: "hd",
  },
  {
    filename: "gallery-09.jpg",
    dir: "images/portfolio",
    description: "Portfolio — Couple night event",
    prompt:
      "Elegant couple at formal Moroccan gala event, chandeliers in background, formal evening wear, candid emotional connection, low light event photography, cinema style",
    size: "1024x1792",
    quality: "hd",
  },

  // ── ABOUT / TEAM ──────────────────────────────────────────────────────────
  {
    filename: "photographer-main.jpg",
    dir: "images/team",
    description: "Main photographer portrait",
    prompt:
      "Professional Moroccan male photographer in his late 30s, holding a Canon DSLR camera, natural studio light, warm smile, wearing casual dark shirt, professional headshot style, clean light background, confident and approachable",
    size: "1024x1024",
    quality: "hd",
  },
  {
    filename: "studio-behind-scenes.jpg",
    dir: "images/team",
    description: "Behind the scenes in studio",
    prompt:
      "Behind the scenes in professional photography studio, photographer adjusting softbox lights, camera on tripod, modern clean studio space, warm working atmosphere, editorial documentary",
    size: "1792x1024",
    quality: "hd",
  },

  // ── OG / META ─────────────────────────────────────────────────────────────
  {
    filename: "og-default.jpg",
    dir: "images",
    description: "OG default sharing image",
    prompt:
      "PhotosMariage studio logo style social media image, elegant minimal design, wedding photography portfolio preview, Moroccan couple silhouette at sunset, Casablanca, professional photography, text space on left side",
    size: "1792x1024",
    quality: "standard",
  },
];

async function downloadImage(url: string, filepath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    https
      .get(url, (response) => {
        response.pipe(file);
        file.on("finish", () => {
          file.close();
          resolve();
        });
      })
      .on("error", (err) => {
        fs.unlink(filepath, () => {});
        reject(err);
      });
  });
}

async function generateAndReview(spec: ImageSpec): Promise<boolean> {
  const outputDir = path.join(BASE_DIR, spec.dir);
  const outputPath = path.join(outputDir, spec.filename);

  // Skip if already generated
  if (fs.existsSync(outputPath)) {
    console.log(`⏭️  Skip (exists): ${spec.filename}`);
    return true;
  }

  console.log(`\n${"─".repeat(60)}`);
  console.log(`🎨  Generating: ${spec.filename}`);
  console.log(`📝  ${spec.description}`);

  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: `Professional photography image. ${spec.prompt}. Ultra high quality, sharp focus, professional lighting, award-winning photography.`,
      n: 1,
      size: spec.size,
      quality: spec.quality,
      style: "natural",
    });

    const imageUrl = response.data?.[0]?.url;
    const revisedPrompt = response.data?.[0]?.revised_prompt;

    if (!imageUrl) throw new Error("No image URL returned");

    console.log(`✅  Image generated successfully`);
    if (revisedPrompt) {
      console.log(`📋  Revised prompt preview: ${revisedPrompt.substring(0, 100)}...`);
    }

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    await downloadImage(imageUrl, outputPath);
    console.log(`💾  Saved: public/${spec.dir}/${spec.filename}`);

    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`❌  Failed: ${message}`);
    return false;
  }
}

async function main() {
  console.log("🚀  PhotosMariage — Image Generation Script");
  console.log(`📊  Total images to generate: ${IMAGES.length}`);
  console.log(`🔑  API Key: ${process.env.OPENAI_API_KEY ? "✓ Found" : "✗ MISSING!"}\n`);

  if (!process.env.OPENAI_API_KEY) {
    console.error("ERROR: Set OPENAI_API_KEY in .env.local");
    process.exit(1);
  }

  const results: { filename: string; success: boolean }[] = [];

  // Process images one at a time (rate limiting + review)
  for (const spec of IMAGES) {
    const success = await generateAndReview(spec);
    results.push({ filename: spec.filename, success });

    // Small delay to respect rate limits
    if (IMAGES.indexOf(spec) < IMAGES.length - 1) {
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  // Summary
  console.log(`\n${"═".repeat(60)}`);
  console.log("📊  GENERATION SUMMARY");
  console.log(`${"═".repeat(60)}`);
  const succeeded = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success);
  console.log(`✅  Success: ${succeeded}/${results.length}`);
  if (failed.length > 0) {
    console.log(`❌  Failed:`);
    failed.forEach((f) => console.log(`    - ${f.filename}`));
  }
  console.log(`\n✨  Done! Images saved to public/images/`);
}

main().catch(console.error);
