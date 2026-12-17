import { stringify as stringifyYaml } from 'yaml';
import { stringHasCjk } from '../compiler/text-metrics.ts';
import type { HouseSpec, LayerSpec, ModuleSpec, RailSpec, ThemeId } from '../dsl/types.ts';
import { hasGoalTension, isRoofEchoingTitle, normalizeTokens } from '../dsl/validator.ts';
import { parseCssColor, relativeLuminance } from './contrast.ts';
import { lintSvg } from './engine.ts';
import { parseSvgDocument, type ParsedRect, type ParsedTextElement, type ParsedTextLine } from './svg-parser.ts';
import type { Box } from './types.ts';

export interface ExtractHouseSpecOptions {
  theme?: ThemeId;
  locale?: 'en' | 'zh-CN';
  id?: string;
}

export interface RepairSummary {
  rescued: string[];
  flagged: string[];
  beforeErrors: number;
  beforeWarnings: number;
  stats: {
    inputRects: number;
    inputTexts: number;
    rescuedCards: number;
    inferredLayers: number;
    inferredModules: number;
    synthesizedPlaceholders: number;
  };
}

export interface ExtractHouseSpecResult {
  spec: HouseSpec;
  yaml: string;
  repairSummary: RepairSummary;
}

interface CardDraft {
  id: string;
  title: string;
  badge?: string;
  items: string[];
  bounds: Box;
  synthesized?: boolean;
}

interface LayerDraft {
  id: string;
  title: string;
  subtitle?: string;
  modules: CardDraft[];
  synthesized?: boolean;
}

function slugify(value: string, fallback: string): string {
  const ascii = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return ascii.length > 0 ? ascii.slice(0, 48).replace(/-+$/, '') : fallback;
}

function makeUniqueId(base: string, used: Set<string>, fallbackPrefix: string): string {
  const cleanBase = slugify(base, fallbackPrefix) || fallbackPrefix;
  if (!used.has(cleanBase)) {
    used.add(cleanBase);
    return cleanBase;
  }
  let idx = 2;
  while (used.has(`${cleanBase}-${idx}`)) {
    idx += 1;
  }
  const unique = `${cleanBase}-${idx}`;
  used.add(unique);
  return unique;
}

function area(box: Box): number {
  return Math.max(0, box.width) * Math.max(0, box.height);
}

function intersectBoxes(a: Box, b: Box): Box | null {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width);
  const y2 = Math.min(a.y + a.height, b.y + b.height);
  if (x2 <= x1 || y2 <= y1) return null;
  return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
}

function containsBoxCenter(container: Box, inner: Box, pad = 4): boolean {
  const cx = inner.x + inner.width / 2;
  const cy = inner.y + inner.height / 2;
  return (
    cx >= container.x - pad &&
    cx <= container.x + container.width + pad &&
    cy >= container.y - pad &&
    cy <= container.y + container.height + pad
  );
}

function isRectEnclosing(outer: Box, inner: Box): boolean {
  if (area(inner) <= 0 || area(outer) <= area(inner) * 1.05) return false;
  const inter = intersectBoxes(outer, inner);
  if (!inter) return false;
  return area(inter) >= area(inner) * 0.75;
}

function isVisibleShapeRect(rect: ParsedRect): boolean {
  const fillVisible = Boolean(rect.fill && rect.fill !== 'none' && rect.fillOpacity > 0 && rect.opacity > 0);
  const strokeVisible = Boolean(
    rect.stroke && rect.stroke !== 'none' && rect.strokeWidth > 0 && rect.strokeOpacity > 0 && rect.opacity > 0,
  );
  return fillVisible || strokeVisible;
}

function isCanvasBackgroundRect(rect: ParsedRect, vb: Box): boolean {
  return rect.bounds.width >= vb.width * 0.9 && rect.bounds.height >= vb.height * 0.9;
}

function isAccentStripRect(rect: ParsedRect): boolean {
  return rect.bounds.height <= 8 || rect.bounds.width <= 8;
}

function isSmallBadgeRect(rect: ParsedRect): boolean {
  return rect.bounds.width <= 84 && rect.bounds.height <= 30;
}

function inferBoundsFromTextsAndRects(rects: ParsedRect[], texts: ParsedTextElement[]): Box {
  const boxes = [...rects.map((r) => r.bounds), ...texts.map((t) => t.bounds)];
  if (boxes.length === 0) return { x: 0, y: 0, width: 960, height: 540 };
  const minX = Math.min(0, ...boxes.map((b) => b.x));
  const minY = Math.min(0, ...boxes.map((b) => b.y));
  const maxX = Math.max(960, ...boxes.map((b) => b.x + b.width + 24));
  const maxY = Math.max(540, ...boxes.map((b) => b.y + b.height + 24));
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

function inferTheme(rects: ParsedRect[], vb: Box, override?: ThemeId): ThemeId {
  if (override) return override;
  const bgRect = rects.find((r) => isCanvasBackgroundRect(r, vb) && r.fill && r.fill !== 'none');
  if (bgRect?.fill) {
    const parsed = parseCssColor(bgRect.fill);
    if (parsed && relativeLuminance(parsed) < 0.25) {
      return 'dark-studio';
    }
  }
  return 'editorial-paper';
}

function inferLocale(texts: ParsedTextElement[], titleHint: string, override?: 'en' | 'zh-CN'): 'en' | 'zh-CN' {
  if (override) return override;
  if (texts.length === 0) return stringHasCjk(titleHint) ? 'zh-CN' : 'en';
  const cjkTexts = texts.filter((t) => stringHasCjk(t.fullText)).length;
  if (texts.length <= 2) {
    return stringHasCjk(titleHint) || cjkTexts > 0 ? 'zh-CN' : 'en';
  }
  return cjkTexts >= Math.max(2, Math.ceil(texts.length * 0.4)) ? 'zh-CN' : 'en';
}

function maxFontSize(el: ParsedTextElement): number {
  return Math.max(...el.visualLines.map((l) => l.fontSize), 12);
}

function maxFontWeight(el: ParsedTextElement): number {
  return Math.max(...el.visualLines.map((l) => l.fontWeight), 400);
}

function splitItemLine(raw: string): string[] {
  const cleaned = raw.replace(/^[•·\-–—*]\s*/, '').trim();
  if (!cleaned) return [];
  const sepRe = cleaned.includes('·')
    ? /\s*·\s*/
    : /\s+\/\s+|\s*\|\s*|、|;\s*/;
  if (!sepRe.test(cleaned)) {
    return [cleaned];
  }
  const parts = cleaned
    .split(sepRe)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  return parts.length > 0 && parts.length <= 6 ? parts : [cleaned];
}

function isPureIndexLabel(text: string): boolean {
  return /^#?\d{1,2}$/.test(text.trim());
}

function isRoofEyebrow(text: string): boolean {
  return /^(design goal|product goal|goal|设计目标|产品目标|核心目标)$/i.test(text.trim());
}

function isInvariantEyebrow(text: string): boolean {
  return /^(architectural invariant|invariant|architecture boundary|架构边界与不变量|架构不变量|边界不变量)$/i.test(
    text.trim(),
  );
}

function isRailEyebrow(text: string): boolean {
  return /^(context\s*\/\s*entry|governance|constraints|上下文\s*\/\s*入口|治理\s*\/\s*约束)$/i.test(
    text.trim(),
  );
}

function cleanRoofGoal(
  rawGoal: string | undefined,
  title: string,
  isZh: boolean,
  flagged: string[],
  rescued: string[],
): { goal: string; synthesized: boolean } {
  const candidate = rawGoal?.replace(/\s+/g, ' ').trim();
  const shortTitle = title.length > 42 ? `${title.slice(0, 42).trim()}…` : title;

  if (!candidate) {
    const goal = isZh
      ? `[ADD TENSION] 明确${shortTitle}核心设计目标，同时保持关键边界可控`
      : `[ADD TENSION] Deliver core outcome for ${shortTitle} while keeping key boundaries governable`;
    flagged.push('roof.goal: missing from SVG; added [ADD TENSION] placeholder');
    return { goal, synthesized: true };
  }

  if (isRoofEchoingTitle(title, candidate) || !hasGoalTension(candidate)) {
    const useZhClause = isZh || stringHasCjk(candidate);
    const wrapped = useZhClause
      ? `${candidate} — [ADD TENSION] 在保持系统边界可控的同时达成核心目标`
      : `${candidate} — [ADD TENSION] clarify target outcome while keeping architectural boundaries governable`;
    flagged.push(
      `roof.goal: rescued "${candidate}" echoed a generic subject or lacked architectural tension; appended [ADD TENSION]`,
    );
    return { goal: wrapped, synthesized: true };
  }

  rescued.push(`roof.goal: "${candidate}"`);
  return { goal: candidate, synthesized: false };
}

function cleanBottomInvariant(
  rawInvariant: string | undefined,
  isZh: boolean,
  flagged: string[],
  rescued: string[],
): { invariant: string; synthesized: boolean } {
  const candidate = rawInvariant?.replace(/\s+/g, ' ').trim();
  if (candidate && normalizeTokens(candidate).length >= 4) {
    rescued.push(`bottomBar.invariant: "${candidate}"`);
    return { invariant: candidate, synthesized: false };
  }
  const placeholder = isZh
    ? '[ADD INVARIANT] 核心领域状态保持隔离，跨边界交互必须通过显式契约校验。'
    : '[ADD INVARIANT] Core domain state stays isolated while cross-boundary calls pass through explicit contracts.';
  flagged.push(
    candidate
      ? `bottomBar.invariant: rescued "${candidate}" was too brief; replaced with [ADD INVARIANT] placeholder`
      : 'bottomBar.invariant: missing from SVG; added [ADD INVARIANT] placeholder',
  );
  return { invariant: placeholder, synthesized: true };
}

function createPlaceholderModule(
  index: number,
  isZh: boolean,
  usedModuleIds: Set<string>,
): CardDraft {
  const title = isZh ? `[ADD MODULE] 补充核心模块 ${index}` : `[ADD MODULE] Supporting Capability ${index}`;
  const item = isZh ? '[ADD ITEM] 补充二级分类' : '[ADD ITEM] define classification';
  return {
    id: makeUniqueId(isZh ? `add-module-${index}` : `supporting-capability-${index}`, usedModuleIds, 'module'),
    title,
    items: [item],
    bounds: { x: 0, y: 0, width: 100, height: 80 },
    synthesized: true,
  };
}

function createPlaceholderLayer(
  index: number,
  isZh: boolean,
  usedLayerIds: Set<string>,
  usedModuleIds: Set<string>,
): LayerDraft {
  return {
    id: makeUniqueId(isZh ? `add-layer-${index}` : `supporting-layer-${index}`, usedLayerIds, 'layer'),
    title: isZh ? `[ADD LAYER] 补充职责层 ${index}` : `[ADD LAYER] Supporting Layer ${index}`,
    modules: [
      createPlaceholderModule(1, isZh, usedModuleIds),
      createPlaceholderModule(2, isZh, usedModuleIds),
    ],
    synthesized: true,
  };
}

function clusterCardsIntoRows(cards: CardDraft[]): CardDraft[][] {
  if (cards.length === 0) return [];
  const sorted = [...cards].sort((a, b) => a.bounds.y - b.bounds.y || a.bounds.x - b.bounds.x);
  const rows: Array<{ minY: number; maxY: number; items: CardDraft[] }> = [];

  for (const card of sorted) {
    const cy = card.bounds.y + card.bounds.height / 2;
    let matchedRow: (typeof rows)[number] | undefined;
    for (const row of rows) {
      const rowH = Math.max(1, row.maxY - row.minY);
      const overlap = Math.min(row.maxY, card.bounds.y + card.bounds.height) - Math.max(row.minY, card.bounds.y);
      const minH = Math.max(1, Math.min(rowH, card.bounds.height));
      const rowCy = (row.minY + row.maxY) / 2;
      if (overlap >= minH * 0.35 || Math.abs(cy - rowCy) <= Math.max(rowH, card.bounds.height) * 0.55) {
        matchedRow = row;
        break;
      }
    }
    if (matchedRow) {
      matchedRow.items.push(card);
      matchedRow.minY = Math.min(matchedRow.minY, card.bounds.y);
      matchedRow.maxY = Math.max(matchedRow.maxY, card.bounds.y + card.bounds.height);
    } else {
      rows.push({
        minY: card.bounds.y,
        maxY: card.bounds.y + card.bounds.height,
        items: [card],
      });
    }
  }

  return rows.map((r) => r.items.sort((a, b) => a.bounds.x - b.bounds.x));
}

function splitChunkSizes(total: number, parts: number): number[] {
  const base = Math.floor(total / parts);
  const rem = total % parts;
  return Array.from({ length: parts }, (_, i) => base + (i < rem ? 1 : 0));
}

function normalizeLayersAndModules(
  rawLayers: LayerDraft[],
  isZh: boolean,
  usedLayerIds: Set<string>,
  usedModuleIds: Set<string>,
  flagged: string[],
): { layers: LayerDraft[]; synthesizedCount: number } {
  let layers = rawLayers.map((l) => ({ ...l, modules: [...l.modules] }));
  let synthesizedCount = 0;

  // 1. If there are 1 or 2 bands with enough rescued modules (>= 6 in 1 band, or >= 4 in a 2-band layer), split cleanly first
  if (layers.length === 1 && layers[0]!.modules.length >= 6) {
    const firstId = layers[0]!.id;
    const mods = layers[0]!.modules;
    const numLayers = Math.min(5, Math.max(3, Math.ceil(mods.length / 4)));
    const sizes = splitChunkSizes(mods.length, numLayers);
    const splitLayers: LayerDraft[] = [];
    let offset = 0;
    sizes.forEach((size, idx) => {
      const slice = mods.slice(offset, offset + size);
      offset += size;
      splitLayers.push({
        id: idx === 0 ? firstId : makeUniqueId(`layer-${idx + 1}`, usedLayerIds, 'layer'),
        title: isZh ? `职责层 ${idx + 1} [分组拆分]` : `Capability Layer ${idx + 1} [GROUPED]`,
        modules: slice,
      });
    });
    layers = splitLayers;
    flagged.push(`layers: partitioned ${mods.length} single-row cards into ${layers.length} layers`);
  } else if (layers.length === 2) {
    const expanded: LayerDraft[] = [];
    let didSplit = false;
    for (const layer of layers) {
      if (!didSplit && layer.modules.length >= 4) {
        const half = Math.ceil(layer.modules.length / 2);
        expanded.push({
          ...layer,
          modules: layer.modules.slice(0, half),
        });
        expanded.push({
          id: makeUniqueId(`${layer.id}-part-2`, usedLayerIds, 'layer'),
          title: isZh ? `${layer.title}（续）` : `${layer.title} (Part 2)`,
          modules: layer.modules.slice(half),
        });
        didSplit = true;
      } else {
        expanded.push(layer);
      }
    }
    if (didSplit) {
      layers = expanded;
      flagged.push('layers: split a dense row so the house meets the 3–5 layer minimum');
    }
  }

  // 2. If still 1 layer with 4-5 modules, group into 2 layers of 2-3 modules so layers 1 & 2 hold all rescued cards
  if (layers.length === 1 && layers[0]!.modules.length >= 4) {
    const firstId = layers[0]!.id;
    const mods = layers[0]!.modules;
    if (mods.length === 5) {
      layers = [
        {
          id: firstId,
          title: isZh ? '核心能力层 1 [分组]' : 'Core Capabilities [GROUPED]',
          modules: mods.slice(0, 2),
        },
        {
          id: makeUniqueId('layer-2', usedLayerIds, 'layer'),
          title: isZh ? '核心能力层 2 [分组]' : 'Extended Capabilities [GROUPED]',
          modules: mods.slice(2, 4),
        },
        {
          id: makeUniqueId('layer-3', usedLayerIds, 'layer'),
          title: isZh ? '[ADD LAYER] 支撑与治理层' : '[ADD LAYER] Supporting Capabilities',
          modules: [mods[4]!, createPlaceholderModule(1, isZh, usedModuleIds)],
          synthesized: true,
        },
      ];
      synthesizedCount += 1;
      flagged.push('layers: grouped 5 rescued cards across 3 layers and added 1 [ADD MODULE] placeholder');
    } else {
      // 4 modules -> [2, 2] + Layer 3 placeholder
      layers = [
        {
          id: firstId,
          title: isZh ? '核心能力层 1 [分组]' : 'Primary Capabilities [GROUPED]',
          modules: mods.slice(0, 2),
        },
        {
          id: makeUniqueId('layer-2', usedLayerIds, 'layer'),
          title: isZh ? '核心能力层 2 [分组]' : 'Secondary Capabilities [GROUPED]',
          modules: mods.slice(2, 4),
        },
      ];
      flagged.push('layers: grouped 4 single-row cards into 2 layers');
    }
  }

  // 3. Split any layer with > 5 modules while total layers < 5
  let safetyCounter = 0;
  while (layers.some((l) => l.modules.length > 5) && layers.length < 5 && safetyCounter < 10) {
    safetyCounter += 1;
    const idx = layers.findIndex((l) => l.modules.length > 5);
    const target = layers[idx]!;
    const chunks = Math.min(5 - layers.length + 1, Math.ceil(target.modules.length / 4));
    const sizes = splitChunkSizes(target.modules.length, chunks);
    const replacements: LayerDraft[] = [];
    let offset = 0;
    sizes.forEach((sz, ci) => {
      const slice = target.modules.slice(offset, offset + sz);
      offset += sz;
      replacements.push({
        id: ci === 0 ? target.id : makeUniqueId(`${target.id}-${ci + 1}`, usedLayerIds, 'layer'),
        title: ci === 0 ? target.title : `${target.title} (${ci + 1})`,
        ...(ci === 0 && target.subtitle ? { subtitle: target.subtitle } : {}),
        modules: slice,
      });
    });
    layers.splice(idx, 1, ...replacements);
    flagged.push(`layers[${idx}]: split oversized row (${target.modules.length} modules) into ${replacements.length} layers`);
  }

  // 4. Merge layers if > 5
  while (layers.length > 5) {
    // Pick pair with smallest combined module count
    let bestIdx = 0;
    let bestSum = Infinity;
    for (let i = 0; i < layers.length - 1; i += 1) {
      const sum = layers[i]!.modules.length + layers[i + 1]!.modules.length;
      if (sum < bestSum) {
        bestSum = sum;
        bestIdx = i;
      }
    }
    const left = layers[bestIdx]!;
    const right = layers[bestIdx + 1]!;
    const merged: LayerDraft = {
      id: left.id,
      title: `${left.title} / ${right.title}`,
      ...(left.subtitle ? { subtitle: left.subtitle } : {}),
      modules: [...left.modules, ...right.modules],
    };
    layers.splice(bestIdx, 2, merged);
    flagged.push(`layers: merged adjacent bands to stay within the 5-layer limit`);
  }

  // 5. Fold any layer that still has > 5 modules (when already at 5 layers)
  layers.forEach((layer, li) => {
    if (layer.modules.length > 5) {
      const kept = layer.modules.slice(0, 5);
      const overflow = layer.modules.slice(5);
      const last = kept[4]!;
      for (const extra of overflow) {
        last.items.push(extra.title, ...extra.items);
      }
      last.items = last.items.slice(0, 6);
      layer.modules = kept;
      flagged.push(
        `layers[${li}]: clamped ${kept.length + overflow.length} modules to 5 and folded extra titles into "${last.title}"`,
      );
    }
  });

  // 6. Pad layers up to at least 3
  while (layers.length < 3) {
    const newLayerIdx = layers.length + 1;
    layers.push(createPlaceholderLayer(newLayerIdx, isZh, usedLayerIds, usedModuleIds));
    synthesizedCount += 3;
    flagged.push(`layers[${newLayerIdx - 1}]: added [ADD LAYER] placeholder to satisfy 3–5 layer house structure`);
  }

  // 7. Ensure each layer has 2-5 modules and every module has >= 1 classification item
  layers.forEach((layer, li) => {
    while (layer.modules.length < 2) {
      const placeholder = createPlaceholderModule(layer.modules.length + 1, isZh, usedModuleIds);
      layer.modules.push(placeholder);
      synthesizedCount += 1;
      flagged.push(
        `layers[${li}].modules: added [ADD MODULE] placeholder so layer "${layer.title}" has >= 2 modules`,
      );
    }
    layer.modules.forEach((mod, mi) => {
      if (mod.items.length === 0) {
        mod.items.push(isZh ? '[ADD ITEM] 补充能力分类' : '[ADD ITEM] define sub-capabilities');
        synthesizedCount += 1;
        flagged.push(`layers[${li}].modules[${mi}] ("${mod.title}"): missing items; added [ADD ITEM] placeholder`);
      }
    });
  });

  return { layers, synthesizedCount };
}

function extractCardFromRect(
  cardRect: ParsedRect,
  cardIndex: number,
  allTexts: ParsedTextElement[],
  smallBadgeRects: ParsedRect[],
  usedModuleIds: Set<string>,
): { card: CardDraft | null; consumedTextOrders: Set<number> } {
  const consumed = new Set<number>();
  const enclosedBadges = smallBadgeRects.filter((br) => isRectEnclosing(cardRect.bounds, br.bounds));

  let badgeText: string | undefined;
  const candidateTexts: ParsedTextElement[] = [];

  for (const t of allTexts) {
    if (!containsBoxCenter(cardRect.bounds, t.bounds, 4)) continue;
    consumed.add(t.order);

    const insideBadge = enclosedBadges.find((br) => containsBoxCenter(br.bounds, t.bounds, 3));
    const trimmed = t.fullText.trim();
    if (insideBadge) {
      if (!isPureIndexLabel(trimmed) && trimmed.length <= 16 && !badgeText) {
        badgeText = trimmed;
      }
      continue;
    }
    if (isPureIndexLabel(trimmed)) {
      continue;
    }
    candidateTexts.push(t);
  }

  if (candidateTexts.length === 0) {
    return { card: null, consumedTextOrders: consumed };
  }

  candidateTexts.sort((a, b) => a.bounds.y - b.bounds.y || a.bounds.x - b.bounds.x);

  const first = candidateTexts[0]!;
  const rest = candidateTexts.slice(1);

  let title = '';
  const items: string[] = [];

  if (rest.length === 0 && first.visualLines.length >= 2) {
    title = first.visualLines[0]!.text.trim();
    for (const line of first.visualLines.slice(1)) {
      items.push(...splitItemLine(line.text));
    }
  } else {
    // Check if the first text element has multiple lines where line 2 is smaller (subtitle/item inside same text)
    if (first.visualLines.length >= 2) {
      const f0 = first.visualLines[0]!.fontSize;
      const f1 = first.visualLines[1]!.fontSize;
      if (f1 < f0 - 1) {
        title = first.visualLines[0]!.text.trim();
        for (const line of first.visualLines.slice(1)) {
          items.push(...splitItemLine(line.text));
        }
      } else {
        title = first.fullText.trim();
      }
    } else {
      title = first.fullText.trim();
    }

    for (const bodyEl of rest) {
      for (const line of bodyEl.visualLines) {
        items.push(...splitItemLine(line.text));
      }
    }
  }

  if (!title) {
    title = `Module ${cardIndex + 1}`;
  }

  return {
    card: {
      id: makeUniqueId(title, usedModuleIds, `module-${cardIndex + 1}`),
      title,
      ...(badgeText ? { badge: badgeText } : {}),
      items: items.slice(0, 6),
      bounds: cardRect.bounds,
    },
    consumedTextOrders: consumed,
  };
}

function extractRail(
  railRect: ParsedRect,
  defaultId: string,
  defaultTitle: string,
  allTexts: ParsedTextElement[],
  allMajorRects: ParsedRect[],
): { rail?: RailSpec; consumedTextOrders: Set<number> } {
  const consumed = new Set<number>();
  const innerTexts = allTexts
    .filter((t) => containsBoxCenter(railRect.bounds, t.bounds, 4))
    .sort((a, b) => a.bounds.y - b.bounds.y);

  for (const t of innerTexts) consumed.add(t.order);

  const chipRects = allMajorRects.filter(
    (r) => r !== railRect && isRectEnclosing(railRect.bounds, r.bounds),
  );

  const usable = innerTexts.filter((t) => !isRailEyebrow(t.fullText));
  if (usable.length === 0) return { consumedTextOrders: consumed };

  // Header texts usually have larger font or bold weight before chips
  const headerCandidates = usable.filter((t) => maxFontWeight(t) >= 600 || maxFontSize(t) >= 12.5);
  const titleEl = headerCandidates[0] ?? usable[0]!;
  const title = titleEl.fullText.trim() || defaultTitle;

  const bodyTexts = usable.filter((t) => t !== titleEl);
  let subtitle: string | undefined;
  const items: string[] = [];

  for (const t of bodyTexts) {
    const txt = t.fullText.trim();
    if (!txt) continue;
    const insideChip = chipRects.some((c) => containsBoxCenter(c.bounds, t.bounds, 4));
    if (chipRects.length > 0 && !insideChip && !subtitle && items.length === 0) {
      subtitle = txt;
      continue;
    }
    if (!insideChip && !subtitle && items.length === 0 && bodyTexts.length >= 3 && maxFontSize(t) <= 11.5) {
      subtitle = txt;
      continue;
    }
    items.push(txt);
  }

  if (items.length === 0) {
    return { consumedTextOrders: consumed };
  }

  return {
    rail: {
      id: defaultId,
      title,
      ...(subtitle ? { subtitle } : {}),
      items: items.slice(0, 6),
    },
    consumedTextOrders: consumed,
  };
}

export function extractHouseSpecFromSvg(
  svgText: string,
  options: ExtractHouseSpecOptions = {},
): ExtractHouseSpecResult {
  const doc = parseSvgDocument(svgText);
  const beforeLint = lintSvg(svgText, { viewport: 'all' });

  const rescued: string[] = [];
  const flagged: string[] = [];
  const vb = doc.viewBox ?? inferBoundsFromTextsAndRects(doc.rects, doc.texts);

  const visibleRects = doc.rects.filter((r) => isVisibleShapeRect(r));
  const theme = inferTheme(visibleRects, vb, options.theme);

  const structuralRects = visibleRects.filter(
    (r) => !isCanvasBackgroundRect(r, vb) && !isAccentStripRect(r),
  );

  // Separate small badge/chip rects from candidate banners/containers/cards
  const smallRects = structuralRects.filter((r) => isSmallBadgeRect(r));
  const majorRects = structuralRects.filter((r) => !isSmallBadgeRect(r));

  const consumedTextOrders = new Set<number>();

  // 1. Identify Roof Banner rect (upper 35% of canvas, wide >= 55% of viewBox width)
  const roofRect = majorRects
    .filter(
      (r) =>
        r.bounds.y <= vb.y + vb.height * 0.35 &&
        r.bounds.width >= vb.width * 0.55 &&
        r.bounds.height <= vb.height * 0.22 &&
        // Must not enclose multiple non-small card rects
        majorRects.filter((other) => other !== r && isRectEnclosing(r.bounds, other.bounds)).length < 2,
    )
    .sort((a, b) => a.bounds.y - b.bounds.y)[0];

  // 2. Identify Bottom Banner rect (lower 30% of canvas, wide >= 55% of viewBox width)
  const bottomRect = majorRects
    .filter(
      (r) =>
        r !== roofRect &&
        r.bounds.y + r.bounds.height >= vb.y + vb.height * 0.7 &&
        r.bounds.width >= vb.width * 0.55 &&
        r.bounds.height <= vb.height * 0.28 &&
        majorRects.filter((other) => other !== r && isRectEnclosing(r.bounds, other.bounds)).length < 2,
    )
    .sort((a, b) => b.bounds.y - a.bounds.y)[0];

  const remainingMajorRects = majorRects.filter((r) => r !== roofRect && r !== bottomRect);

  // 3. Identify optional Left & Right Rails (tall narrow side columns, may enclose stacked chip rects)
  const leftRailRect = remainingMajorRects
    .filter(
      (r) =>
        r.bounds.x <= vb.x + vb.width * 0.14 &&
        r.bounds.width <= vb.width * 0.26 &&
        r.bounds.height >= vb.height * 0.38,
    )
    .sort((a, b) => a.bounds.x - b.bounds.x || b.bounds.height - a.bounds.height)[0];

  const rightRailRect = remainingMajorRects
    .filter(
      (r) =>
        r !== leftRailRect &&
        r.bounds.x + r.bounds.width >= vb.x + vb.width * 0.86 &&
        r.bounds.width <= vb.width * 0.26 &&
        r.bounds.height >= vb.height * 0.38,
    )
    .sort((a, b) => b.bounds.x - a.bounds.x || b.bounds.height - a.bounds.height)[0];

  const bodyRects = remainingMajorRects.filter((r) => {
    if (r === leftRailRect || r === rightRailRect) return false;
    if (leftRailRect && isRectEnclosing(leftRailRect.bounds, r.bounds)) return false;
    if (rightRailRect && isRectEnclosing(rightRailRect.bounds, r.bounds)) return false;
    return true;
  });

  // Mark texts inside roof, bottom, rails as belonging to those regions
  const roofTexts: ParsedTextElement[] = [];
  if (roofRect) {
    for (const t of doc.texts) {
      if (containsBoxCenter(roofRect.bounds, t.bounds, 4)) {
        consumedTextOrders.add(t.order);
        if (!isRoofEyebrow(t.fullText)) roofTexts.push(t);
      }
    }
  }

  const bottomTexts: ParsedTextElement[] = [];
  if (bottomRect) {
    for (const t of doc.texts) {
      if (containsBoxCenter(bottomRect.bounds, t.bounds, 4)) {
        consumedTextOrders.add(t.order);
        if (!isInvariantEyebrow(t.fullText)) bottomTexts.push(t);
      }
    }
  }

  // 4. Identify Title & Subtitle from top unconsumed texts outside narrow cards
  const roofBottomY = roofRect ? roofRect.bounds.y : vb.y + vb.height * 0.25;
  const topTitleCandidates = doc.texts
    .filter((t) => {
      if (consumedTextOrders.has(t.order)) return false;
      const inTopRegion = t.bounds.y <= Math.max(roofBottomY + 10, vb.y + vb.height * 0.25);
      if (!inTopRegion) return false;
      const insideBodyCard = bodyRects.some(
        (r) => r.bounds.width < vb.width * 0.55 && containsBoxCenter(r.bounds, t.bounds, 4),
      );
      return !insideBodyCard;
    })
    .sort((a, b) => maxFontSize(b) - maxFontSize(a) || a.bounds.y - b.bounds.y);

  let title = '';
  let subtitle: string | undefined;
  let titleSynthesized = false;

  if (topTitleCandidates.length > 0) {
    // Filter out tiny kicker-style lines if a larger title exists
    const largest = topTitleCandidates[0]!;
    title = largest.fullText.trim();
    consumedTextOrders.add(largest.order);
    rescued.push(`title: "${title}"`);

    const subCand = topTitleCandidates.find(
      (t) =>
        t !== largest &&
        t.bounds.y > largest.bounds.y &&
        maxFontSize(t) < maxFontSize(largest),
    );
    if (subCand) {
      subtitle = subCand.fullText.trim();
      consumedTextOrders.add(subCand.order);
      rescued.push(`subtitle: "${subtitle}"`);
    }
  } else if (doc.titleText) {
    title = doc.titleText.trim();
    rescued.push(`title: "${title}" (from <title>)`);
  } else {
    const largestAnywhere = [...doc.texts].sort((a, b) => maxFontSize(b) - maxFontSize(a))[0];
    if (largestAnywhere && doc.texts.length <= 2) {
      title = largestAnywhere.fullText.trim();
      consumedTextOrders.add(largestAnywhere.order);
      rescued.push(`title: "${title}"`);
    } else {
      title = 'Recovered Architecture Diagram';
      titleSynthesized = true;
      flagged.push('title: missing from SVG header; added fallback title');
    }
  }

  const isZh = inferLocale(doc.texts, title, options.locale) === 'zh-CN';
  const locale: 'en' | 'zh-CN' = isZh ? 'zh-CN' : 'en';
  if (titleSynthesized && isZh) {
    title = '恢复的能力屋架构图';
  }

  // 5. Infer Roof Goal
  const rawRoofGoal = roofTexts
    .sort((a, b) => b.bounds.width - a.bounds.width || a.bounds.y - b.bounds.y)
    .map((t) => t.fullText.trim())
    .filter(Boolean)
    .join(' ');
  const { goal: roofGoal, synthesized: roofSynthesized } = cleanRoofGoal(
    rawRoofGoal || undefined,
    title,
    isZh,
    flagged,
    rescued,
  );

  // 6. Infer Bottom Bar Invariant
  const rawBottomText = bottomTexts
    .sort((a, b) => a.bounds.y - b.bounds.y)
    .map((t) => t.fullText.trim())
    .filter(Boolean)[0];
  const { invariant: bottomInvariant, synthesized: bottomSynthesized } = cleanBottomInvariant(
    rawBottomText,
    isZh,
    flagged,
    rescued,
  );

  // 7. Extract Rails (if detected)
  let leftRail: RailSpec | undefined;
  if (leftRailRect) {
    const extractedLeft = extractRail(
      leftRailRect,
      'left-rail',
      isZh ? '入口与上下文' : 'Entry Contexts',
      doc.texts.filter((t) => !consumedTextOrders.has(t.order)),
      remainingMajorRects,
    );
    for (const o of extractedLeft.consumedTextOrders) consumedTextOrders.add(o);
    if (extractedLeft.rail) {
      leftRail = extractedLeft.rail;
      rescued.push(`leftRail: ${leftRail.items.length} items`);
    }
  }

  let rightRail: RailSpec | undefined;
  if (rightRailRect) {
    const extractedRight = extractRail(
      rightRailRect,
      'right-rail',
      isZh ? '治理与约束' : 'Governance Bounds',
      doc.texts.filter((t) => !consumedTextOrders.has(t.order)),
      remainingMajorRects,
    );
    for (const o of extractedRight.consumedTextOrders) consumedTextOrders.add(o);
    if (extractedRight.rail) {
      rightRail = extractedRight.rail;
      rescued.push(`rightRail: ${rightRail.items.length} items`);
    }
  }

  // 8. Identify Layer Containers vs Leaf Module Cards
  const layerContainerRects = bodyRects
    .filter((outer) => bodyRects.filter((inner) => inner !== outer && isRectEnclosing(outer.bounds, inner.bounds)).length >= 2)
    .sort((a, b) => a.bounds.y - b.bounds.y);

  const usedLayerIds = new Set<string>();
  const usedModuleIds = new Set<string>();
  const rawLayers: LayerDraft[] = [];
  let rescuedCardsCount = 0;

  if (layerContainerRects.length > 0) {
    const leafCardRects = bodyRects.filter((r) => !layerContainerRects.includes(r));

    for (let li = 0; li < layerContainerRects.length; li += 1) {
      const lRect = layerContainerRects[li]!;
      const enclosedCards = leafCardRects
        .filter((c) => isRectEnclosing(lRect.bounds, c.bounds))
        .sort((a, b) => a.bounds.y - b.bounds.y || a.bounds.x - b.bounds.x);

      // Find layer header text (inside lRect, outside any enclosed card)
      const layerHeaderTexts = doc.texts
        .filter((t) => {
          if (consumedTextOrders.has(t.order)) return false;
          if (!containsBoxCenter(lRect.bounds, t.bounds, 4)) return false;
          const insideCard = enclosedCards.some((c) => containsBoxCenter(c.bounds, t.bounds, 4));
          const insideSmall = smallRects.some((s) => containsBoxCenter(s.bounds, t.bounds, 3));
          if (insideSmall && isPureIndexLabel(t.fullText)) {
            consumedTextOrders.add(t.order);
            return false;
          }
          return !insideCard && !isPureIndexLabel(t.fullText);
        })
        .sort((a, b) => a.bounds.y - b.bounds.y);

      const layerTitle = layerHeaderTexts[0]?.fullText.trim() || (isZh ? `职责层 ${li + 1}` : `Layer ${li + 1}`);
      const layerSubtitle = layerHeaderTexts[1]?.fullText.trim();
      for (const ht of layerHeaderTexts) consumedTextOrders.add(ht.order);

      const modules: CardDraft[] = [];
      for (let ci = 0; ci < enclosedCards.length; ci += 1) {
        const cRect = enclosedCards[ci]!;
        const { card, consumedTextOrders: cardConsumed } = extractCardFromRect(
          cRect,
          ci,
          doc.texts.filter((t) => !consumedTextOrders.has(t.order)),
          smallRects,
          usedModuleIds,
        );
        for (const o of cardConsumed) consumedTextOrders.add(o);
        if (card) {
          modules.push(card);
          rescuedCardsCount += 1;
        }
      }

      if (modules.length > 0) {
        rawLayers.push({
          id: makeUniqueId(layerTitle, usedLayerIds, `layer-${li + 1}`),
          title: layerTitle,
          ...(layerSubtitle ? { subtitle: layerSubtitle } : {}),
          modules,
        });
      }
    }
  } else {
    // Flat cards (e.g. broken-ai-sample.svg)
    const leafCards: CardDraft[] = [];
    const sortedCardRects = [...bodyRects].sort((a, b) => a.bounds.y - b.bounds.y || a.bounds.x - b.bounds.x);

    for (let ci = 0; ci < sortedCardRects.length; ci += 1) {
      const cRect = sortedCardRects[ci]!;
      const { card, consumedTextOrders: cardConsumed } = extractCardFromRect(
        cRect,
        ci,
        doc.texts.filter((t) => !consumedTextOrders.has(t.order)),
        smallRects,
        usedModuleIds,
      );
      for (const o of cardConsumed) consumedTextOrders.add(o);
      if (card) {
        leafCards.push(card);
        rescuedCardsCount += 1;
      }
    }

    // Fallback: if no cards were extracted from rects, promote remaining unconsumed texts as virtual cards
    if (leafCards.length === 0) {
      const remainingTexts = doc.texts
        .filter((t) => !consumedTextOrders.has(t.order) && !isPureIndexLabel(t.fullText))
        .sort((a, b) => a.bounds.y - b.bounds.y || a.bounds.x - b.bounds.x);

      remainingTexts.forEach((t, idx) => {
        const lines = t.visualLines.map((l: ParsedTextLine) => l.text.trim()).filter(Boolean);
        const modTitle = lines[0] ?? t.fullText.trim();
        const modItems = lines.slice(1).flatMap(splitItemLine);
        if (modTitle) {
          leafCards.push({
            id: makeUniqueId(modTitle, usedModuleIds, `module-${idx + 1}`),
            title: modTitle,
            items: modItems.slice(0, 6),
            bounds: t.bounds,
          });
          rescuedCardsCount += 1;
        }
      });
      if (leafCards.length > 0) {
        flagged.push(`cards: no container <rect> boxes detected; promoted ${leafCards.length} text block(s) into modules`);
      }
    }

    const rows = clusterCardsIntoRows(leafCards);
    rows.forEach((rowCards, ri) => {
      rawLayers.push({
        id: makeUniqueId(`layer-${ri + 1}`, usedLayerIds, `layer-${ri + 1}`),
        title: isZh ? `能力层级 ${ri + 1} [提取]` : `Recovered Layer ${ri + 1}`,
        modules: rowCards,
      });
    });
  }

  if (rescuedCardsCount > 0) {
    rescued.push(`cards: ${rescuedCardsCount} module card(s) extracted`);
  }

  // 9. Normalize layers & modules into valid 3–5 layers × 2–5 modules
  const { layers: normalizedLayers, synthesizedCount } = normalizeLayersAndModules(
    rawLayers,
    isZh,
    usedLayerIds,
    usedModuleIds,
    flagged,
  );

  const specId = options.id ?? slugify(title, 'repaired-house-diagram');

  const finalLayers: LayerSpec[] = normalizedLayers.map((l) => ({
    id: l.id,
    title: l.title,
    ...(l.subtitle ? { subtitle: l.subtitle } : {}),
    modules: l.modules.map(
      (m): ModuleSpec => ({
        id: m.id,
        title: m.title,
        ...(m.badge ? { badge: m.badge } : {}),
        items: m.items,
      }),
    ),
  }));

  const spec: HouseSpec = {
    id: specId,
    title,
    ...(subtitle ? { subtitle } : {}),
    locale,
    theme,
    roof: {
      label: isZh ? '设计目标' : 'DESIGN GOAL',
      goal: roofGoal,
    },
    ...(leftRail ? { leftRail } : {}),
    layers: finalLayers,
    ...(rightRail ? { rightRail } : {}),
    bottomBar: {
      label: isZh ? '架构边界与不变量' : 'ARCHITECTURAL INVARIANT',
      invariant: bottomInvariant,
    },
  };

  const yaml = stringifyYaml(spec, { lineWidth: 100 });
  const totalModules = finalLayers.reduce((sum, l) => sum + l.modules.length, 0);
  const totalPlaceholders =
    synthesizedCount + (titleSynthesized ? 1 : 0) + (roofSynthesized ? 1 : 0) + (bottomSynthesized ? 1 : 0);

  return {
    spec,
    yaml,
    repairSummary: {
      rescued,
      flagged,
      beforeErrors: beforeLint.summary.errors,
      beforeWarnings: beforeLint.summary.warnings,
      stats: {
        inputRects: doc.rects.length,
        inputTexts: doc.texts.length,
        rescuedCards: rescuedCardsCount,
        inferredLayers: finalLayers.length,
        inferredModules: totalModules,
        synthesizedPlaceholders: totalPlaceholders,
      },
    },
  };
}
