# Shadow Bridge

    npm install
    npm run dev     # local play (add ?dev=1 for the dev corridor)
    npm test        # headless simulation tests
    npm run build   # output in dist/

## Layout

- `src/core/`   headless game simulation (no DOM). `step(game, input)` with a fixed 1/120 s step. The browser and the bots use the same code.
- `src/data/`   levels as data, built from reusable screen sections (`sections.js`).
- `src/*.js`    rendering, input, audio, UI.
- `tests/`      node:test suites.
- `docs/progress/levels.md`  build progress and open questions about LEVELS.md.

Give each level a new, unique `id`.

## Bots and tests

- `npm test` runs the headless tests (game core and bots).
- `npm run solve` proves every screen with the solver bot and saves the winning routes in `tests/routes/`.
- `npm run report` runs the solver replay, 200 human-like attempts and the lazy bots per level, and writes `docs/bot-report.md`.
- Progress and open questions: `docs/progress/levels.md`.

## Bot CI (manual workflow)

`.github/workflows/verify.yml` (Actions -> Verify -> Run workflow). One job per level, seeded and headless, through the same `src/core` step() as the game: solvable (solver), soft-locks (strong / medium / weak bots at 30 / 80 / 250 ms, 60 runs, flagged levels rerun with 300), safe timing windows (>= 150 ms, >= 300 ms where a hazard first appears), median deaths against the LEVELS.md chapter target, and layout-hash identity against `BASE_SHA`. Results for unchanged levels are cached. The table is committed to `docs/progress/bots-results.md`. Rules: `tools/level-rules.js`. Progress and decisions: `docs/progress/bots.md`.
