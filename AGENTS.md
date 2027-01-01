# Sánchez Family Games — Development instructions

Read this file at the start of each session. For project context, consult [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md), then the relevant documents below before changing anything.

- Keep source code, identifiers, file names and commit messages in English. Keep player-facing text and existing game names in Spanish.
- Preserve the existing branded UI, rules, four game modules, saved data and mobile/laptop support. Do not redesign or add a game unless requested. When asked for ideas only, do not edit files.
- GitHub is the shared source of truth for ChatGPT and VS Code. Inspect the current Git branch and diff before editing; never overwrite unrelated user work. Do not publish, change database settings or alter production without authorization.
- The published app uses the original HTML/CSS/JavaScript. The migration branch uses React and TypeScript for the home screen, routing, all four games and the family panel. The legacy module still adapts the word bank, profiles and game settings to the typed family service. Preserve GitHub Pages compatibility and keep the original commit reproducible.
- Keep Supabase Auth, family-scoped RLS and local play compatible. Never place service-role keys, passwords, tokens, invitation codes or private player data in this public repo.
- Test affected game flows (including timers, hidden information, scoring, roster and mobile landscape where relevant). Report limitations and untested behavior honestly.
- Use Playwright MCP to validate visual changes and browser interactions. During migration, compare the same state against the pinned original and the candidate. Use Playwright Test for reproducible checks. See [docs/TESTING.md](docs/TESTING.md).
- Maintain docs/REQUIREMENTS.md when rules change, docs/ARCHITECTURE.md when implementation changes, docs/DECISIONS.md for meaningful choices, docs/CHANGELOG.md for completed changes, and docs/ROADMAP.md for open work. Keep docs/PROJECT_CONTEXT.md up to date with major decisions. Do not claim a proposed or untested feature is complete.
- For every new feature or change to the app, first offer the user a local trial before merging or deploying. Start or reuse the local server, verify the preview, and share a clickable link to the affected screen with brief testing steps. Wait for explicit deployment authorization for that change.
- For a candidate smoke test, run `npm run dev` and open the URL printed by Vite. Use `node scripts/serve-original.mjs` for the original. Real device orientation requires a secure context and browser permission.
- The repository contains only public-safe project context; do not copy unrelated ChatGPT conversations or personal details into it.

## Documentation

- [Project context and handoff](docs/PROJECT_CONTEXT.md)
- [Architecture and development](docs/ARCHITECTURE.md)
- [Functional requirements](docs/REQUIREMENTS.md)
- [Design and technical decisions](docs/DECISIONS.md)
- [Change history](docs/CHANGELOG.md)
- [Roadmap and known open work](docs/ROADMAP.md)
