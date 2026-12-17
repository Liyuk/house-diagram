import type { HouseSpec, RailSpec } from '../dsl/types.ts';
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

export interface ModuleBoxLayout {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  accent: boolean;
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
  dividerY: number;
  itemsText?: TextBlockLayout;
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
  titleText: TextBlockLayout;
  subtitleText?: TextBlockLayout;
  modules: ModuleBoxLayout[];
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
}

export interface HouseLayout {
  id: string;
  mode: CompileMode;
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
  };
  leftRail?: RailBoxLayout;
  layers: LayerBoxLayout[];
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
  };
}

function resolveLayerItemStyle(
  modules: HouseSpec['layers'][number]['modules'],
  cardWidth: number,
  mode: CompileMode,
  modCount: number,
): 'middot' | 'bullet' {
  const padX = mode === 'mobile' ? 12 : modCount >= 5 ? 10 : 12;
  const innerW = cardWidth - 2 * padX;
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

function layoutModuleCard(
  mod: HouseSpec['layers'][number]['modules'][number],
  x: number,
  y: number,
  width: number,
  theme: HouseTheme,
  mode: CompileMode,
  modCount: number,
  itemStyle: 'middot' | 'bullet',
): { layout: ModuleBoxLayout; minHeight: number; titleTopOffset: number } {
  const padX = mode === 'mobile' ? 12 : modCount >= 5 ? 10 : 12;
  const padTop = mode === 'mobile' ? 11 : 9;
  const padBottom = mode === 'mobile' ? 11 : 9;
  const innerW = width - 2 * padX;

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
    const badgeW = Math.min(innerW, Math.ceil(badgeTextW + 12));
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
  const titleFontSize = mode === 'mobile' ? 13 : modCount >= 5 ? 11.5 : 12.5;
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
    fill: mod.accent ? theme.accent : theme.ink,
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
      fill: theme.muted,
      textAnchor: 'start',
    };
    cursorY += wrappedLines.length * itemLineHeight;
  }

  const minHeight = Math.ceil(cursorY - y + padBottom);

  return {
    minHeight,
    titleTopOffset,
    layout: {
      id: mod.id,
      x,
      y,
      width,
      height: minHeight,
      accent: Boolean(mod.accent),
      fill: mod.accent ? theme.cardAccentBg : theme.cardBg,
      stroke: mod.accent ? theme.roofStroke : theme.cardStroke,
      ...(badgeBox ? { badgeBox } : {}),
      titleText,
      dividerY,
      ...(itemsText ? { itemsText } : {}),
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
  const padX = mode === 'mobile' ? 14 : 12;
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

  const itemBlocks: RailBoxLayout['itemBlocks'] = [];
  const itemFontSize = mode === 'mobile' ? 12 : 11.5;
  const itemLineH = mode === 'mobile' ? 17 : 16;
  const chipPadX = 9;
  const chipPadY = mode === 'mobile' ? 7 : 8;
  const chipGap = mode === 'mobile' ? 8 : 10;

  for (const item of rail.items) {
    const wrapped = wrapTextLines(item, innerW - 2 * chipPadX, {
      fontSize: itemFontSize,
      fontWeight: 500,
    });
    const chipH = Math.ceil(wrapped.length * itemLineH + 2 * chipPadY - (itemLineH - itemFontSize));
    itemBlocks.push({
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
    },
  };
}

function layoutLayerBand(
  layer: HouseSpec['layers'][number],
  index: number,
  x: number,
  y: number,
  width: number,
  theme: HouseTheme,
  mode: CompileMode,
): { layout: LayerBoxLayout; minHeight: number } {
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

  const titleX = x + padX + badgeW + 10;
  const titleAvailW = innerW - badgeW - 10;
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
    cursorY += subLines.length * subLineH + 4;
  } else {
    cursorY += 4;
  }

  const modules: ModuleBoxLayout[] = [];

  if (mode === 'mobile') {
    const cardGapY = 9;
    const layerItemStyle = resolveLayerItemStyle(layer.modules, innerW, 'mobile', 1);
    for (const mod of layer.modules) {
      const built = layoutModuleCard(mod, x + padX, cursorY, innerW, theme, 'mobile', 1, layerItemStyle);
      modules.push(built.layout);
      cursorY += built.minHeight + cardGapY;
    }
    cursorY -= cardGapY;
  } else {
    const cardGapX = 10;
    const modCount = Math.max(1, layer.modules.length);
    const cardW = (innerW - (modCount - 1) * cardGapX) / modCount;
    const layerItemStyle = resolveLayerItemStyle(layer.modules, cardW, 'desktop', modCount);
    const rowStartY = cursorY;
    const builtCards = layer.modules.map((mod, modIdx) =>
      layoutModuleCard(
        mod,
        x + padX + modIdx * (cardW + cardGapX),
        rowStartY,
        cardW,
        theme,
        'desktop',
        modCount,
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
        c.minHeight += titleDelta;
      }
    }
    const maxDividerY = Math.max(...builtCards.map((c) => c.layout.dividerY));
    for (const c of builtCards) {
      const divDelta = maxDividerY - c.layout.dividerY;
      if (divDelta > 0) {
        c.layout.dividerY = maxDividerY;
        if (c.layout.itemsText) c.layout.itemsText.y += divDelta;
        if (c.layout.titleText.lines.length === 1) {
          c.layout.titleText.y += divDelta / 2;
        }
        c.minHeight += divDelta;
      }
    }
    const maxCardH = Math.max(...builtCards.map((c) => c.minHeight), 72);
    for (const c of builtCards) {
      c.layout.height = maxCardH;
      modules.push(c.layout);
    }
    cursorY = rowStartY + maxCardH;
  }

  const minHeight = Math.ceil(cursorY - y + padBottom);
  return {
    minHeight,
    layout: {
      id: layer.id,
      x,
      y,
      width,
      height: minHeight,
      fill: theme.layerBg,
      stroke: theme.border,
      indexBox,
      titleText,
      ...(subtitleText ? { subtitleText } : {}),
      modules,
    },
  };
}

export function computeHouseLayout(spec: HouseSpec, options: CompileOptions = {}): HouseLayout {
  const mode: CompileMode = options.mode ?? 'desktop';
  const width = mode === 'mobile' ? 375 : Math.max(840, Math.min(1440, options.width ?? 1080));
  const theme = getTheme(spec.theme);
  const isZh = spec.locale === 'zh-CN';

  const outerPadX = mode === 'mobile' ? 16 : 26;
  const contentW = width - 2 * outerPadX;
  let cursorY = mode === 'mobile' ? 20 : 18;

  // Header
  let kickerText: TextBlockLayout | undefined;
  const kickerLabel = spec.kicker ?? (isZh ? '目标驱动能力屋 · CAPABILITY HOUSE' : 'CAPABILITY HOUSE');
  const kickerSize = mode === 'mobile' ? 10.5 : 11;
  const kickerLineH = mode === 'mobile' ? 15 : 15;
  const kickerLines = wrapTextLines(kickerLabel, contentW * 0.96, {
    fontSize: kickerSize,
    fontWeight: 700,
    fontFamily: 'mono',
  });
  kickerText = {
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

  const titleSize = mode === 'mobile' ? 19 : 22;
  const titleLineH = mode === 'mobile' ? 25 : 28;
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
    const subSize = mode === 'mobile' ? 12 : 12.5;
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
  const roofGoalSize = mode === 'mobile' ? 13.5 : 15;
  const roofGoalLineH = mode === 'mobile' ? 19 : 20;
  const roofGoalLines = wrapTextLines(spec.roof.goal, contentW - 2 * roofPadX, {
    fontSize: roofGoalSize,
    fontWeight: 600,
  });

  const roofY = cursorY;
  const roofEyebrowText: TextBlockLayout = {
    x: outerPadX + contentW / 2,
    y: roofY + roofAccentBarHeight + roofPadTop + roofEyebrowSize - 2,
    lines: [spec.roof.label],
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
    y: roofY + roofAccentBarHeight + roofPadTop + 18 + roofGoalSize - 2,
    lines: roofGoalLines,
    fontSize: roofGoalSize,
    lineHeight: roofGoalLineH,
    fontWeight: 600,
    fontFamily: 'sans',
    fill: theme.ink,
    textAnchor: 'middle',
  };
  const roofVisualBottom =
    roofGoalText.y + (roofGoalLines.length - 1) * roofGoalLineH + roofGoalSize * 0.25;
  const roofH = Math.ceil(roofVisualBottom - roofY + roofPadBottom);
  cursorY = roofY + roofH + 11;

  // Body & Rails
  let leftRail: RailBoxLayout | undefined;
  let rightRail: RailBoxLayout | undefined;
  const layers: LayerBoxLayout[] = [];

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
      );
      layers.push(builtLayer.layout);
      cursorY += builtLayer.minHeight + 12;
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
    const railGap = 14;
    const hasLeft = Boolean(spec.leftRail);
    const hasRight = Boolean(spec.rightRail);

    const leftW = hasLeft ? Math.round(contentW * (hasRight ? 0.175 : 0.21)) : 0;
    const rightW = hasRight ? Math.round(contentW * (hasLeft ? 0.185 : 0.215)) : 0;
    const centerW =
      contentW - (hasLeft ? leftW + railGap : 0) - (hasRight ? rightW + railGap : 0);
    const centerX = outerPadX + (hasLeft ? leftW + railGap : 0);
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

    const layerGap = 10;
    let layerCursorY = bodyStartY;
    for (let i = 0; i < spec.layers.length; i += 1) {
      const builtLayer = layoutLayerBand(
        spec.layers[i]!,
        i,
        centerX,
        layerCursorY,
        centerW,
        theme,
        'desktop',
      );
      layers.push(builtLayer.layout);
      layerCursorY += builtLayer.minHeight + layerGap;
    }
    const layersTotalH = Math.max(0, layerCursorY - bodyStartY - layerGap);
    const bodyH = Math.max(layersTotalH, leftMinH, rightMinH);

    // Harmonize heights so side rails and central layer stack share a crisp flush bottom
    if (bodyH > layersTotalH && layers.length > 0) {
      const extra = bodyH - layersTotalH;
      const perLayerExtra = Math.floor(extra / layers.length);
      let remainder = extra - perLayerExtra * layers.length;
      let shiftY = 0;
      for (const layer of layers) {
        if (shiftY > 0) {
          shiftLayerY(layer, shiftY);
        }
        const add = perLayerExtra + (remainder > 0 ? 1 : 0);
        if (remainder > 0) remainder -= 1;
        layer.height += add;
        for (const mod of layer.modules) {
          mod.height += add;
        }
        shiftY += add;
      }
    }

    if (leftRail) leftRail.height = bodyH;
    if (rightRail) rightRail.height = bodyH;

    cursorY = bodyStartY + bodyH + 11;
  }

  // Bottom invariant band
  const bottomY = cursorY;
  const bottomPadX = mode === 'mobile' ? 14 : 22;
  const bottomPadTop = mode === 'mobile' ? 14 : 13;
  const bottomPadBottom = mode === 'mobile' ? 16 : 15;
  const bottomInnerW = contentW - 2 * bottomPadX;

  const bottomEyebrowSize = mode === 'mobile' ? 10.5 : 10.5;
  const invSize = mode === 'mobile' ? 12.5 : 13;
  const invLineH = mode === 'mobile' ? 18 : 19;
  const invLines = wrapTextLines(spec.bottomBar.invariant, bottomInnerW * 0.92, {
    fontSize: invSize,
    fontWeight: 600,
  });

  const bottomEyebrowText: TextBlockLayout = {
    x: outerPadX + bottomPadX,
    y: bottomY + bottomPadTop + bottomEyebrowSize - 1,
    lines: [spec.bottomBar.label],
    fontSize: bottomEyebrowSize,
    lineHeight: 15,
    fontWeight: 700,
    fontFamily: 'mono',
    fill: theme.accent,
    textAnchor: 'start',
    letterSpacing: 0.8,
  };

  let bottomCursor = bottomY + bottomPadTop + 18;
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
    const noteSize = mode === 'mobile' ? 11.5 : 11.5;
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

  const lastBottomBlock = noteText ?? invariantText;
  const lastVisualBottom =
    lastBottomBlock.y +
    (lastBottomBlock.lines.length - 1) * lastBottomBlock.lineHeight +
    lastBottomBlock.fontSize * 0.25;
  const bottomH = Math.ceil(lastVisualBottom - bottomY + bottomPadBottom);
  const totalHeight = Math.ceil(bottomY + bottomH + 18);

  return {
    id: spec.id,
    mode,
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
    },
    ...(leftRail ? { leftRail } : {}),
    layers,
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
    },
  };
}

function shiftLayerY(layer: LayerBoxLayout, deltaY: number): void {
  layer.y += deltaY;
  layer.indexBox.y += deltaY;
  layer.indexBox.text.y += deltaY;
  layer.titleText.y += deltaY;
  if (layer.subtitleText) layer.subtitleText.y += deltaY;
  for (const mod of layer.modules) {
    mod.y += deltaY;
    if (mod.badgeBox) {
      mod.badgeBox.y += deltaY;
      mod.badgeBox.text.y += deltaY;
    }
    mod.titleText.y += deltaY;
    mod.dividerY += deltaY;
    if (mod.itemsText) mod.itemsText.y += deltaY;
  }
}
