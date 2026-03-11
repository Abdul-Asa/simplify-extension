# tired

A Chrome extension for job application autofill and tracking. Like Simplify, but just the main stuff.

## Features

- **Profile Management** — Store your personal info, work experience, education, and skills once
- **Autofill** — Auto-detect and fill job application forms on Workday, Lever, Greenhouse, and standard HTML forms
- **Job Tracker** — Bookmark jobs, track application status, and add notes
- **Floating Fill Button** — Appears automatically on detected job application pages
- **Keyboard Shortcut** — `Ctrl+Shift+F` (or `Cmd+Shift+F` on Mac) to trigger autofill

## Tech Stack

- React 19 + TypeScript
- Tailwind CSS v4
- Vite
- Chrome Extension Manifest V3

## Development

```bash
npm install
npm run build
```

Then load `dist/` as an unpacked extension in Chrome:

1. Go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `dist/` folder

## Project Structure

```
src/
├── popup/              # React popup UI
│   ├── components/     # UI components (profile form, job tracker, settings)
│   ├── App.tsx         # Main app with tab navigation
│   └── globals.css     # Tailwind + theme tokens
├── content/            # Content script (autofill engine)
│   └── index.ts        # Form detection, field matching, fill logic
├── background/         # Service worker
│   └── service-worker.ts
└── lib/                # Shared utilities
    ├── storage.ts      # Chrome storage API wrapper + types
    └── utils.ts        # cn() helper
```
