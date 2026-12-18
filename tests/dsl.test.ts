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

test('bilingual parity check passes for all 7 paired examples and catches mismatched module IDs', () => {
  assert.equal(BUILTIN_EXAMPLES.length, 7);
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

test('parses and validates v2.0.0 poster features, bounds, and diagnostics', () => {
  const badDensity = parseHouseSpec(`
title: Bad Density
density: ultra-wide
roof:
  goal: Test invalid density rejection without losing parser diagnostics
layers:
  - title: L1
    modules: [A, B]
  - title: L2
    modules: [C, D]
  - title: L3
    modules: [E, F]
bottomBar:
  invariant: Invalid density strings must emit a clear diagnostic.
`);
  assert.ok(badDensity.diagnostics.some((d) => d.code === 'INVALID_DENSITY'));

  const posterRes = parseHouseSpec(`
id: poster-test
title: Poster Validation Check
density: poster
roof:
  goal: Scale high-density capability groups while keeping tenancy boundaries strict
  metrics: ["64 Capabilities", "99.99% SLA"]
leftRail:
  title: Entry Channels
  sections:
    - title: Web & App
      items: [Storefront, Mobile SDK]
layers:
  - id: core
    title: Core Domain
    badge: L1
    columns: 2
    flowLabel: "writes ledger"
    groups:
      - id: g-dup
        title: Group One
        tone: info
        badge: "5 capabilities"
        modules:
          - id: m1
            title: Mod One
            tone: accent
            badge: Core
            items: [alpha, beta]
            pills: [gRPC, Kafka]
            meta: "p99 4ms"
          - id: m2
            title: Mod Two
            tone: warn
            items: [gamma, delta]
          - id: m3
            title: Mod Three
            items: [epsilon, zeta]
          - id: m4
            title: Mod Four
            items: [eta, theta]
          - id: m5
            title: Too Many In Group
            items: [iota, kappa]
      - id: g-dup
        title: Group Two (Duplicate ID + Empty Wait -> Ok 1 module)
        tone: ok
        modules:
          - id: m6
            title: Mod Six
            items: [lambda, mu]
  - id: l2
    title: Layer Two
    modules: [M7, M8]
  - id: l3
    title: Layer Three
    modules: [M9, M10]
  - id: l4
    title: Layer Four
    modules: [M11, M12]
  - id: l5
    title: Layer Five
    modules: [M13, M14]
  - id: l6
    title: Layer Six (Allowed in Poster up to 8)
    modules: [M15, M16]
bottomBar:
  invariant: Domain writes commit exclusively through signed ledger boundaries.
  pillars:
    - title: Boundary 1
      detail: Immutable events
    - title: Boundary 2
      detail: Tenant isolation
`);
  assert.ok(posterRes.spec);
  assert.equal(posterRes.diagnostics.length, 0);
  assert.equal(posterRes.spec.density, 'poster');
  assert.deepEqual(posterRes.spec.roof.metrics, ['64 Capabilities', '99.99% SLA']);
  assert.equal(posterRes.spec.leftRail?.sections?.length, 1);
  assert.equal(posterRes.spec.bottomBar.pillars?.length, 2);

  const diags = validateHouseSemantics(posterRes.spec, posterRes.rawFlags, { strict: true });
  // 6 layers and 6 modules in L1 are allowed in poster mode (up to 8)
  assert.ok(!diags.some((d) => d.code === 'LAYER_COUNT_OUT_OF_RANGE'));
  assert.ok(!diags.some((d) => d.code === 'MODULE_COUNT_OUT_OF_RANGE'));
  // Group errors should trigger
  assert.ok(diags.some((d) => d.code === 'DUPLICATE_GROUP_ID'));
  assert.ok(diags.some((d) => d.code === 'GROUP_MODULE_COUNT_OUT_OF_RANGE'));
});

test('bilingual parity catches v2.0.0 density, group, and pill mismatches', () => {
  const poster = getBuiltinExample('global-commerce-os')!;
  const enSpec = parseHouseSpec(poster.yaml).spec!;
  const zhSpec = parseHouseSpec(poster.zhYaml).spec!;

  const badDensityZh = structuredClone(zhSpec);
  badDensityZh.density = 'standard';
  assert.ok(compareSpecs(badDensityZh, enSpec).diagnostics.some((d) => d.code === 'PARITY_DENSITY_MISMATCH'));

  const badGroupCountZh = structuredClone(zhSpec);
  badGroupCountZh.layers[1]!.groups = [badGroupCountZh.layers[1]!.groups![0]!];
  assert.ok(compareSpecs(badGroupCountZh, enSpec).diagnostics.some((d) => d.code === 'PARITY_GROUP_COUNT'));

  const badGroupIdZh = structuredClone(zhSpec);
  badGroupIdZh.layers[1]!.groups![0]!.id = 'renamed-group';
  assert.ok(compareSpecs(badGroupIdZh, enSpec).diagnostics.some((d) => d.code === 'PARITY_GROUP_ID'));

  const badPillZh = structuredClone(zhSpec);
  badPillZh.layers[1]!.groups![0]!.modules[0]!.pills = ['ONLY_ONE'];
  assert.ok(compareSpecs(badPillZh, enSpec).diagnostics.some((d) => d.code === 'PARITY_PILL_COUNT'));
});
