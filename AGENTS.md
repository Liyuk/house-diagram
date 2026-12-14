# Repository Guide (`house-diagram`)

`house-diagram` is a Node 24 + TypeScript toolkit combining:
1. A goal-driven capability house DSL & semantic validator (`src/dsl/`).
2. A deterministic CJK + Ambiguous-Width + Latin layout engine compiling to self-contained desktop/mobile SVG and canonical Mermaid (`src/compiler/`).
3. A standalone zero-browser visual SVG linter (`src/linter/`).
4. A zero-CDN static browser playground (`docs/index.html` + `src/playground/app.ts`).
5. An installable agent skill (`skills/house-diagram/SKILL.md`).

## Invariants

- **Zero external runtime CDN dependencies in generated SVGs and `docs/`:** Compiled SVGs must never emit `@import` font rules or `<foreignObject>`. `docs/index.html` must work purely from local `docs/playground.js`.
- **Browser-safe core modules:** Keep `src/dsl/`, `src/compiler/`, `src/linter/`, and `src/examples/` free of `node:*` built-in imports so both Node CLI and `docs/playground.js` execute the exact same code.
- **Strict verification before commit:**

```bash
npm run typecheck
npm test
npm run build
npm run build:demo
```

- **No private paths or credentials:** Never commit local filesystem paths, tokens, or unreviewed URLs into tracked files, tests, or fixtures.
