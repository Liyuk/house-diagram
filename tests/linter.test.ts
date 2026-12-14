import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { compileHouseToSvg, lintSvg, parseHouseSpec } from '../src/index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BROKEN_SVG = readFileSync(path.resolve(__dirname, '../examples/broken-ai-sample.svg'), 'utf8');

test('catches all expected AI SVG failure modes on broken-ai-sample.svg', () => {
  const report = lintSvg(BROKEN_SVG);
  assert.equal(report.ok, false);
  const codes = new Set(report.diagnostics.map((d) => d.code));

  for (const expectedCode of [
    'IMG_EXTERNAL_FONT_IMPORT',
    'UNDEFINED_URL_REF',
    'CSS_SELECTOR_TYPO',
    'CSS_UNUSED_SELECTOR',
    'TEXT_OVERFLOW_CARD',
    'TSPAN_LINE_COLLAPSE',
    'BOX_OVERLAP',
    'MOBILE_FONT_TOO_SMALL',
    'LOW_CONTRAST',
  ]) {
    assert.ok(codes.has(expectedCode), `Expected diagnostic code ${expectedCode}, got ${[...codes]}`);
  }
});

test('measures multi-line <tspan> lines independently rather than concatenating as one line', () => {
  const cleanMultiLine = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 375 220">
    <title>Multi-line tspan test</title>
    <rect x="0" y="0" width="375" height="220" fill="#ffffff"/>
    <rect x="20" y="20" width="160" height="100" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="32" y="48" fill="#0f172a" font-size="12">
      <tspan x="32">First short line</tspan>
      <tspan x="32" dy="18">Second short line</tspan>
      <tspan x="32" dy="18">Third short line</tspan>
    </text>
  </svg>`;
  const cleanReport = lintSvg(cleanMultiLine, { strict: true });
  assert.equal(cleanReport.ok, true, `Unexpected failures: ${JSON.stringify(cleanReport.diagnostics)}`);

  const overflowingSecondLine = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 375 220">
    <title>Overflow second tspan</title>
    <rect x="0" y="0" width="375" height="220" fill="#ffffff"/>
    <rect x="20" y="20" width="140" height="100" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="32" y="48" fill="#0f172a" font-size="12">
      <tspan x="32">Short header</tspan>
      <tspan x="32" dy="18">This second wrapped line overflows card edge</tspan>
    </text>
  </svg>`;
  const badReport = lintSvg(overflowingSecondLine);
  assert.ok(badReport.diagnostics.some((d) => d.code === 'TEXT_OVERFLOW_CARD'));
});

test('handles <g transform="translate(...)"> coordinates, <foreignObject>, and unescaped &', () => {
  const transformedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">
    <title>Transform &amp; foreignObject</title>
    <rect x="0" y="0" width="400" height="260" fill="#ffffff"/>
    <g transform="translate(50, 40)">
      <rect x="0" y="0" width="130" height="80" fill="#f1f5f9" stroke="#94a3b8"/>
      <text x="12" y="34" fill="#0f172a" font-size="12">Alpha & Beta overflow test</text>
    </g>
    <foreignObject x="10" y="150" width="200" height="40"><div>HTML</div></foreignObject>
  </svg>`;

  const report = lintSvg(transformedSvg);
  const codes = new Set(report.diagnostics.map((d) => d.code));
  assert.ok(codes.has('XML_UNESCAPED_AMPERSAND'));
  assert.ok(codes.has('IMG_FOREIGN_OBJECT'));
  assert.ok(codes.has('TEXT_OVERFLOW_CARD'));
});

test('enforces 375px mobile font thresholds (<7 error, <9.5 warning, >=9.5 pass)', () => {
  const makeSvg = (fontSize: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 200">
    <title>Threshold</title>
    <rect x="0" y="0" width="750" height="200" fill="#ffffff"/>
    <text x="24" y="80" fill="#0f172a" font-size="${fontSize}">Legibility check</text>
  </svg>`;

  // At 750px viewBox, scale = 0.5
  const errReport = lintSvg(makeSvg(12)); // 6px effective
  assert.ok(errReport.diagnostics.some((d) => d.code === 'MOBILE_FONT_TOO_SMALL' && d.severity === 'error'));

  const warnReport = lintSvg(makeSvg(16)); // 8px effective
  assert.ok(warnReport.diagnostics.some((d) => d.code === 'MOBILE_FONT_SUBOPTIMAL' && d.severity === 'warning'));

  const passReport = lintSvg(makeSvg(20)); // 10px effective
  assert.equal(passReport.ok, true);
  assert.equal(passReport.summary.warnings, 0);
});

test('verifies alpha-composited background contrast and spec-vs-SVG drift', () => {
  const lowAlphaOverLight = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 375 180">
    <title>Contrast check</title>
    <rect x="0" y="0" width="375" height="180" fill="#f5f5f5"/>
    <rect x="20" y="20" width="335" height="80" fill="#bf4520" fill-opacity="0.08"/>
    <text x="40" y="65" fill="#1f2430" font-size="14">Dark ink on 8% tint passes WCAG</text>
  </svg>`;
  const r1 = lintSvg(lowAlphaOverLight, { strict: true });
  assert.equal(r1.ok, true, `Unexpected contrast failure: ${JSON.stringify(r1.diagnostics)}`);

  // Spec drift detection
  const spec = parseHouseSpec(`
title: Drift Test House
roof:
  goal: Keep specs synchronized while iterating on design
layers:
  - title: L1
    modules: [ModAlpha, ModBeta]
  - title: L2
    modules: [ModGamma, ModDelta]
  - title: L3
    modules: [ModEpsilon, ModZeta]
bottomBar:
  invariant: Spec changes always trigger SVG recompilation.
`).spec!;
  const { svg } = compileHouseToSvg(spec, { mode: 'mobile' });
  const staleSpec = structuredClone(spec);
  staleSpec.layers[0]!.modules[0]!.title = 'Completely Different Module';

  const driftReport = lintSvg(svg, { spec: staleSpec });
  assert.ok(driftReport.diagnostics.some((d) => d.code === 'SPEC_SVG_DRIFT'));
});
