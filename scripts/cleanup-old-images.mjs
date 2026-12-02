import fs from "fs";
import path from "path";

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

async function cleanup() {
  let deletedCount = 0;
  let freedBytes = 0;

  for (const targetDir of targets) {
    if (!fs.existsSync(targetDir)) continue;
    const files = await getFiles(targetDir);

    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      if (!imageExtensions.has(ext)) continue;

      const baseName = path.basename(file, path.extname(file));
      const dirName = path.dirname(file);
      const webpPath = path.join(dirName, `${baseName}.webp`);

      // Verify that the webp version exists and is valid before deleting original
      if (fs.existsSync(webpPath)) {
        const webpStats = await fs.promises.stat(webpPath);
        if (webpStats.size > 0) {
          const origStats = await fs.promises.stat(file);
          freedBytes += origStats.size;
          await fs.promises.unlink(file);
          deletedCount++;
          console.log(`Deleted: ${path.relative(publicDir, file)} (${(origStats.size / (1024 * 1024)).toFixed(2)} MB freed)`);
        } else {
          console.warn(`Skipping deletion: ${webpPath} is empty`);
        }
      } else {
        console.warn(`Skipping deletion: No webp counterpart found for ${file}`);
      }
    }
  }

  console.log("\n==========================================");
  console.log(`Cleanup Complete!`);
  console.log(`Total non-webp image files deleted: ${deletedCount}`);
  console.log(`Total disk space freed: ${(freedBytes / (1024 * 1024)).toFixed(2)} MB`);
  console.log("==========================================\n");
}

cleanup();
