import type { HouseSpec, ModuleSpec } from '../dsl/types.ts';

function sanitizeMermaidId(raw: string, fallback: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_]/g, '_').replace(/^_+|_+$/g, '');
  if (!cleaned) return fallback;
  return /^[0-9]/.test(cleaned) ? `n_${cleaned}` : cleaned;
}

function escapeMermaidLabel(text: string): string {
  return text
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatModuleNode(mod: ModuleSpec, fallbackId: string, indent: string): string {
  const mId = `M_${sanitizeMermaidId(mod.id, fallbackId)}`;
  const itemSummary = mod.items.length > 0 ? `<br/>${escapeMermaidLabel(mod.items.join(' · '))}` : '';
  const pillSummary = mod.pills && mod.pills.length > 0 ? `<br/>[${escapeMermaidLabel(mod.pills.join(', '))}]` : '';
  return `${indent}${mId}["<b>${escapeMermaidLabel(mod.title)}</b>${itemSummary}${pillSummary}"]`;
}

/**
 * Emit a canonical Mermaid `flowchart TB` semantic representation of a HouseSpec.
 * Supports v2 sub-domain groups, sectioned side rails, and inter-layer flow labels.
 */
export function compileHouseToMermaid(spec: HouseSpec): string {
  const lines: string[] = [];
  lines.push('flowchart TB');
  lines.push(`  %% ${spec.title}`);
  lines.push(
    `  ROOF["<b>${escapeMermaidLabel(spec.roof.label)}</b><br/>${escapeMermaidLabel(spec.roof.goal)}"]`,
  );

  if (spec.leftRail) {
    lines.push(`  subgraph LEFT_RAIL["${escapeMermaidLabel(spec.leftRail.title)}"]`);
    lines.push('    direction TB');
    let lrIdx = 0;
    spec.leftRail.items.forEach((item) => {
      lrIdx += 1;
      lines.push(`    LR_${lrIdx}["${escapeMermaidLabel(item)}"]`);
    });
    spec.leftRail.sections?.forEach((sec) => {
      sec.items.forEach((item) => {
        lrIdx += 1;
        lines.push(`    LR_${lrIdx}["<b>${escapeMermaidLabel(sec.title)}:</b> ${escapeMermaidLabel(item)}"]`);
      });
    });
    lines.push('  end');
  }

  lines.push(`  subgraph BODY["${escapeMermaidLabel(spec.title)}"]`);
  lines.push('    direction TB');

  const layerIds: string[] = [];
  spec.layers.forEach((layer, layerIdx) => {
    const lId = `L_${sanitizeMermaidId(layer.id, String(layerIdx + 1))}`;
    layerIds.push(lId);
    lines.push(`    subgraph ${lId}["${String(layerIdx + 1).padStart(2, '0')} · ${escapeMermaidLabel(layer.title)}"]`);
    lines.push('      direction LR');
    layer.groups?.forEach((group, groupIdx) => {
      const gId = `G_${sanitizeMermaidId(group.id, `${layerIdx + 1}_${groupIdx + 1}`)}`;
      lines.push(`      subgraph ${gId}["${escapeXmlOrLabel(group.title)}"]`);
      lines.push('        direction LR');
      group.modules.forEach((mod, modIdx) => {
        lines.push(formatModuleNode(mod, `${layerIdx + 1}_${groupIdx + 1}_${modIdx + 1}`, '        '));
      });
      lines.push('      end');
    });
    layer.modules.forEach((mod, modIdx) => {
      lines.push(formatModuleNode(mod, `${layerIdx + 1}_${modIdx + 1}`, '      '));
    });
    lines.push('    end');
  });

  for (let i = 0; i < layerIds.length - 1; i += 1) {
    const fl = spec.layers[i]!.flowLabel;
    if (fl) {
      lines.push(`    ${layerIds[i]} -->|"${escapeMermaidLabel(fl)}"| ${layerIds[i + 1]}`);
    } else {
      lines.push(`    ${layerIds[i]} --> ${layerIds[i + 1]}`);
    }
  }
  lines.push('  end');

  if (spec.rightRail) {
    lines.push(`  subgraph RIGHT_RAIL["${escapeMermaidLabel(spec.rightRail.title)}"]`);
    lines.push('    direction TB');
    let rrIdx = 0;
    spec.rightRail.items.forEach((item) => {
      rrIdx += 1;
      lines.push(`    RR_${rrIdx}["${escapeMermaidLabel(item)}"]`);
    });
    spec.rightRail.sections?.forEach((sec) => {
      sec.items.forEach((item) => {
        rrIdx += 1;
        lines.push(`    RR_${rrIdx}["<b>${escapeMermaidLabel(sec.title)}:</b> ${escapeMermaidLabel(item)}"]`);
      });
    });
    lines.push('  end');
  }

  lines.push(
    `  INVARIANT["<b>${escapeMermaidLabel(spec.bottomBar.label)}</b><br/>${escapeMermaidLabel(spec.bottomBar.invariant)}"]`,
  );

  lines.push('  ROOF --> BODY');
  if (spec.leftRail) {
    lines.push('  LEFT_RAIL -.-> BODY');
  }
  if (spec.rightRail) {
    lines.push('  BODY -.-> RIGHT_RAIL');
  }
  lines.push('  BODY --> INVARIANT');

  return lines.join('\n') + '\n';
}

function escapeXmlOrLabel(text: string): string {
  return escapeMermaidLabel(text);
}
