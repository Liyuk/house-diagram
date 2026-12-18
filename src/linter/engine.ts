import { isBoldWeight } from '../compiler/text-metrics.ts';
import { getLayerModules } from '../dsl/types.ts';
import { compareSpecs, validateHouseSemantics } from '../dsl/validator.ts';
import { compositeOver, contrastRatio, formatHexColor, parseCssColor, type RgbaColor } from './contrast.ts';
import { parseSvgDocument, type ParsedRect, type ParsedTextLine } from './svg-parser.ts';
import type { Box, LintDiagnostic, LintOptions, LintReport } from './types.ts';

function intersectBoxes(a: Box, b: Box): Box | null {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width);
  const y2 = Math.min(a.y + a.height, b.y + b.height);
  if (x2 <= x1 || y2 <= y1) return null;
  return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
}

function area(box: Box): number {
  return Math.max(0, box.width) * Math.max(0, box.height);
}

function boxContainsPoint(box: Box, x: number, y: number, padX = 2, padY = 4): boolean {
  return (
    x >= box.x - padX &&
    x <= box.x + box.width + padX &&
    y >= box.y - padY &&
    y <= box.y + box.height + padY
  );
}

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i]![j] = Math.min(dp[i - 1]![j]! + 1, dp[i]![j - 1]! + 1, dp[i - 1]![j - 1]! + cost);
    }
  }
  return dp[a.length]![b.length]!;
}

function findClosestClass(target: string, candidates: Set<string>): string | null {
  let best: string | null = null;
  let bestScore = Infinity;
  for (const cand of candidates) {
    const dist = levenshtein(target, cand);
    const prefixMatch = target.startsWith(cand) || cand.startsWith(target);
    if ((dist <= 5 || prefixMatch) && dist < bestScore) {
      bestScore = dist;
      best = cand;
    }
  }
  return best;
}

function isCanvasBackgroundRect(rect: ParsedRect, viewBox: Box | null): boolean {
  if (!viewBox) return false;
  return rect.bounds.width >= viewBox.width * 0.94 && rect.bounds.height >= viewBox.height * 0.94;
}

function isAccentStripRect(rect: ParsedRect, allRects: ParsedRect[]): boolean {
  if (rect.bounds.height > 8 && rect.bounds.width > 8) return false;
  return allRects.some((other) => {
    if (other === rect) return false;
    const inter = intersectBoxes(rect.bounds, other.bounds);
    return inter !== null && area(inter) >= area(rect.bounds) * 0.85;
  });
}

function isVisibleShapeRect(rect: ParsedRect): boolean {
  const fillVisible = Boolean(rect.fill && rect.fill !== 'none' && rect.fillOpacity > 0 && rect.opacity > 0);
  const strokeVisible = Boolean(
    rect.stroke && rect.stroke !== 'none' && rect.strokeWidth > 0 && rect.strokeOpacity > 0 && rect.opacity > 0,
  );
  return fillVisible || strokeVisible;
}

function resolveBackgroundBehindLine(
  line: ParsedTextLine,
  rects: ParsedRect[],
): RgbaColor {
  const cx = line.bounds.x + Math.max(1, line.bounds.width) / 2;
  const cy = line.bounds.y + Math.max(1, line.bounds.height) / 2;
  let currentBg: RgbaColor = { r: 255, g: 255, b: 255, a: 1 };

  for (const rect of rects) {
    if (rect.order >= line.textElementOrder) break;
    if (!rect.fill || rect.fill === 'none') continue;
    if (!boxContainsPoint(rect.bounds, cx, cy, 0, 0)) continue;
    const parsed = parseCssColor(rect.fill);
    if (!parsed) continue;
    const effectiveA = parsed.a * rect.fillOpacity * rect.opacity;
    if (effectiveA <= 0) continue;
    currentBg = compositeOver({ ...parsed, a: effectiveA }, currentBg);
  }
  return currentBg;
}

function roundBox(box: Box): Box {
  return {
    x: Math.round(box.x * 10) / 10,
    y: Math.round(box.y * 10) / 10,
    width: Math.round(box.width * 10) / 10,
    height: Math.round(box.height * 10) / 10,
  };
}

export function lintSvg(svgSource: string, options: LintOptions = {}): LintReport {
  const doc = parseSvgDocument(svgSource);
  const diagnostics: LintDiagnostic[] = [];
  const mobileWidth = options.mobileWidth ?? 375;

  // 1. XML & <img>-safe Hygiene
  for (const xErr of doc.xmlErrors) {
    diagnostics.push({
      code: xErr.code,
      severity: 'error',
      category: 'hygiene',
      message: xErr.message,
      line: xErr.line,
      column: xErr.column,
      repairHint: xErr.repairHint,
    });
  }

  if (!doc.hasExplicitViewBox) {
    diagnostics.push({
      code: 'MISSING_VIEWBOX',
      severity: doc.viewBox ? 'warning' : 'error',
      category: 'hygiene',
      message: doc.viewBox
        ? 'Root <svg> lacks an explicit `viewBox` attribute; responsive scaling relies on viewBox coordinates.'
        : 'Root <svg> lacks `viewBox` and finite width/height dimensions.',
      line: 1,
      repairHint: 'Add `viewBox="0 0 <width> <height>"` on the root <svg> element.',
    });
  }

  if (!doc.titleText && !doc.hasAriaLabel) {
    diagnostics.push({
      code: 'MISSING_A11Y_TITLE',
      severity: 'warning',
      category: 'hygiene',
      message: 'SVG lacks a `<title>` or `aria-label` accessible name.',
      line: 1,
      repairHint: 'Add `<title>...</title>` and `role="img" aria-labelledby="..."` on the root <svg>.',
    });
  }

  for (const imp of doc.externalFontImports) {
    diagnostics.push({
      code: 'IMG_EXTERNAL_FONT_IMPORT',
      severity: 'error',
      category: 'hygiene',
      message:
        'External `@import` / remote font URL detected in <style>; browsers block external resource fetches inside `<img src="...svg">`.',
      line: imp.line,
      actual: imp.raw,
      expected: 'Self-contained system/CJK font stack without external URLs',
      repairHint:
        'Remove `@import url(...)` and use a self-contained font stack such as `"Noto Sans CJK SC", "PingFang SC", sans-serif`.',
    });
  }

  for (const fo of doc.foreignObjects) {
    diagnostics.push({
      code: 'IMG_FOREIGN_OBJECT',
      severity: 'error',
      category: 'hygiene',
      message: '<foreignObject> is unsafe/disabled in `<img src="...svg">` embedding and fails consistently across renderers.',
      line: fo.line,
      column: fo.column,
      repairHint: 'Replace <foreignObject> HTML blocks with pure SVG <rect>, <text>, and <tspan> elements.',
    });
  }

  for (const ref of doc.urlRefs) {
    if (!doc.definedIds.has(ref.refId)) {
      diagnostics.push({
        code: 'UNDEFINED_URL_REF',
        severity: 'error',
        category: 'hygiene',
        message: `Reference \`url(#${ref.refId})\` on ${ref.attr} points to missing id "#${ref.refId}".`,
        element: ref.elementSummary,
        line: ref.line,
        column: ref.column,
        actual: `#${ref.refId}`,
        expected: 'Defined <marker>, <pattern>, or <clipPath> id in <defs>',
        repairHint: `Define \`id="${ref.refId}"\` inside <defs> or fix the misspelled reference.`,
      });
    }
  }

  // CSS class typos & unused selectors
  const reportedUndefinedClasses = new Set<string>();
  for (const usage of doc.classUsages) {
    if (!usage.hasStyleMatch && doc.definedStyleClasses.size > 0) {
      const key = `${usage.className}@${usage.line}`;
      if (reportedUndefinedClasses.has(key)) continue;
      reportedUndefinedClasses.add(key);

      const closest = findClosestClass(usage.className, doc.definedStyleClasses);
      const isTypo = closest !== null;
      diagnostics.push({
        code: isTypo ? 'CSS_SELECTOR_TYPO' : 'CSS_UNDEFINED_CLASS',
        severity: isTypo ? 'error' : 'warning',
        category: 'hygiene',
        message: isTypo
          ? `Class "${usage.className}" on ${usage.elementSummary} matches no CSS rule (looks like a typo for ".${closest}").`
          : `Class "${usage.className}" on ${usage.elementSummary} has no matching rule in <style>.`,
        element: usage.elementSummary,
        line: usage.line,
        column: usage.column,
        actual: `.${usage.className}`,
        ...(closest ? { expected: `.${closest}` } : {}),
        repairHint: closest
          ? `Rename \`class="${usage.className}"\` to \`class="${closest}"\` so styling and text-anchor apply.`
          : `Define \`.${usage.className} { ... }\` in <style> or remove the stale class attribute.`,
      });
    }
  }

  const seenUnusedSelector = new Set<string>();
  for (const rule of doc.styleRules) {
    if (rule.classes.length > 0 && rule.matchedCount === 0 && !seenUnusedSelector.has(rule.selector)) {
      seenUnusedSelector.add(rule.selector);
      diagnostics.push({
        code: 'CSS_UNUSED_SELECTOR',
        severity: 'warning',
        category: 'hygiene',
        message: `CSS rule "${rule.selector}" matches zero elements in the SVG.`,
        line: rule.line,
        actual: rule.selector,
        repairHint: 'Remove the unused CSS rule or fix class names on target elements.',
      });
    }
  }

  // Filter container rects (exclude full-canvas backgrounds and thin accent bars)
  const containerRects = doc.rects.filter(
    (r) => isVisibleShapeRect(r) && !isCanvasBackgroundRect(r, doc.viewBox) && !isAccentStripRect(r, doc.rects),
  );

  // 2. Text Overflow & Multi-line tspan Checks
  const allLines: ParsedTextLine[] = [];
  for (const textEl of doc.texts) {
    for (let idx = 0; idx < textEl.visualLines.length; idx += 1) {
      const vLine = textEl.visualLines[idx]!;
      allLines.push(vLine);

      // Check overlapping consecutive <tspan> lines inside same <text>
      if (idx > 0) {
        const prev = textEl.visualLines[idx - 1]!;
        const deltaY = vLine.baselineY - prev.baselineY;
        if (deltaY >= 0 && deltaY < Math.max(vLine.fontSize, prev.fontSize) * 0.85) {
          diagnostics.push({
            code: 'TSPAN_LINE_COLLAPSE',
            severity: 'error',
            category: 'overflow',
            message: `Multi-line <tspan> spacing (${deltaY.toFixed(1)}px) is tighter than font size (${vLine.fontSize.toFixed(1)}px), causing vertical text collision.`,
            element: textEl.tagSummary,
            line: vLine.line,
            column: vLine.column,
            bounds: roundBox(vLine.bounds),
            actual: `${deltaY.toFixed(1)}px`,
            expected: `>= ${(vLine.fontSize * 1.2).toFixed(1)}px`,
            repairHint: `Increase \`dy\` on <tspan> to at least ${(vLine.fontSize * 1.35).toFixed(0)}px.`,
          });
        }
      }

      // Check viewBox boundaries
      if (doc.viewBox) {
        const vb = doc.viewBox;
        if (
          vLine.bounds.x < vb.x - 1 ||
          vLine.bounds.x + vLine.bounds.width > vb.x + vb.width + 1 ||
          vLine.bounds.y < vb.y - 1 ||
          vLine.bounds.y + vLine.bounds.height > vb.y + vb.height + 1
        ) {
          diagnostics.push({
            code: 'TEXT_OVERFLOW_VIEWBOX',
            severity: 'error',
            category: 'overflow',
            message: `Text "${vLine.text}" extends outside the SVG viewBox (${vb.width}×${vb.height}).`,
            element: vLine.elementSummary,
            line: vLine.line,
            column: vLine.column,
            bounds: roundBox(vLine.bounds),
            relatedBounds: roundBox(vb),
            actual: `${vLine.bounds.x.toFixed(1)}..${(vLine.bounds.x + vLine.bounds.width).toFixed(1)}`,
            expected: `${vb.x}..${vb.x + vb.width}`,
            repairHint: 'Wrap the label into multiple <tspan> lines, shorten text, or expand the SVG viewBox.',
          });
        }
      }

      // Find innermost enclosing rect containing this line's anchor point
      const candidateContainers = containerRects
        .filter((r) => {
          if (r.order >= vLine.textElementOrder) return false;
          // Anchor point inside rect horizontally and vertically near rect
          const anchorInX = vLine.originX >= r.bounds.x - 2 && vLine.originX <= r.bounds.x + r.bounds.width + 2;
          const midY = vLine.bounds.y + vLine.bounds.height * 0.5;
          const anchorInY = midY >= r.bounds.y - 2 && midY <= r.bounds.y + r.bounds.height + 4;
          return anchorInX && anchorInY;
        })
        .sort((a, b) => area(a.bounds) - area(b.bounds));

      const enclosing = candidateContainers[0];
      if (enclosing) {
        const leftSpill = enclosing.bounds.x - vLine.bounds.x;
        const rightSpill = vLine.bounds.x + vLine.bounds.width - (enclosing.bounds.x + enclosing.bounds.width);
        const topSpill = enclosing.bounds.y - vLine.bounds.y;
        const bottomSpill = vLine.bounds.y + vLine.bounds.height - (enclosing.bounds.y + enclosing.bounds.height);

        if (leftSpill > 1.5 || rightSpill > 1.5 || topSpill > 2 || bottomSpill > 2) {
          const maxSpill = Math.max(leftSpill, rightSpill, topSpill, bottomSpill);
          const neededWidth = Math.ceil(vLine.bounds.width + Math.max(16, (vLine.originX - enclosing.bounds.x) * 2));
          diagnostics.push({
            code: 'TEXT_OVERFLOW_CARD',
            severity: 'error',
            category: 'overflow',
            message: `Text "${vLine.text}" overflows its enclosing box ${enclosing.tagSummary} by ${maxSpill.toFixed(1)}px (text ends at x=${(vLine.bounds.x + vLine.bounds.width).toFixed(1)}, box ends at x=${(enclosing.bounds.x + enclosing.bounds.width).toFixed(1)}).`,
            element: vLine.elementSummary,
            line: vLine.line,
            column: vLine.column,
            bounds: roundBox(vLine.bounds),
            relatedBounds: roundBox(enclosing.bounds),
            actual: `${vLine.bounds.width.toFixed(1)}px inside ${enclosing.bounds.width.toFixed(1)}px box`,
            expected: `<= ${(enclosing.bounds.width - 12).toFixed(1)}px`,
            repairHint: `Wrap "${vLine.text}" into multiple <tspan> lines, reduce font-size below ${vLine.fontSize}px, or widen ${enclosing.tagSummary} from ${enclosing.bounds.width.toFixed(0)}px to >= ${neededWidth}px.`,
          });
        }
      }
    }
  }

  // 3. Collisions: Box-over-Box, Text-over-Text, Text-over-Divider/Border
  for (let i = 0; i < containerRects.length; i += 1) {
    for (let j = i + 1; j < containerRects.length; j += 1) {
      const a = containerRects[i]!;
      const b = containerRects[j]!;
      const inter = intersectBoxes(a.bounds, b.bounds);
      if (!inter) continue;
      if (inter.width <= 2.5 || inter.height <= 2.5) continue;

      const minArea = Math.min(area(a.bounds), area(b.bounds));
      // Ignore deliberate parent-child containment (card inside layer, badge inside card)
      if (area(inter) >= minArea * 0.85) continue;

      diagnostics.push({
        code: 'BOX_OVERLAP',
        severity: 'error',
        category: 'collision',
        message: `Rect ${a.tagSummary} (line ${a.line}) overlaps ${b.tagSummary} (line ${b.line}) across ${inter.width.toFixed(1)}×${inter.height.toFixed(1)}px.`,
        element: `${a.tagSummary} vs ${b.tagSummary}`,
        line: b.line,
        column: b.column,
        bounds: roundBox(inter),
        relatedBounds: roundBox(a.bounds),
        actual: `${inter.width.toFixed(1)}×${inter.height.toFixed(1)}px overlap`,
        expected: '0px overlap between sibling boxes',
        repairHint: `Separate ${a.tagSummary} and ${b.tagSummary} by shifting coordinates at least ${Math.ceil(Math.min(inter.width, inter.height) + 8)}px apart.`,
      });
    }
  }

  for (let i = 0; i < allLines.length; i += 1) {
    for (let j = i + 1; j < allLines.length; j += 1) {
      const a = allLines[i]!;
      const b = allLines[j]!;
      if (a.textElementOrder === b.textElementOrder) continue;
      const inter = intersectBoxes(a.bounds, b.bounds);
      if (!inter) continue;
      if (inter.width <= 2.5 || inter.height <= 2) continue;

      diagnostics.push({
        code: 'TEXT_OVERLAP',
        severity: 'error',
        category: 'collision',
        message: `Text "${a.text}" overlaps "${b.text}" (${inter.width.toFixed(1)}×${inter.height.toFixed(1)}px).`,
        element: `${a.elementSummary} vs ${b.elementSummary}`,
        line: b.line,
        column: b.column,
        bounds: roundBox(inter),
        relatedBounds: roundBox(a.bounds),
        actual: `${inter.width.toFixed(1)}×${inter.height.toFixed(1)}px overlap`,
        expected: 'Non-overlapping text bounding boxes',
        repairHint: 'Adjust y coordinates or wrap/shorten colliding labels.',
      });
    }

    // Check divider/connector line crossings
    const vLine = allLines[i]!;
    for (const seg of doc.lines) {
      const inter = intersectBoxes(vLine.bounds, seg.bounds);
      if (inter && inter.width > 6 && inter.height >= 1) {
        // Horizontal or vertical line passing right through the middle of glyphs
        const midY = vLine.bounds.y + vLine.bounds.height * 0.45;
        if (Math.abs(seg.y1 - seg.y2) <= 2 && Math.abs(seg.y1 - midY) < vLine.fontSize * 0.35) {
          diagnostics.push({
            code: 'TEXT_LINE_COLLISION',
            severity: 'warning',
            category: 'collision',
            message: `Text "${vLine.text}" collides with horizontal line at y=${seg.y1.toFixed(1)}.`,
            element: vLine.elementSummary,
            line: vLine.line,
            bounds: roundBox(vLine.bounds),
            relatedBounds: roundBox(seg.bounds),
            repairHint: 'Increase vertical clearance between the divider line and text baseline.',
          });
        }
      }
    }
  }

  // 4. 375px Mobile Effective Font Legibility
  const mobileScaleFactor = doc.viewBox ? mobileWidth / doc.viewBox.width : null;
  let minFontSizePx: number | null = null;
  let minEffectiveMobilePx: number | null = null;

  const seenMobileTextEls = new Set<number>();
  for (const vLine of allLines) {
    if (minFontSizePx === null || vLine.fontSize < minFontSizePx) {
      minFontSizePx = vLine.fontSize;
    }
    if (mobileScaleFactor !== null) {
      const eff = vLine.fontSize * mobileScaleFactor;
      if (minEffectiveMobilePx === null || eff < minEffectiveMobilePx) {
        minEffectiveMobilePx = eff;
      }
      if (options.viewport !== 'desktop' && !seenMobileTextEls.has(vLine.textElementOrder)) {
        if (eff < 7) {
          seenMobileTextEls.add(vLine.textElementOrder);
          diagnostics.push({
            code: 'MOBILE_FONT_TOO_SMALL',
            severity: 'error',
            category: 'mobile',
            message: `At ${mobileWidth}px mobile width, ${vLine.fontSize.toFixed(1)}px text "${vLine.text}" scales to ${eff.toFixed(2)}px (< 7px minimum).`,
            element: vLine.elementSummary,
            line: vLine.line,
            column: vLine.column,
            bounds: roundBox(vLine.bounds),
            actual: `${eff.toFixed(2)}px effective (${vLine.fontSize.toFixed(1)}px on ${doc.viewBox!.width}px viewBox)`,
            expected: '>= 9.5px effective (>= 7px hard floor)',
            repairHint:
              'Compile a dedicated `--mobile` layout (`viewBoxWidth=375`) or increase font sizes / narrow the viewBox.',
          });
        } else if (eff < 9.5) {
          seenMobileTextEls.add(vLine.textElementOrder);
          diagnostics.push({
            code: 'MOBILE_FONT_SUBOPTIMAL',
            severity: 'warning',
            category: 'mobile',
            message: `At ${mobileWidth}px mobile width, ${vLine.fontSize.toFixed(1)}px text "${vLine.text}" scales to ${eff.toFixed(2)}px (< 9.5px recommended).`,
            element: vLine.elementSummary,
            line: vLine.line,
            column: vLine.column,
            bounds: roundBox(vLine.bounds),
            actual: `${eff.toFixed(2)}px effective`,
            expected: '>= 9.5px effective',
            repairHint: 'Consider increasing label font-size or generating a `--mobile` vertical reflow.',
          });
        }
      }
    }
  }

  // 5. WCAG Contrast Check (deduped per text element)
  const seenContrastTextEls = new Set<number>();
  for (const vLine of allLines) {
    if (seenContrastTextEls.has(vLine.textElementOrder)) continue;
    seenContrastTextEls.add(vLine.textElementOrder);

    const parsedFg = parseCssColor(vLine.fill);
    if (!parsedFg) continue;
    const fgWithOpacity: RgbaColor = {
      ...parsedFg,
      a: parsedFg.a * vLine.fillOpacity * vLine.opacity,
    };
    if (fgWithOpacity.a <= 0) continue;

    const bg = resolveBackgroundBehindLine(vLine, doc.rects);
    const ratio = contrastRatio(fgWithOpacity, bg);
    const isLarge = vLine.fontSize >= 24 || (vLine.fontSize >= 18.66 && isBoldWeight(vLine.fontWeight));
    const targetRatio = isLarge ? 3.0 : 4.5;

    if (ratio < targetRatio) {
      const hardFail = ratio < (isLarge ? 2.2 : 3.0);
      diagnostics.push({
        code: 'LOW_CONTRAST',
        severity: hardFail ? 'error' : 'warning',
        category: 'contrast',
        message: `Text "${vLine.text}" has WCAG contrast ${ratio.toFixed(2)}:1 against ${formatHexColor(bg)} (requires >= ${targetRatio.toFixed(1)}:1).`,
        element: vLine.elementSummary,
        line: vLine.line,
        column: vLine.column,
        bounds: roundBox(vLine.bounds),
        actual: `${ratio.toFixed(2)}:1`,
        expected: `>= ${targetRatio.toFixed(1)}:1`,
        repairHint: `Darken or lighten text fill ${formatHexColor(fgWithOpacity)} relative to background ${formatHexColor(bg)} to reach >= ${targetRatio.toFixed(1)}:1.`,
      });
    }
  }

  // 6. House Semantic Gate (when --spec is provided)
  if (options.spec) {
    const semDiags = validateHouseSemantics(options.spec, options.rawFlags, {
      strict: options.strict,
    });
    for (const sd of semDiags) {
      diagnostics.push({
        code: sd.code,
        severity: sd.severity,
        category: 'semantic',
        message: sd.message,
        element: sd.path,
        ...(sd.actual !== undefined ? { actual: sd.actual } : {}),
        ...(sd.expected !== undefined ? { expected: sd.expected } : {}),
        repairHint: sd.repairHint,
      });
    }

    // Verify SVG matches spec text content (catch stale SVGs)
    const normalizedSvgText = doc.texts
      .map((t) => t.fullText)
      .join(' ')
      .replace(/\s+/g, ' ')
      .toLowerCase();
    const compactSvgText = normalizedSvgText.replace(/\s+/g, '');

    const expectedLabels: Array<{ path: string; text: string }> = [
      { path: 'title', text: options.spec.title },
      { path: 'roof.goal', text: options.spec.roof.goal },
      { path: 'bottomBar.invariant', text: options.spec.bottomBar.invariant },
    ];
    options.spec.layers.forEach((layer, li) => {
      expectedLabels.push({ path: `layers[${li}].title`, text: layer.title });
      layer.groups?.forEach((group, gi) => {
        expectedLabels.push({ path: `layers[${li}].groups[${gi}].title`, text: group.title });
      });
      getLayerModules(layer).forEach((mod, mi) => {
        expectedLabels.push({ path: `layers[${li}].modules[${mi}].title`, text: mod.title });
      });
    });

    for (const expected of expectedLabels) {
      const needle = expected.text.replace(/\s+/g, ' ').trim().toLowerCase();
      const compactNeedle = needle.replace(/\s+/g, '');
      if (needle && !normalizedSvgText.includes(needle) && !compactSvgText.includes(compactNeedle)) {
        // Check token overlap for wrapped text joined with spaces
        const tokens = needle.split(/\s+/).filter((t) => t.length >= 3);
        const missingTokens = tokens.filter((t) => !normalizedSvgText.includes(t));
        if (tokens.length === 0 || missingTokens.length > 0) {
          diagnostics.push({
            code: 'SPEC_SVG_DRIFT',
            severity: 'error',
            category: 'semantic',
            message: `SVG text is missing spec ${expected.path} ("${expected.text}").`,
            element: expected.path,
            actual: 'missing from rendered SVG',
            expected: expected.text,
            repairHint: 'Recompile the SVG from the latest `.house.yaml` spec so diagram geometry matches semantics.',
          });
        }
      }
    }

    if (options.paritySpec) {
      const parity = compareSpecs(options.spec, options.paritySpec);
      for (const pd of parity.diagnostics) {
        diagnostics.push({
          code: pd.code,
          severity: pd.severity,
          category: 'semantic',
          message: pd.message,
          element: pd.path,
          ...(pd.actual !== undefined ? { actual: pd.actual } : {}),
          ...(pd.expected !== undefined ? { expected: pd.expected } : {}),
          repairHint: pd.repairHint,
        });
      }
    }
  }

  const errors = diagnostics.filter((d) => d.severity === 'error').length;
  const warnings = diagnostics.filter((d) => d.severity === 'warning').length;
  const info = diagnostics.filter((d) => d.severity === 'info').length;
  const ok = options.strict ? errors === 0 && warnings === 0 : errors === 0;

  return {
    ok,
    summary: { errors, warnings, info },
    metrics: {
      viewBox: doc.viewBox ? roundBox(doc.viewBox) : null,
      rectCount: doc.rects.length,
      textElementCount: doc.texts.length,
      textLineCount: allLines.length,
      mobileScaleFactor: mobileScaleFactor !== null ? Number(mobileScaleFactor.toFixed(3)) : null,
      minFontSizePx: minFontSizePx !== null ? Number(minFontSizePx.toFixed(1)) : null,
      minEffectiveMobilePx: minEffectiveMobilePx !== null ? Number(minEffectiveMobilePx.toFixed(2)) : null,
    },
    diagnostics,
  };
}
