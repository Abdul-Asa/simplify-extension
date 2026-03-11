import { writeFileSync, readdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dist = resolve(__dirname, "..", "dist");

const manifest = {
  manifest_version: 3,
  name: "tired",
  version: "0.1.0",
  description: "Job application autofill and tracker. Like Simplify, but just the main stuff.",
  permissions: ["storage", "activeTab"],
  action: {
    default_popup: "src/popup/index.html",
    default_icon: {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png",
    },
  },
  icons: {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png",
  },
  background: {
    service_worker: "background.js",
  },
  content_scripts: [
    {
      matches: ["<all_urls>"],
      js: ["content.js"],
      run_at: "document_idle",
    },
  ],
  commands: {
    "trigger-autofill": {
      suggested_key: {
        default: "Ctrl+Shift+F",
        mac: "Command+Shift+F",
      },
      description: "Trigger autofill on current page",
    },
  },
  host_permissions: ["<all_urls>"],
};

writeFileSync(resolve(dist, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log("✓ manifest.json written to dist/");
