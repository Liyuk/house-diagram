import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BUILTIN_EXAMPLES,
  VALID_THEMES,
  compileHouseToMermaid,
  compileHouseToSvg,
  getBuiltinExample,
  lintSvg,
  parseHouseSpec,
} from '../src/index.ts';

test('compiles all built-in examples cleanly in desktop and mobile modes across themes', () => {
  for (const ex of BUILTIN_EXAMPLES) {
    const sources = ex.zhYaml ? [ex.yaml, ex.zhYaml] : [ex.yaml];
    for (const source of sources) {
      const parsed = parseHouseSpec(source);
      assert.ok(parsed.spec);

      const desktop = compileHouseToSvg(parsed.spec, { mode: 'desktop' });
      assert.ok(!desktop.svg.includes('@import'), 'Compiled SVG must not contain external @import');
      assert.ok(!desktop.svg.includes('<foreignObject'), 'Compiled SVG must not emit <foreignObject>');

      const desktopLint = lintSvg(desktop.svg, {
        viewport: 'desktop',
        strict: true,
        spec: parsed.spec,
        rawFlags: parsed.rawFlags,
      });
      assert.equal(
        desktopLint.ok,
        true,
        `Desktop SVG for ${ex.id} (${parsed.spec.locale}) failed lint: ${JSON.stringify(desktopLint.diagnostics)}`,
      );

      const mobile = compileHouseToSvg(parsed.spec, { mode: 'mobile' });
      const mobileLint = lintSvg(mobile.svg, {
        viewport: 'all',
        strict: true,
        spec: parsed.spec,
        rawFlags: parsed.rawFlags,
      });
      assert.equal(
        mobileLint.ok,
        true,
        `Mobile SVG for ${ex.id} (${parsed.spec.locale}) failed 375px lint: ${JSON.stringify(mobileLint.diagnostics)}`,
      );
      assert.ok((mobileLint.metrics.minEffectiveMobilePx ?? 0) >= 10.5);
    }
  }
});

test('all 5 themes pass WCAG contrast and visual linting with 0 errors and 0 warnings', () => {
  const baseSpec = parseHouseSpec(BUILTIN_EXAMPLES[0]!.yaml).spec!;
  for (const theme of VALID_THEMES) {
    const themed = { ...baseSpec, theme };
    const { svg } = compileHouseToSvg(themed, { mode: 'mobile' });
    const report = lintSvg(svg, { viewport: 'all', strict: true, spec: themed });
    assert.equal(
      report.ok,
      true,
      `Theme "${theme}" failed strict lint: ${JSON.stringify(report.diagnostics)}`,
    );
  }
});

test('omits empty rails cleanly and expands central body to full width', () => {
  const spec = parseHouseSpec(`
title: Rail-Free Core Platform
roof:
  goal: Isolate ledger facts while allowing stateless compute scaling
leftRail:
  items: []
layers:
  - title: Layer A
    modules: [Alpha, Beta]
  - title: Layer B
    modules: [Gamma, Delta]
  - title: Layer C
    modules: [Epsilon, Zeta]
bottomBar:
  invariant: Compute workers remain stateless and commit state transitions only through ledger RPC.
`).spec!;

  const { svg, layout } = compileHouseToSvg(spec, { mode: 'desktop', width: 1080 });
  assert.equal(layout.leftRail, undefined);
  assert.equal(layout.rightRail, undefined);
  assert.ok(!svg.includes('data-house-role="left-rail"'));
  assert.equal(layout.layers[0]!.width, layout.roof.width);

  const mmd = compileHouseToMermaid(spec);
  assert.ok(mmd.startsWith('flowchart TB'));
  assert.ok(!mmd.includes('LEFT_RAIL'));
  assert.ok(mmd.includes('ROOF --> BODY'));
  assert.ok(mmd.includes('BODY --> INVARIANT'));
});

test('aligns sibling module card dividers, centers 1-line titles, clips roof accent bar, and preserves >= 14px bottomBar padding', () => {
  const commerce = parseHouseSpec(getBuiltinExample('multi-domain-commerce')!.yaml).spec!;
  const { svg, layout } = compileHouseToSvg(commerce, { mode: 'desktop' });

  // Roof accent bar uses a matching clipPath defined in <defs>
  assert.ok(svg.includes('<clipPath id="hd-multi-domain-commerce-desktop-roof-clip">'));
  assert.ok(svg.includes('clip-path="url(#hd-multi-domain-commerce-desktop-roof-clip)"'));

  // Sibling cards in layer 0 share aligned dividerY; 1-line sibling titles center in the 2-line header slot
  const layer0 = layout.layers[0]!;
  const dividerYs = layer0.modules.map((m) => m.dividerY);
  assert.ok(Math.max(...dividerYs) - Math.min(...dividerYs) === 0, `Misaligned dividers: ${dividerYs}`);
  const oneLineTitleYs = layer0.modules.filter((m) => m.titleText.lines.length === 1).map((m) => m.titleText.y);
  assert.ok(oneLineTitleYs.length === 2);
  assert.equal(oneLineTitleYs[0], oneLineTitleYs[1]);
  assert.ok(oneLineTitleYs[0]! > layer0.modules[0]!.titleText.y);

  // Layer index pills (28x21) and module badges (h=18) use optical centering formula
  assert.equal(layer0.indexBox.width, 28);
  assert.equal(layer0.indexBox.height, 21);
  const modBadge = layer0.modules[0]!.badgeBox!;
  assert.equal(modBadge.height, 18);

  // bottomBar bottom padding >= 14px below last text visual descender
  const lastBlock = layout.bottomBar.noteText ?? layout.bottomBar.invariantText;
  const lastDescender =
    lastBlock.y + (lastBlock.lines.length - 1) * lastBlock.lineHeight + lastBlock.fontSize * 0.25;
  const padBottom = layout.bottomBar.y + layout.bottomBar.height - lastDescender;
  assert.ok(padBottom >= 14, `Expected bottomBar padding >= 14px, got ${padBottom}`);
});

test('uses uniform item list style per layer and emits portable SVG IDs with inline font-family', () => {
  for (const ex of BUILTIN_EXAMPLES) {
    for (const src of [ex.yaml, ex.zhYaml]) {
      const spec = parseHouseSpec(src).spec!;
      for (const mode of ['desktop', 'mobile'] as const) {
        const { layout } = compileHouseToSvg(spec, { mode });
        for (const layer of layout.layers) {
          const styles = new Set<'bullet' | 'middot' | 'plain'>();
          for (const mod of layer.modules) {
            if (!mod.itemsText) continue;
            const lines = mod.itemsText.lines;
            if (lines.some((l) => l.startsWith('• '))) {
              styles.add('bullet');
            } else if (lines.some((l) => l.includes(' · '))) {
              styles.add('middot');
            } else {
              styles.add('plain');
            }
          }
          assert.ok(styles.size <= 1, `Mixed item styles in ${ex.id} (${mode}) layer ${layer.id}: ${[...styles]}`);
          assert.ok(!styles.has('plain'), `Plain lines without bullets or middot in ${ex.id} (${mode}) layer ${layer.id}`);
        }
      }
    }
  }

  // Sanitized ID and inline font-family fallback preserve 0-error strict lint
  const customSpec = parseHouseSpec(`
id: my.custom/spec v1
title: Custom Portable SVG
roof:
  goal: Preserve typography across sanitizers while keeping boundaries isolated
layers:
  - title: L1
    modules:
      - title: Alpha
        items: [a1, a2]
      - title: Beta
        items: [b1, b2]
  - title: L2
    modules:
      - title: Gamma
        items: [g1, g2]
      - title: Delta
        items: [d1, d2]
  - title: L3
    modules:
      - title: Epsilon
        items: [e1, e2]
      - title: Zeta
        items: [z1, z2]
bottomBar:
  invariant: Inline font-family attributes complement scoped CSS rules.
`).spec!;
  const { svg } = compileHouseToSvg(customSpec, { mode: 'desktop' });
  assert.ok(svg.includes('id="hd-my-custom-spec-v1-desktop"'));
  assert.ok(svg.includes('#hd-my-custom-spec-v1-desktop .hd-sans'));
  assert.ok(svg.includes('font-family="system-ui,'));
  const report = lintSvg(svg, { viewport: 'desktop', strict: true, spec: customSpec });
  assert.equal(report.ok, true, `Portable SVG failed lint: ${JSON.stringify(report.diagnostics)}`);
});

test('compiles v2.0.0 1440px posters with groups, pills, meta, flowConnectors, all 5 themes, and Mermaid subgraphs', () => {
  for (const exId of ['global-commerce-os', 'production-ai-agent-platform'] as const) {
    const ex = getBuiltinExample(exId)!;
    for (const src of [ex.yaml, ex.zhYaml]) {
      const parsed = parseHouseSpec(src);
      assert.ok(parsed.spec);
      const { svg, layout } = compileHouseToSvg(parsed.spec, { mode: 'desktop' });
      assert.equal(layout.density, 'poster');
      assert.equal(layout.width, 1440);
      assert.ok(svg.includes('viewBox="0 0 1440 '));
      assert.ok(svg.includes('data-house-role="roof-metric"'));
      assert.ok(svg.includes('data-house-role="group"'));
      assert.ok(svg.includes('data-house-role="module-pill"'));
      assert.ok(svg.includes('data-house-role="module-meta"'));
      assert.ok(svg.includes('data-house-role="rail-section"'));
      assert.ok(svg.includes('data-house-role="flow-connector"'));
      assert.ok(svg.includes('data-house-role="invariant-pillar"'));

      // Verify split-stem flowConnectors stay strictly between adjacent layers without touching card borders
      assert.equal(layout.flowConnectors.length, layout.layers.length - 1);
      layout.flowConnectors.forEach((conn, idx) => {
        const upper = layout.layers[idx]!;
        const lower = layout.layers[idx + 1]!;
        assert.ok(conn.startY >= upper.y + upper.height);
        assert.ok(conn.endY <= lower.y);
        if (conn.pill) {
          assert.ok(conn.pill.box.y > conn.startY);
          assert.ok(conn.pill.box.y + conn.pill.box.height < conn.endY);
        }
      });
    }
  }

  // All 5 themes pass strict WCAG + visual lint on desktop 1440px and mobile 375px for global-commerce-os
  const posterSpec = parseHouseSpec(getBuiltinExample('global-commerce-os')!.yaml).spec!;
  for (const theme of VALID_THEMES) {
    const themed = { ...posterSpec, theme };
    for (const mode of ['desktop', 'mobile'] as const) {
      const { svg } = compileHouseToSvg(themed, { mode });
      const report = lintSvg(svg, {
        viewport: mode === 'desktop' ? 'desktop' : 'all',
        strict: true,
        spec: themed,
      });
      assert.equal(
        report.ok,
        true,
        `Poster theme "${theme}" (${mode}) failed strict lint: ${JSON.stringify(report.diagnostics)}`,
      );
    }
  }

  // Mermaid emitter emits nested G_<id> group subgraphs and labeled flow edges
  const mmd = compileHouseToMermaid(posterSpec);
  assert.ok(mmd.includes('subgraph G_'));
  assert.ok(mmd.includes('-->|"'));
});
