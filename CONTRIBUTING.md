# Contributing

Thanks for helping improve DevKit Studio. Changes should keep tool processing local, preserve the accessible responsive experience, and avoid adding services that require a paid API or backend.

## Development setup

1. Install Node.js 22+ and npm.
2. Clone the repository and run `npm ci`.
3. Start the development server with `npm run dev`.

## Before opening a pull request

Run the relevant checks:

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

For behavior changes, add focused tests in the existing test files or alongside the affected module. Include invalid-input cases when relevant. Keep test fixtures synthetic and never commit real passwords, tokens, or other sensitive values.

## Pull request expectations

- Describe the user-facing change and any important implementation decisions.
- Keep changes focused and follow existing TypeScript and component patterns.
- Include screenshots for visual changes when useful.
- Update the README or other user documentation for behavior changes.
- Confirm that all checks pass and disclose any limitations.

## Adding a tool

Add reusable logic to `src/lib/tools.ts`, expose the tool in the metadata and `ToolPanel` map, and add an accessible dashboard icon in `src/App.tsx`. Keep processing in the browser, validate user input, show clear errors, and add copy/download actions only when appropriate.
