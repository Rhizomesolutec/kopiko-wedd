import fs from "fs";
import path from "path";
import sharp from "sharp";

const publicDir = path.resolve(process.cwd(), "public");
const targets = [
  path.join(publicDir, "showcase"),
  path.join(publicDir, "uploads")
];

const imageExtensions = new Set([".jpg", ".jpeg", ".png"]);

async function getFiles(dir) {
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await getFiles(fullPath)));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

async function convertAll() {
  let totalOriginalBytes = 0;
  let totalWebpBytes = 0;
  let count = 0;

  for (const targetDir of targets) {
    if (!fs.existsSync(targetDir)) continue;
    const files = await getFiles(targetDir);

    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      if (!imageExtensions.has(ext)) continue;

      const baseName = path.basename(file, path.extname(file));
      const dirName = path.dirname(file);
      const webpPath = path.join(dirName, `${baseName}.webp`);

      const origStats = await fs.promises.stat(file);
      totalOriginalBytes += origStats.size;

      try {
        console.log(`Converting: ${path.relative(publicDir, file)} (${(origStats.size / (1024 * 1024)).toFixed(2)} MB)...`);
        
        const isSmallLogo = file.toLowerCase().includes("logo") && origStats.size < 50000;

        let pipeline = sharp(file).rotate();
        
        if (isSmallLogo) {
          await pipeline
            .webp({ quality: 90, lossless: true })
            .toFile(webpPath);
        } else {
          await pipeline
            .resize({
              width: 1920,
              height: 1920,
              fit: "inside",
              withoutEnlargement: true
            })
            .webp({ quality: 82, effort: 4 })
            .toFile(webpPath);
        }

        const webpStats = await fs.promises.stat(webpPath);
        totalWebpBytes += webpStats.size;
        count++;

        console.log(`  -> Saved: ${path.relative(publicDir, webpPath)} (${(webpStats.size / 1024).toFixed(1)} KB) [${((1 - webpStats.size / origStats.size) * 100).toFixed(1)}% reduction]`);
      } catch (err) {
        console.error(`Error converting ${file}:`, err);
      }
    }
  }

  console.log("\n==========================================");
  console.log(`Conversion Complete! Converted ${count} images.`);
  console.log(`Original total size: ${(totalOriginalBytes / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`WebP total size: ${(totalWebpBytes / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`Total space saved: ${((1 - totalWebpBytes / totalOriginalBytes) * 100).toFixed(1)}%`);
  console.log("==========================================\n");
}

convertAll();
