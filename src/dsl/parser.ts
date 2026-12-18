import { parse as parseYaml } from 'yaml';
import {
  VALID_THEMES,
  type DensityMode,
  type GroupSpec,
  type HouseSpec,
  type InvariantPillarSpec,
  type LayerSpec,
  type ModuleSpec,
  type ModuleTone,
  type ParseHouseResult,
  type RailSectionSpec,
  type RailSpec,
  type RawRailCheck,
  type SemanticDiagnostic,
  type ThemeId,
} from './types.ts';

const VALID_DENSITIES: readonly DensityMode[] = ['standard', 'poster'] as const;
const VALID_TONES: readonly ModuleTone[] = ['default', 'accent', 'info', 'warn', 'ok'] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function slugify(value: string, fallback: string): string {
  const ascii = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return ascii.length > 0 ? ascii : fallback;
}

function containsCjk(text: string): boolean {
  return /[\u2e80-\u9fff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]/.test(text);
}

function asStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' || typeof item === 'number' ? String(item).trim() : ''))
      .filter((item) => item.length > 0);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.includes('·')) {
      return trimmed
        .split('·')
        .map((part) => part.trim())
        .filter(Boolean);
    }
    return [trimmed];
  }
  return [];
}

function parseTone(raw: unknown): ModuleTone | undefined {
  const candidate = asNonEmptyString(raw);
  if (candidate && (VALID_TONES as readonly string[]).includes(candidate)) {
    return candidate as ModuleTone;
  }
  return undefined;
}

function parseRail(
  raw: unknown,
  defaultId: string,
  defaultTitle: string,
): { provided: boolean; empty: boolean; rail?: RailSpec } {
  if (raw === undefined || raw === null) {
    return { provided: false, empty: false };
  }
  if (typeof raw === 'boolean') {
    return { provided: true, empty: true };
  }
  if (typeof raw === 'string') {
    const items = asStringList(raw);
    if (items.length === 0) return { provided: true, empty: true };
    return {
      provided: true,
      empty: false,
      rail: { id: defaultId, title: defaultTitle, items },
    };
  }
  if (!isRecord(raw)) {
    return { provided: true, empty: true };
  }
  const items = asStringList(raw.items ?? raw.entries ?? raw.rules ?? raw.points);
  const rawSections = Array.isArray(raw.sections) ? raw.sections : [];
  const sections: RailSectionSpec[] = [];
  for (const sec of rawSections) {
    if (!isRecord(sec)) continue;
    const secTitle = asNonEmptyString(sec.title);
    const secItems = asStringList(sec.items ?? sec.entries);
    if (secTitle && secItems.length > 0) {
      sections.push({ title: secTitle, items: secItems });
    }
  }
  const subtitle = asNonEmptyString(raw.subtitle);
  const title = asNonEmptyString(raw.title) ?? defaultTitle;
  const id = asNonEmptyString(raw.id) ?? defaultId;
  if (items.length === 0 && sections.length === 0) {
    return { provided: true, empty: true };
  }
  return {
    provided: true,
    empty: false,
    rail: {
      id,
      title,
      ...(subtitle ? { subtitle } : {}),
      items,
      ...(sections.length > 0 ? { sections } : {}),
    },
  };
}

function parseModuleEntry(
  rawMod: unknown,
  prefixId: string,
  modIdx: number,
  diagPath: string,
  diagnostics: SemanticDiagnostic[],
): ModuleSpec | null {
  if (typeof rawMod === 'string') {
    const modTitle = rawMod.trim();
    if (!modTitle) return null;
    return {
      id: slugify(modTitle, `${prefixId}-mod-${modIdx + 1}`),
      title: modTitle,
      items: [],
    };
  }
  if (!isRecord(rawMod)) {
    diagnostics.push({
      code: 'INVALID_MODULE',
      severity: 'error',
      path: diagPath,
      message: `Module at ${diagPath} must be an object or string.`,
      repairHint: 'Define `{ id, title, items: [...] }` for each module.',
    });
    return null;
  }
  const modTitle = asNonEmptyString(rawMod.title) ?? '';
  if (!modTitle) {
    diagnostics.push({
      code: 'MISSING_MODULE_TITLE',
      severity: 'error',
      path: `${diagPath}.title`,
      message: `Module at ${diagPath} is missing a \`title\`.`,
      repairHint: 'Provide a concise module name.',
    });
  }
  const modId = asNonEmptyString(rawMod.id) ?? slugify(modTitle, `${prefixId}-mod-${modIdx + 1}`);
  const modBadge = asNonEmptyString(rawMod.badge);
  const accent = rawMod.accent === true;
  const tone = parseTone(rawMod.tone);
  const items = asStringList(rawMod.items ?? rawMod.classifications ?? rawMod.categories);
  const pills = asStringList(rawMod.pills ?? rawMod.tags);
  const meta = asNonEmptyString(rawMod.meta);

  return {
    id: modId,
    title: modTitle || modId,
    ...(modBadge ? { badge: modBadge } : {}),
    ...(accent ? { accent: true } : {}),
    ...(tone ? { tone } : {}),
    items,
    ...(pills.length > 0 ? { pills } : {}),
    ...(meta ? { meta } : {}),
  };
}

export function parseHouseSpec(source: string): ParseHouseResult {
  const diagnostics: SemanticDiagnostic[] = [];
  const rawFlags: RawRailCheck = {
    leftRailProvided: false,
    leftRailEmpty: false,
    rightRailProvided: false,
    rightRailEmpty: false,
  };

  const trimmed = source.trim();
  if (!trimmed) {
    diagnostics.push({
      code: 'EMPTY_SPEC',
      severity: 'error',
      path: '$',
      message: 'House diagram spec input is empty.',
      repairHint: 'Provide a YAML or JSON house diagram specification with title, roof.goal, layers, and bottomBar.invariant.',
    });
    return { spec: null, rawFlags, diagnostics };
  }

  let parsed: unknown;
  try {
    parsed = parseYaml(trimmed);
  } catch (error) {
    const err = error as { message?: string; linePos?: Array<{ line: number; col: number }> };
    const lineInfo = err.linePos?.[0] ? ` (line ${err.linePos[0].line}, col ${err.linePos[0].col})` : '';
    diagnostics.push({
      code: 'YAML_PARSE_ERROR',
      severity: 'error',
      path: '$',
      message: `Failed to parse YAML/JSON specification${lineInfo}: ${err.message ?? String(error)}`,
      repairHint: 'Check indentation, colons, and quotes in the YAML or JSON document.',
    });
    return { spec: null, rawFlags, diagnostics };
  }

  if (!isRecord(parsed)) {
    diagnostics.push({
      code: 'INVALID_ROOT',
      severity: 'error',
      path: '$',
      message: 'Specification root must be a YAML/JSON object mapping.',
      actual: typeof parsed,
      expected: 'object',
      repairHint: 'Wrap fields such as title, roof, layers, and bottomBar in a top-level mapping.',
    });
    return { spec: null, rawFlags, diagnostics };
  }

  const title = asNonEmptyString(parsed.title) ?? '';
  if (!title) {
    diagnostics.push({
      code: 'MISSING_TITLE',
      severity: 'error',
      path: 'title',
      message: 'Specification is missing a non-empty `title`.',
      repairHint: 'Add `title: "<Diagram Title>"` to frame what system or architecture the reader is viewing.',
    });
  }

  const subtitle = asNonEmptyString(parsed.subtitle);
  const kicker = asNonEmptyString(parsed.kicker);

  const rawLocale = asNonEmptyString(parsed.locale);
  const inferredLocale: 'en' | 'zh-CN' =
    rawLocale === 'zh-CN' || rawLocale === 'zh'
      ? 'zh-CN'
      : rawLocale === 'en'
        ? 'en'
        : containsCjk(title)
          ? 'zh-CN'
          : 'en';
  const isZh = inferredLocale === 'zh-CN';

  let theme: ThemeId = 'editorial-paper';
  if (parsed.theme !== undefined) {
    const candidate = asNonEmptyString(parsed.theme);
    if (candidate && (VALID_THEMES as readonly string[]).includes(candidate)) {
      theme = candidate as ThemeId;
    } else {
      diagnostics.push({
        code: 'INVALID_THEME',
        severity: 'error',
        path: 'theme',
        message: `Unknown theme "${String(parsed.theme)}".`,
        actual: String(parsed.theme),
        expected: VALID_THEMES.join(' | '),
        repairHint: `Choose one of the supported themes: ${VALID_THEMES.join(', ')}.`,
      });
    }
  }

  let density: DensityMode | undefined;
  if (parsed.density !== undefined) {
    const candidate = asNonEmptyString(parsed.density);
    if (candidate && (VALID_DENSITIES as readonly string[]).includes(candidate)) {
      density = candidate as DensityMode;
    } else {
      diagnostics.push({
        code: 'INVALID_DENSITY',
        severity: 'error',
        path: 'density',
        message: `Unknown density "${String(parsed.density)}".`,
        actual: String(parsed.density),
        expected: VALID_DENSITIES.join(' | '),
        repairHint: `Choose one of: ${VALID_DENSITIES.join(', ')}.`,
      });
    }
  }

  // Parse roof
  let roofLabel = isZh ? '设计目标' : 'DESIGN GOAL';
  let roofGoal = '';
  let roofMetrics: string[] = [];
  if (typeof parsed.roof === 'string') {
    roofGoal = parsed.roof.trim();
  } else if (isRecord(parsed.roof)) {
    roofLabel = asNonEmptyString(parsed.roof.label) ?? roofLabel;
    roofGoal = asNonEmptyString(parsed.roof.goal) ?? asNonEmptyString(parsed.roof.text) ?? '';
    roofMetrics = asStringList(parsed.roof.metrics);
  }

  if (!roofGoal) {
    diagnostics.push({
      code: 'MISSING_ROOF_GOAL',
      severity: 'error',
      path: 'roof.goal',
      message: 'Specification is missing `roof.goal`.',
      repairHint:
        'Add `roof: { goal: "<outcome> while <architectural tension/constraint>" }` rather than repeating the title.',
    });
  }

  // Parse rails (omit empty rails automatically)
  const leftParsed = parseRail(
    parsed.leftRail,
    'left-rail',
    isZh ? '入口与上下文' : 'Context & Entry',
  );
  rawFlags.leftRailProvided = leftParsed.provided;
  rawFlags.leftRailEmpty = leftParsed.empty;

  const rightParsed = parseRail(
    parsed.rightRail,
    'right-rail',
    isZh ? '治理与约束' : 'Governance & Constraints',
  );
  rawFlags.rightRailProvided = rightParsed.provided;
  rawFlags.rightRailEmpty = rightParsed.empty;

  // Parse layers
  const layers: LayerSpec[] = [];
  if (!Array.isArray(parsed.layers)) {
    diagnostics.push({
      code: 'MISSING_LAYERS',
      severity: 'error',
      path: 'layers',
      message: 'Specification must define a `layers` array (3–5 responsibility layers, or 3–8 in poster mode).',
      repairHint: 'Add `layers:` with 3 to 5 responsibility layers, each containing 2 to 5 modules.',
    });
  } else {
    parsed.layers.forEach((rawLayer, layerIdx) => {
      if (!isRecord(rawLayer)) {
        diagnostics.push({
          code: 'INVALID_LAYER',
          severity: 'error',
          path: `layers[${layerIdx}]`,
          message: `Layer at index ${layerIdx} must be an object.`,
          repairHint: 'Provide `{ id, title, modules: [...] }` for each layer.',
        });
        return;
      }

      const layerTitle = asNonEmptyString(rawLayer.title) ?? '';
      if (!layerTitle) {
        diagnostics.push({
          code: 'MISSING_LAYER_TITLE',
          severity: 'error',
          path: `layers[${layerIdx}].title`,
          message: `Layer at index ${layerIdx} is missing a \`title\`.`,
          repairHint: 'Give each layer a concise responsibility title answering "what kind of thing belongs here?".',
        });
      }

      const layerId = asNonEmptyString(rawLayer.id) ?? slugify(layerTitle, `layer-${layerIdx + 1}`);
      const layerSubtitle = asNonEmptyString(rawLayer.subtitle);
      const layerBadge = asNonEmptyString(rawLayer.badge);
      const flowLabel = asNonEmptyString(rawLayer.flowLabel);
      const columns =
        typeof rawLayer.columns === 'number' && Number.isInteger(rawLayer.columns) && rawLayer.columns > 0
          ? rawLayer.columns
          : undefined;

      const groups: GroupSpec[] = [];
      if (Array.isArray(rawLayer.groups)) {
        rawLayer.groups.forEach((rawGroup, groupIdx) => {
          if (!isRecord(rawGroup)) return;
          const groupTitle = asNonEmptyString(rawGroup.title) ?? `Group ${groupIdx + 1}`;
          const groupId = asNonEmptyString(rawGroup.id) ?? slugify(groupTitle, `${layerId}-group-${groupIdx + 1}`);
          const groupBadge = asNonEmptyString(rawGroup.badge);
          const groupTone = parseTone(rawGroup.tone);
          const groupMods: ModuleSpec[] = [];
          if (Array.isArray(rawGroup.modules)) {
            rawGroup.modules.forEach((rawMod, modIdx) => {
              const mod = parseModuleEntry(
                rawMod,
                groupId,
                modIdx,
                `layers[${layerIdx}].groups[${groupIdx}].modules[${modIdx}]`,
                diagnostics,
              );
              if (mod) groupMods.push(mod);
            });
          }
          groups.push({
            id: groupId,
            title: groupTitle,
            ...(groupBadge ? { badge: groupBadge } : {}),
            ...(groupTone ? { tone: groupTone } : {}),
            modules: groupMods,
          });
        });
      }

      const modules: ModuleSpec[] = [];
      if (!Array.isArray(rawLayer.modules) && groups.length === 0) {
        diagnostics.push({
          code: 'MISSING_MODULES',
          severity: 'error',
          path: `layers[${layerIdx}].modules`,
          message: `Layer "${layerTitle || layerId}" must define \`modules\` or \`groups\`.`,
          repairHint: 'Add 2 to 5 modules under `modules:` (or sub-domain blocks under `groups:`).',
        });
      } else if (Array.isArray(rawLayer.modules)) {
        rawLayer.modules.forEach((rawMod, modIdx) => {
          const mod = parseModuleEntry(
            rawMod,
            layerId,
            modIdx,
            `layers[${layerIdx}].modules[${modIdx}]`,
            diagnostics,
          );
          if (mod) modules.push(mod);
        });
      }

      layers.push({
        id: layerId,
        title: layerTitle || layerId,
        ...(layerSubtitle ? { subtitle: layerSubtitle } : {}),
        ...(layerBadge ? { badge: layerBadge } : {}),
        ...(columns ? { columns } : {}),
        ...(flowLabel ? { flowLabel } : {}),
        ...(groups.length > 0 ? { groups } : {}),
        modules,
      });
    });
  }

  // Parse bottomBar
  let bottomLabel = isZh ? '架构边界与不变量' : 'ARCHITECTURAL INVARIANT';
  let bottomInvariant = '';
  let bottomNote: string | undefined;
  const bottomPillars: InvariantPillarSpec[] = [];

  if (typeof parsed.bottomBar === 'string') {
    bottomInvariant = parsed.bottomBar.trim();
  } else if (isRecord(parsed.bottomBar)) {
    bottomLabel = asNonEmptyString(parsed.bottomBar.label) ?? bottomLabel;
    bottomInvariant =
      asNonEmptyString(parsed.bottomBar.invariant) ??
      asNonEmptyString(parsed.bottomBar.text) ??
      asNonEmptyString(parsed.bottomBar.outcome) ??
      '';
    bottomNote = asNonEmptyString(parsed.bottomBar.note);
    if (Array.isArray(parsed.bottomBar.pillars)) {
      for (const p of parsed.bottomBar.pillars) {
        if (!isRecord(p)) continue;
        const pTitle = asNonEmptyString(p.title);
        const pDetail = asNonEmptyString(p.detail ?? p.text);
        if (pTitle && pDetail) {
          bottomPillars.push({ title: pTitle, detail: pDetail });
        }
      }
    }
  } else if (typeof parsed.bottomInvariant === 'string') {
    bottomInvariant = parsed.bottomInvariant.trim();
  }

  if (!bottomInvariant) {
    diagnostics.push({
      code: 'MISSING_BOTTOM_INVARIANT',
      severity: 'error',
      path: 'bottomBar.invariant',
      message: 'Specification is missing `bottomBar.invariant`.',
      repairHint:
        'Add `bottomBar: { invariant: "<what may vary, what must stay stable, and what crosses a boundary>" }`.',
    });
  }

  const id = asNonEmptyString(parsed.id) ?? slugify(title, 'house-diagram');

  const spec: HouseSpec = {
    id,
    ...(kicker ? { kicker } : {}),
    title: title || id,
    ...(subtitle ? { subtitle } : {}),
    locale: inferredLocale,
    theme,
    ...(density ? { density } : {}),
    roof: {
      label: roofLabel,
      goal: roofGoal,
      ...(roofMetrics.length > 0 ? { metrics: roofMetrics } : {}),
    },
    ...(leftParsed.rail ? { leftRail: leftParsed.rail } : {}),
    layers,
    ...(rightParsed.rail ? { rightRail: rightParsed.rail } : {}),
    bottomBar: {
      label: bottomLabel,
      invariant: bottomInvariant,
      ...(bottomNote ? { note: bottomNote } : {}),
      ...(bottomPillars.length > 0 ? { pillars: bottomPillars } : {}),
    },
  };

  return { spec, rawFlags, diagnostics };
}
