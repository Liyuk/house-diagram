# Changelog

All notable changes to `house-diagram` are documented in this file.

## [1.2.0] - 2026-12-17

### Added
- **Closed "Repair Broken AI SVG -> Clean House YAML" loop (`src/linter/repair.ts`, `src/index.ts`):** Added browser-safe `extractHouseSpecFromSvg(svgText, options?)` to parse raw or AI-generated SVGs (`<text>`, `<rect>`, `<tspan>`, vertical rows, font sizes, and side rails), infer `title`, `subtitle`, `roof.goal` (appending `[ADD TENSION]` when missing or echoing a generic subject), grouped `3–5` layers × `2–5` modules, and `bottomBar.invariant`, returning valid YAML plus a `repairSummary` of rescued vs. flagged items.
- **CLI `repair` subcommand (`src/cli.ts`):** Added `house-diagram repair <broken.svg> [-o starter.house.yaml] [--compile <clean.svg>] [--mobile] [--responsive] [--theme <name>] [--json]`. Converting `examples/broken-ai-sample.svg` reduces `23 errors, 2 warnings` down to `0 errors, 0 warnings`.
- **Playground one-click SVG repair (`docs/index.html`, `src/playground/app.ts`):** Added prominent bilingual repair buttons (`Convert Broken SVG → Clean House Spec` / `一键转为可编译 House YAML`) inside both **Standalone SVG Linter** and **Broken AI SVG vs Clean** tabs, switching to the editable Spec view, compiling a 0-error House SVG, and displaying a status toast (`23 errors -> 0 errors`).
- **OSS community & npm packaging polish:** Added `CONTRIBUTING.md`, `SECURITY.md`, `.github/ISSUE_TEMPLATE/{broken-ai-svg.yml,bug-report.yml,config.yml}` inviting real broken AI SVGs as linter regression fixtures, `bugs` metadata in `package.json`, and `npm pack --dry-run` + `repair` smoke verification in `.github/workflows/ci.yml`.

## [1.1.0] - 2026-12-14

### Fixed
- **Phrase-atomic `·` wrapping & bold safety factor (`src/compiler/text-metrics.ts`, `src/compiler/layout.ts`):** `wrapTextLines` now wraps `·`-joined module items strictly on `·` segment boundaries (never splitting short CJK/EN phrases like `审计标签`, `上下文窗口`, `配额快照`, or `localized copy` mid-phrase unless a single item exceeds box width), and raises bold width safety factors (`1.20x` Latin / `1.14x` CJK & monospace, `>= 1.14x` over regular) across macOS and Linux font stacks.
- **Sibling module card alignment (`src/compiler/layout.ts`):** Optional card badges (e.g., `EDGE`) now render inline on the right of the card title header row when space permits, and desktop layer rows harmonize both title baseline offsets and horizontal `dividerY` across sibling cards.
- **Roof `<clipPath>` & generous `bottomBar` padding (`src/compiler/svg-emitter.ts`, `src/compiler/layout.ts`):** Clipped the 4px roof top accent strip with an SVG `<clipPath>` matching the `rx="8"` rounded roof frame, and increased `bottomBar` bottom padding to `>= 15px` below rendered descenders.
- **Playground viewport clipping & lint overlay alignment (`docs/index.html`, `src/playground/app.ts`):** Added `Fit View / 100%` zoom modes (defaulting to `Fit View` so the full house diagram fits cleanly above the fold), switched desktop workspace to a flex viewport container, matched `.svg-layer-wrap` aspect ratio to the target `viewBox`, and added explicit `preserveAspectRatio="xMidYMid meet"` on `.lint-overlay-svg`.

### Added
- **100% bilingual EN/ZH parity across all 5 presets (`examples/*.zh.house.yaml`, `src/examples/catalog.ts`):** Added `comment-101.zh.house.yaml`, `incentive-ledger.zh.house.yaml`, and `seo-geo-loop.zh.house.yaml`, registered all 5 Chinese siblings in `BUILTIN_EXAMPLES`, and verified `compareSpecs` parity in CI and unit tests.
- **Full ZH/EN bilingual playground UI (`src/playground/app.ts`):** Switching `EN / ZH` (or `?lang=zh|en`) localizes both the diagram spec and all playground UI chrome (titles, selectors, tabs, zoom/export buttons, status pills, scale ruler, compare headers, and diagnostic cards).
- **Real Chromium `getBBox()` SVG verification gate (`scripts/verify-svg-bbox.mjs`):** Compiles all 20 SVGs (5 EN + 5 ZH × Desktop `1080px` & Mobile `375px`) and checks real DOM `text.getBBox()` against enclosing `<rect>` bounds, sibling `<text>` overlaps, `<line>` collisions, `bottomBar` padding, and phrase integrity.

## [1.0.0] - 2026-12-14

### Added
- **Goal-driven capability house DSL & semantic validator (`src/dsl/`):** YAML/JSON parser with strict schema normalization, `roof.goal` title-echo and tension checks, `3–5` layer and `2–5` module bounds, automatic empty rail omission, `bottomBar.invariant` enforcement, and `compareSpecs` bilingual `zh`/`en` structural parity checks.
- **Deterministic CJK + Ambiguous-Width + Latin layout engine (`src/compiler/`):** Accurate Unicode character width classification (preventing the ~42% East Asian Ambiguous-Width under-estimation on `—`, `→`, `□`, `「`, `」`, `·`), kinsoku-aware wrapping, 5 WCAG AA+ themes (`editorial-paper`, `blueprint-slate`, `warm-stone`, `dark-studio`, `high-contrast`), self-contained `<img>`-safe desktop poster SVG emitter, `375px` `--mobile` vertical reflow mode, and canonical Mermaid `flowchart TB` emitter.
- **Standalone zero-browser visual SVG linter (`src/linter/`):** Pure TypeScript XML/CSS/transform/`<tspan>` parser and 6-category linter checking card/viewBox text overflow, box-over-box and text-over-text collisions, `<img>` hygiene (`@import`, `<foreignObject>`, CSS class typos, unused selectors, undefined `url(#...)` refs), `375px` effective mobile font legibility, alpha-composited WCAG contrast, and optional `--spec` + `--parity` house semantic verification.
- **CLI (`bin/house-diagram.mjs`) & Portable Agent Skill (`skills/house-diagram/SKILL.md`):** Subcommands `compile`, `lint`, `mermaid`, `check`, `compare`, and `init`, plus a drop-in skill pack compatible with `npx skills add Liyuk/house-diagram`.
- **Zero-CDN Interactive Browser Playground (`docs/index.html`):** Split-pane live YAML/JSON editor, 5 built-in real architecture specs, theme switcher, EN/ZH parity toggle, Desktop (`1080px`) vs Mobile (`375px`) toggle with scale ruler, synced Mermaid viewer, and interactive "Broken AI SVG vs Linted & Compiled" overlay inspector.
