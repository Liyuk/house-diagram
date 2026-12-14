# Competitive Landscape & Architectural Positioning

> **Research baseline:** 2026-12-14  
> **Scope:** Market and tooling landscape for `house-diagram` — goal-driven capability house compiler, standalone visual SVG linter, agent skill, and static browser verification playground.

---

## 1. Thesis & Explicit Non-Goals

A capability house diagram is a **structural capability map**—not a literal building metaphor and not a generic box-and-arrow graph.

### Core Principles
1. **Goal-driven top-to-bottom hierarchy:**
   - **Roof:** One sentence naming the architectural **design goal** *and the tension or constraint it must resolve* (e.g., *"Reuse stable capabilities while keeping local differences governable"*), never a subject noun repeating the title (such as *"System Architecture"*).
   - **Body (3–5 layers, 2–5 modules/layer):** Layers separate distinct kinds of responsibility, stability, or decision (answering *"what kind of thing belongs here?"*, not *"which team owns it?"*). Modules optionally carry a second-level classification list (`Commerce: price · inventory · orders · entitlements`).
   - **Bottom bar (invariant):** One judgment statement defining what may vary, what must remain stable, and what crosses an architectural boundary.
   - **Optional semantic rails:** Left rail for entry conditions, context, or scope; right rail for governance, constraints, or operationalization. **Empty rails are omitted** rather than padded for symmetry.
2. **Semantic source vs. precision rendering medium:**
   - Mermaid (`flowchart TB`) serves as a diffable semantic source of truth.
   - Whenever Mermaid collapses into unreadable miniature text or loses poster-level spatial grammar, the figure compiles to **deterministic self-contained SVG**, preserving Mermaid as the structural model.
3. **Desktop + narrow mobile legibility (`375px`):**
   - A diagram that shrinks into an unreadable miniature poster on mobile must either reflow (`--mobile`) or flag sub-threshold effective font sizes.
4. **Bilingual (`zh` / `en`) structural equivalence & label discipline:**
   - Paired `zh` and `en` capability maps share identical layer IDs, module IDs, and rails—making accurate CJK + East Asian Ambiguous-Width + Latin width measurement essential.

### Production Failure Modes This Addresses
Real-world hand-authored and LLM-generated SVGs routinely ship four silent defects when no automated visual gate exists:
- **Horizontal card overflow:** Long titles or mixed CJK/Ambiguous-Width labels spill past fixed `<rect>` boundaries.
- **Silent CSS selector drift:** Typos such as `class="node-name-name"` instead of `.node-name` silently drop `text-anchor: middle` and font sizing without raising an XML error.
- **Standalone `<img>` portability traps:** Embedded `@import url('https://fonts.googleapis.com/...')` rules are blocked by browsers inside `<img src="...svg">` tags, falling back to unmeasured local fonts.
- **Mobile shrink-to-unreadable:** `960px–1120px` wide canvases scale down to `~0.33×–0.39×` on a `375px` phone screen, crushing `9px–11px` labels down to `~3.0–4.3px`.

### Explicit Non-Goals
- **Not** a call-graph, sequence diagram, decision flowchart, or lifecycle state machine.
- **Not** decorative polish added to essays or incident posts that lack structural arguments.
- **Not** an infinite-canvas brainstorming whiteboard or slide-deck beautifier.
- **Not** a live-synced cloud infrastructure / Terraform topology scanner.

---

## 2. Competitor Comparison Matrix (Verified 2026-12)

| Name & URL | License / Pricing | Verified 2026-12 Traction | Core Positioning | Architecture & Deployment Friction | Privacy / Data Boundary | AI Integration | Real Strengths | Real Limitations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Mermaid** (`mermaid-js/mermaid`)<br>https://github.com/mermaid-js/mermaid | OSS: **MIT**<br>Cloud (`Mermaid AI`): Free tier; Plus $10/user/mo; Premium $20/user/mo | **91,445 stars** (TypeScript) | Universal Markdown-embedded text-to-diagram standard | DOM-less rendering in Node/workers/browsers; CLI uses headless browser for PNG/PDF | OSS runs 100% local. Cloud SaaS is SOC 2; paid prompts excluded from training | Native `Mermaid AI` SaaS, API, and MCP server | Ubiquitous Markdown/GitHub support; clean semantic source; 20+ diagram types | `flowchart TB` / `block-beta` cannot guarantee poster-grade house rails, fixed column proportions, or mobile reflow; dense diagrams shrink to tiny SVG text; no SVG visual linter |
| **D2** (`d2lang/d2`)<br>https://github.com/d2lang/d2 | **MPL-2.0** | **26,162 stars** (Go) | Modern declarative diagram language for software architecture & specs | Native Go CLI (`d2`), `d2 validate`, native PNG/SVG/PDF/PPTX without Chromium; browser WASM bundle is heavy (~8 MB) | 100% local binary execution | Ships official `skills/d2/SKILL.md` + `d2 mcp` | Crisp theming, orthogonal/TALA/ELK routing, accessible `<title>`/`<desc>`, deterministic `d2 fmt` | `d2 validate` checks syntax/globs, not post-render SVG overflow, CJK widths, or mobile legibility; lacks goal-driven roof/rail/invariant grammar |
| **LikeC4** (`likec4/likec4`)<br>https://github.com/likec4/likec4 | **MIT** | **6,549 stars** (TypeScript) | C4-inspired Architecture-as-Code with live interactive views | Node/Vite/React toolchain + LSP + static SPA export | 100% local / self-hosted SPA | Built-in `likec4 mcp` | Typed architecture model with multi-view drill-down, APCA contrast tags, `likec4 validate` | Built around C4 elements and relationships rather than layered capability-house posters or semantic rails; no standalone SVG linter |
| **Excalidraw** (`excalidraw/excalidraw`)<br>https://github.com/excalidraw/excalidraw | OSS: **MIT**<br>Hosted **Excalidraw+** SaaS | **137,388 stars** (TypeScript) | Hand-drawn collaborative whiteboard & React canvas | Static PWA or React component; exports `.excalidraw` JSON, SVG, PNG | `excalidraw.com` is local-first & E2EE; AI features call external LLM APIs | Text-to-Diagram, `mermaid-to-excalidraw`, Wireframe-to-Code | Zero-friction sketching, strong E2EE story, easy manual polish | Manual canvas placement breaks diffable Git review; sketchy aesthetic clashes with crisp capability posters; zero structural house rules or CJK/mobile SVG lint |
| **SVGO** (`svg/svgo`)<br>https://github.com/svg/svgo | **MIT** | **22,874 stars** (JavaScript) | Industry-standard SVG XML/path optimizer and minifier | Lightweight Node.js CLI & library; zero browser dependency | 100% local Node execution | None (AST transform) | Cuts redundant metadata/whitespace cleanly; extensible AST plugins | Explicitly rejects visual/semantic linting (`svg/svgo#1425`); precision rounding can alter overlapping shapes; checks zero layout, overflow, CJK, or mobile metrics |
| **`bybit-exchange/svg-diagram`**<br>https://github.com/bybit-exchange/svg-diagram | **MIT** | **702 stars** (JavaScript) | Agent skill + zero-dep Node `svg-lint` for hand-placed SVG house style | Plain `SKILL.md` + Node ESM CLI (`svg-lint.mjs`) with 12 checks + JSON repair output | 100% local Node CLI; zero network calls | Built explicitly for Claude Code, Codex, Cursor, OpenCode (`npx skills add`) | Closest live precedent for AI SVG verification: CJK vs Latin width table, arrow clearance, `viewBox` padding, actionable repair messages | Verified blind spots: (1) no compiler—LLMs still hand-compute SVG coordinates; (2) box-over-box overlap is unchecked; (3) `<tspan>` multi-line text concatenates as one line; (4) East Asian Ambiguous-Width chars price as Latin (-42%); (5) no mobile viewport check; (6) no goal-driven house-diagram grammar |
| **Eraser / DiagramGPT** (`eraser.io` + `eraserlabs/eraser-diagrams`) | SaaS: Free (3 files); Business $45/user/mo<br>OSS renderer: **MIT** | OSS `eraser-diagrams`: **334 stars** (TypeScript) | AI-native engineering architecture diagrams paired with design docs | Cloud SaaS + GitHub app; OSS `eraser-diagrams` takes JSON and runs **Chromium** to measure fonts/icons | SaaS uploads prompts/repos to Eraser cloud; OSS runs locally | DiagramGPT + `eraser-io` agent skills | Cloud/infra icon catalog, paired doc+diagram editing, Chromium measurement prevents simple text clipping | Proprietary SaaS DSL; Chromium runtime required for OSS renderer; outputs PNG/HTML rather than clean standalone SVG; no house-diagram taxonomy or standalone SVG linter |
| **Napkin AI** (`napkin.ai`) | Free (watermarked); Plus $9/user/mo; Pro $22/user/mo | Commercial AI visual SaaS | Prose-to-infographic / slide-visual generator | Closed cloud web app; exports PPTX/PDF/PNG/SVG | SOC 2 Type II, ISO 27001, GDPR; cloud-hosted | Prompt/prose-to-visual generation | Fast conceptual diagrams from long prose with zero design skill | Non-deterministic output; not code/Git-diffable; no formal architectural grammar or CJK/mobile SVG verification gate |

### Adjacent Tools Checked
- **Diagrams (`mingrammer/diagrams`, MIT, 42,859 stars, Python):** Python-to-Graphviz cloud-icon renderer; strong for AWS/GCP/K8s topology, weak for layered capability houses, bilingual typography, or visual SVG linting.
- **PlantUML (`plantuml/plantuml`, LGPL-3.0, 13,473 stars, Java):** Mature UML/C4 text standard; default visual aesthetic is dated and lacks house-poster composition or SVG geometry lint.
- **Kroki (`yuzutech/kroki`, MIT, 4,431 stars):** Unified HTTP gateway for 25+ diagram engines; solves rendering infrastructure, not authoring semantics or SVG quality gates.
- **`Sunwood-ai-labs/draw-io-skill` (MIT, 51 stars):** `.drawio` XML generation + SVG overlap checker tied to `.drawio` exports rather than declarative house compilation or mobile legibility.
- **`ngocanhnckh/renderlint` (MIT, 849 stars):** Playwright visual linter for web UIs across phone/tablet/desktop widths; targets full web frameworks rather than lightweight SVG CLI workflows.

---

## 3. Whitespace & 5 Differentiators Built Into `house-diagram`

No single open-source tool previously combined a **goal-driven capability-house compiler** with a **standalone, zero-browser visual SVG linter** covering CJK, Ambiguous-Width symbols, `<tspan>` wrapping, box collisions, `<img>` hygiene, and `375px` mobile legibility:

1. **Dual-Target Goal-Driven Compiler (`house.yaml`/`.json` → Self-Contained SVG + Canonical Mermaid):** Rejects title-echo `roof.goal` strings, caps layers (`3–5`) and modules (`2–5`), automatically omits empty rails, renders the bottom invariant, and supports bilingual `zh`/`en` structural parity (`compare`).
2. **Standalone Visual SVG Linter (`house-diagram lint`):** Works on *any* SVG (compiler output, Claude Artifacts, hand-edited SVGs) with zero Chromium dependency—fixing `bybit-exchange/svg-diagram`'s verified blind spots (independent `<tspan>` line measurement, Ambiguous-Width glyph pricing, box-over-box overlap graph, CSS selector typo detection, `@import` / `<foreignObject>` `<img>` hygiene, and WCAG alpha-composited contrast).
3. **375px Mobile Legibility Gate + `--mobile` Reflow:** Computes `effectivePx = fontSize * (375 / viewBoxWidth)` (`< 7px` fail, `< 9.5px` warn) and compiles a dedicated `375px` vertical reflow (`--mobile` / `--responsive`) with `>= 10.5px` effective typography.
4. **Zero-Server Browser Playground Focused on Verification:** Split-pane live compiler + scale ruler + clickable bounding-box lint overlay + "Broken AI SVG vs Clean" diff inspector (`docs/index.html`).
5. **Drop-In `SKILL.md` Operationalizing Judgment Before Syntax:** Gates whether a house diagram is warranted at all, enforces planning before syntax, and requires `0 errors, 0 warnings` before handoff (`skills/house-diagram/SKILL.md`).

---

## 4. "Who Should NOT Use This" Honesty Mapping

- **Need sequence, dependency, state-machine, or decision flowcharts?** Use **Mermaid**, **D2**, or **PlantUML**. House diagrams flatten causality into structural ownership layers; forcing call sequences into a capability house obscures control flow.
- **Need live codebase-to-C4 topology or cloud infra diagrams?** Use **LikeC4**, **Structurizr**, **Diagrams (`mingrammer/diagrams`)**, or **Eraser**.
- **Need rapid freehand whiteboarding or AI slide illustrations?** Use **Excalidraw**, **Whimsical**, or **Napkin AI**.
- **Need enterprise portfolio heatmaps across 40+ capabilities linked to CMDBs?** Use dedicated EA tools (ArchiMate / LeanIX). House diagrams intentionally cap layers (`3–5`) and modules (`2–5`) for single-article comprehension.
- **Writing a personal essay or narrative without a structural boundary argument?** Use **prose only**.
