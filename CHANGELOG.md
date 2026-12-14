# Changelog

All notable changes to `house-diagram` are documented in this file.

## [1.0.0] - 2026-12-14

### Added
- **Goal-driven capability house DSL & semantic validator (`src/dsl/`):** YAML/JSON parser with strict schema normalization, `roof.goal` title-echo and tension checks, `3–5` layer and `2–5` module bounds, automatic empty rail omission, `bottomBar.invariant` enforcement, and `compareSpecs` bilingual `zh`/`en` structural parity checks.
- **Deterministic CJK + Ambiguous-Width + Latin layout engine (`src/compiler/`):** Accurate Unicode character width classification (preventing the ~42% East Asian Ambiguous-Width under-estimation on `—`, `→`, `□`, `「`, `」`, `·`), kinsoku-aware wrapping, 5 WCAG AA+ themes (`editorial-paper`, `blueprint-slate`, `warm-stone`, `dark-studio`, `high-contrast`), self-contained `<img>`-safe desktop poster SVG emitter, `375px` `--mobile` vertical reflow mode, and canonical Mermaid `flowchart TB` emitter.
- **Standalone zero-browser visual SVG linter (`src/linter/`):** Pure TypeScript XML/CSS/transform/`<tspan>` parser and 6-category linter checking card/viewBox text overflow, box-over-box and text-over-text collisions, `<img>` hygiene (`@import`, `<foreignObject>`, CSS class typos, unused selectors, undefined `url(#...)` refs), `375px` effective mobile font legibility, alpha-composited WCAG contrast, and optional `--spec` + `--parity` house semantic verification.
- **CLI (`bin/house-diagram.mjs`) & Portable Agent Skill (`skills/house-diagram/SKILL.md`):** Subcommands `compile`, `lint`, `mermaid`, `check`, `compare`, and `init`, plus a drop-in skill pack compatible with `npx skills add Liyuk/house-diagram`.
- **Zero-CDN Interactive Browser Playground (`docs/index.html`):** Split-pane live YAML/JSON editor, 5 built-in real architecture specs, theme switcher, EN/ZH parity toggle, Desktop (`1080px`) vs Mobile (`375px`) toggle with scale ruler, synced Mermaid viewer, and interactive "Broken AI SVG vs Linted & Compiled" overlay inspector.
