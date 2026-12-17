# `house-diagram`

**Goal-Driven Capability House Diagram Compiler & Standalone Visual SVG Linter**

[![CI](https://github.com/Liyuk/house-diagram/actions/workflows/ci.yml/badge.svg)](https://github.com/Liyuk/house-diagram/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**Live Zero-Server Playground:** https://liyuk.github.io/house-diagram/

`house-diagram` compiles declarative capability-house YAML/JSON specifications into deterministic, `<img>`-safe SVG posters, `375px` mobile reflow SVGs, and canonical Mermaid `flowchart TB` sources—and ships a standalone, zero-browser visual SVG linter that catches text overflow, CJK/Ambiguous-Width clipping, box collisions, CSS selector typos, and miniature mobile text on *any* SVG.

![house-diagram split-pane playground compiling Multi-Domain Commerce Platform](docs/screenshots/hero.webp)

---

## Why `house-diagram` Exists

Two complementary workflows break quietly in technical writing and AI-assisted engineering:

1. **General diagramming tools flatten capability-house structure.** Mermaid `flowchart TB`, D2, and LikeC4 route arbitrary graphs well, but they do not enforce whether a roof states an outcome + architectural tension rather than repeating the title, whether empty contextual rails are omitted instead of padded for symmetry, or whether bilingual `zh` / `en` diagrams share identical structure.
2. **Hand-placed and LLM-generated SVGs ship silent layout defects.** Production SVGs frequently hide horizontal card overflow (especially on CJK + East Asian Ambiguous-Width symbols like `—`, `→`, `□`, `「」`), CSS selector typos (such as `class="node-name-name"` dropping `text-anchor: middle`), Google Fonts `@import` rules blocked inside `<img src="...svg">`, and `960px–1120px` canvases whose `9px–11px` labels shrink to `~3–4px` on a `375px` phone screen.

---

## Five Core Capabilities

1. **Dual-Target Goal-Driven Compiler (`src/dsl/`, `src/compiler/`):**
   - Validates `roof.goal` for outcome + architectural tension (rejects title echoes), enforces `3–5` responsibility layers and `2–5` modules per layer with second-level classifications, omits empty `leftRail` / `rightRail` automatically, and renders `bottomBar.invariant`.
   - Emits **self-contained SVG** (no external `@import`, explicit CJK + Latin font stacks, semantic `role="img"`, `<title>`, `<desc>`) alongside synchronized **Mermaid `flowchart TB`**.
    - Supports bilingual structural parity verification across `zh` and `en` specs (`house-diagram compare`) for all 5 built-in presets.
2. **Standalone Visual SVG Linter + One-Click Repair (`src/linter/`, Zero Chromium Required):**
   - Parses `<svg>`, `<rect>`, `<text>`, multi-line `<tspan>`, `<style>`, `<line>`, `<path>`, and nested `<g transform="translate/scale/matrix(...)">`.
   - Fixes verified blind spots in existing SVG lint tools (such as `bybit-exchange/svg-diagram`):
     - **True box-over-box & text-over-text collision graph** (ignoring deliberate parent-child containment).
     - **Independent multi-line `<tspan>` bounds** instead of concatenating lines.
     - **CJK + East Asian Ambiguous-Width glyph pricing** (`—`, `→`, `□`, `·`, `「」`) + phrase-atomic `·` item wrapping and `>= 1.14x` bold safety margins.
     - **`<img>`-safe hygiene**: detects blocked `@import` / remote `@font-face` URLs, `<foreignObject>`, CSS class typos (`CSS_SELECTOR_TYPO`), unused CSS rules, undefined `url(#...)` refs, and unescaped XML `&`.
     - **Alpha-composited WCAG contrast** and optional **`--spec` + `--parity` semantic drift gate**.
   - **Closed "Broken AI SVG → Clean House Spec" loop (`extractHouseSpecFromSvg` / `house-diagram repair`):** Extracts `title`, `subtitle`, `roof.goal` (flagging `[ADD TENSION]` if missing or generic), grouped `3–5` layers × `2–5` modules, rails, and `bottomBar.invariant` into valid editable `.house.yaml` that compiles cleanly with `0 errors`.
3. **`375px` Mobile Effective Font Legibility Gate + `--mobile` Reflow:**
   - Computes `effectivePx = fontSize * (375 / viewBoxWidth)` (`< 7px` error, `< 9.5px` warning).
   - `--mobile` / `--responsive` compiles a dedicated `375px` vertical reflow collapsing rails into top/bottom bands and stacking modules at `>= 10.5px` (`0 errors, 0 warnings`).
4. **Zero-Server Bilingual Static Playground (`docs/index.html`):**
   - 5 built-in architecture specs with **100% EN/ZH bilingual parity** (including full ZH/EN UI localization via `EN / ZH` toggle or `?lang=zh|en`), 5 WCAG-checked themes (`editorial-paper`, `blueprint-slate`, `warm-stone`, `dark-studio`, `high-contrast`), **`Fit Width / Fit Page / 100%`** zoom toggle, Desktop `1080px` vs Mobile `375px` (`.phone-bezel`) toggle with scale ruler, synced Mermaid viewer, **"Broken AI SVG vs Clean"** live anti-collision overlay inspector, and one-click **"Convert Broken SVG → Clean House Spec"** (`23 errors → 0 errors`).
5. **Portable Agent Skill (`skills/house-diagram/SKILL.md`):**
   - Installable via `npx skills add Liyuk/house-diagram` with judgment-before-syntax gates matching editorial discipline.

---

## Visual Verification & Mobile Reflow

![Bilingual Chinese playground compiling AI Gateway & Quota Router in Fit View](docs/screenshots/hero-zh.webp)

![Broken AI SVG vs Linted & Compiled comparison with bounding-box overlay](docs/screenshots/linter-comparison.webp)

![Mobile 375px vertical reflow mode passing legibility gate with 0 errors](docs/screenshots/mobile-preview.webp)

---

## Quickstart

### CLI Usage (Node 22.18+ / Node 24)

```bash
# Install globally or run via npx
npm install -g house-diagram

# Scaffold one of the 5 built-in capability house specs
house-diagram init architecture.house.yaml --example multi-domain-commerce

# Validate semantics (strict mode promotes warnings to errors)
house-diagram check architecture.house.yaml --strict

# Compile desktop poster + 375px mobile reflow + Mermaid + post-compile lint
house-diagram compile architecture.house.yaml \
  -o out/architecture.svg \
  --responsive \
  --mermaid out/architecture.mmd \
  --lint \
  --strict

# Lint ANY standalone SVG (LLM-generated, hand-edited, or exported)
house-diagram lint examples/broken-ai-sample.svg --json

# Repair a broken AI SVG into editable House YAML + clean 0-error SVG
house-diagram repair examples/broken-ai-sample.svg \
  -o out/repaired.house.yaml \
  --compile out/repaired.svg \
  --responsive \
  --json

# Check bilingual zh / en structural parity
house-diagram compare examples/multi-domain-commerce.zh.house.yaml examples/multi-domain-commerce.house.yaml
```

### Install as an AI Coding-Agent Skill

```bash
npx skills add Liyuk/house-diagram
```

The bundled skill at [`skills/house-diagram/SKILL.md`](skills/house-diagram/SKILL.md) enforces diagram-selection judgment before generating any YAML or SVG, requires a structural outline first, and gates handoff on `0 errors, 0 warnings`.

---

## How It Compares

| Tool | Primary Role | House Grammar & Bilingual Parity | Standalone SVG Visual Lint | CJK + Ambiguous-Width + `<tspan>` | `375px` Mobile Check & Reflow | Runtime |
| --- | --- | --- | --- | --- | --- | --- |
| **`house-diagram`** | Capability house compiler + visual SVG linter | Yes (`roof.goal` tension, 3–5 layers, rails, `compare`) | Yes (6 categories + JSON repair hints + `repair` to YAML) | Yes (independent `<tspan>` + UAX #11 widths) | Yes (`375px` gate + `--mobile` reflow) | Node ESM, zero browser |
| `bybit-exchange/svg-diagram` | Agent SVG skill + `svg-lint` | Fixed house style only; no DSL compiler | Partial (no box-over-box overlap check) | Concatenates `<tspan>`; Ambiguous-Width -42% | No | Node ESM |
| Mermaid | Universal text-to-diagram | Generic `flowchart TB` / `block-beta` | No | Browser SVG DOM only | No | JS / browser |
| D2 | Declarative architecture DSL | Graph layout, no house invariant/rail grammar | Syntax/glob validate only | Go engine | No | Go binary / heavy WASM |
| Eraser / `eraser-diagrams` | AI engineering diagrams | Proprietary SaaS / JSON renderer | Font measurement only | Chromium runtime | No | SaaS / Chromium |
| SVGO | SVG XML/path minifier | No | Explicitly out of scope (`#1425`) | No | No | Node |

See [docs/COMPETITIVE_LANDSCAPE.md](docs/COMPETITIVE_LANDSCAPE.md) for the full 8-tool competitive matrix and [docs/PROJECT_STORY.md](docs/PROJECT_STORY.md) for engineering design trade-offs.

---

## Who Should NOT Use This

Be explicit about where `house-diagram` is the wrong tool:

- **Sequence, dependency, decision, or state-machine diagrams?** Use **Mermaid**, **D2**, or **PlantUML**. Capability houses flatten causality into ownership layers and obscure execution order.
- **Live codebase-to-C4 or cloud infrastructure topology?** Use **LikeC4**, **Structurizr**, **Diagrams (`mingrammer/diagrams`)**, or **Eraser**.
- **Rapid freehand whiteboarding or slide illustrations?** Use **Excalidraw**, **Whimsical**, or **Napkin AI**.
- **Enterprise portfolio heatmaps with 40+ capabilities bound to CMDB metrics?** Use **Lucidchart** or dedicated EA tools (ArchiMate / LeanIX). House diagrams intentionally cap layers (`3–5`) and modules (`2–5`) for human comprehension.
- **Personal essays, single-incident postmortems, or narratives without a structural boundary argument?** Use **prose only**.

---

## Development & Contributing

```bash
npm ci
npm run typecheck    # Strict TypeScript check
npm test             # Node built-in test runner (tests/*.test.ts)
npm run build        # Emit dist/ ESM + types
npm run build:demo   # Bundle zero-CDN docs/playground.js
npm run verify:bbox  # Headless Chromium getBBox() check over all 20 compiled SVGs
npm pack --dry-run   # Inspect published npm tarball contents
```

Have a broken AI-generated SVG? See [CONTRIBUTING.md](./CONTRIBUTING.md) and submit it via the [Broken AI SVG Linter Fixture](https://github.com/Liyuk/house-diagram/issues/new?template=broken-ai-svg.yml) template! For vulnerability reports, see [SECURITY.md](./SECURITY.md).

## License

[MIT](./LICENSE)
