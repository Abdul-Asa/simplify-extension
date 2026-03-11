import { build } from "vite";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { cpSync, mkdirSync } from "fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

// Step 1: Build the popup (React app)
await build({
  configFile: resolve(root, "vite.config.ts"),
  root,
});

// Step 2: Build the content script (IIFE, no imports)
await build({
  configFile: false,
  root,
  resolve: {
    alias: { "@": resolve(root, "src") },
  },
  build: {
    outDir: "dist",
    emptyOutDir: false,
    lib: {
      entry: resolve(root, "src/content/index.ts"),
      name: "TiredContent",
      formats: ["iife"],
      fileName: () => "content.js",
    },
    rollupOptions: {
      output: {
        dir: resolve(root, "dist"),
      },
    },
  },
});

// Step 3: Build the background service worker (IIFE)
await build({
  configFile: false,
  root,
  build: {
    outDir: "dist",
    emptyOutDir: false,
    lib: {
      entry: resolve(root, "src/background/service-worker.ts"),
      name: "TiredBackground",
      formats: ["iife"],
      fileName: () => "background.js",
    },
    rollupOptions: {
      output: {
        dir: resolve(root, "dist"),
      },
    },
  },
});

// Step 4: Copy static assets
mkdirSync(resolve(root, "dist/icons"), { recursive: true });
cpSync(resolve(root, "public/icons"), resolve(root, "dist/icons"), { recursive: true });

console.log("\n✓ Build complete! Load dist/ as unpacked extension in Chrome.");
