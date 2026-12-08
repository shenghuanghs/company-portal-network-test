import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
const excluded = new Set([
  ".git",
  ".github",
  "dist",
  "node_modules",
  "scripts",
  ".DS_Store",
  ".gitignore",
  "README.md",
  "design-qa.md",
]);

async function copyDirectory(source, target) {
  await fs.mkdir(target, { recursive: true });

  for (const entry of await fs.readdir(source, { withFileTypes: true })) {
    if (excluded.has(entry.name)) continue;

    const sourcePath = path.join(source, entry.name);
    const targetPath = path.join(target, entry.name);

    if (entry.isDirectory()) {
      await copyDirectory(sourcePath, targetPath);
    } else if (entry.isFile()) {
      await fs.copyFile(sourcePath, targetPath);
    }
  }
}

async function listHtmlFiles(directory) {
  const result = [];

  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      result.push(...(await listHtmlFiles(entryPath)));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      result.push(entryPath);
    }
  }

  return result;
}

function assetReferencePattern(extension) {
  if (extension === "css") {
    return /(<link\b[^>]*\bhref=["'])([^"']+\.css)(?:\?[^"']*)?(["'])/gi;
  }

  return /(<script\b[^>]*\bsrc=["'])([^"']+\.js)(?:\?[^"']*)?(["'])/gi;
}

async function hashFile(filePath) {
  const content = await fs.readFile(filePath);
  return crypto.createHash("sha256").update(content).digest("hex").slice(0, 12);
}

async function fingerprintAssets(htmlPath, renameCache) {
  const htmlDirectory = path.dirname(htmlPath);
  let html = await fs.readFile(htmlPath, "utf8");

  for (const extension of ["css", "js"]) {
    const pattern = assetReferencePattern(extension);
    const matches = [...html.matchAll(pattern)];

    for (const match of matches) {
      const reference = match[2];
      if (/^(?:[a-z]+:)?\/\//i.test(reference) || reference.startsWith("/")) {
        continue;
      }

      const sourcePath = path.resolve(htmlDirectory, reference);
      const relativeToDist = path.relative(dist, sourcePath);
      if (relativeToDist.startsWith("..") || path.isAbsolute(relativeToDist)) continue;

      let hashedReference = renameCache.get(sourcePath);
      if (!hashedReference) {
        const digest = await hashFile(sourcePath);
        const extensionWithDot = path.extname(sourcePath);
        const outputPath = sourcePath.slice(0, -extensionWithDot.length) +
          `.${digest}${extensionWithDot}`;
        await fs.copyFile(sourcePath, outputPath);
        await fs.unlink(sourcePath);
        hashedReference = path.relative(htmlDirectory, outputPath).replaceAll(path.sep, "/");
        if (!hashedReference.startsWith(".")) hashedReference = `./${hashedReference}`;
        renameCache.set(sourcePath, hashedReference);
      }

      html = html.replace(match[0], `${match[1]}${hashedReference}${match[3]}`);
    }
  }

  await fs.writeFile(htmlPath, html, "utf8");
}

await fs.rm(dist, { recursive: true, force: true });
await copyDirectory(root, dist);

const renameCache = new Map();
for (const htmlPath of await listHtmlFiles(dist)) {
  await fingerprintAssets(htmlPath, renameCache);
}

console.log(`Built static Pages artifact in ${dist}`);
for (const [sourcePath, hashedReference] of renameCache.entries()) {
  console.log(`${path.relative(dist, sourcePath)} -> ${hashedReference}`);
}
