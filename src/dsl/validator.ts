import {
  getLayerModules,
  type BilingualCompareResult,
  type HouseSpec,
  type RawRailCheck,
  type SemanticDiagnostic,
  type ValidationOptions,
} from './types.ts';

export function normalizeTokens(input: string): string[] {
  const lower = input.toLowerCase();
  const matches = lower.match(/[a-z0-9]+|[\u4e00-\u9fff]/g);
  return matches ?? [];
}

function jaccardSimilarity(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection += 1;
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

const GENERIC_SUBJECT_ONLY_EN = new Set([
  'system architecture',
  'product architecture',
  'technical architecture',
  'platform architecture',
  'configuration platform',
  'technical solution',
  'architecture overview',
  'capability map',
  'house diagram',
  'platform overview',
]);

const GENERIC_SUBJECT_ONLY_ZH = new Set([
  '系统架构',
  '产品架构',
  '技术架构',
  '平台架构',
  '配置平台',
  '技术方案',
  '架构总览',
  '能力地图',
  '能力全景',
]);

const TENSION_PATTERNS_EN = [
  /\bwhile\b/i,
  /\bwithout\b/i,
  /\brather than\b/i,
  /\binstead of\b/i,
  /\beven when\b/i,
  /\bso that\b/i,
  /\bwithin\b/i,
  /\bunder\b/i,
  /\bbetween\b/i,
  /\bbalanc(e|ing)\b/i,
  /\bkeep(ing|s)?\b.+\b(governable|bounded|stable|safe|auditable|reusable|isolated|consistent|legible|verifiable)\b/i,
  /\bpreserv(e|ing)\b/i,
  /\bprevent(ing)?\b/i,
  /\bavoid(ing)?\b/i,
  /\bseparat(e|ing)\b/i,
  /\bisolat(e|ing)\b/i,
  /\bconstrain(t|ed|ing)?\b/i,
  /\bbound(ed|ary|aries)\b/i,
  /\btrade[- ]?off\b/i,
];

const TENSION_PATTERNS_ZH = [
  /同时/,
  /而不/,
  /而非/,
  /兼顾/,
  /保持/,
  /避免/,
  /防止/,
  /隔离/,
  /分离/,
  /约束/,
  /边界/,
  /可控/,
  /可审计/,
  /可复用/,
  /不越权/,
  /不牺牲/,
  /在不.+下/,
  /在.+前提/,
  /既.+又/,
  /既要.+又要/,
];

function containsCjk(text: string): boolean {
  return /[\u2e80-\u9fff]/.test(text);
}

export function hasGoalTension(goal: string): boolean {
  if (containsCjk(goal)) {
    return TENSION_PATTERNS_ZH.some((re) => re.test(goal));
  }
  return TENSION_PATTERNS_EN.some((re) => re.test(goal));
}

export function isRoofEchoingTitle(title: string, goal: string): boolean {
  const normTitle = title.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const normGoal = goal.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  if (!normTitle || !normGoal) return false;
  if (normTitle === normGoal) return true;

  if (GENERIC_SUBJECT_ONLY_EN.has(goal.trim().toLowerCase())) return true;
  if (GENERIC_SUBJECT_ONLY_ZH.has(goal.trim())) return true;

  const titleTokens = normalizeTokens(title);
  const goalTokens = normalizeTokens(goal);
  const sim = jaccardSimilarity(titleTokens, goalTokens);

  if (sim >= 0.72 && !hasGoalTension(goal)) {
    return true;
  }
  if (normGoal.length <= normTitle.length + 6 && normGoal.includes(normTitle) && !hasGoalTension(goal)) {
    return true;
  }
  return false;
}

export function validateHouseSemantics(
  spec: HouseSpec,
  rawFlags: RawRailCheck = {
    leftRailProvided: false,
    leftRailEmpty: false,
    rightRailProvided: false,
    rightRailEmpty: false,
  },
  options: ValidationOptions = {},
): SemanticDiagnostic[] {
  const diagnostics: SemanticDiagnostic[] = [];
  const strict = options.strict === true;
  const isPoster = spec.density === 'poster';
  const maxLayers = isPoster ? 8 : 5;
  const maxModulesPerLayer = isPoster ? 8 : 5;

  // 1. Roof goal vs title repetition & tension check
  if (spec.roof.goal) {
    if (isRoofEchoingTitle(spec.title, spec.roof.goal)) {
      diagnostics.push({
        code: 'ROOF_REPEATS_TITLE',
        severity: 'error',
        path: 'roof.goal',
        message: `Roof goal "${spec.roof.goal}" names a subject or repeats the title instead of stating an architectural design goal.`,
        actual: spec.roof.goal,
        expected: 'One sentence naming an outcome + tension/constraint',
        repairHint:
          'Rewrite `roof.goal` as an outcome paired with a constraint, e.g. "Reuse stable capabilities while keeping local differences governable."',
      });
    } else if (!hasGoalTension(spec.roof.goal)) {
      diagnostics.push({
        code: 'ROOF_MISSING_TENSION',
        severity: strict ? 'error' : 'warning',
        path: 'roof.goal',
        message: `Roof goal "${spec.roof.goal}" states an aim without an explicit tension or architectural constraint.`,
        actual: spec.roof.goal,
        expected: 'Outcome + constraint (e.g. "... while keeping ... bounded/governable")',
        repairHint:
          'Add the trade-off or constraint the architecture resolves (using "while", "without", "within", or "同时/而不/约束").',
      });
    }
  }

  // 2. Empty rail warnings (rails already omitted by parser)
  if (rawFlags.leftRailProvided && rawFlags.leftRailEmpty) {
    diagnostics.push({
      code: 'EMPTY_RAIL',
      severity: strict ? 'error' : 'warning',
      path: 'leftRail',
      message: '`leftRail` was declared without real items and was automatically omitted.',
      repairHint: 'Either populate `leftRail.items` / `leftRail.sections` with concrete entries or remove `leftRail`.',
    });
  }
  if (rawFlags.rightRailProvided && rawFlags.rightRailEmpty) {
    diagnostics.push({
      code: 'EMPTY_RAIL',
      severity: strict ? 'error' : 'warning',
      path: 'rightRail',
      message: '`rightRail` was declared without real items and was automatically omitted.',
      repairHint:
        'Either populate `rightRail.items` / `rightRail.sections` with constraints or remove `rightRail`.',
    });
  }

  // 3. Layer count bounds (3–5 standard, 3–8 poster)
  if (spec.layers.length < 3 || spec.layers.length > maxLayers) {
    diagnostics.push({
      code: 'LAYER_COUNT_OUT_OF_RANGE',
      severity: 'error',
      path: 'layers',
      message: `House diagram (${spec.density ?? 'standard'}) requires 3 to ${maxLayers} responsibility layers, found ${spec.layers.length}.`,
      actual: spec.layers.length,
      expected: `3-${maxLayers}`,
      repairHint:
        spec.layers.length < 3
          ? `Separate distinct kinds of responsibility into 3–${maxLayers} layers.`
          : `Consolidate layers by responsibility boundary to stay within 3–${maxLayers} scannable layers.`,
    });
  }

  // 4. Module & group bounds + unique IDs
  const layerIds = new Set<string>();
  const moduleIds = new Set<string>();

  spec.layers.forEach((layer, layerIdx) => {
    if (layerIds.has(layer.id)) {
      diagnostics.push({
        code: 'DUPLICATE_LAYER_ID',
        severity: 'error',
        path: `layers[${layerIdx}].id`,
        message: `Duplicate layer id "${layer.id}".`,
        actual: layer.id,
        repairHint: 'Give every layer a distinct `id` so Mermaid output and bilingual parity checks stay unambiguous.',
      });
    }
    layerIds.add(layer.id);

    const layerMods = getLayerModules(layer);
    if (layerMods.length < 2 || layerMods.length > maxModulesPerLayer) {
      diagnostics.push({
        code: 'MODULE_COUNT_OUT_OF_RANGE',
        severity: 'error',
        path: `layers[${layerIdx}].modules`,
        message: `Layer "${layer.title}" has ${layerMods.length} module(s); expected 2 to ${maxModulesPerLayer} modules per layer.`,
        actual: layerMods.length,
        expected: `2-${maxModulesPerLayer}`,
        repairHint:
          layerMods.length < 2
            ? 'Split a monolithic module into distinct sibling capabilities or merge the layer if it holds only one box.'
            : `Group fine-grained boxes into 2–${maxModulesPerLayer} modules or set \`density: poster\` with sub-domain groups.`,
      });
    }

    if (layer.groups) {
      const groupIds = new Set<string>();
      layer.groups.forEach((group, groupIdx) => {
        if (groupIds.has(group.id)) {
          diagnostics.push({
            code: 'DUPLICATE_GROUP_ID',
            severity: 'error',
            path: `layers[${layerIdx}].groups[${groupIdx}].id`,
            message: `Duplicate group id "${group.id}" in layer "${layer.id}".`,
            actual: group.id,
            repairHint: 'Give each sub-domain group inside a layer a unique `id`.',
          });
        }
        groupIds.add(group.id);

        if (group.modules.length < 1 || group.modules.length > 4) {
          diagnostics.push({
            code: 'GROUP_MODULE_COUNT_OUT_OF_RANGE',
            severity: 'error',
            path: `layers[${layerIdx}].groups[${groupIdx}].modules`,
            message: `Group "${group.title}" has ${group.modules.length} module(s); expected 1 to 4 per sub-domain group.`,
            actual: group.modules.length,
            expected: '1-4',
            repairHint: 'Keep 1 to 4 cohesive modules inside each sub-domain group.',
          });
        }

        group.modules.forEach((mod, modIdx) => {
          if (moduleIds.has(mod.id)) {
            diagnostics.push({
              code: 'DUPLICATE_MODULE_ID',
              severity: 'error',
              path: `layers[${layerIdx}].groups[${groupIdx}].modules[${modIdx}].id`,
              message: `Duplicate module id "${mod.id}".`,
              actual: mod.id,
              repairHint: 'Assign a unique `id` to every module across the house.',
            });
          }
          moduleIds.add(mod.id);

          if (mod.items.length === 0) {
            diagnostics.push({
              code: 'MODULE_MISSING_CLASSIFICATIONS',
              severity: strict ? 'error' : 'warning',
              path: `layers[${layerIdx}].groups[${groupIdx}].modules[${modIdx}].items`,
              message: `Module "${mod.title}" has no second-level classification items.`,
              repairHint: 'Add 2–4 short classifications under `items:` so readers can place capabilities inside the module.',
            });
          }
        });
      });
    }

    layer.modules.forEach((mod, modIdx) => {
      if (moduleIds.has(mod.id)) {
        diagnostics.push({
          code: 'DUPLICATE_MODULE_ID',
          severity: 'error',
          path: `layers[${layerIdx}].modules[${modIdx}].id`,
          message: `Duplicate module id "${mod.id}".`,
          actual: mod.id,
          repairHint: 'Assign a unique `id` to every module across the house.',
        });
      }
      moduleIds.add(mod.id);

      if (mod.items.length === 0) {
        diagnostics.push({
          code: 'MODULE_MISSING_CLASSIFICATIONS',
          severity: strict ? 'error' : 'warning',
          path: `layers[${layerIdx}].modules[${modIdx}].items`,
          message: `Module "${mod.title}" has no second-level classification items.`,
          repairHint: 'Add 2–4 short classifications under `items:` so readers can place capabilities inside the module.',
        });
      }
    });
  });

  // 5. Bottom invariant substance check
  if (spec.bottomBar.invariant) {
    const invariantTokens = normalizeTokens(spec.bottomBar.invariant);
    if (invariantTokens.length < 4) {
      diagnostics.push({
        code: 'BOTTOM_INVARIANT_TOO_SHORT',
        severity: strict ? 'error' : 'warning',
        path: 'bottomBar.invariant',
        message: `Bottom invariant "${spec.bottomBar.invariant}" is too brief to state an architectural boundary.`,
        actual: invariantTokens.length,
        expected: '>= 4 tokens',
        repairHint: 'State what may vary, what must remain stable, and what crosses an architectural boundary.',
      });
    }
  }

  return diagnostics;
}

export function compareSpecs(left: HouseSpec, right: HouseSpec): BilingualCompareResult {
  const diagnostics: SemanticDiagnostic[] = [];

  const leftDensity = left.density ?? 'standard';
  const rightDensity = right.density ?? 'standard';
  if (leftDensity !== rightDensity) {
    diagnostics.push({
      code: 'PARITY_DENSITY_MISMATCH',
      severity: 'error',
      path: 'density',
      message: `Density mode differs: "${leftDensity}" vs "${rightDensity}".`,
      actual: `${leftDensity} vs ${rightDensity}`,
      expected: leftDensity,
      repairHint: 'Ensure both localized specs share the same `density` mode.',
    });
  }

  const leftMetrics = left.roof.metrics?.length ?? 0;
  const rightMetrics = right.roof.metrics?.length ?? 0;
  if (leftMetrics !== rightMetrics) {
    diagnostics.push({
      code: 'PARITY_ROOF_METRICS',
      severity: 'warning',
      path: 'roof.metrics',
      message: `Roof metrics count differs (${leftMetrics} vs ${rightMetrics}).`,
      actual: `${leftMetrics} vs ${rightMetrics}`,
      expected: leftMetrics,
      repairHint: 'Align `roof.metrics` items one-to-one across both language specs.',
    });
  }

  const leftHasLeftRail = Boolean(left.leftRail);
  const rightHasLeftRail = Boolean(right.leftRail);
  const leftHasRightRail = Boolean(left.rightRail);
  const rightHasRightRail = Boolean(right.rightRail);
  const railsMatch = leftHasLeftRail === rightHasLeftRail && leftHasRightRail === rightHasRightRail;

  const checkRailParity = (
    lRail: HouseSpec['leftRail'],
    rRail: HouseSpec['leftRail'],
    pathName: 'leftRail' | 'rightRail',
  ) => {
    if (Boolean(lRail) !== Boolean(rRail)) {
      diagnostics.push({
        code: 'PARITY_RAIL_MISMATCH',
        severity: 'error',
        path: pathName,
        message: `${pathName} presence differs between "${left.id}" (${Boolean(lRail)}) and "${right.id}" (${Boolean(rRail)}).`,
        actual: `${Boolean(lRail)} vs ${Boolean(rRail)}`,
        expected: 'identical presence',
        repairHint: `Ensure both localized specs either include \`${pathName}\` or omit it.`,
      });
      return;
    }
    if (!lRail || !rRail) return;
    if (lRail.items.length !== rRail.items.length) {
      diagnostics.push({
        code: 'PARITY_RAIL_ITEM_COUNT',
        severity: 'warning',
        path: `${pathName}.items`,
        message: `${pathName} item count differs (${lRail.items.length} vs ${rRail.items.length}).`,
        actual: `${lRail.items.length} vs ${rRail.items.length}`,
        expected: 'matching item counts',
        repairHint: `Align bullet points in \`${pathName}.items\` across both language versions.`,
      });
    }
    const lSec = lRail.sections?.length ?? 0;
    const rSec = rRail.sections?.length ?? 0;
    if (lSec !== rSec) {
      diagnostics.push({
        code: 'PARITY_RAIL_SECTION_COUNT',
        severity: 'warning',
        path: `${pathName}.sections`,
        message: `${pathName} section count differs (${lSec} vs ${rSec}).`,
        actual: `${lSec} vs ${rSec}`,
        expected: lSec,
        repairHint: `Align \`${pathName}.sections\` structure across both language versions.`,
      });
    } else if (lRail.sections && rRail.sections) {
      lRail.sections.forEach((sec, idx) => {
        const other = rRail.sections![idx]!;
        if (sec.items.length !== other.items.length) {
          diagnostics.push({
            code: 'PARITY_RAIL_ITEM_COUNT',
            severity: 'warning',
            path: `${pathName}.sections[${idx}].items`,
            message: `${pathName} section ${idx} item count differs (${sec.items.length} vs ${other.items.length}).`,
            actual: `${sec.items.length} vs ${other.items.length}`,
            expected: sec.items.length,
            repairHint: `Align section items across \`${pathName}.sections[${idx}]\`.`,
          });
        }
      });
    }
  };

  checkRailParity(left.leftRail, right.leftRail, 'leftRail');
  checkRailParity(left.rightRail, right.rightRail, 'rightRail');

  if (left.layers.length !== right.layers.length) {
    diagnostics.push({
      code: 'PARITY_LAYER_COUNT',
      severity: 'error',
      path: 'layers',
      message: `Layer count mismatch: ${left.layers.length} vs ${right.layers.length}.`,
      actual: `${left.layers.length} vs ${right.layers.length}`,
      expected: left.layers.length,
      repairHint: 'Both localized specs must contain the exact same layers in the same order.',
    });
  }

  const sharedLayers = Math.min(left.layers.length, right.layers.length);
  for (let i = 0; i < sharedLayers; i += 1) {
    const lLayer = left.layers[i]!;
    const rLayer = right.layers[i]!;

    if (lLayer.id !== rLayer.id) {
      diagnostics.push({
        code: 'PARITY_LAYER_ID',
        severity: 'error',
        path: `layers[${i}].id`,
        message: `Layer ${i} id mismatch: "${lLayer.id}" vs "${rLayer.id}".`,
        actual: `${lLayer.id} vs ${rLayer.id}`,
        expected: lLayer.id,
        repairHint: 'Use identical stable ASCII `id` keys across both `zh` and `en` specs while localizing `title`.',
      });
    }

    const lGroups = lLayer.groups ?? [];
    const rGroups = rLayer.groups ?? [];
    if (lGroups.length !== rGroups.length) {
      diagnostics.push({
        code: 'PARITY_GROUP_COUNT',
        severity: 'error',
        path: `layers[${i}].groups`,
        message: `Group count mismatch in layer "${lLayer.id}": ${lGroups.length} vs ${rGroups.length}.`,
        actual: `${lGroups.length} vs ${rGroups.length}`,
        expected: lGroups.length,
        repairHint: 'Ensure both localized specs share the same sub-domain `groups` in each layer.',
      });
    } else {
      for (let g = 0; g < lGroups.length; g += 1) {
        if (lGroups[g]!.id !== rGroups[g]!.id) {
          diagnostics.push({
            code: 'PARITY_GROUP_ID',
            severity: 'error',
            path: `layers[${i}].groups[${g}].id`,
            message: `Group id mismatch at ${lLayer.id}.groups[${g}]: "${lGroups[g]!.id}" vs "${rGroups[g]!.id}".`,
            actual: `${lGroups[g]!.id} vs ${rGroups[g]!.id}`,
            expected: lGroups[g]!.id,
            repairHint: 'Share identical group `id` values across both localized specs.',
          });
        }
      }
    }

    const lMods = getLayerModules(lLayer);
    const rMods = getLayerModules(rLayer);

    if (lMods.length !== rMods.length) {
      diagnostics.push({
        code: 'PARITY_MODULE_COUNT',
        severity: 'error',
        path: `layers[${i}].modules`,
        message: `Module count mismatch in layer "${lLayer.id}": ${lMods.length} vs ${rMods.length}.`,
        actual: `${lMods.length} vs ${rMods.length}`,
        expected: lMods.length,
        repairHint: 'Ensure each layer has identical module boxes across both locales.',
      });
    }

    const sharedMods = Math.min(lMods.length, rMods.length);
    for (let j = 0; j < sharedMods; j += 1) {
      const lMod = lMods[j]!;
      const rMod = rMods[j]!;
      if (lMod.id !== rMod.id) {
        diagnostics.push({
          code: 'PARITY_MODULE_ID',
          severity: 'error',
          path: `layers[${i}].modules[${j}].id`,
          message: `Module id mismatch at ${lLayer.id}[${j}]: "${lMod.id}" vs "${rMod.id}".`,
          actual: `${lMod.id} vs ${rMod.id}`,
          expected: lMod.id,
          repairHint: 'Share identical `id` values across localized modules.',
        });
      }
      if (lMod.items.length !== rMod.items.length) {
        diagnostics.push({
          code: 'PARITY_CLASSIFICATION_COUNT',
          severity: 'warning',
          path: `layers[${i}].modules[${j}].items`,
          message: `Classification item count differs in "${lMod.id}": ${lMod.items.length} vs ${rMod.items.length}.`,
          actual: `${lMod.items.length} vs ${rMod.items.length}`,
          expected: lMod.items.length,
          repairHint: 'Keep localized second-level classification lists aligned one-to-one.',
        });
      }
      const lPills = lMod.pills?.length ?? 0;
      const rPills = rMod.pills?.length ?? 0;
      if (lPills !== rPills) {
        diagnostics.push({
          code: 'PARITY_PILL_COUNT',
          severity: 'warning',
          path: `layers[${i}].modules[${j}].pills`,
          message: `Tech/protocol pill count differs in "${lMod.id}": ${lPills} vs ${rPills}.`,
          actual: `${lPills} vs ${rPills}`,
          expected: lPills,
          repairHint: 'Keep `pills` lists aligned across both locales.',
        });
      }
    }
  }

  const leftPillars = left.bottomBar.pillars?.length ?? 0;
  const rightPillars = right.bottomBar.pillars?.length ?? 0;
  if (leftPillars !== rightPillars) {
    diagnostics.push({
      code: 'PARITY_PILLAR_COUNT',
      severity: 'warning',
      path: 'bottomBar.pillars',
      message: `Bottom bar pillar count differs (${leftPillars} vs ${rightPillars}).`,
      actual: `${leftPillars} vs ${rightPillars}`,
      expected: leftPillars,
      repairHint: 'Align `bottomBar.pillars` across both locales.',
    });
  }

  const modulesLeft = left.layers.reduce((sum, l) => sum + getLayerModules(l).length, 0);
  const modulesRight = right.layers.reduce((sum, l) => sum + getLayerModules(l).length, 0);
  const hasErrors = diagnostics.some((d) => d.severity === 'error');

  return {
    equal: !hasErrors && diagnostics.length === 0,
    diagnostics,
    summary: {
      layersLeft: left.layers.length,
      layersRight: right.layers.length,
      modulesLeft,
      modulesRight,
      railsMatch,
    },
  };
}
