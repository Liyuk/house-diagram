import assert from 'node:assert/strict';
import test from 'node:test';
import { compareSpecs, parseHouseSpec, validateHouseSemantics } from '../src/index.ts';
import { BUILTIN_EXAMPLES, getBuiltinExample } from '../src/examples/catalog.ts';

test('parses YAML and equivalent JSON identically', () => {
  const example = getBuiltinExample('comment-101')!;
  const yamlRes = parseHouseSpec(example.yaml);
  assert.ok(yamlRes.spec);
  assert.equal(yamlRes.diagnostics.length, 0);

  const jsonRes = parseHouseSpec(JSON.stringify(yamlRes.spec));
  assert.ok(jsonRes.spec);
  assert.equal(jsonRes.diagnostics.length, 0);
  assert.deepEqual(jsonRes.spec, yamlRes.spec);
});

test('rejects roof.goal that repeats title or names a generic subject', () => {
  const specSource = `
title: System Architecture
roof:
  goal: System Architecture
layers:
  - title: L1
    modules: [M1, M2]
  - title: L2
    modules: [M3, M4]
  - title: L3
    modules: [M5, M6]
bottomBar:
  invariant: Modules must never bypass the core ledger boundary.
`;
  const parsed = parseHouseSpec(specSource);
  assert.ok(parsed.spec);
  const diags = validateHouseSemantics(parsed.spec, parsed.rawFlags);
  assert.ok(diags.some((d) => d.code === 'ROOF_REPEATS_TITLE' && d.severity === 'error'));
});

test('flags missing tension in roof.goal as warning by default and error in strict mode', () => {
  const specSource = `
title: Data Mesh Platform
roof:
  goal: Organize analytics pipelines across domains
layers:
  - title: Ingestion
    modules:
      - title: Streams
        items: [kafka, schema]
      - title: Batch
        items: [cdc, snapshots]
  - title: Serving
    modules:
      - title: Marts
        items: [sql, views]
      - title: Catalog
        items: [lineage, ownership]
  - title: Governance
    modules:
      - title: Policy
        items: [acl, retention]
      - title: Quality
        items: [freshness, tests]
bottomBar:
  invariant: Domain teams own their raw streams while platform enforces shared schema contracts.
`;
  const parsed = parseHouseSpec(specSource);
  assert.ok(parsed.spec);

  const defaultDiags = validateHouseSemantics(parsed.spec, parsed.rawFlags);
  const warn = defaultDiags.find((d) => d.code === 'ROOF_MISSING_TENSION');
  assert.ok(warn);
  assert.equal(warn.severity, 'warning');

  const strictDiags = validateHouseSemantics(parsed.spec, parsed.rawFlags, { strict: true });
  const err = strictDiags.find((d) => d.code === 'ROOF_MISSING_TENSION');
  assert.ok(err);
  assert.equal(err.severity, 'error');
});

test('enforces layer bounds (3-5) and module bounds (2-5) and omits empty rails', () => {
  const specSource = `
title: Too Few Layers
roof:
  goal: Deliver fast updates while keeping tenant state isolated
leftRail:
  title: Entry
  items: []
layers:
  - title: Only Layer One
    modules:
      - title: Single Module
        items: [one]
  - title: Only Layer Two
    modules: [A, B, C, D, E, F]
bottomBar:
  invariant: Tenant boundaries stay strict across all modules.
`;
  const parsed = parseHouseSpec(specSource);
  assert.ok(parsed.spec);
  assert.equal(parsed.spec.leftRail, undefined, 'empty leftRail must be omitted automatically');

  const diags = validateHouseSemantics(parsed.spec, parsed.rawFlags);
  assert.ok(diags.some((d) => d.code === 'EMPTY_RAIL'));
  assert.ok(diags.some((d) => d.code === 'LAYER_COUNT_OUT_OF_RANGE' && d.severity === 'error'));
  const moduleRangeErrors = diags.filter((d) => d.code === 'MODULE_COUNT_OUT_OF_RANGE');
  assert.equal(moduleRangeErrors.length, 2);
});

test('bilingual parity check passes for all 5 paired examples and catches mismatched module IDs', () => {
  assert.equal(BUILTIN_EXAMPLES.length, 5);
  for (const ex of BUILTIN_EXAMPLES) {
    const enSpec = parseHouseSpec(ex.yaml).spec!;
    const zhSpec = parseHouseSpec(ex.zhYaml).spec!;
    const parity = compareSpecs(zhSpec, enSpec);
    assert.equal(
      parity.equal,
      true,
      `Expected 100% parity for ${ex.id}, got: ${JSON.stringify(parity.diagnostics)}`,
    );
  }

  const commerce = getBuiltinExample('multi-domain-commerce')!;
  const enSpec = parseHouseSpec(commerce.yaml).spec!;
  const zhSpec = parseHouseSpec(commerce.zhYaml).spec!;

  const mutatedZh = structuredClone(zhSpec);
  mutatedZh.layers[1]!.modules[0]!.id = 'renamed-catalog';
  const badParity = compareSpecs(mutatedZh, enSpec);
  assert.equal(badParity.equal, false);
  assert.ok(badParity.diagnostics.some((d) => d.code === 'PARITY_MODULE_ID'));
});
