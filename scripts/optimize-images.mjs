// Runs after `next build`: writes the WebP files that src/lib/image-loader.ts points to.
import { mkdir, readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";

const OUT = "out";
const { images } = JSON.parse(await readFile(".next/required-server-files.json", "utf8")).config;
const widths = [...images.imageSizes, ...images.deviceSizes];

const photos = (await readdir("public/images", { recursive: true })).filter((f) => /\.jpe?g$/.test(f));
if (!photos.length) throw new Error("No photo found in public/images");

await Promise.all(
  photos.map(async (photo) => {
    const source = sharp(join("public/images", photo)).rotate();
    for (const width of widths) {
      const file = join(OUT, "_img/images", photo.replace(/\.\w+$/, `-${width}.webp`));
      await mkdir(dirname(file), { recursive: true });
      await source.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 75 }).toFile(file);
    }
  }),
);
console.log(`${photos.length} photos x ${widths.length} widths written to ${OUT}/_img`);
