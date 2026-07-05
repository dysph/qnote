# Repository Guidelines

## Project Structure & Module Organization

QNote is a Quasar/Vue 3 app using Vite. Application code lives in `src/`: `src/App.vue` is the root component, `src/pages/` contains file-based routes, `src/router/index.js` configures Vue Router, `src/stores/` contains Pinia stores, `src/components/` holds reusable Vue components, and `src/css/` contains global styles and Quasar variables. Static assets that should be served directly belong in `public/`; imported assets belong in `src/assets/`. Generated output such as `.quasar/` and `node_modules/` should not be edited manually.

## Build, Test, and Development Commands

- `npm install` or `pnpm install`: install dependencies. The repo includes both `package-lock.json` and `pnpm-workspace.yaml`; keep the chosen package manager consistent for any lockfile changes.
- `npm run dev`: start the Quasar development server with HMR.
- `npm run build`: build the production app through `quasar build`.
- `npm run lint`: format supported files with Prettier, then run ESLint with auto-fixes.
- `npm run lint:check`: run formatting and ESLint checks without ESLint fixes.

## Coding Style & Naming Conventions

Use ES modules, Vue single-file components, and the Composition API style already present in the project. `.editorconfig` requires UTF-8, LF endings, two-space indentation, final newlines, and trimmed trailing whitespace for JS/TS/Vue files. Prettier uses no semicolons, single quotes, and a 100-character line width. Name Vue components in PascalCase, stores with descriptive names such as `useExampleStore`, and route files according to Quasar filename-based routing conventions.

## Testing Guidelines

No test framework is configured yet. When adding tests, colocate focused tests near the feature or create a clearly named `tests/` directory, and add a package script such as `npm test` so contributors have one entry point. Prefer names that describe behavior, for example `example-store.spec.js` or `EssentialLink.spec.js`. Until tests are added, run `npm run lint:check` and `npm run build` before submitting changes.

## Commit & Pull Request Guidelines

This repository currently has no commit history, so no local commit convention is established. Use concise, imperative commit subjects such as `Add note list route` or `Fix store initialization`. Pull requests should include a short description, testing performed, linked issues when applicable, and screenshots or screen recordings for visible UI changes. Keep PRs focused and mention any configuration, routing, or dependency changes explicitly.

## Security & Configuration Tips

Do not commit secrets, local environment files, or generated build output. Keep Quasar platform-specific settings in `quasar.config.js`, and document any required environment variables in the README before relying on them in code.
