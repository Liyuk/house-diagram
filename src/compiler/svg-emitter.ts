import type { HouseSpec } from '../dsl/types.ts';
import {
  computeHouseLayout,
  type CompileOptions,
  type HouseLayout,
  type ModuleBoxLayout,
  type RailBoxLayout,
  type TextBlockLayout,
} from './layout.ts';
import type { HouseTheme } from './themes.ts';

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

function renderTextBlock(block: TextBlockLayout, extraAttrs = ''): string {
  const fontAttr = block.fontFamily === 'mono' ? 'hd-mono' : 'hd-sans';
  const fontStack = block.fontFamily === 'mono' ? MONO_STACK : SANS_STACK;
  const letterAttr =
    block.letterSpacing !== undefined ? ` letter-spacing="${fmt(block.letterSpacing)}"` : '';
  const dataAttr = extraAttrs ? ` ${extraAttrs}` : '';

  if (block.lines.length <= 1) {
    const line = block.lines[0] ?? '';
    return `<text x="${fmt(block.x)}" y="${fmt(block.y)}" class="${fontAttr}"${dataAttr} font-family="${fontStack}" fill="${block.fill}" font-size="${fmt(block.fontSize)}" font-weight="${block.fontWeight}" text-anchor="${block.textAnchor}"${letterAttr}>${escapeXml(line)}</text>`;
  }

  const tspans = block.lines
    .map((line, idx) => {
      if (idx === 0) {
        return `<tspan x="${fmt(block.x)}">${escapeXml(line)}</tspan>`;
      }
      return `<tspan x="${fmt(block.x)}" dy="${fmt(block.lineHeight)}">${escapeXml(line)}</tspan>`;
    })
    .join('');

  return `<text x="${fmt(block.x)}" y="${fmt(block.y)}" class="${fontAttr}"${dataAttr} font-family="${fontStack}" fill="${block.fill}" font-size="${fmt(block.fontSize)}" font-weight="${block.fontWeight}" text-anchor="${block.textAnchor}"${letterAttr}>${tspans}</text>`;
}

function renderModule(mod: ModuleBoxLayout, theme: HouseTheme, indent: string): string {
  const lines: string[] = [];
  lines.push(
    `${indent}<g data-house-role="module" data-module-id="${escapeXml(mod.id)}" data-module-row="${mod.row}" data-module-tone="${mod.tone}">`,
  );
  lines.push(
    `${indent}  <rect data-module-part="card" x="${fmt(mod.x)}" y="${fmt(mod.y)}" width="${fmt(mod.width)}" height="${fmt(mod.height)}" rx="6" fill="${mod.fill}" stroke="${mod.stroke}" stroke-width="${mod.strokeWidth}"/>`,
  );
  if (mod.badgeBox) {
    lines.push(
      `${indent}  <rect data-module-part="badge" x="${fmt(mod.badgeBox.x)}" y="${fmt(mod.badgeBox.y)}" width="${fmt(mod.badgeBox.width)}" height="${fmt(mod.badgeBox.height)}" rx="3" fill="${theme.badgeBg}"/>`,
    );
    lines.push(`${indent}  ${renderTextBlock(mod.badgeBox.text, 'data-module-part="badge-text"')}`);
  }
  lines.push(`${indent}  ${renderTextBlock(mod.titleText, 'data-module-part="title"')}`);
  lines.push(
    `${indent}  <line x1="${fmt(mod.x + 10)}" y1="${fmt(mod.dividerY)}" x2="${fmt(mod.x + mod.width - 10)}" y2="${fmt(mod.dividerY)}" stroke="${theme.divider}" stroke-width="1"/>`,
  );
  if (mod.itemsText) {
    lines.push(`${indent}  ${renderTextBlock(mod.itemsText, 'data-module-part="items"')}`);
  }
  if (mod.pills) {
    for (const pill of mod.pills) {
      lines.push(`${indent}  <g data-house-role="module-pill">`);
      lines.push(
        `${indent}    <rect x="${fmt(pill.box.x)}" y="${fmt(pill.box.y)}" width="${fmt(pill.box.width)}" height="${fmt(pill.box.height)}" rx="4" fill="${pill.box.fill}" stroke="${pill.box.stroke}" stroke-width="1"/>`,
      );
      lines.push(`${indent}    ${renderTextBlock(pill.text)}`);
      lines.push(`${indent}  </g>`);
    }
  }
  if (mod.metaBox) {
    lines.push(`${indent}  <g data-house-role="module-meta">`);
    lines.push(
      `${indent}    <rect x="${fmt(mod.metaBox.box.x)}" y="${fmt(mod.metaBox.box.y)}" width="${fmt(mod.metaBox.box.width)}" height="${fmt(mod.metaBox.box.height)}" rx="4" fill="${mod.metaBox.box.fill}" stroke="${mod.metaBox.box.stroke}" stroke-width="1"/>`,
    );
    lines.push(`${indent}    ${renderTextBlock(mod.metaBox.text)}`);
    lines.push(`${indent}  </g>`);
  }
  lines.push(`${indent}</g>`);
  return lines.join('\n');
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
    `  <line x1="${fmt(rail.x + 11)}" y1="${fmt(rail.dividerY)}" x2="${fmt(rail.x + rail.width - 11)}" y2="${fmt(rail.dividerY)}" stroke="${rail.stroke}" stroke-width="1"/>`,
  );
  for (const item of rail.itemBlocks) {
    parts.push(
      `  <rect x="${fmt(item.box.x)}" y="${fmt(item.box.y)}" width="${fmt(item.box.width)}" height="${fmt(item.box.height)}" rx="5" fill="${item.box.fill}" stroke="${item.box.stroke}" stroke-width="1"/>`,
    );
    parts.push(`  ${renderTextBlock(item.text)}`);
  }
  if (rail.sections) {
    for (const sec of rail.sections) {
      parts.push(`  <g data-house-role="rail-section">`);
      if (sec.titleText) {
        parts.push(`    ${renderTextBlock(sec.titleText)}`);
      }
      for (const item of sec.itemBlocks) {
        parts.push(
          `    <rect x="${fmt(item.box.x)}" y="${fmt(item.box.y)}" width="${fmt(item.box.width)}" height="${fmt(item.box.height)}" rx="5" fill="${item.box.fill}" stroke="${item.box.stroke}" stroke-width="1"/>`,
        );
        parts.push(`    ${renderTextBlock(item.text)}`);
      }
      parts.push(`  </g>`);
    }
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
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fmt(layout.width)}" height="${fmt(layout.height)}" viewBox="0 0 ${fmt(layout.width)} ${fmt(layout.height)}" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="${escapeXml(titleId)} ${escapeXml(descId)}" id="${escapeXml(rootId)}" data-house-mode="${layout.mode}" data-house-density="${layout.density}" data-house-theme="${theme.id}">`,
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

  // Roof goal & metrics
  lines.push(`<g data-house-role="roof">`);
  lines.push(
    `  <rect x="${fmt(roof.x)}" y="${fmt(roof.y)}" width="${fmt(roof.width)}" height="${fmt(roof.height)}" rx="8" fill="${roof.fill}" stroke="${roof.stroke}" stroke-width="1.5"/>`,
  );
  lines.push(
    `  <rect x="${fmt(roof.x)}" y="${fmt(roof.y)}" width="${fmt(roof.width)}" height="${fmt(roof.accentBarHeight)}" fill="${roof.stroke}" clip-path="url(#${escapeXml(roofClipId)})"/>`,
  );
  lines.push(`  ${renderTextBlock(roof.eyebrowText)}`);
  lines.push(`  ${renderTextBlock(roof.goalText)}`);
  if (roof.metrics) {
    for (const metric of roof.metrics) {
      lines.push(`  <g data-house-role="roof-metric">`);
      lines.push(
        `    <rect x="${fmt(metric.box.x)}" y="${fmt(metric.box.y)}" width="${fmt(metric.box.width)}" height="${fmt(metric.box.height)}" rx="11" fill="${metric.box.fill}" stroke="${metric.box.stroke}" stroke-width="1"/>`,
      );
      lines.push(`    ${renderTextBlock(metric.text)}`);
      lines.push(`  </g>`);
    }
  }
  lines.push(`</g>`);

  // Left rail
  if (layout.leftRail) {
    lines.push(renderRail(layout.leftRail));
  }

  // Central responsibility layers & sub-domain groups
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
    if (layer.badgeBox) {
      lines.push(`    <g data-house-role="layer-badge">`);
      lines.push(
        `      <rect x="${fmt(layer.badgeBox.x)}" y="${fmt(layer.badgeBox.y)}" width="${fmt(layer.badgeBox.width)}" height="${fmt(layer.badgeBox.height)}" rx="4" fill="${theme.badgeBg}"/>`,
      );
      lines.push(`      ${renderTextBlock(layer.badgeBox.text)}`);
      lines.push(`    </g>`);
    }
    lines.push(`    ${renderTextBlock(layer.titleText)}`);
    if (layer.subtitleText) {
      lines.push(`    ${renderTextBlock(layer.subtitleText)}`);
    }

    if (layer.groups) {
      for (const group of layer.groups) {
        lines.push(`    <g data-house-role="group" data-group-id="${escapeXml(group.id)}">`);
        lines.push(
          `      <rect x="${fmt(group.x)}" y="${fmt(group.y)}" width="${fmt(group.width)}" height="${fmt(group.height)}" rx="6" fill="${group.fill}" stroke="${group.stroke}" stroke-width="1" stroke-dasharray="4 3"/>`,
        );
        if (group.badgeBox) {
          lines.push(
            `      <rect x="${fmt(group.badgeBox.x)}" y="${fmt(group.badgeBox.y)}" width="${fmt(group.badgeBox.width)}" height="${fmt(group.badgeBox.height)}" rx="3" fill="${theme.badgeBg}"/>`,
          );
          lines.push(`      ${renderTextBlock(group.badgeBox.text)}`);
        }
        lines.push(`      ${renderTextBlock(group.titleText)}`);
        for (const mod of group.modules) {
          lines.push(renderModule(mod, theme, '      '));
        }
        lines.push(`    </g>`);
      }
    }

    for (const mod of layer.modules) {
      lines.push(renderModule(mod, theme, '    '));
    }
    lines.push(`  </g>`);
  }

  // Inter-layer flow connectors (split stems so lines never cross pill text)
  for (const conn of layout.flowConnectors) {
    const arrowY = conn.endY;
    const arrowTop = arrowY - 5;
    lines.push(
      `  <g data-house-role="flow-connector" data-from="${escapeXml(conn.fromLayerId)}" data-to="${escapeXml(conn.toLayerId)}">`,
    );
    if (conn.pill) {
      const upperEnd = conn.pill.box.y;
      if (upperEnd > conn.startY + 0.5) {
        lines.push(
          `    <line x1="${fmt(conn.cx)}" y1="${fmt(conn.startY)}" x2="${fmt(conn.cx)}" y2="${fmt(upperEnd)}" stroke="${conn.stroke}" stroke-width="1.25"/>`,
        );
      }
      lines.push(
        `    <rect x="${fmt(conn.pill.box.x)}" y="${fmt(conn.pill.box.y)}" width="${fmt(conn.pill.box.width)}" height="${fmt(conn.pill.box.height)}" rx="9" fill="${conn.pill.box.fill}" stroke="${conn.pill.box.stroke}" stroke-width="1"/>`,
      );
      lines.push(`    ${renderTextBlock(conn.pill.text)}`);
      const lowerStart = conn.pill.box.y + conn.pill.box.height;
      if (arrowTop > lowerStart + 0.5) {
        lines.push(
          `    <line x1="${fmt(conn.cx)}" y1="${fmt(lowerStart)}" x2="${fmt(conn.cx)}" y2="${fmt(arrowTop)}" stroke="${conn.stroke}" stroke-width="1.25"/>`,
        );
      }
    } else if (arrowTop > conn.startY + 0.5) {
      lines.push(
        `    <line x1="${fmt(conn.cx)}" y1="${fmt(conn.startY)}" x2="${fmt(conn.cx)}" y2="${fmt(arrowTop)}" stroke="${conn.stroke}" stroke-width="1.25"/>`,
      );
    }
    lines.push(
      `    <polygon points="${fmt(conn.cx - 4)},${fmt(arrowTop)} ${fmt(conn.cx + 4)},${fmt(arrowTop)} ${fmt(conn.cx)},${fmt(arrowY)}" fill="${conn.stroke}"/>`,
    );
    lines.push(`  </g>`);
  }
  lines.push(`</g>`);

  // Right rail
  if (layout.rightRail) {
    lines.push(renderRail(layout.rightRail));
  }

  // Bottom invariant band & pillars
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
  if (bottomBar.pillars) {
    for (const pillar of bottomBar.pillars) {
      lines.push(`  <g data-house-role="invariant-pillar">`);
      lines.push(
        `    <rect x="${fmt(pillar.box.x)}" y="${fmt(pillar.box.y)}" width="${fmt(pillar.box.width)}" height="${fmt(pillar.box.height)}" rx="5" fill="${pillar.box.fill}" stroke="${pillar.box.stroke}" stroke-width="1"/>`,
      );
      lines.push(`    ${renderTextBlock(pillar.titleText)}`);
      lines.push(`    ${renderTextBlock(pillar.detailText)}`);
      lines.push(`  </g>`);
    }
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
