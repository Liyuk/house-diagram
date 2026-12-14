---
name: house-diagram
description: Use when an architecture doc, technical article, or platform overview needs a goal-driven capability house diagram — explaining how a platform, architecture, capability system, or engineering method is organized across layers, modules, classifications, rails, and invariants. Also use to visually lint any standalone SVG for overflow, box/text collisions, CSS selector typos, <img> hygiene, and 375px mobile legibility. Reach for Mermaid, D2, or PlantUML instead when the reader's question is call sequence, decision branching, or lifecycle state transitions.
---

# `house-diagram` — Goal-Driven Capability House Skill

A house diagram is a **structural capability map**, not a literal building metaphor and not a generic box-and-arrow graph.

## Step 1: Judgment before syntax (when NOT to use this)

Ask what question the figure answers before creating a file:

- **Use `house-diagram`** when the reader needs to see how a capability space is partitioned: what the design goal is, which responsibility layers exist, what modules and second-level classifications belong in each layer, and what architectural invariant governs boundaries.
- **Do NOT use `house-diagram`** for:
  - Call-graphs, request sequences, decision flowcharts, or lifecycle state machines (use Mermaid `sequenceDiagram`, `flowchart`, or `stateDiagram-v2`, or D2/PlantUML).
  - Live codebase-to-C4 or cloud infrastructure topology (use LikeC4, Structurizr, or `mingrammer/diagrams`).
  - Personal essays, incident postmortems, or single code walkthroughs that hold their argument in prose. Adding a structural diagram purely for visual polish degrades clarity.

## Step 2: Plan the semantic structure first

Fill out this outline before writing YAML or SVG:

```text
Title / framing:  [What system or capability space the reader is looking at]
Roof goal:        [One sentence: outcome + architectural tension/constraint — never repeat the title]
Left rail:        [Entry conditions / context / caller surfaces — OMIT if empty]
Central layers:   [3–5 responsibility layers ("what kind of thing belongs here?", not team org charts)]
                  [Each layer has 2–5 modules with second-level classifications]
Right rail:       [Governance / operational constraints / limits — OMIT if empty]
Bottom invariant: [One judgment statement: what may vary, what stays stable, and what crosses a boundary]
```

## Step 3: Author `.house.yaml` and verify semantics

Keep the YAML concise and localized per target language (`example.zh.house.yaml` + `example.house.yaml`), sharing identical ASCII `id` keys across layers and modules:

```bash
npx house-diagram check path/to/architecture.house.yaml --strict
# If maintaining zh + en bilingual siblings:
npx house-diagram compare path/to/arch.zh.house.yaml path/to/arch.house.yaml
```

Ensure:
1. `roof.goal` states an outcome and tension (e.g. `"Reuse stable capabilities while keeping local differences governable"`), never a subject noun echoing `title`.
2. `layers` has **3–5** layers; each layer has **2–5** modules with second-level `items`.
3. Empty `leftRail` or `rightRail` entries are omitted rather than padded for symmetry.

## Step 4: Compile desktop + mobile SVGs and canonical Mermaid

Never hand-compute SVG coordinates in an LLM response. Compile deterministically:

```bash
npx house-diagram compile architecture.house.yaml \
  -o public/images/architecture.svg \
  --responsive \
  --mermaid docs/architecture.mmd \
  --lint \
  --strict
```

This produces:
- `architecture.svg` — self-contained `1080px` desktop poster (no external `@import` fonts, safe inside `<img src="...svg">`).
- `architecture.mobile.svg` — reflowed `375px` vertical layout keeping every label `>= 10.5px` effective size on phones.
- `architecture.mmd` — canonical Mermaid `flowchart TB` semantic source for diffable Markdown/Git history.

## Step 5: Lint any standalone or hand-edited SVG before handoff

When auditing existing or externally generated SVGs:

```bash
npx house-diagram lint path/to/diagram.svg --strict --json
# Or pair with the semantic spec:
npx house-diagram lint path/to/diagram.svg --spec architecture.house.yaml --strict
```

Require **0 errors and 0 warnings** (or explicit `--viewport desktop` only when paired with a verified `.mobile.svg` in `<picture>`) before committing or opening a PR:
- Zero card or `viewBox` text overflows (ASCII, CJK, Ambiguous-Width `—`/`→`/`□`, and multi-line `<tspan>`).
- Zero box-over-box or text-over-text collisions.
- Zero external `@import` / `<foreignObject>` / CSS selector typos / undefined `url(#...)` markers.
- Accessible `<title>` + WCAG AA+ contrast.
