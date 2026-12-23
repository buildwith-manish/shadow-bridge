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
