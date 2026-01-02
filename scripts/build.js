/**
 * Build script for Smart Job Application Assistant
 * Bundles TypeScript sources using esbuild
 */

const esbuild = require("esbuild");
const fs = require("fs");
const path = require("path");

// Clean dist directory
const distPath = path.join(__dirname, "..", "dist");
if (fs.existsSync(distPath)) {
  fs.rmSync(distPath, { recursive: true, force: true });
}
fs.mkdirSync(distPath, { recursive: true });

const isWatch = process.argv.includes("--watch");

/**
 * Build configuration
 */
const buildOptions = {
  bundle: true,
  minify: !isWatch,
  sourcemap: isWatch ? "inline" : false,
  target: ["chrome120"],
  logLevel: "info",
};

/**
 * Build background service worker (ESM format)
 */
async function buildBackground() {
  await esbuild.build({
    ...buildOptions,
    entryPoints: ["src/background/index.ts"],
    outfile: "dist/background.js",
    format: "esm",
    platform: "browser",
  });
  console.log("✅ Background service worker built");
}

/**
 * Build content script (IIFE format - required for content scripts)
 */
async function buildContent() {
  await esbuild.build({
    ...buildOptions,
    entryPoints: ["src/content/index.ts"],
    outfile: "dist/content.js",
    format: "iife",
    platform: "browser",
  });
  console.log("✅ Content script built");
}

/**
 * Build popup script (ESM format)
 */
async function buildPopup() {
  await esbuild.build({
    ...buildOptions,
    entryPoints: ["src/popup/index.ts"],
    outfile: "dist/popup.js",
    format: "esm",
    platform: "browser",
  });
  console.log("✅ Popup script built");
}

/**
 * Copy public assets to dist
 */
function copyPublicAssets() {
  const publicPath = path.join(__dirname, "..", "public");
  const rootPath = path.join(__dirname, "..");
  const srcPath = path.join(__dirname, "..", "src");
  const popupPath = path.join(srcPath, "popup");

  // Copy manifest.json from root
  fs.copyFileSync(path.join(rootPath, "manifest.json"), path.join(distPath, "manifest.json"));

  // Copy popup.html
  fs.copyFileSync(path.join(popupPath, "popup.html"), path.join(distPath, "popup.html"));

  // Copy popup.css
  fs.copyFileSync(path.join(popupPath, "popup.css"), path.join(distPath, "popup.css"));

  // Copy icons directory
  const iconsSourcePath = path.join(publicPath, "icons");
  const iconsDestPath = path.join(distPath, "icons");

  if (fs.existsSync(iconsSourcePath)) {
    fs.mkdirSync(iconsDestPath, { recursive: true });
    const iconFiles = fs.readdirSync(iconsSourcePath);

    iconFiles.forEach((file) => {
      fs.copyFileSync(path.join(iconsSourcePath, file), path.join(iconsDestPath, file));
    });
  }

  console.log("✅ Public assets copied");
}

/**
 * Main build function
 */
async function build() {
  try {
    console.log("🔨 Building Smart Job Application Assistant...\n");

    await Promise.all([buildBackground(), buildContent(), buildPopup()]);

    copyPublicAssets();

    console.log("\n✅ Build completed successfully!");

    if (isWatch) {
      console.log("\n👀 Watching for changes...");
      // Note: For watch mode, you'd need to implement file watchers
      // This is a simple build script - for production consider using a bundler with watch built-in
    }
  } catch (error) {
    console.error("❌ Build failed:", error);
    process.exit(1);
  }
}

build();
