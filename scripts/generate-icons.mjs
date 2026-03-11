import { mkdirSync } from "node:fs";
import sharp from "sharp";

mkdirSync("public/icons", { recursive: true });

const sizes = [16, 48, 128];

const svg = `<svg width="128" height="128" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#a78bfa"/>
      <stop offset="100%" stop-color="#34d399"/>
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="28" fill="url(#bg)"/>
  <g transform="translate(64,64)">
    <!-- Moon icon (tired = sleepy) -->
    <path d="M-8,-30 A25,25 0 1,0 -8,30 A20,20 0 1,1 -8,-30Z" fill="#09090b" opacity="0.9"/>
    <!-- Zzz -->
    <text x="10" y="-12" font-family="sans-serif" font-weight="bold" font-size="18" fill="#09090b" opacity="0.7">z</text>
    <text x="20" y="-24" font-family="sans-serif" font-weight="bold" font-size="14" fill="#09090b" opacity="0.5">z</text>
  </g>
</svg>`;

for (const size of sizes) {
	await sharp(Buffer.from(svg))
		.resize(size, size)
		.png()
		.toFile(`public/icons/icon${size}.png`);
	console.log(`Generated icon${size}.png`);
}
