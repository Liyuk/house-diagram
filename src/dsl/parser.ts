import { parse as parseYaml } from 'yaml';
import {
  VALID_THEMES,
  type HouseSpec,
  type LayerSpec,
  type ModuleSpec,
  type ParseHouseResult,
  type RailSpec,
  type RawRailCheck,
  type SemanticDiagnostic,
  type ThemeId,
} from './types.ts';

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
  const subtitle = asNonEmptyString(raw.subtitle);
  const title = asNonEmptyString(raw.title) ?? defaultTitle;
  const id = asNonEmptyString(raw.id) ?? defaultId;
  if (items.length === 0 && !subtitle && !asNonEmptyString(raw.title)) {
    return { provided: true, empty: true };
  }
  if (items.length === 0) {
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
    },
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

  // Parse roof
  let roofLabel = isZh ? '设计目标' : 'DESIGN GOAL';
  let roofGoal = '';
  if (typeof parsed.roof === 'string') {
    roofGoal = parsed.roof.trim();
  } else if (isRecord(parsed.roof)) {
    roofLabel = asNonEmptyString(parsed.roof.label) ?? roofLabel;
    roofGoal = asNonEmptyString(parsed.roof.goal) ?? asNonEmptyString(parsed.roof.text) ?? '';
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
      message: 'Specification must define a `layers` array (3–5 responsibility layers).',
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
      const modules: ModuleSpec[] = [];

      if (!Array.isArray(rawLayer.modules)) {
        diagnostics.push({
          code: 'MISSING_MODULES',
          severity: 'error',
          path: `layers[${layerIdx}].modules`,
          message: `Layer "${layerTitle || layerId}" must define a \`modules\` array.`,
          repairHint: 'Add 2 to 5 modules under `modules:`, each with `title` and `items` classifications.',
        });
      } else {
        rawLayer.modules.forEach((rawMod, modIdx) => {
          if (typeof rawMod === 'string') {
            const modTitle = rawMod.trim();
            if (modTitle) {
              modules.push({
                id: slugify(modTitle, `${layerId}-mod-${modIdx + 1}`),
                title: modTitle,
                items: [],
              });
            }
            return;
          }
          if (!isRecord(rawMod)) {
            diagnostics.push({
              code: 'INVALID_MODULE',
              severity: 'error',
              path: `layers[${layerIdx}].modules[${modIdx}]`,
              message: `Module at layers[${layerIdx}].modules[${modIdx}] must be an object or string.`,
              repairHint: 'Define `{ id, title, items: [...] }` for each module.',
            });
            return;
          }
          const modTitle = asNonEmptyString(rawMod.title) ?? '';
          if (!modTitle) {
            diagnostics.push({
              code: 'MISSING_MODULE_TITLE',
              severity: 'error',
              path: `layers[${layerIdx}].modules[${modIdx}].title`,
              message: `Module at layers[${layerIdx}].modules[${modIdx}] is missing a \`title\`.`,
              repairHint: 'Provide a concise module name.',
            });
          }
          const modId = asNonEmptyString(rawMod.id) ?? slugify(modTitle, `${layerId}-mod-${modIdx + 1}`);
          const modBadge = asNonEmptyString(rawMod.badge);
          const accent = rawMod.accent === true;
          const items = asStringList(rawMod.items ?? rawMod.classifications ?? rawMod.categories);

          modules.push({
            id: modId,
            title: modTitle || modId,
            ...(modBadge ? { badge: modBadge } : {}),
            ...(accent ? { accent: true } : {}),
            items,
          });
        });
      }

      layers.push({
        id: layerId,
        title: layerTitle || layerId,
        ...(layerSubtitle ? { subtitle: layerSubtitle } : {}),
        ...(layerBadge ? { badge: layerBadge } : {}),
        modules,
      });
    });
  }

  // Parse bottomBar
  let bottomLabel = isZh ? '架构边界与不变量' : 'ARCHITECTURAL INVARIANT';
  let bottomInvariant = '';
  let bottomNote: string | undefined;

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
    roof: {
      label: roofLabel,
      goal: roofGoal,
    },
    ...(leftParsed.rail ? { leftRail: leftParsed.rail } : {}),
    layers,
    ...(rightParsed.rail ? { rightRail: rightParsed.rail } : {}),
    bottomBar: {
      label: bottomLabel,
      invariant: bottomInvariant,
      ...(bottomNote ? { note: bottomNote } : {}),
    },
  };

  return { spec, rawFlags, diagnostics };
}
