import { createHash } from "node:crypto";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

const filesToCopy = [
  "index.html",
  "app.css",
  "manifest.json",
  "sw.js",
  "og.png",
  "robots.txt",
];
const directoriesToCopy = ["js", "animations", "icons", "vendor"];

async function copyFile(relativePath) {
  const src = path.join(rootDir, relativePath);
  const dest = path.join(distDir, relativePath);
  await mkdir(path.dirname(dest), { recursive: true });
  await cp(src, dest, { recursive: false });
}

async function copyDirectory(relativePath) {
  const src = path.join(rootDir, relativePath);
  const dest = path.join(distDir, relativePath);
  await cp(src, dest, { recursive: true });
}

async function collectFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(full)));
    } else {
      files.push(full);
    }
  }
  return files;
}

// Hash determinístico do conteúdo de tudo que foi parar em dist/, exceto o
// próprio sw.js (que ainda contém o placeholder nesse momento). Usado para
// versionar o cache do Service Worker a cada build, sem precisar de Vite.
async function hashDistContents() {
  const files = (await collectFiles(distDir))
    .filter((f) => path.relative(distDir, f) !== "sw.js")
    .sort();
  const hash = createHash("sha256");
  for (const file of files) {
    hash.update(path.relative(distDir, file));
    hash.update(await readFile(file));
  }
  return hash.digest("hex").slice(0, 10);
}

async function stampServiceWorker() {
  const swPath = path.join(distDir, "sw.js");
  const buildHash = await hashDistContents();
  const contents = await readFile(swPath, "utf8");
  await writeFile(swPath, contents.replaceAll("__BUILD_HASH__", buildHash));
  return buildHash;
}

async function main() {
  await rm(distDir, { recursive: true, force: true });
  await mkdir(distDir, { recursive: true });

  for (const relativePath of filesToCopy) {
    await copyFile(relativePath);
  }

  for (const relativePath of directoriesToCopy) {
    await copyDirectory(relativePath);
  }

  await mkdir(path.join(distDir, "data"), { recursive: true });
  await copyFile(path.join("data", "dicionario.json"));

  const buildHash = await stampServiceWorker();
  console.log(`Service Worker versionado: gliffo-cache-${buildHash}`);

  console.log("dist pronto em", distDir);
}

try {
  await main();
} catch (error) {
  console.error("Falha ao gerar dist:", error);
  process.exitCode = 1;
}
