# Contributing to `house-diagram`

Thank you for helping make capability-house diagrams deterministic, legible, and safe across desktop, mobile, and `<img>` contexts!

## Ways to Contribute

1. **Submit a Broken AI-Generated SVG (Highest-Value Contribution!)**
   Did an LLM (Claude, GPT, Gemini, Mermaid export, or a hand-edited SVG) produce overflowing text, colliding boxes, broken `<tspan>` lines, `@import` font bugs, or unreadable 375px labels?
   Open a **[Broken AI SVG Linter Fixture](https://github.com/Liyuk/house-diagram/issues/new?template=broken-ai-svg.yml)** issue so we can turn real failure modes into permanent regression tests for `lintSvg` and `extractHouseSpecFromSvg`.
2. **Add or Improve Linter Rules (`src/linter/`)**
   - `src/linter/svg-parser.ts`: pure TypeScript XML/CSS/`<tspan>`/`<g transform>` parser
   - `src/linter/engine.ts`: 6-category visual, contrast, hygiene, mobile, and semantic checks
   - `src/linter/repair.ts`: deterministic SVG-to-House-YAML extractor (`extractHouseSpecFromSvg`)
3. **Improve CJK / Ambiguous-Width / Latin Metrics (`src/compiler/text-metrics.ts`)**
   Keep bold safety factors (`>= 1.14x`) and `·`-boundary phrase wrapping verified against real headless Chromium `getBBox()` measurements.
4. **Themes, Examples, and Translations (`src/compiler/themes.ts`, `examples/`)**
   All built-in examples maintain 100% EN/ZH structural parity (`house-diagram compare`) and must pass strict desktop, mobile, and `verify:bbox` checks.

## Architecture & Invariants

Before opening a pull request, keep these repository invariants intact:

- **Browser-safe core modules:** `src/dsl/`, `src/compiler/`, `src/linter/`, and `src/examples/` must **never** import `node:*` built-ins. The Node CLI (`bin/house-diagram.mjs`) and the zero-CDN browser playground (`docs/playground.js`) run the exact same code.
- **Zero external runtime CDNs:** Generated SVGs must never emit `@import` font rules or `<foreignObject>`, and `docs/index.html` must run strictly from the bundled local `docs/playground.js`.
- **Bundle freshness:** Any change under `src/` that affects the playground requires rebuilding `docs/playground.js` via `npm run build:demo` (checked in CI via `git diff --exit-code docs/playground.js`).
- **npm tarball hygiene:** `package.json` uses a strict `files` whitelist excluding `docs/screenshots/`, `tests/`, and `.github/`. Verify with `npm pack --dry-run`.

## Local Development Workflow

Requires **Node.js `>= 22.18.0`** (tested on **Node `24.18.0`** in CI):

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run build:demo
npm run verify:bbox   # Requires Chromium / Playwright for real DOM getBBox() verification
npm pack --dry-run
```

For testing the `repair` loop locally:

```bash
node bin/house-diagram.mjs lint path/to/broken.svg --json
node bin/house-diagram.mjs repair path/to/broken.svg -o /tmp/repaired.house.yaml --compile /tmp/clean.svg --json
```

## Pull Request Checklist

- [ ] `npm run typecheck` passes with 0 errors.
- [ ] `npm test` passes (add unit tests in `tests/` for new rules, metrics, or repair cases).
- [ ] `npm run build && npm run build:demo` produces a clean `docs/playground.js`.
- [ ] `npm pack --dry-run` contains only intended package files.
- [ ] No private local paths, API keys, or unreviewed URLs in code, fixtures, or tests.
