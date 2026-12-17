import type { HouseSpec } from '../dsl/types.ts';
import { computeHouseLayout, type CompileOptions, type HouseLayout, type RailBoxLayout, type TextBlockLayout } from './layout.ts';

const SANS_STACK = `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans CJK SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif`;
const MONO_STACK = `ui-monospace, 'SFMono-Regular', Menlo, Consolas, 'Liberation Mono', 'Noto Sans CJK SC', monospace`;

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '');
}

function renderTextBlock(block: TextBlockLayout, className?: string): string {
  const fontAttr = block.fontFamily === 'mono' ? 'hd-mono' : 'hd-sans';
  const fontStack = block.fontFamily === 'mono' ? MONO_STACK : SANS_STACK;
  const cls = className ? `${fontAttr} ${className}` : fontAttr;
  const letterAttr =
    block.letterSpacing !== undefined ? ` letter-spacing="${fmt(block.letterSpacing)}"` : '';

  if (block.lines.length <= 1) {
    const line = block.lines[0] ?? '';
    return `<text x="${fmt(block.x)}" y="${fmt(block.y)}" class="${cls}" font-family="${fontStack}" fill="${block.fill}" font-size="${fmt(block.fontSize)}" font-weight="${block.fontWeight}" text-anchor="${block.textAnchor}"${letterAttr}>${escapeXml(line)}</text>`;
  }

  const tspans = block.lines
    .map((line, idx) => {
      if (idx === 0) {
        return `<tspan x="${fmt(block.x)}">${escapeXml(line)}</tspan>`;
      }
      return `<tspan x="${fmt(block.x)}" dy="${fmt(block.lineHeight)}">${escapeXml(line)}</tspan>`;
    })
    .join('');

  return `<text x="${fmt(block.x)}" y="${fmt(block.y)}" class="${cls}" font-family="${fontStack}" fill="${block.fill}" font-size="${fmt(block.fontSize)}" font-weight="${block.fontWeight}" text-anchor="${block.textAnchor}"${letterAttr}>${tspans}</text>`;
}

function renderRail(rail: RailBoxLayout): string {
  const parts: string[] = [];
  parts.push(`<g data-house-role="${rail.role}" data-rail-id="${escapeXml(rail.id)}">`);
  parts.push(
    `  <rect x="${fmt(rail.x)}" y="${fmt(rail.y)}" width="${fmt(rail.width)}" height="${fmt(rail.height)}" rx="8" fill="${rail.fill}" stroke="${rail.stroke}" stroke-width="1"/>`,
  );
  parts.push(`  ${renderTextBlock(rail.eyebrowText)}`);
  parts.push(`  ${renderTextBlock(rail.titleText)}`);
  if (rail.subtitleText) {
    parts.push(`  ${renderTextBlock(rail.subtitleText)}`);
  }
  parts.push(
    `  <line x1="${fmt(rail.x + 12)}" y1="${fmt(rail.dividerY)}" x2="${fmt(rail.x + rail.width - 12)}" y2="${fmt(rail.dividerY)}" stroke="${rail.stroke}" stroke-width="1"/>`,
  );
  for (const item of rail.itemBlocks) {
    parts.push(
      `  <rect x="${fmt(item.box.x)}" y="${fmt(item.box.y)}" width="${fmt(item.box.width)}" height="${fmt(item.box.height)}" rx="5" fill="${item.box.fill}" stroke="${item.box.stroke}" stroke-width="1"/>`,
    );
    parts.push(`  ${renderTextBlock(item.text)}`);
  }
  parts.push(`</g>`);
  return parts.join('\n');
}

export function renderHouseSvgFromLayout(layout: HouseLayout): string {
  const safeId = layout.id.replace(/[^a-zA-Z0-9_-]/g, '-');
  const rootId = `hd-${safeId}-${layout.mode}`;
  const titleId = `${rootId}-title`;
  const descId = `${rootId}-desc`;
  const roofClipId = `${rootId}-roof-clip`;
  const { theme, roof } = layout;

  const lines: string[] = [];
  lines.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  lines.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fmt(layout.width)}" height="${fmt(layout.height)}" viewBox="0 0 ${fmt(layout.width)} ${fmt(layout.height)}" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="${escapeXml(titleId)} ${escapeXml(descId)}" id="${escapeXml(rootId)}" data-house-mode="${layout.mode}" data-house-theme="${theme.id}">`,
  );
  lines.push(`<title id="${escapeXml(titleId)}">${escapeXml(layout.title)}</title>`);
  lines.push(`<desc id="${escapeXml(descId)}">${escapeXml(layout.description)}</desc>`);
  lines.push(`<defs>`);
  lines.push(`  <style>`);
  lines.push(`    #${escapeXml(rootId)} .hd-sans { font-family: ${SANS_STACK}; }`);
  lines.push(`    #${escapeXml(rootId)} .hd-mono { font-family: ${MONO_STACK}; }`);
  lines.push(`  </style>`);
  lines.push(`  <clipPath id="${escapeXml(roofClipId)}">`);
  lines.push(
    `    <rect x="${fmt(roof.x)}" y="${fmt(roof.y)}" width="${fmt(roof.width)}" height="${fmt(roof.height)}" rx="8"/>`,
  );
  lines.push(`  </clipPath>`);
  lines.push(`</defs>`);
  lines.push(
    `<rect data-house-role="canvas" x="0" y="0" width="${fmt(layout.width)}" height="${fmt(layout.height)}" fill="${theme.canvasBg}"/>`,
  );

  // Header
  lines.push(`<g data-house-role="header">`);
  if (layout.kickerText) lines.push(`  ${renderTextBlock(layout.kickerText)}`);
  lines.push(`  ${renderTextBlock(layout.titleText)}`);
  if (layout.subtitleText) lines.push(`  ${renderTextBlock(layout.subtitleText)}`);
  lines.push(`</g>`);

  // Roof goal
  lines.push(`<g data-house-role="roof">`);
  lines.push(
    `  <rect x="${fmt(roof.x)}" y="${fmt(roof.y)}" width="${fmt(roof.width)}" height="${fmt(roof.height)}" rx="8" fill="${roof.fill}" stroke="${roof.stroke}" stroke-width="1.5"/>`,
  );
  lines.push(
    `  <rect x="${fmt(roof.x)}" y="${fmt(roof.y)}" width="${fmt(roof.width)}" height="${fmt(roof.accentBarHeight)}" fill="${roof.stroke}" clip-path="url(#${escapeXml(roofClipId)})"/>`,
  );
  lines.push(`  ${renderTextBlock(roof.eyebrowText)}`);
  lines.push(`  ${renderTextBlock(roof.goalText)}`);
  lines.push(`</g>`);

  // Left rail
  if (layout.leftRail) {
    lines.push(renderRail(layout.leftRail));
  }

  // Central responsibility layers
  lines.push(`<g data-house-role="body">`);
  for (const layer of layout.layers) {
    lines.push(`  <g data-house-role="layer" data-layer-id="${escapeXml(layer.id)}">`);
    lines.push(
      `    <rect x="${fmt(layer.x)}" y="${fmt(layer.y)}" width="${fmt(layer.width)}" height="${fmt(layer.height)}" rx="8" fill="${layer.fill}" stroke="${layer.stroke}" stroke-width="1"/>`,
    );
    lines.push(
      `    <rect x="${fmt(layer.indexBox.x)}" y="${fmt(layer.indexBox.y)}" width="${fmt(layer.indexBox.width)}" height="${fmt(layer.indexBox.height)}" rx="4" fill="${theme.badgeBg}"/>`,
    );
    lines.push(`    ${renderTextBlock(layer.indexBox.text)}`);
    lines.push(`    ${renderTextBlock(layer.titleText)}`);
    if (layer.subtitleText) {
      lines.push(`    ${renderTextBlock(layer.subtitleText)}`);
    }

    for (const mod of layer.modules) {
      lines.push(`    <g data-house-role="module" data-module-id="${escapeXml(mod.id)}">`);
      lines.push(
        `      <rect x="${fmt(mod.x)}" y="${fmt(mod.y)}" width="${fmt(mod.width)}" height="${fmt(mod.height)}" rx="6" fill="${mod.fill}" stroke="${mod.stroke}" stroke-width="${mod.accent ? '1.5' : '1'}"/>`,
      );
      if (mod.badgeBox) {
        lines.push(
          `      <rect x="${fmt(mod.badgeBox.x)}" y="${fmt(mod.badgeBox.y)}" width="${fmt(mod.badgeBox.width)}" height="${fmt(mod.badgeBox.height)}" rx="3" fill="${theme.badgeBg}"/>`,
        );
        lines.push(`      ${renderTextBlock(mod.badgeBox.text)}`);
      }
      lines.push(`      ${renderTextBlock(mod.titleText)}`);
      lines.push(
        `      <line x1="${fmt(mod.x + 10)}" y1="${fmt(mod.dividerY)}" x2="${fmt(mod.x + mod.width - 10)}" y2="${fmt(mod.dividerY)}" stroke="${theme.divider}" stroke-width="1"/>`,
      );
      if (mod.itemsText) {
        lines.push(`      ${renderTextBlock(mod.itemsText)}`);
      }
      lines.push(`    </g>`);
    }
    lines.push(`  </g>`);
  }
  lines.push(`</g>`);

  // Right rail
  if (layout.rightRail) {
    lines.push(renderRail(layout.rightRail));
  }

  // Bottom invariant band
  const { bottomBar } = layout;
  lines.push(`<g data-house-role="bottom-bar">`);
  lines.push(
    `  <rect x="${fmt(bottomBar.x)}" y="${fmt(bottomBar.y)}" width="${fmt(bottomBar.width)}" height="${fmt(bottomBar.height)}" rx="8" fill="${bottomBar.fill}" stroke="${bottomBar.stroke}" stroke-width="1"/>`,
  );
  lines.push(`  ${renderTextBlock(bottomBar.eyebrowText)}`);
  lines.push(`  ${renderTextBlock(bottomBar.invariantText)}`);
  if (bottomBar.noteText) {
    lines.push(`  ${renderTextBlock(bottomBar.noteText)}`);
  }
  lines.push(`</g>`);

  lines.push(`</svg>`);
  return lines.join('\n') + '\n';
}

export function compileHouseToSvg(spec: HouseSpec, options: CompileOptions = {}): {
  svg: string;
  layout: HouseLayout;
} {
  const layout = computeHouseLayout(spec, options);
  const svg = renderHouseSvgFromLayout(layout);
  return { svg, layout };
}
