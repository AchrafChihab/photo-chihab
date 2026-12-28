import OpenAI from "openai";
import fs from "fs";
import path from "path";
import https from "https";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface GenerateImageOptions {
  prompt: string;
  filename: string;
  outputDir: string;
  size?: "1024x1024" | "1792x1024" | "1024x1792";
  quality?: "standard" | "hd";
}

async function downloadImage(url: string, filepath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    https.get(url, (response) => {
      response.pipe(file);
      file.on("finish", () => {
        file.close();
        resolve();
      });
    }).on("error", (err) => {
      fs.unlink(filepath, () => {});
      reject(err);
    });
  });
}

export async function generateImage({
  prompt,
  filename,
  outputDir,
  size = "1792x1024",
  quality = "hd",
}: GenerateImageOptions): Promise<{ success: boolean; path?: string; error?: string }> {
  try {
    console.log(`\n🎨 Generating: ${filename}`);
    console.log(`   Prompt: ${prompt.substring(0, 80)}...`);

    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: `Professional photography, high quality, editorial style. ${prompt}. Shot with professional camera, beautiful lighting, sharp focus, magazine quality.`,
      n: 1,
      size,
      quality,
      style: "natural",
    });

    const imageUrl = response.data?.[0]?.url;
    if (!imageUrl) throw new Error("No image URL returned");

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const filepath = path.join(outputDir, filename);
    await downloadImage(imageUrl, filepath);

    console.log(`   ✅ Saved: ${filepath}`);
    return { success: true, path: filepath };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`   ❌ Failed: ${message}`);
    return { success: false, error: message };
  }
}
