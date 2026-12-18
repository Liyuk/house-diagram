---
title: "house-diagram: Goal-Driven Capability House Compiler and SVG Linter"
seoTitle: "house-diagram: Capability House & SVG Linter"
description: "house-diagram compiles capability-house YAML specs into self-contained desktop/mobile SVGs and canonical Mermaid, and ships a zero-browser visual SVG linter catching CJK/Ambiguous-Width overflow, box collisions, CSS typos, and miniature mobile text."
primaryQuery: capability house diagram svg linter
searchIntent: project
relatedQueries:
  - svg text overflow linter
  - cjk svg diagram layout
  - architecture capability map dsl
  - mobile responsive svg diagram
  - goal driven house diagram
createdAt: 2026-12-14
locale: en
translationStatus: draft
status: active
repositoryUrl: https://github.com/Liyuk/house-diagram
draft: true
tags: [open-source, typescript, systems-design, developer-experience, ai]
translationKey: 2026/12/house-diagram
---

When writing architecture docs and technical essays, two failure modes keep showing up on opposite ends of the tooling spectrum. Reach for Mermaid or D2 and your layered capability map loses its grammar: there is nothing stopping a diagram's top box from echoing the article title ("System Architecture") instead of stating a design goal and tension, nothing removing empty side rails instead of padding them for symmetry, and no structural parity check between Chinese and English versions. Switch to hand-authored or LLM-generated SVG for poster-level control, and a different set of defects slips into production unnoticed: card headers spilling past right borders, CJK strings mixed with arrows or em-dashes overflowing boxes, CSS selector typos like `class="node-name-name"` silently dropping `text-anchor: middle`, `@import` Google Fonts failing inside `<img src="...svg">`, and `960px` posters shrinking to unreadable `3.5px` text on a `375px` phone screen.

[house-diagram](https://github.com/Liyuk/house-diagram) closes that exact gap. It pairs a declarative YAML/JSON compiler that enforces capability-house semantics with a standalone, zero-browser visual SVG linter that works on *any* SVG—compiled output, exported artifacts, or hand-edited diagrams.

## Architecture and Design Decisions

The system separates semantic validation, deterministic box layout, dual-target emission, and geometry auditing so neither the compiler nor the linter depends on a headless browser at runtime:

```mermaid
flowchart TB
  SPEC["YAML / JSON House Spec"] --> VAL["Semantic Validator & Parity Check"]
  VAL --> LAYOUT["CJK + Ambiguous-Width Layout Engine"]
  LAYOUT --> SVG_D["Desktop Poster SVG (1080px, <img>-safe)"]
  LAYOUT --> SVG_M["Mobile Reflow SVG (375px, >=10.5px)"]
  VAL --> MMD["Canonical Mermaid flowchart TB"]
  EXT_SVG["Any External or Hand-Edited SVG"] --> LINT["Standalone Visual SVG Linter"]
  EXT_SVG --> REPAIR["extractHouseSpecFromSvg / CLI repair"]
  REPAIR --> SPEC
  SVG_D --> LINT
  SVG_M --> LINT
  SPEC -.-> LINT
  LINT --> REPORT["JSON Diagnostics + Repair Hints"]
```

Three design decisions shaped the implementation and could reasonably have gone another way:

**Pure TypeScript glyph-width tables over headless Chromium measurement.** Using Playwright or Puppeteer (the approach taken by `eraserlabs/eraser-diagrams`) gives exact font bounding boxes, at the cost of a ~300 MB browser binary in CI and no ability to run inside a static GitHub Pages playground. I chose deterministic per-character Unicode tables instead: separate widths for narrow vs. wide Latin characters, fullwidth CJK (`>= 1.02em`), and East Asian Ambiguous-Width symbols (`—`, `→`, `□`, `「」`, `·`) priced near `0.98em` rather than Latin `0.55em`. After visually inspecting the initial Linux Chrome screenshots, I also calibrated bold Latin widths (`1.14x`) and added a `0.92x–0.94x` wrap margin in `layout.ts`, because `DejaVu Sans` bold renders noticeably wider on Linux than macOS `SF Pro` or Windows `Segoe UI`.

**Self-contained system font stacks over embedded `@import` fonts.** Production SVGs frequently import Google Fonts inside `<defs><style>`. That works when SVG is inlined in HTML, and silently fails when referenced via `<img src="...svg">` because browsers block external network fetches inside image contexts. `house-diagram` strips external imports from emitted SVGs completely and flags `@import` or remote `@font-face` URLs as `IMG_EXTERNAL_FONT_IMPORT` errors in the standalone linter.

**Dual output (`desktop` + `--mobile`) over forcing miniature desktop posters.** No amount of CSS tuning makes a 4-column `1080px` architecture poster legible at `375px` if `11px` card labels scale to `3.8px`. Rather than relaxing the mobile check, `lintSvg` evaluates `effectivePx = fontSize * (375 / viewBoxWidth)` (`< 7px` error, `< 9.5px` warning) by default, while `compile --mobile` (or `--responsive`) reflows rails into top/bottom bands and stacks modules into single-column cards at `>= 10.5px`.

## Alternatives Compared

| Tool | Primary Role | Where It Fits Better | Concrete Constraint That Eliminated It Here |
| --- | --- | --- | --- |
| **`bybit-exchange/svg-diagram`** | Agent skill + zero-dep `svg-lint` | Hand-placed SVGs using its fixed house style | No declarative compiler (LLMs still compute pixel coordinates); box-over-box overlap is unchecked; concatenates `<tspan>` lines into one line; prices East Asian Ambiguous-Width symbols as Latin (~42% under-estimation); no `375px` mobile check or house grammar |
| **Mermaid** (`mermaid-js/mermaid`) | Markdown text-to-diagram standard | Sequence, decision flow, and state diagrams | Cannot enforce roof-vs-title tension, omit empty rails, align equal-height card grids, or lint SVG pixel collisions |
| **D2** (`d2lang/d2`) | Go declarative architecture DSL | General graph routing and TALA/ELK layouts | `d2 validate` checks syntax and globs, not post-render SVG overflow, CJK widths, or mobile effective font size; browser WASM bundle is ~8 MB |
| **LikeC4** (`likec4/likec4`) | Typed C4 Architecture-as-Code | Multi-view drill-down C4 software models | Centers on C4 elements/relationships and requires a Vite/React runtime rather than standalone capability-house posters |
| **Eraser / `eraser-diagrams`** | AI docs + JSON-to-PNG/HTML | Cloud infra diagrams with icon catalogs | Requires Chromium runtime locally for `eraser-diagrams`; SaaS sends prompts/repos to cloud; no standalone SVG linter |
| **SVGO** (`svg/svgo`) | SVG XML/path optimizer | Minifying clean vector assets | Explicitly rejects visual/semantic linting (`svg/svgo#1425`); precision rounding can alter overlapping geometry |
| **Excalidraw / Napkin AI** | Freehand canvas & prose-to-visuals | Rapid exploratory whiteboarding and slides | Non-deterministic/manual layout breaks Git diffs and lacks bilingual parity or automated lint gates |

## Walkthrough: Compiler, Linter, Repair Loop, and Static Playground

All core modules (`src/dsl/`, `src/compiler/`, `src/linter/`) share zero Node built-ins so the Node 24 CLI (`bin/house-diagram.mjs`) and the static GitHub Pages playground (`docs/playground.js`, bundled to `307.8 KB` with zero external runtime CDNs) run identical code. In `v2.0.0`, the compiler also supports an opt-in `density: poster` mode on a `1440px` desktop canvas—adding `roof.metrics`, sectioned rails, sub-domain `groups`, semantic module `tone`/`pills`/`meta`, split-stem inter-layer `flowLabel`s, and `bottomBar.pillars`—while preserving 100% backwards compatibility with `v1.x` `standard` (`1080px`) specs.

Running `house-diagram lint examples/broken-ai-sample.svg --json` against a fixture combining real-world AI SVG defects catches **23 errors and 2 warnings** across **11 rule codes** (`IMG_EXTERNAL_FONT_IMPORT`, `UNDEFINED_URL_REF`, `CSS_SELECTOR_TYPO`, `CSS_UNUSED_SELECTOR`, `TEXT_OVERFLOW_CARD`, `TSPAN_LINE_COLLAPSE`, `BOX_OVERLAP`, `TEXT_OVERLAP`, `MOBILE_FONT_SUBOPTIMAL`, `MOBILE_FONT_TOO_SMALL`, `LOW_CONTRAST`), while flagging the `960×540` canvas's `9px` caption shrinking to `3.52px` at `375px`.

Running `house-diagram repair examples/broken-ai-sample.svg -o repaired.house.yaml --compile clean.svg --responsive --json` (or clicking **Convert Broken SVG → Clean House Spec** / **一键转为可编译 House YAML** in the playground) rescues the title, card headers, CJK + Ambiguous-Width strings (`同步→校验—归档与恢复「全链路」`), multi-line `<tspan>` items, and bottom invariant, flags the generic `"System Architecture"` roof with `[ADD TENSION]` and groups the cards into a `3`-layer starter House YAML that compiles with **0 errors and 0 warnings**.

![house-diagram v2.0.0 playground compiling 1440px Global Commerce OS poster](./screenshots/hero.webp)
*Split-pane playground (`docs/index.html`) running entirely client-side with `Fit Width / Fit Page / 100%` zoom, dynamic `Poster 1440px / Desktop 1080px` switching, sub-domain groups, and bilingual EN/ZH parity verification.*

By contrast, compiling all **7** built-in architecture examples (`global-commerce-os`, `production-ai-agent-platform`, `multi-domain-commerce`, `ai-gateway`, `comment-101`, `seo-geo-loop`, `incentive-ledger`) and all **7** Chinese bilingual siblings across all 5 WCAG-checked themes passes strict linting with **0 errors and 0 warnings**; the **29**-test `node --test` suite verifies parser equivalence, Ambiguous-Width pricing, `>= 1.14x` bold & mono scaling, phrase-atomic `·` wrapping, kinsoku line breaking, sibling card alignment, poster sub-domain groups and split-stem flow connectors, nested Mermaid subgraphs, roof `<clipPath>` geometry, `>= 14px` bottom-bar padding, multi-line `<tspan>` bounds, `<g transform>` coordinates, alpha-composited contrast, `extractHouseSpecFromSvg` repair round-trips, and CLI exits; and `npm run verify:bbox` validates all **28** compiled SVGs in real headless Chromium (`text.getBBox()`) plus live Playwright UI checks across Chromium, WebKit, and Firefox with 0 overflows and 0 overlaps.

![Bilingual Chinese playground showing Global Commerce OS 1440px poster with Chinese UI chrome](./screenshots/hero-zh.webp)
*Full ZH/EN bilingual playground (`?lang=zh`) switching both diagram specs and UI chrome with phrase-atomic `·` item wrapping.*

![Side-by-side comparison of Broken AI SVG with red bounding overlays vs clean compiled House Diagram](./screenshots/linter-comparison.webp)
*Broken AI-generated SVG (23 errors, 2 warnings with interactive bounding overlays) alongside clean compiled output and one-click repair to House YAML.*

![Mobile 375px reflow preview showing Production AI Agent Platform passing the legibility check](./screenshots/mobile-preview.webp)
*Switching to `Mobile 375px` reflows rails, groups, and module cards vertically at `1.00x` scale with `10.5px` minimum effective typography.*

## Status, Limitations, and Scope Boundaries

`house-diagram` is at `v2.0.0` (MIT). The CLI (`compile`, `lint`, `repair`, `mermaid`, `check`, `compare`, `init`), standard + poster compilers, linter, SVG-to-House-Spec extractor, portable skill (`skills/house-diagram/SKILL.md`), multi-engine Chromium/WebKit/Firefox `verify-svg-bbox.mjs` gate, `npm pack --dry-run` gate, and bilingual static playground are live and covered by CI on Node 24.

Known limitations are direct consequences of staying browserless and lightweight:
- The pure TypeScript XML/CSS parser supports standard `<svg>`, `<rect>`, `<circle>`, `<ellipse>`, `<line>`, `<path>`, `<text>`, `<tspan>`, `<g transform>`, `<defs>`, `<clipPath>`, and class/ID/descendant rules; it does not evaluate `<use>` shadow trees, arbitrary CSS `:nth-child` selectors, or `<textPath>` curves.
- Glyph width estimation uses calibrated Unicode metrics rather than loading platform font files via HarfBuzz; unusually wide display fonts not in standard sans/CJK stacks can still differ slightly from estimates.
- Desktop `1080px` and `1440px` posters still fail the default `375px` mobile legibility check when inspected alone—deliberately nudging authors to pair desktop SVGs with `--mobile` variants via `<picture>` or pass `--viewport desktop` explicitly.

What `house-diagram` deliberately does **not** do:
- It does **not** replace Mermaid, D2, or PlantUML for sequence diagrams, decision trees, call graphs, or state machines.
- It does **not** scan repositories or Terraform state to infer live C4 or cloud topologies.
- It does **not** provide freehand canvas editing or add decorative diagrams to prose essays that hold their argument without structural layers.
