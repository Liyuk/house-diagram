import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BUILTIN_EXAMPLES,
  VALID_THEMES,
  compileHouseToMermaid,
  compileHouseToSvg,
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
