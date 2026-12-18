import { getLayerModules, type GroupSpec, type HouseSpec, type LayerSpec, type ModuleSpec, type ModuleTone, type RailSpec } from '../dsl/types.ts';
import { getTheme, type HouseTheme } from './themes.ts';
import { measureTextWidth, wrapTextLines } from './text-metrics.ts';

export type CompileMode = 'desktop' | 'mobile';

export interface CompileOptions {
  mode?: CompileMode;
  width?: number;
}

export interface TextBlockLayout {
  x: number;
  y: number; // baseline of first line
  lines: string[];
  fontSize: number;
  lineHeight: number;
  fontWeight: number;
  fontFamily: 'sans' | 'mono';
  fill: string;
  textAnchor: 'start' | 'middle';
  letterSpacing?: number;
}

export interface PillLayout {
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
    fill: string;
    stroke: string;
  };
  text: TextBlockLayout;
}

export interface MetaStripLayout {
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
    fill: string;
    stroke: string;
  };
  text: TextBlockLayout;
}

export interface ModuleBoxLayout {
  id: string;
  row: number;
  x: number;
  y: number;
  width: number;
  height: number;
  accent: boolean;
  tone: ModuleTone;
  fill: string;
  stroke: string;
  strokeWidth: number;
  badgeBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
    text: TextBlockLayout;
  };
  titleText: TextBlockLayout;
  dividerY: number;
  itemsText?: TextBlockLayout;
  pills?: PillLayout[];
  metaBox?: MetaStripLayout;
}

export interface GroupBoxLayout {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone: ModuleTone;
  fill: string;
  stroke: string;
  badgeBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
    text: TextBlockLayout;
  };
  titleText: TextBlockLayout;
  modules: ModuleBoxLayout[];
}

export interface LayerBoxLayout {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  indexBox: {
    x: number;
    y: number;
    width: number;
    height: number;
    text: TextBlockLayout;
  };
  badgeBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
    text: TextBlockLayout;
  };
  titleText: TextBlockLayout;
  subtitleText?: TextBlockLayout;
  groups?: GroupBoxLayout[];
  modules: ModuleBoxLayout[];
}

export interface FlowConnectorLayout {
  fromLayerId: string;
  toLayerId: string;
  cx: number;
  startY: number;
  endY: number;
  stroke: string;
  pill?: PillLayout;
}

export interface RailSectionLayout {
  titleText?: TextBlockLayout;
  itemBlocks: Array<{
    box: { x: number; y: number; width: number; height: number; fill: string; stroke: string };
    text: TextBlockLayout;
  }>;
}

export interface RailBoxLayout {
  id: string;
  role: 'left-rail' | 'right-rail';
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  eyebrowText: TextBlockLayout;
  titleText: TextBlockLayout;
  subtitleText?: TextBlockLayout;
  dividerY: number;
  itemBlocks: Array<{
    box: { x: number; y: number; width: number; height: number; fill: string; stroke: string };
    text: TextBlockLayout;
  }>;
  sections?: RailSectionLayout[];
}

export interface InvariantPillarLayout {
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
    fill: string;
    stroke: string;
  };
  titleText: TextBlockLayout;
  detailText: TextBlockLayout;
}

export interface HouseLayout {
  id: string;
  mode: CompileMode;
  density: 'standard' | 'poster';
  width: number;
  height: number;
  theme: HouseTheme;
  title: string;
  description: string;
  kickerText?: TextBlockLayout;
  titleText: TextBlockLayout;
  subtitleText?: TextBlockLayout;
  roof: {
    x: number;
    y: number;
    width: number;
    height: number;
    fill: string;
    stroke: string;
    accentBarHeight: number;
    eyebrowText: TextBlockLayout;
    goalText: TextBlockLayout;
    metrics?: PillLayout[];
  };
  leftRail?: RailBoxLayout;
  layers: LayerBoxLayout[];
  flowConnectors: FlowConnectorLayout[];
  rightRail?: RailBoxLayout;
  bottomBar: {
    x: number;
    y: number;
    width: number;
    height: number;
    fill: string;
    stroke: string;
    eyebrowText: TextBlockLayout;
    invariantText: TextBlockLayout;
    noteText?: TextBlockLayout;
    pillars?: InvariantPillarLayout[];
  };
}

function resolveToneColors(
  tone: ModuleTone,
  theme: HouseTheme,
): { fill: string; stroke: string; titleFill: string; itemsFill: string; strokeWidth: number } {
  if (tone === 'accent') {
    return {
      fill: theme.cardAccentBg,
      stroke: theme.roofStroke,
      titleFill: theme.accent,
      itemsFill: theme.ink,
      strokeWidth: 1.5,
    };
  }
  if (tone === 'info' || tone === 'warn' || tone === 'ok') {
    const t = theme.tones[tone];
    return {
      fill: t.bg,
      stroke: t.stroke,
      titleFill: t.ink,
      itemsFill: theme.ink,
      strokeWidth: 1.35,
    };
  }
  return {
    fill: theme.cardBg,
    stroke: theme.cardStroke,
    titleFill: theme.ink,
    itemsFill: theme.muted,
    strokeWidth: 1,
  };
}

function resolveLayerItemStyle(
  modules: ModuleSpec[],
  minCardWidth: number,
  mode: CompileMode,
  denseHint: boolean,
): 'middot' | 'bullet' {
  const padX = mode === 'mobile' ? 12 : denseHint ? 10 : 12;
  const innerW = Math.max(60, minCardWidth - 2 * padX);
  const itemFontSize = mode === 'mobile' ? 11.5 : 11;
  const style = { fontSize: itemFontSize, fontWeight: 400 };
  const multiItemMods = modules.filter((m) => m.items.length >= 2);
  if (multiItemMods.length === 0) return 'bullet';

  for (const mod of modules) {
    for (const item of mod.items) {
      if (measureTextWidth(item, style) > innerW) {
        return 'bullet';
      }
    }
  }

  for (const mod of multiItemMods) {
    const packed = wrapTextLines(mod.items.join(' · '), innerW, style);
    if (!packed.some((line) => line.includes(' · '))) {
      return 'bullet';
    }
  }

  return 'middot';
}

function shiftModuleY(mod: ModuleBoxLayout, deltaY: number): void {
  mod.y += deltaY;
  if (mod.badgeBox) {
    mod.badgeBox.y += deltaY;
    mod.badgeBox.text.y += deltaY;
  }
  mod.titleText.y += deltaY;
  mod.dividerY += deltaY;
  if (mod.itemsText) mod.itemsText.y += deltaY;
  if (mod.pills) {
    for (const pill of mod.pills) {
      pill.box.y += deltaY;
      pill.text.y += deltaY;
    }
  }
  if (mod.metaBox) {
    mod.metaBox.box.y += deltaY;
    mod.metaBox.text.y += deltaY;
  }
}

function setModuleHeight(mod: ModuleBoxLayout, targetHeight: number, padBottom: number): void {
  const deltaH = targetHeight - mod.height;
  mod.height = targetHeight;
  if (deltaH > 0 && mod.metaBox) {
    const newBoxY = mod.y + targetHeight - padBottom - mod.metaBox.box.height;
    const shift = newBoxY - mod.metaBox.box.y;
    if (shift > 0) {
      mod.metaBox.box.y += shift;
      mod.metaBox.text.y += shift;
    }
  }
}

function layoutModuleCard(
  mod: ModuleSpec,
  row: number,
  x: number,
  y: number,
  width: number,
  theme: HouseTheme,
  mode: CompileMode,
  denseHint: boolean,
  itemStyle: 'middot' | 'bullet',
): { layout: ModuleBoxLayout; minHeight: number; titleTopOffset: number; padBottom: number } {
  const padX = mode === 'mobile' ? 12 : denseHint ? 10 : 12;
  const padTop = mode === 'mobile' ? 11 : 9;
  const padBottom = mode === 'mobile' ? 11 : 9;
  const innerW = width - 2 * padX;
  const effectiveTone: ModuleTone = mod.tone ?? (mod.accent ? 'accent' : 'default');
  const toneColors = resolveToneColors(effectiveTone, theme);

  let cursorY = y + padTop;
  let badgeBox: ModuleBoxLayout['badgeBox'];
  let titleAvailW = innerW;

  if (mod.badge) {
    const badgeFontSize = mode === 'mobile' ? 10.5 : 10;
    const badgeTextW = measureTextWidth(mod.badge, {
      fontSize: badgeFontSize,
      fontWeight: 700,
      fontFamily: 'mono',
    });
    const badgeW = Math.min(innerW, Math.ceil(badgeTextW + 14));
    const badgeH = 18;
    const inlineTitleAvailW = innerW - badgeW - 8;

    if (inlineTitleAvailW >= Math.max(70, innerW * 0.45)) {
      const badgeX = x + width - padX - badgeW;
      const badgeY = cursorY - 1;
      badgeBox = {
        x: badgeX,
        y: badgeY,
        width: badgeW,
        height: badgeH,
        text: {
          x: badgeX + badgeW / 2,
          y: badgeY + badgeH / 2 + badgeFontSize * 0.35,
          lines: [mod.badge],
          fontSize: badgeFontSize,
          lineHeight: 14,
          fontWeight: 700,
          fontFamily: 'mono',
          fill: theme.badgeInk,
          textAnchor: 'middle',
        },
      };
      titleAvailW = inlineTitleAvailW;
    } else {
      badgeBox = {
        x: x + padX,
        y: cursorY,
        width: badgeW,
        height: badgeH,
        text: {
          x: x + padX + badgeW / 2,
          y: cursorY + badgeH / 2 + badgeFontSize * 0.35,
          lines: [mod.badge],
          fontSize: badgeFontSize,
          lineHeight: 14,
          fontWeight: 700,
          fontFamily: 'mono',
          fill: theme.badgeInk,
          textAnchor: 'middle',
        },
      };
      cursorY += badgeH + 6;
    }
  }

  const titleTopOffset = cursorY - y;
  const titleFontSize = mode === 'mobile' ? 13 : denseHint ? 11.5 : 12.5;
  const titleLineHeight = mode === 'mobile' ? 18 : 16;
  const titleLines = wrapTextLines(mod.title, titleAvailW, {
    fontSize: titleFontSize,
    fontWeight: 700,
  });

  const titleText: TextBlockLayout = {
    x: x + padX,
    y: cursorY + titleFontSize,
    lines: titleLines,
    fontSize: titleFontSize,
    lineHeight: titleLineHeight,
    fontWeight: 700,
    fontFamily: 'sans',
    fill: toneColors.titleFill,
    textAnchor: 'start',
  };
  cursorY += titleLines.length * titleLineHeight + 4;

  const dividerY = cursorY + 3;
  cursorY = dividerY + 8;

  let itemsText: TextBlockLayout | undefined;
  if (mod.items.length > 0) {
    const itemFontSize = mode === 'mobile' ? 11.5 : 11;
    const itemLineHeight = mode === 'mobile' ? 16.5 : 15;
    const wrappedLines: string[] = [];
    if (itemStyle === 'middot') {
      wrappedLines.push(
        ...wrapTextLines(mod.items.join(' · '), innerW, {
          fontSize: itemFontSize,
          fontWeight: 400,
        }),
      );
    } else {
      for (const item of mod.items) {
        wrappedLines.push(
          ...wrapTextLines(`• ${item}`, innerW, {
            fontSize: itemFontSize,
            fontWeight: 400,
          }),
        );
      }
    }

    itemsText = {
      x: x + padX,
      y: cursorY + itemFontSize,
      lines: wrappedLines,
      fontSize: itemFontSize,
      lineHeight: itemLineHeight,
      fontWeight: 400,
      fontFamily: 'sans',
      fill: toneColors.itemsFill,
      textAnchor: 'start',
    };
    cursorY += wrappedLines.length * itemLineHeight;
  }

  let pills: PillLayout[] | undefined;
  if (mod.pills && mod.pills.length > 0) {
    cursorY += 5;
    const pillFontSize = mode === 'mobile' ? 10.5 : 10;
    const pillH = mode === 'mobile' ? 20 : 18;
    const pillPadX = 7;
    const pillGapX = 5;
    const pillGapY = 5;
    let rowX = x + padX;
    let rowY = cursorY;
    pills = [];

    for (const label of mod.pills) {
      const labelW = measureTextWidth(label, {
        fontSize: pillFontSize,
        fontWeight: 600,
        fontFamily: 'mono',
      });
      const pillW = Math.min(innerW, Math.ceil(labelW + pillPadX * 2));
      if (rowX > x + padX && rowX + pillW > x + padX + innerW + 0.5) {
        rowX = x + padX;
        rowY += pillH + pillGapY;
      }
      const wrappedPill =
        pillW === innerW && labelW > innerW - pillPadX * 2
          ? wrapTextLines(label, innerW - pillPadX * 2, {
              fontSize: pillFontSize,
              fontWeight: 600,
              fontFamily: 'mono',
            })
          : [label];
      const boxH =
        wrappedPill.length <= 1
          ? pillH
          : Math.ceil(wrappedPill.length * 14 + 6);

      pills.push({
        box: {
          x: rowX,
          y: rowY,
          width: pillW,
          height: boxH,
          fill: theme.pillBg,
          stroke: theme.pillStroke,
        },
        text: {
          x: rowX + pillW / 2,
          y:
            wrappedPill.length <= 1
              ? rowY + boxH / 2 + pillFontSize * 0.35
              : rowY + 3 + pillFontSize,
          lines: wrappedPill,
          fontSize: pillFontSize,
          lineHeight: 14,
          fontWeight: 600,
          fontFamily: 'mono',
          fill: theme.pillInk,
          textAnchor: 'middle',
        },
      });
      rowX += pillW + pillGapX;
    }

    const lastPill = pills[pills.length - 1]!;
    cursorY = lastPill.box.y + lastPill.box.height;
  }

  let metaBox: MetaStripLayout | undefined;
  if (mod.meta) {
    cursorY += 7;
    const metaFontSize = mode === 'mobile' ? 10.5 : 10;
    const metaLineH = mode === 'mobile' ? 15 : 14;
    const metaPadX = 7;
    const metaPadY = 5;
    const metaLines = wrapTextLines(mod.meta, Math.max(40, innerW - 2 * metaPadX), {
      fontSize: metaFontSize,
      fontWeight: 600,
      fontFamily: 'mono',
    });
    const metaH = Math.ceil(metaLines.length * metaLineH + 2 * metaPadY - (metaLineH - metaFontSize));
    metaBox = {
      box: {
        x: x + padX,
        y: cursorY,
        width: innerW,
        height: metaH,
        fill: theme.metaBg,
        stroke: theme.border,
      },
      text: {
        x: x + padX + metaPadX,
        y: cursorY + metaPadY + metaFontSize - 1,
        lines: metaLines,
        fontSize: metaFontSize,
        lineHeight: metaLineH,
        fontWeight: 600,
        fontFamily: 'mono',
        fill: theme.metaInk,
        textAnchor: 'start',
      },
    };
    cursorY += metaH;
  }

  const minHeight = Math.ceil(cursorY - y + padBottom);

  return {
    minHeight,
    titleTopOffset,
    padBottom,
    layout: {
      id: mod.id,
      row,
      x,
      y,
      width,
      height: minHeight,
      accent: effectiveTone === 'accent',
      tone: effectiveTone,
      fill: toneColors.fill,
      stroke: toneColors.stroke,
      strokeWidth: toneColors.strokeWidth,
      ...(badgeBox ? { badgeBox } : {}),
      titleText,
      dividerY,
      ...(itemsText ? { itemsText } : {}),
      ...(pills ? { pills } : {}),
      ...(metaBox ? { metaBox } : {}),
    },
  };
}

function layoutModuleRows(
  modulesToPlace: ModuleSpec[],
  areaX: number,
  startY: number,
  areaW: number,
  cols: number,
  cardGapX: number,
  rowGapY: number,
  theme: HouseTheme,
  mode: CompileMode,
  denseHint: boolean,
  layerItemStyle: 'middot' | 'bullet',
): { modules: ModuleBoxLayout[]; totalH: number; lastRowBottomPad: number } {
  const resultModules: ModuleBoxLayout[] = [];
  let rowY = startY;
  let lastRowBottomPad = mode === 'mobile' ? 11 : 9;

  if (mode === 'mobile' || cols <= 1) {
    for (let i = 0; i < modulesToPlace.length; i += 1) {
      const built = layoutModuleCard(
        modulesToPlace[i]!,
        i,
        areaX,
        rowY,
        areaW,
        theme,
        mode,
        denseHint,
        layerItemStyle,
      );
      resultModules.push(built.layout);
      rowY += built.minHeight + rowGapY;
      lastRowBottomPad = built.padBottom;
    }
    return {
      modules: resultModules,
      totalH: Math.max(0, rowY - startY - rowGapY),
      lastRowBottomPad,
    };
  }

  const rowsCount = Math.ceil(modulesToPlace.length / cols);
  for (let rowIdx = 0; rowIdx < rowsCount; rowIdx += 1) {
    const slice = modulesToPlace.slice(rowIdx * cols, (rowIdx + 1) * cols);
    const rowCols = slice.length;
    const cardW = (areaW - (rowCols - 1) * cardGapX) / rowCols;
    const builtCards = slice.map((mod, idx) =>
      layoutModuleCard(
        mod,
        rowIdx,
        areaX + idx * (cardW + cardGapX),
        rowY,
        cardW,
        theme,
        'desktop',
        denseHint,
        layerItemStyle,
      ),
    );

    const maxTitleOffset = Math.max(...builtCards.map((c) => c.titleTopOffset));
    for (const c of builtCards) {
      const titleDelta = maxTitleOffset - c.titleTopOffset;
      if (titleDelta > 0) {
        c.layout.titleText.y += titleDelta;
        c.layout.dividerY += titleDelta;
        if (c.layout.itemsText) c.layout.itemsText.y += titleDelta;
        if (c.layout.pills) {
          for (const p of c.layout.pills) {
            p.box.y += titleDelta;
            p.text.y += titleDelta;
          }
        }
        if (c.layout.metaBox) {
          c.layout.metaBox.box.y += titleDelta;
          c.layout.metaBox.text.y += titleDelta;
        }
        c.minHeight += titleDelta;
      }
    }

    const maxDividerY = Math.max(...builtCards.map((c) => c.layout.dividerY));
    for (const c of builtCards) {
      const divDelta = maxDividerY - c.layout.dividerY;
      if (divDelta > 0) {
        c.layout.dividerY = maxDividerY;
        if (c.layout.itemsText) c.layout.itemsText.y += divDelta;
        if (c.layout.pills) {
          for (const p of c.layout.pills) {
            p.box.y += divDelta;
            p.text.y += divDelta;
          }
        }
        if (c.layout.metaBox) {
          c.layout.metaBox.box.y += divDelta;
          c.layout.metaBox.text.y += divDelta;
        }
        if (c.layout.titleText.lines.length === 1) {
          c.layout.titleText.y += divDelta / 2;
        }
        c.minHeight += divDelta;
      }
    }

    const maxCardH = Math.max(...builtCards.map((c) => c.minHeight), 72);
    for (const c of builtCards) {
      setModuleHeight(c.layout, maxCardH, c.padBottom);
      resultModules.push(c.layout);
      lastRowBottomPad = c.padBottom;
    }
    rowY += maxCardH + rowGapY;
  }

  return {
    modules: resultModules,
    totalH: Math.max(0, rowY - startY - rowGapY),
    lastRowBottomPad,
  };
}

function layoutGroupBox(
  group: GroupSpec,
  x: number,
  y: number,
  width: number,
  theme: HouseTheme,
  mode: CompileMode,
  denseHint: boolean,
  layerItemStyle: 'middot' | 'bullet',
): { layout: GroupBoxLayout; minHeight: number; padBottom: number } {
  const padX = mode === 'mobile' ? 10 : 10;
  const padTop = 9;
  const padBottom = 9;
  const innerW = width - 2 * padX;

  let cursorY = y + padTop;
  let badgeBox: GroupBoxLayout['badgeBox'];
  let titleAvailW = innerW;

  if (group.badge) {
    const bFontSize = mode === 'mobile' ? 10.5 : 10;
    const bTextW = measureTextWidth(group.badge, {
      fontSize: bFontSize,
      fontWeight: 700,
      fontFamily: 'mono',
    });
    const bW = Math.min(innerW * 0.45, Math.ceil(bTextW + 14));
    const bH = 17;
    const bX = x + width - padX - bW;
    badgeBox = {
      x: bX,
      y: cursorY,
      width: bW,
      height: bH,
      text: {
        x: bX + bW / 2,
        y: cursorY + bH / 2 + bFontSize * 0.35,
        lines: [group.badge],
        fontSize: bFontSize,
        lineHeight: 13,
        fontWeight: 700,
        fontFamily: 'mono',
        fill: theme.badgeInk,
        textAnchor: 'middle',
      },
    };
    titleAvailW = Math.max(80, innerW - bW - 8);
  }

  const titleFontSize = mode === 'mobile' ? 12 : 11.5;
  const titleLineH = 15.5;
  const titleLines = wrapTextLines(group.title, titleAvailW, {
    fontSize: titleFontSize,
    fontWeight: 700,
  });
  const titleText: TextBlockLayout = {
    x: x + padX,
    y: cursorY + titleFontSize,
    lines: titleLines,
    fontSize: titleFontSize,
    lineHeight: titleLineH,
    fontWeight: 700,
    fontFamily: 'sans',
    fill: theme.ink,
    textAnchor: 'start',
  };
  cursorY += Math.max(badgeBox ? badgeBox.height : 0, titleLines.length * titleLineH) + 6;

  const cardGapX = 8;
  const rowGapY = 8;
  const maxFittingCols =
    mode === 'mobile'
      ? 1
      : Math.max(1, Math.min(group.modules.length, Math.floor((innerW + cardGapX) / (128 + cardGapX))));
  const rowsNeeded = Math.max(1, Math.ceil(group.modules.length / maxFittingCols));
  const balancedCols =
    mode === 'mobile' ? 1 : Math.ceil(group.modules.length / rowsNeeded);

  const builtMods = layoutModuleRows(
    group.modules,
    x + padX,
    cursorY,
    innerW,
    balancedCols,
    cardGapX,
    rowGapY,
    theme,
    mode,
    denseHint,
    layerItemStyle,
  );

  const minHeight = Math.ceil(cursorY + builtMods.totalH - y + padBottom);
  const groupTone: ModuleTone = group.tone ?? 'default';

  return {
    minHeight,
    padBottom,
    layout: {
      id: group.id,
      x,
      y,
      width,
      height: minHeight,
      tone: groupTone,
      fill: theme.groupBg,
      stroke: theme.groupStroke,
      ...(badgeBox ? { badgeBox } : {}),
      titleText,
      modules: builtMods.modules,
    },
  };
}

function layoutRail(
  rail: RailSpec,
  role: 'left-rail' | 'right-rail',
  x: number,
  y: number,
  width: number,
  theme: HouseTheme,
  mode: CompileMode,
  isZh: boolean,
): { layout: RailBoxLayout; minHeight: number } {
  const padX = mode === 'mobile' ? 14 : 11;
  const padTop = 12;
  const padBottom = 12;
  const innerW = width - 2 * padX;

  const eyebrow =
    role === 'left-rail'
      ? isZh
        ? '上下文 / 入口'
        : 'CONTEXT / ENTRY'
      : isZh
        ? '治理 / 约束'
        : 'GOVERNANCE';

  const eyebrowSize = mode === 'mobile' ? 10.5 : 10;
  let cursorY = y + padTop;

  const eyebrowText: TextBlockLayout = {
    x: x + padX,
    y: cursorY + eyebrowSize,
    lines: [eyebrow],
    fontSize: eyebrowSize,
    lineHeight: 14,
    fontWeight: 700,
    fontFamily: 'mono',
    fill: theme.accent,
    textAnchor: 'start',
    letterSpacing: 0.6,
  };
  cursorY += 17;

  const titleSize = mode === 'mobile' ? 14 : 13;
  const titleLineH = mode === 'mobile' ? 19 : 17.5;
  const titleLines = wrapTextLines(rail.title, innerW, { fontSize: titleSize, fontWeight: 700 });
  const titleText: TextBlockLayout = {
    x: x + padX,
    y: cursorY + titleSize,
    lines: titleLines,
    fontSize: titleSize,
    lineHeight: titleLineH,
    fontWeight: 700,
    fontFamily: 'sans',
    fill: theme.ink,
    textAnchor: 'start',
  };
  cursorY += titleLines.length * titleLineH + 2;

  let subtitleText: TextBlockLayout | undefined;
  if (rail.subtitle) {
    const subSize = mode === 'mobile' ? 11.5 : 11;
    const subLineH = 15.5;
    const subLines = wrapTextLines(rail.subtitle, innerW, { fontSize: subSize, fontWeight: 400 });
    subtitleText = {
      x: x + padX,
      y: cursorY + subSize,
      lines: subLines,
      fontSize: subSize,
      lineHeight: subLineH,
      fontWeight: 400,
      fontFamily: 'sans',
      fill: theme.muted,
      textAnchor: 'start',
    };
    cursorY += subLines.length * subLineH + 4;
  }

  const dividerY = cursorY + 3;
  cursorY = dividerY + 10;

  const itemFontSize = mode === 'mobile' ? 12 : 11;
  const itemLineH = mode === 'mobile' ? 17 : 15.5;
  const chipPadX = 8;
  const chipPadY = mode === 'mobile' ? 7 : 7;
  const chipGap = mode === 'mobile' ? 8 : 8;

  const buildChips = (entries: string[]) => {
    const blocks: RailBoxLayout['itemBlocks'] = [];
    for (const item of entries) {
      const wrapped = wrapTextLines(item, innerW - 2 * chipPadX, {
        fontSize: itemFontSize,
        fontWeight: 500,
      });
      const chipH = Math.ceil(wrapped.length * itemLineH + 2 * chipPadY - (itemLineH - itemFontSize));
      blocks.push({
        box: {
          x: x + padX,
          y: cursorY,
          width: innerW,
          height: chipH,
          fill: theme.cardBg,
          stroke: theme.cardStroke,
        },
        text: {
          x: x + padX + chipPadX,
          y: cursorY + chipPadY + itemFontSize - 1,
          lines: wrapped,
          fontSize: itemFontSize,
          lineHeight: itemLineH,
          fontWeight: 500,
          fontFamily: 'sans',
          fill: theme.ink,
          textAnchor: 'start',
        },
      });
      cursorY += chipH + chipGap;
    }
    return blocks;
  };

  const itemBlocks = buildChips(rail.items);
  let sections: RailSectionLayout[] | undefined;

  if (rail.sections && rail.sections.length > 0) {
    sections = [];
    const secSize = mode === 'mobile' ? 10.5 : 10;
    const secLineH = 14;
    if (rail.items.length > 0) cursorY += 4;
    for (let sIdx = 0; sIdx < rail.sections.length; sIdx += 1) {
      const sec = rail.sections[sIdx]!;
      if (sIdx > 0) cursorY += 5;
      const secLines = wrapTextLines(sec.title, innerW, {
        fontSize: secSize,
        fontWeight: 700,
        fontFamily: 'mono',
      });
      const secTitleText: TextBlockLayout = {
        x: x + padX,
        y: cursorY + secSize,
        lines: secLines,
        fontSize: secSize,
        lineHeight: secLineH,
        fontWeight: 700,
        fontFamily: 'mono',
        fill: theme.accent,
        textAnchor: 'start',
        letterSpacing: 0.4,
      };
      cursorY += secLines.length * secLineH + 5;
      const secChips = buildChips(sec.items);
      sections.push({ titleText: secTitleText, itemBlocks: secChips });
    }
  }

  const minHeight = Math.ceil(cursorY - y - chipGap + padBottom);
  return {
    minHeight,
    layout: {
      id: rail.id,
      role,
      x,
      y,
      width,
      height: minHeight,
      fill: theme.railBg,
      stroke: theme.railStroke,
      eyebrowText,
      titleText,
      ...(subtitleText ? { subtitleText } : {}),
      dividerY,
      itemBlocks,
      ...(sections ? { sections } : {}),
    },
  };
}

function layoutLayerBand(
  layer: LayerSpec,
  index: number,
  x: number,
  y: number,
  width: number,
  theme: HouseTheme,
  mode: CompileMode,
  isPoster: boolean,
): { layout: LayerBoxLayout; minHeight: number; padBottom: number } {
  const padX = mode === 'mobile' ? 12 : 14;
  const padTop = 12;
  const padBottom = 12;
  const innerW = width - 2 * padX;

  const badgeW = 28;
  const badgeH = 21;
  const indexLabel = String(index + 1).padStart(2, '0');
  const indexFontSize = mode === 'mobile' ? 10.5 : 10;

  const indexBox = {
    x: x + padX,
    y: y + padTop,
    width: badgeW,
    height: badgeH,
    text: {
      x: x + padX + badgeW / 2,
      y: y + padTop + badgeH / 2 + indexFontSize * 0.35,
      lines: [indexLabel],
      fontSize: indexFontSize,
      lineHeight: 14,
      fontWeight: 700,
      fontFamily: 'mono' as const,
      fill: theme.badgeInk,
      textAnchor: 'middle' as const,
    },
  };

  let layerBadgeBox: LayerBoxLayout['badgeBox'];
  const titleX = x + padX + badgeW + 10;
  let titleAvailW = innerW - badgeW - 10;

  if (layer.badge) {
    const lbSize = mode === 'mobile' ? 10.5 : 10;
    const lbTextW = measureTextWidth(layer.badge, {
      fontSize: lbSize,
      fontWeight: 700,
      fontFamily: 'mono',
    });
    const lbW = Math.min(Math.floor(innerW * 0.42), Math.ceil(lbTextW + 16));
    const lbH = 20;
    const lbX = x + width - padX - lbW;
    const lbY = y + padTop;
    layerBadgeBox = {
      x: lbX,
      y: lbY,
      width: lbW,
      height: lbH,
      text: {
        x: lbX + lbW / 2,
        y: lbY + lbH / 2 + lbSize * 0.35,
        lines: [layer.badge],
        fontSize: lbSize,
        lineHeight: 14,
        fontWeight: 700,
        fontFamily: 'mono',
        fill: theme.badgeInk,
        textAnchor: 'middle',
      },
    };
    titleAvailW = Math.max(110, titleAvailW - lbW - 10);
  }

  const titleFontSize = mode === 'mobile' ? 14 : 13.5;
  const titleLineH = mode === 'mobile' ? 19 : 18;
  const titleLines = wrapTextLines(layer.title, titleAvailW, {
    fontSize: titleFontSize,
    fontWeight: 700,
  });

  const titleText: TextBlockLayout = {
    x: titleX,
    y: y + padTop + 15,
    lines: titleLines,
    fontSize: titleFontSize,
    lineHeight: titleLineH,
    fontWeight: 700,
    fontFamily: 'sans',
    fill: theme.ink,
    textAnchor: 'start',
  };

  let cursorY = y + padTop + Math.max(badgeH, titleLines.length * titleLineH) + 4;

  let subtitleText: TextBlockLayout | undefined;
  if (layer.subtitle) {
    const subSize = mode === 'mobile' ? 11.5 : 11;
    const subLineH = 15.5;
    const subLines = wrapTextLines(layer.subtitle, titleAvailW, {
      fontSize: subSize,
      fontWeight: 400,
    });
    subtitleText = {
      x: titleX,
      y: cursorY + subSize - 2,
      lines: subLines,
      fontSize: subSize,
      lineHeight: subLineH,
      fontWeight: 400,
      fontFamily: 'sans',
      fill: theme.muted,
      textAnchor: 'start',
    };
    cursorY += subLines.length * subLineH + 5;
  } else {
    cursorY += 4;
  }

  const allLayerMods = getLayerModules(layer);
  const denseHint = isPoster || allLayerMods.length >= 5;

  // Estimate tightest card width for uniform layer list-style selection
  let minEstCardW = innerW;
  if (mode === 'desktop') {
    if (layer.groups && layer.groups.length > 0) {
      const groupGapX = 10;
      const totalWeight = layer.groups.reduce(
        (sum, g) => sum + Math.max(1, Math.min(g.modules.length, 3)),
        0,
      );
      const minGroupW = Math.min(
        ...layer.groups.map(
          (g) =>
            ((innerW - (layer.groups!.length - 1) * groupGapX) *
              Math.max(1, Math.min(g.modules.length, 3))) /
            totalWeight,
        ),
      );
      const gInnerW = minGroupW - 20;
      const maxCols = Math.max(1, Math.floor((gInnerW + 8) / (128 + 8)));
      minEstCardW = (gInnerW - (maxCols - 1) * 8) / maxCols;
    } else if (layer.modules.length > 0) {
      const cols = layer.columns
        ? Math.min(layer.columns, layer.modules.length)
        : layer.modules.length <= 5
          ? layer.modules.length
          : Math.ceil(layer.modules.length / 2);
      minEstCardW = (innerW - (cols - 1) * 10) / cols;
    }
  }

  const layerItemStyle = resolveLayerItemStyle(allLayerMods, minEstCardW, mode, denseHint);

  let groups: GroupBoxLayout[] | undefined;
  let modules: ModuleBoxLayout[] = [];

  if (layer.groups && layer.groups.length > 0) {
    groups = [];
    if (mode === 'mobile') {
      const groupGapY = 10;
      for (const grp of layer.groups) {
        const builtGroup = layoutGroupBox(
          grp,
          x + padX,
          cursorY,
          innerW,
          theme,
          'mobile',
          false,
          layerItemStyle,
        );
        groups.push(builtGroup.layout);
        cursorY += builtGroup.minHeight + groupGapY;
      }
      cursorY -= groupGapY;
    } else {
      const groupGapX = 10;
      const availForGroups = innerW - (layer.groups.length - 1) * groupGapX;
      const weights = layer.groups.map((g) => Math.max(1, Math.min(g.modules.length, 3)));
      const totalWeight = weights.reduce((s, w) => s + w, 0);
      let gx = x + padX;
      const builtGroups: Array<{ layout: GroupBoxLayout; minHeight: number; padBottom: number }> = [];

      for (let gi = 0; gi < layer.groups.length; gi += 1) {
        const gw =
          gi === layer.groups.length - 1
            ? x + padX + innerW - gx
            : Math.round((availForGroups * weights[gi]!) / totalWeight);
        const builtGroup = layoutGroupBox(
          layer.groups[gi]!,
          gx,
          cursorY,
          gw,
          theme,
          'desktop',
          denseHint,
          layerItemStyle,
        );
        builtGroups.push(builtGroup);
        gx += gw + groupGapX;
      }

      const maxGroupH = Math.max(...builtGroups.map((g) => g.minHeight));
      for (const g of builtGroups) {
        const delta = maxGroupH - g.layout.height;
        g.layout.height = maxGroupH;
        if (delta > 0 && g.layout.modules.length > 0) {
          const maxRow = Math.max(...g.layout.modules.map((m) => m.row));
          for (const mod of g.layout.modules) {
            if (mod.row === maxRow) {
              setModuleHeight(mod, mod.height + delta, 9);
            }
          }
        }
        groups.push(g.layout);
      }
      cursorY += maxGroupH;
    }
  }

  if (layer.modules.length > 0) {
    if (groups && groups.length > 0) {
      cursorY += 10;
    }
    const cardGapX = 10;
    const rowGapY = mode === 'mobile' ? 9 : 10;
    const cols =
      mode === 'mobile'
        ? 1
        : layer.columns
          ? Math.min(layer.columns, layer.modules.length)
          : layer.modules.length <= 5
            ? layer.modules.length
            : Math.ceil(layer.modules.length / 2);

    const builtFlat = layoutModuleRows(
      layer.modules,
      x + padX,
      cursorY,
      innerW,
      cols,
      cardGapX,
      rowGapY,
      theme,
      mode,
      denseHint && mode === 'desktop',
      layerItemStyle,
    );
    modules = builtFlat.modules;
    cursorY += builtFlat.totalH;
  }

  const minHeight = Math.ceil(cursorY - y + padBottom);
  return {
    minHeight,
    padBottom,
    layout: {
      id: layer.id,
      x,
      y,
      width,
      height: minHeight,
      fill: theme.layerBg,
      stroke: theme.border,
      indexBox,
      ...(layerBadgeBox ? { badgeBox: layerBadgeBox } : {}),
      titleText,
      ...(subtitleText ? { subtitleText } : {}),
      ...(groups ? { groups } : {}),
      modules,
    },
  };
}

export function computeHouseLayout(spec: HouseSpec, options: CompileOptions = {}): HouseLayout {
  const mode: CompileMode = options.mode ?? 'desktop';
  const density = spec.density ?? 'standard';
  const isPoster = density === 'poster';
  const defaultDesktopW = isPoster ? 1440 : 1080;
  const width = mode === 'mobile' ? 375 : Math.max(840, Math.min(1680, options.width ?? defaultDesktopW));
  const theme = getTheme(spec.theme);
  const isZh = spec.locale === 'zh-CN';

  const outerPadX = mode === 'mobile' ? 16 : isPoster ? 28 : 26;
  const contentW = width - 2 * outerPadX;
  let cursorY = mode === 'mobile' ? 20 : 18;

  // Header
  const kickerLabel = spec.kicker ?? (isZh ? '目标驱动能力屋 · CAPABILITY HOUSE' : 'CAPABILITY HOUSE');
  const kickerSize = mode === 'mobile' ? 10.5 : 11;
  const kickerLineH = 15;
  const kickerLines = wrapTextLines(kickerLabel, contentW * 0.96, {
    fontSize: kickerSize,
    fontWeight: 700,
    fontFamily: 'mono',
  });
  const kickerText: TextBlockLayout = {
    x: outerPadX,
    y: cursorY + kickerSize,
    lines: kickerLines,
    fontSize: kickerSize,
    lineHeight: kickerLineH,
    fontWeight: 700,
    fontFamily: 'mono',
    fill: theme.accent,
    textAnchor: 'start',
    letterSpacing: 0.8,
  };
  cursorY += kickerLines.length * kickerLineH + (mode === 'mobile' ? 5 : 2);

  const titleSize = mode === 'mobile' ? 19 : isPoster ? 24 : 22;
  const titleLineH = mode === 'mobile' ? 25 : isPoster ? 30 : 28;
  const titleLines = wrapTextLines(spec.title, contentW, { fontSize: titleSize, fontWeight: 700 });
  const titleText: TextBlockLayout = {
    x: outerPadX,
    y: cursorY + titleSize - 2,
    lines: titleLines,
    fontSize: titleSize,
    lineHeight: titleLineH,
    fontWeight: 700,
    fontFamily: 'sans',
    fill: theme.ink,
    textAnchor: 'start',
  };
  cursorY += titleLines.length * titleLineH + 2;

  let subtitleText: TextBlockLayout | undefined;
  if (spec.subtitle) {
    const subSize = mode === 'mobile' ? 12 : isPoster ? 13 : 12.5;
    const subLineH = mode === 'mobile' ? 17 : 18;
    const subLines = wrapTextLines(spec.subtitle, contentW, { fontSize: subSize, fontWeight: 400 });
    subtitleText = {
      x: outerPadX,
      y: cursorY + subSize - 1,
      lines: subLines,
      fontSize: subSize,
      lineHeight: subLineH,
      fontWeight: 400,
      fontFamily: 'sans',
      fill: theme.muted,
      textAnchor: 'start',
    };
    cursorY += subLines.length * subLineH + 5;
  } else {
    cursorY += 6;
  }

  // Roof band
  const roofPadX = mode === 'mobile' ? 14 : 22;
  const roofPadTop = mode === 'mobile' ? 14 : 11;
  const roofPadBottom = mode === 'mobile' ? 14 : 11;
  const roofAccentBarHeight = 4;
  const roofEyebrowSize = mode === 'mobile' ? 10.5 : 11;
  const roofGoalSize = mode === 'mobile' ? 13.5 : isPoster ? 15.5 : 15;
  const roofGoalLineH = mode === 'mobile' ? 19 : 21;
  const roofInnerW = contentW - 2 * roofPadX;
  const roofEyebrowLines = wrapTextLines(spec.roof.label, roofInnerW, {
    fontSize: roofEyebrowSize,
    fontWeight: 700,
    fontFamily: 'mono',
  });
  const roofGoalLines = wrapTextLines(spec.roof.goal, roofInnerW, {
    fontSize: roofGoalSize,
    fontWeight: 600,
  });

  const roofY = cursorY;
  const roofEyebrowText: TextBlockLayout = {
    x: outerPadX + contentW / 2,
    y: roofY + roofAccentBarHeight + roofPadTop + roofEyebrowSize - 2,
    lines: roofEyebrowLines,
    fontSize: roofEyebrowSize,
    lineHeight: 15,
    fontWeight: 700,
    fontFamily: 'mono',
    fill: theme.accent,
    textAnchor: 'middle',
    letterSpacing: 0.8,
  };
  const roofGoalText: TextBlockLayout = {
    x: outerPadX + contentW / 2,
    y: roofY + roofAccentBarHeight + roofPadTop + roofEyebrowLines.length * 15 + 3 + roofGoalSize - 2,
    lines: roofGoalLines,
    fontSize: roofGoalSize,
    lineHeight: roofGoalLineH,
    fontWeight: 600,
    fontFamily: 'sans',
    fill: theme.ink,
    textAnchor: 'middle',
  };
  let roofVisualBottom =
    roofGoalText.y + (roofGoalLines.length - 1) * roofGoalLineH + roofGoalSize * 0.25;

  let roofMetrics: PillLayout[] | undefined;
  if (spec.roof.metrics && spec.roof.metrics.length > 0) {
    const mFontSize = mode === 'mobile' ? 10.5 : 10;
    const mLineH = 14;
    const mPadX = 10;
    const mPillH = mode === 'mobile' ? 23 : 22;
    const mGapX = 8;
    const mGapY = 6;
    const measured = spec.roof.metrics.map((label) => {
      const wRaw = measureTextWidth(label, { fontSize: mFontSize, fontWeight: 600, fontFamily: 'mono' });
      const w = Math.min(roofInnerW, Math.ceil(wRaw + mPadX * 2));
      const lines =
        w === roofInnerW && wRaw > roofInnerW - mPadX * 2
          ? wrapTextLines(label, roofInnerW - mPadX * 2, {
              fontSize: mFontSize,
              fontWeight: 600,
              fontFamily: 'mono',
            })
          : [label];
      const h = lines.length <= 1 ? mPillH : Math.ceil(lines.length * mLineH + 8);
      return { lines, w, h };
    });

    // Pack into centered rows
    const rows: Array<Array<{ lines: string[]; w: number; h: number }>> = [];
    let currentRow: Array<{ lines: string[]; w: number; h: number }> = [];
    let currentRowW = 0;
    for (const item of measured) {
      const nextW = currentRow.length === 0 ? item.w : currentRowW + mGapX + item.w;
      if (currentRow.length > 0 && nextW > roofInnerW) {
        rows.push(currentRow);
        currentRow = [item];
        currentRowW = item.w;
      } else {
        currentRow.push(item);
        currentRowW = nextW;
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);

    roofMetrics = [];
    let mY = roofVisualBottom + 9;
    for (const row of rows) {
      const rowTotalW = row.reduce((s, item) => s + item.w, 0) + (row.length - 1) * mGapX;
      const rowH = Math.max(...row.map((item) => item.h));
      let mX = outerPadX + (contentW - rowTotalW) / 2;
      for (const item of row) {
        roofMetrics.push({
          box: {
            x: mX,
            y: mY,
            width: item.w,
            height: rowH,
            fill: theme.cardBg,
            stroke: theme.roofStroke,
          },
          text: {
            x: mX + item.w / 2,
            y:
              item.lines.length <= 1
                ? mY + rowH / 2 + mFontSize * 0.35
                : mY + 4 + mFontSize,
            lines: item.lines,
            fontSize: mFontSize,
            lineHeight: mLineH,
            fontWeight: 600,
            fontFamily: 'mono',
            fill: theme.accent,
            textAnchor: 'middle',
          },
        });
        mX += item.w + mGapX;
      }
      mY += rowH + mGapY;
    }
    roofVisualBottom = mY - mGapY;
  }

  const roofH = Math.ceil(roofVisualBottom - roofY + roofPadBottom);
  cursorY = roofY + roofH + 12;

  // Body & Rails
  let leftRail: RailBoxLayout | undefined;
  let rightRail: RailBoxLayout | undefined;
  const layers: LayerBoxLayout[] = [];
  const widePoster = mode === 'desktop' && isPoster && width >= 1320;
  const railGapPre = 14;
  const hasLeftPre = Boolean(spec.leftRail);
  const hasRightPre = Boolean(spec.rightRail);
  const leftPreW = mode === 'desktop' && hasLeftPre
    ? Math.round(contentW * (widePoster ? (hasRightPre ? 0.145 : 0.17) : hasRightPre ? 0.175 : 0.21))
    : 0;
  const rightPreW = mode === 'desktop' && hasRightPre
    ? Math.round(contentW * (widePoster ? (hasLeftPre ? 0.155 : 0.175) : hasLeftPre ? 0.185 : 0.215))
    : 0;
  const expectedLayerW =
    mode === 'mobile'
      ? contentW
      : contentW - (hasLeftPre ? leftPreW + railGapPre : 0) - (hasRightPre ? rightPreW + railGapPre : 0);

  const flowFontSize = mode === 'mobile' ? 10.5 : 10;
  const flowLineH = 14;
  const maxFlowPillW = Math.max(120, expectedLayerW - 24);
  const layerMeta: Array<{ gapAfter: number; flowLines?: string[]; pillW?: number; pillH?: number }> = [];

  for (let i = 0; i < spec.layers.length; i += 1) {
    const fl = spec.layers[i]!.flowLabel;
    if (fl) {
      const flowLines = wrapTextLines(fl, maxFlowPillW - 16, {
        fontSize: flowFontSize,
        fontWeight: 600,
        fontFamily: 'mono',
      });
      const maxLineW = Math.max(
        ...flowLines.map((ln) =>
          measureTextWidth(ln, { fontSize: flowFontSize, fontWeight: 600, fontFamily: 'mono' }),
        ),
      );
      const pillW = Math.min(maxFlowPillW, Math.ceil(maxLineW + 16));
      const pillH = flowLines.length <= 1 ? 18 : Math.ceil(flowLines.length * flowLineH + 6);
      const gapAfter = pillH + 14;
      layerMeta.push({ gapAfter, flowLines, pillW, pillH });
    } else {
      layerMeta.push({ gapAfter: isPoster ? 18 : 10 });
    }
  }

  if (mode === 'mobile') {
    if (spec.leftRail) {
      const builtLeft = layoutRail(
        spec.leftRail,
        'left-rail',
        outerPadX,
        cursorY,
        contentW,
        theme,
        'mobile',
        isZh,
      );
      leftRail = builtLeft.layout;
      cursorY += builtLeft.minHeight + 12;
    }

    for (let i = 0; i < spec.layers.length; i += 1) {
      const builtLayer = layoutLayerBand(
        spec.layers[i]!,
        i,
        outerPadX,
        cursorY,
        contentW,
        theme,
        'mobile',
        isPoster,
      );
      layers.push(builtLayer.layout);
      cursorY += builtLayer.minHeight + (i < spec.layers.length - 1 ? layerMeta[i]!.gapAfter : 12);
    }

    if (spec.rightRail) {
      const builtRight = layoutRail(
        spec.rightRail,
        'right-rail',
        outerPadX,
        cursorY,
        contentW,
        theme,
        'mobile',
        isZh,
      );
      rightRail = builtRight.layout;
      cursorY += builtRight.minHeight + 12;
    }
  } else {
    const railGap = railGapPre;
    const leftW = leftPreW;
    const rightW = rightPreW;
    const centerW = expectedLayerW;
    const centerX = outerPadX + (leftW > 0 ? leftW + railGap : 0);
    const bodyStartY = cursorY;

    let leftMinH = 0;
    if (spec.leftRail) {
      const builtLeft = layoutRail(
        spec.leftRail,
        'left-rail',
        outerPadX,
        bodyStartY,
        leftW,
        theme,
        'desktop',
        isZh,
      );
      leftRail = builtLeft.layout;
      leftMinH = builtLeft.minHeight;
    }

    let rightMinH = 0;
    if (spec.rightRail) {
      const rightX = centerX + centerW + railGap;
      const builtRight = layoutRail(
        spec.rightRail,
        'right-rail',
        rightX,
        bodyStartY,
        rightW,
        theme,
        'desktop',
        isZh,
      );
      rightRail = builtRight.layout;
      rightMinH = builtRight.minHeight;
    }

    let layerCursorY = bodyStartY;
    const builtLayers: Array<{ layout: LayerBoxLayout; padBottom: number }> = [];
    for (let i = 0; i < spec.layers.length; i += 1) {
      const builtLayer = layoutLayerBand(
        spec.layers[i]!,
        i,
        centerX,
        layerCursorY,
        centerW,
        theme,
        'desktop',
        isPoster,
      );
      layers.push(builtLayer.layout);
      builtLayers.push({ layout: builtLayer.layout, padBottom: builtLayer.padBottom });
      layerCursorY += builtLayer.minHeight + (i < spec.layers.length - 1 ? layerMeta[i]!.gapAfter : 0);
    }
    const layersTotalH = Math.max(0, layerCursorY - bodyStartY);
    const bodyH = Math.max(layersTotalH, leftMinH, rightMinH);

    // Harmonize heights so side rails and central layer stack share a flush bottom
    if (bodyH > layersTotalH && layers.length > 0) {
      const extra = bodyH - layersTotalH;
      const perLayerExtra = Math.floor(extra / layers.length);
      let remainder = extra - perLayerExtra * layers.length;
      let shiftY = 0;
      for (let li = 0; li < layers.length; li += 1) {
        const layer = layers[li]!;
        if (shiftY > 0) {
          shiftLayerY(layer, shiftY);
        }
        const add = perLayerExtra + (remainder > 0 ? 1 : 0);
        if (remainder > 0) remainder -= 1;
        stretchLayerHeight(layer, add);
        shiftY += add;
      }
    }

    if (leftRail) leftRail.height = bodyH;
    if (rightRail) rightRail.height = bodyH;

    cursorY = bodyStartY + bodyH + 12;
  }

  // Build inter-layer flow connectors AFTER layer vertical positions settle
  const flowConnectors: FlowConnectorLayout[] = [];
  for (let i = 0; i < layers.length - 1; i += 1) {
    const upper = layers[i]!;
    const lower = layers[i + 1]!;
    const meta = layerMeta[i]!;
    if (!meta.flowLines && !isPoster) continue;

    const startY = upper.y + upper.height;
    const endY = lower.y;
    const cx = upper.x + upper.width / 2;

    let pill: PillLayout | undefined;
    if (meta.flowLines && meta.pillW && meta.pillH) {
      const pillW = meta.pillW;
      const pillH = meta.pillH;
      const midY = startY + (endY - startY - 4) / 2;
      const pillY = Math.max(startY + 2, midY - pillH / 2);
      const pillX = cx - pillW / 2;
      pill = {
        box: {
          x: pillX,
          y: pillY,
          width: pillW,
          height: pillH,
          fill: theme.cardBg,
          stroke: theme.flowStroke,
        },
        text: {
          x: cx,
          y:
            meta.flowLines.length <= 1
              ? pillY + pillH / 2 + flowFontSize * 0.35
              : pillY + 3 + flowFontSize,
          lines: meta.flowLines,
          fontSize: flowFontSize,
          lineHeight: flowLineH,
          fontWeight: 600,
          fontFamily: 'mono',
          fill: theme.ink,
          textAnchor: 'middle',
        },
      };
    }

    flowConnectors.push({
      fromLayerId: upper.id,
      toLayerId: lower.id,
      cx,
      startY,
      endY,
      stroke: theme.flowStroke,
      ...(pill ? { pill } : {}),
    });
  }

  // Bottom invariant band
  const bottomY = cursorY;
  const bottomPadX = mode === 'mobile' ? 14 : 22;
  const bottomPadTop = mode === 'mobile' ? 14 : 13;
  const bottomPadBottom = mode === 'mobile' ? 16 : 15;
  const bottomInnerW = contentW - 2 * bottomPadX;

  const bottomEyebrowSize = 10.5;
  const bottomEyebrowLines = wrapTextLines(spec.bottomBar.label, bottomInnerW, {
    fontSize: bottomEyebrowSize,
    fontWeight: 700,
    fontFamily: 'mono',
  });
  const invSize = mode === 'mobile' ? 12.5 : 13;
  const invLineH = mode === 'mobile' ? 18 : 19;
  const invLines = wrapTextLines(spec.bottomBar.invariant, bottomInnerW * 0.94, {
    fontSize: invSize,
    fontWeight: 600,
  });

  const bottomEyebrowText: TextBlockLayout = {
    x: outerPadX + bottomPadX,
    y: bottomY + bottomPadTop + bottomEyebrowSize - 1,
    lines: bottomEyebrowLines,
    fontSize: bottomEyebrowSize,
    lineHeight: 15,
    fontWeight: 700,
    fontFamily: 'mono',
    fill: theme.accent,
    textAnchor: 'start',
    letterSpacing: 0.8,
  };

  let bottomCursor = bottomY + bottomPadTop + bottomEyebrowLines.length * 15 + 3;
  const invariantText: TextBlockLayout = {
    x: outerPadX + bottomPadX,
    y: bottomCursor + invSize - 1,
    lines: invLines,
    fontSize: invSize,
    lineHeight: invLineH,
    fontWeight: 600,
    fontFamily: 'sans',
    fill: theme.ink,
    textAnchor: 'start',
  };
  bottomCursor += invLines.length * invLineH;

  let noteText: TextBlockLayout | undefined;
  if (spec.bottomBar.note) {
    const noteSize = 11.5;
    const noteLineH = 16.5;
    const noteLines = wrapTextLines(spec.bottomBar.note, bottomInnerW * 0.94, {
      fontSize: noteSize,
      fontWeight: 400,
    });
    bottomCursor += 4;
    noteText = {
      x: outerPadX + bottomPadX,
      y: bottomCursor + noteSize - 1,
      lines: noteLines,
      fontSize: noteSize,
      lineHeight: noteLineH,
      fontWeight: 400,
      fontFamily: 'sans',
      fill: theme.muted,
      textAnchor: 'start',
    };
    bottomCursor += noteLines.length * noteLineH;
  }

  let pillars: InvariantPillarLayout[] | undefined;
  let pillarsBottom = 0;
  if (spec.bottomBar.pillars && spec.bottomBar.pillars.length > 0) {
    const pillarList = spec.bottomBar.pillars;
    const pillarGapX = 10;
    const pillarGapY = 8;
    const pPadX = 10;
    const pPadTop = 8;
    const pPadBottom = 9;
    const pTitleSize = mode === 'mobile' ? 12 : 11.5;
    const pTitleLineH = 16;
    const pDetailSize = mode === 'mobile' ? 11 : 10.5;
    const pDetailLineH = 15;
    const startPillarY = bottomCursor + 10;
    pillars = [];

    if (mode === 'mobile') {
      let py = startPillarY;
      for (const p of pillarList) {
        const pInnerW = bottomInnerW - 2 * pPadX;
        const pTitleLines = wrapTextLines(p.title, pInnerW, { fontSize: pTitleSize, fontWeight: 700 });
        const pDetailLines = wrapTextLines(p.detail, pInnerW, { fontSize: pDetailSize, fontWeight: 400 });
        const tY = py + pPadTop + pTitleSize - 1;
        const dY = py + pPadTop + pTitleLines.length * pTitleLineH + 3 + pDetailSize - 1;
        const pH = Math.ceil(
          pPadTop + pTitleLines.length * pTitleLineH + 3 + pDetailLines.length * pDetailLineH + pPadBottom - 2,
        );
        pillars.push({
          box: {
            x: outerPadX + bottomPadX,
            y: py,
            width: bottomInnerW,
            height: pH,
            fill: theme.cardBg,
            stroke: theme.cardStroke,
          },
          titleText: {
            x: outerPadX + bottomPadX + pPadX,
            y: tY,
            lines: pTitleLines,
            fontSize: pTitleSize,
            lineHeight: pTitleLineH,
            fontWeight: 700,
            fontFamily: 'sans',
            fill: theme.accent,
            textAnchor: 'start',
          },
          detailText: {
            x: outerPadX + bottomPadX + pPadX,
            y: dY,
            lines: pDetailLines,
            fontSize: pDetailSize,
            lineHeight: pDetailLineH,
            fontWeight: 400,
            fontFamily: 'sans',
            fill: theme.ink,
            textAnchor: 'start',
          },
        });
        py += pH + pillarGapY;
      }
      pillarsBottom = py - pillarGapY;
    } else {
      const colW = (bottomInnerW - (pillarList.length - 1) * pillarGapX) / pillarList.length;
      const pInnerW = colW - 2 * pPadX;
      const builtP: Array<{ layout: InvariantPillarLayout; minH: number }> = [];
      for (let idx = 0; idx < pillarList.length; idx += 1) {
        const p = pillarList[idx]!;
        const px = outerPadX + bottomPadX + idx * (colW + pillarGapX);
        const pTitleLines = wrapTextLines(p.title, pInnerW, { fontSize: pTitleSize, fontWeight: 700 });
        const pDetailLines = wrapTextLines(p.detail, pInnerW, { fontSize: pDetailSize, fontWeight: 400 });
        const tY = startPillarY + pPadTop + pTitleSize - 1;
        const dY = startPillarY + pPadTop + pTitleLines.length * pTitleLineH + 3 + pDetailSize - 1;
        const minH = Math.ceil(
          pPadTop + pTitleLines.length * pTitleLineH + 3 + pDetailLines.length * pDetailLineH + pPadBottom - 2,
        );
        builtP.push({
          minH,
          layout: {
            box: {
              x: px,
              y: startPillarY,
              width: colW,
              height: minH,
              fill: theme.cardBg,
              stroke: theme.cardStroke,
            },
            titleText: {
              x: px + pPadX,
              y: tY,
              lines: pTitleLines,
              fontSize: pTitleSize,
              lineHeight: pTitleLineH,
              fontWeight: 700,
              fontFamily: 'sans',
              fill: theme.accent,
              textAnchor: 'start',
            },
            detailText: {
              x: px + pPadX,
              y: dY,
              lines: pDetailLines,
              fontSize: pDetailSize,
              lineHeight: pDetailLineH,
              fontWeight: 400,
              fontFamily: 'sans',
              fill: theme.ink,
              textAnchor: 'start',
            },
          },
        });
      }
      const maxPH = Math.max(...builtP.map((b) => b.minH));
      for (const b of builtP) {
        b.layout.box.height = maxPH;
        pillars.push(b.layout);
      }
      pillarsBottom = startPillarY + maxPH;
    }
  }

  const lastBottomBlock = noteText ?? invariantText;
  const textVisualBottom =
    lastBottomBlock.y +
    (lastBottomBlock.lines.length - 1) * lastBottomBlock.lineHeight +
    lastBottomBlock.fontSize * 0.25;
  const lastVisualBottom = Math.max(textVisualBottom, pillarsBottom);
  const bottomH = Math.ceil(lastVisualBottom - bottomY + bottomPadBottom);
  const totalHeight = Math.ceil(bottomY + bottomH + 18);

  return {
    id: spec.id,
    mode,
    density,
    width,
    height: totalHeight,
    theme,
    title: spec.title,
    description: `${spec.roof.goal} — ${spec.bottomBar.invariant}`,
    kickerText,
    titleText,
    ...(subtitleText ? { subtitleText } : {}),
    roof: {
      x: outerPadX,
      y: roofY,
      width: contentW,
      height: roofH,
      fill: theme.roofBg,
      stroke: theme.roofStroke,
      accentBarHeight: roofAccentBarHeight,
      eyebrowText: roofEyebrowText,
      goalText: roofGoalText,
      ...(roofMetrics ? { metrics: roofMetrics } : {}),
    },
    ...(leftRail ? { leftRail } : {}),
    layers,
    flowConnectors,
    ...(rightRail ? { rightRail } : {}),
    bottomBar: {
      x: outerPadX,
      y: bottomY,
      width: contentW,
      height: bottomH,
      fill: theme.bottomBg,
      stroke: theme.border,
      eyebrowText: bottomEyebrowText,
      invariantText,
      ...(noteText ? { noteText } : {}),
      ...(pillars ? { pillars } : {}),
    },
  };
}

function stretchLayerHeight(layer: LayerBoxLayout, add: number): void {
  if (add <= 0) return;
  layer.height += add;
  if (layer.groups && layer.groups.length > 0 && layer.modules.length === 0) {
    for (const grp of layer.groups) {
      grp.height += add;
      if (grp.modules.length > 0) {
        const maxRow = Math.max(...grp.modules.map((m) => m.row));
        for (const mod of grp.modules) {
          if (mod.row === maxRow) {
            setModuleHeight(mod, mod.height + add, 9);
          }
        }
      }
    }
  } else if (layer.modules.length > 0) {
    const maxRow = Math.max(...layer.modules.map((m) => m.row));
    for (const mod of layer.modules) {
      if (mod.row === maxRow) {
        setModuleHeight(mod, mod.height + add, 9);
      }
    }
  }
}

function shiftLayerY(layer: LayerBoxLayout, deltaY: number): void {
  layer.y += deltaY;
  layer.indexBox.y += deltaY;
  layer.indexBox.text.y += deltaY;
  if (layer.badgeBox) {
    layer.badgeBox.y += deltaY;
    layer.badgeBox.text.y += deltaY;
  }
  layer.titleText.y += deltaY;
  if (layer.subtitleText) layer.subtitleText.y += deltaY;
  if (layer.groups) {
    for (const grp of layer.groups) {
      grp.y += deltaY;
      if (grp.badgeBox) {
        grp.badgeBox.y += deltaY;
        grp.badgeBox.text.y += deltaY;
      }
      grp.titleText.y += deltaY;
      for (const mod of grp.modules) {
        shiftModuleY(mod, deltaY);
      }
    }
  }
  for (const mod of layer.modules) {
    shiftModuleY(mod, deltaY);
  }
}
