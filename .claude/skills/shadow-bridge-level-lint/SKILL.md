---
name: shadow-bridge-level-lint
description: Lint a Shadow Bridge level right after writing it. Use whenever any screen is authored or edited in src/data/levels.js (or in src/data/sections.js or hardened.js, which change what a level contains), before running any GitHub Actions workflow.
---

After authoring or editing any screen in `src/data/levels.js`, run `node tools/lint-level.js --level <id>` and report its output before doing anything else.

- Run it for every level the edit affects. A change in `sections.js` can affect several.
- On FAIL, fix the level and run it again. Never change `validateLevel`, `solveScreen` or a threshold to get a pass.
- A PASS only means the level is valid and the solver found a route. It does not replace `verify.yml`.
