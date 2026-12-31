# DevKit Studio

**A private, browser-based workspace for the developer tools you reach for every day.**

DevKit Studio brings twelve small utilities into a polished, responsive dashboard. Format, convert, compare, and create without sending your input to a server. It is built with React, TypeScript, Vite, Tailwind CSS, Lucide, and Vitest.

## Features

- **JSON formatter** — validate and format JSON with two-space, four-space, or tab indentation.
- **Base64 converter** — encode and decode UTF-8 text.
- **QR code generator** — generate a QR code locally and download it as a PNG.
- **Password generator** — generate passwords using `crypto.getRandomValues()` with selectable character sets.
- **UUID generator** — generate UUID v4 values using the Web Crypto API.
- **Text difference checker** — compare two texts line by line.
- **Regex tester** — test a JavaScript regular expression and flags against text.
- **Color converter** — convert solid HEX, RGB, and HSL colors and preview the result.
- **SHA-256 generator** — hash text with the browser's SubtleCrypto implementation.
- **URL encoder/decoder** — encode and decode URL components.
- **Unix timestamp converter** — convert Unix timestamps in seconds and local date/time values.
- **Markdown editor** — edit Markdown with a live preview sanitized by DOMPurify.
- Search by tool name, description, or category; filter by category; switch between dark and light themes.
- Copy and download actions where they make sense.
- Responsive layouts, keyboard-visible focus states, and reduced-motion support.

## Privacy

Tool input is processed in the browser. DevKit Studio has no application backend, does not upload tool input, and does not persist tool input. Passwords are not stored. Markdown preview strips images to prevent third-party image requests. Regex evaluation runs in a disposable worker with a timeout. Clipboard actions use the browser clipboard API and may require a secure context or permission. SHA-256 is a digest function, **not** a password hashing function.

Do not treat a browser-only tool as a substitute for a security-reviewed production workflow. In particular, avoid putting secrets into a shared or otherwise untrusted device.

## Getting started

### Requirements

- Node.js 22 or newer
- npm

### Install and run

```bash
git clone https://github.com/Mahfuz726/devkit-studio.git
cd devkit-studio
npm ci
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173`). Open it in a modern browser.

### Quality checks

```bash
npm run typecheck
npm test
npm run lint
npm run build
npm run preview
```

The production output is written to `dist/`. `npm run preview` serves that output locally.

## Project structure

```text
src/
  components/ToolPanel.tsx  Reusable inputs, output actions, and tool panels
  lib/tools.ts              Browser-local operations and tool metadata
  lib/tools.test.ts         Unit tests for utility behavior and input handling
  App.tsx                   Responsive dashboard, filters, and theme controls
  App.test.tsx               Dashboard and representative interaction tests
  index.css                  Tailwind entry point and application styling
.github/workflows/
  ci.yml                     Type-check, test, lint, and production build
  pages.yml                  Build and publish to GitHub Pages
```

## Deployment to GitHub Pages

The `Deploy to GitHub Pages` workflow is manual-only; it will not publish on pushes. It builds with `/devkit-studio/` as Vite's base path, matching `https://mahfuz726.github.io/devkit-studio/`. To deploy, set **Pages → Build and deployment → Source** to **GitHub Actions**, then explicitly run the workflow from the repository's Actions tab.

No deployment happens from a local build. The workflow requires GitHub Actions Pages permissions and a repository configured to use Pages.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the development workflow and pull request expectations. For security concerns, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## Maintainer

- **Developer:** Md Montajul Islam Mahfuz
- **GitHub:** [@Mahfuz726](https://github.com/Mahfuz726)

## License

Distributed under the [MIT License](LICENSE).
