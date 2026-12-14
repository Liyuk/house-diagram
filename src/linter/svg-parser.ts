import { isBoldWeight, measureTextWidth } from '../compiler/text-metrics.ts';
import type { Box } from './types.ts';

export interface Matrix2D {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

export interface ParsedRect {
  order: number;
  line: number;
  column: number;
  id?: string;
  classList: string[];
  tagSummary: string;
  bounds: Box;
  fill?: string;
  fillOpacity: number;
  stroke?: string;
  strokeWidth: number;
  strokeOpacity: number;
  opacity: number;
  displayNone: boolean;
}

export interface ParsedLineSegment {
  order: number;
  line: number;
  column: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke?: string;
  strokeWidth: number;
  bounds: Box;
}

export interface ParsedTextLine {
  textElementOrder: number;
  lineIndex: number;
  text: string;
  originX: number;
  baselineY: number;
  textAnchor: 'start' | 'middle' | 'end';
  fontSize: number;
  fontWeight: number;
  fontFamily: string;
  fill?: string;
  fillOpacity: number;
  opacity: number;
  bounds: Box;
  line: number;
  column: number;
  elementSummary: string;
}

export interface ParsedTextElement {
  order: number;
  line: number;
  column: number;
  id?: string;
  classList: string[];
  tagSummary: string;
  fullText: string;
  visualLines: ParsedTextLine[];
  bounds: Box;
  displayNone: boolean;
}

export interface StyleRuleInfo {
  selector: string;
  classes: string[];
  declarations: Record<string, string>;
  line: number;
  matchedCount: number;
}

export interface ClassUsageInfo {
  className: string;
  elementSummary: string;
  line: number;
  column: number;
  hasStyleMatch: boolean;
  hasInlineOverride: boolean;
}

export interface ParsedSvgDocument {
  viewBox: Box | null;
  hasExplicitViewBox: boolean;
  titleText: string;
  hasAriaLabel: boolean;
  rects: ParsedRect[];
  lines: ParsedLineSegment[];
  texts: ParsedTextElement[];
  definedIds: Set<string>;
  urlRefs: Array<{ refId: string; attr: string; line: number; column: number; elementSummary: string }>;
  externalFontImports: Array<{ raw: string; line: number }>;
  foreignObjects: Array<{ line: number; column: number }>;
  xmlErrors: Array<{ code: string; message: string; line: number; column: number; repairHint: string }>;
  styleRules: StyleRuleInfo[];
  definedStyleClasses: Set<string>;
  classUsages: ClassUsageInfo[];
}

const IDENTITY_MATRIX: Matrix2D = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

function multiplyMatrices(m1: Matrix2D, m2: Matrix2D): Matrix2D {
  return {
    a: m1.a * m2.a + m1.c * m2.b,
    b: m1.b * m2.a + m1.d * m2.b,
    c: m1.a * m2.c + m1.c * m2.d,
    d: m1.b * m2.c + m1.d * m2.d,
    e: m1.a * m2.e + m1.c * m2.f + m1.e,
    f: m1.b * m2.e + m1.d * m2.f + m1.f,
  };
}

function parseTransform(attr?: string): Matrix2D {
  if (!attr) return IDENTITY_MATRIX;
  let current = IDENTITY_MATRIX;
  const re = /(translate|scale|matrix|rotate)\s*\(([^)]*)\)/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(attr)) !== null) {
    const fn = match[1]!.toLowerCase();
    const nums = match[2]!
      .trim()
      .split(/[\s,]+/)
      .map(Number)
      .filter((n) => Number.isFinite(n));
    let m: Matrix2D = IDENTITY_MATRIX;
    if (fn === 'translate') {
      m = { a: 1, b: 0, c: 0, d: 1, e: nums[0] ?? 0, f: nums[1] ?? 0 };
    } else if (fn === 'scale') {
      const sx = nums[0] ?? 1;
      const sy = nums[1] ?? sx;
      m = { a: sx, b: 0, c: 0, d: sy, e: 0, f: 0 };
    } else if (fn === 'matrix' && nums.length >= 6) {
      m = { a: nums[0]!, b: nums[1]!, c: nums[2]!, d: nums[3]!, e: nums[4]!, f: nums[5]! };
    } else if (fn === 'rotate' && nums.length >= 1) {
      const rad = (nums[0]! * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const cx = nums[1] ?? 0;
      const cy = nums[2] ?? 0;
      m = multiplyMatrices(
        { a: 1, b: 0, c: 0, d: 1, e: cx, f: cy },
        multiplyMatrices({ a: cos, b: sin, c: -sin, d: cos, e: 0, f: 0 }, { a: 1, b: 0, c: 0, d: 1, e: -cx, f: -cy }),
      );
    }
    current = multiplyMatrices(current, m);
  }
  return current;
}

function applyMatrixPoint(m: Matrix2D, x: number, y: number): { x: number; y: number } {
  return {
    x: m.a * x + m.c * y + m.e,
    y: m.b * x + m.d * y + m.f,
  };
}

function applyMatrixBox(m: Matrix2D, x: number, y: number, w: number, h: number): Box {
  const p1 = applyMatrixPoint(m, x, y);
  const p2 = applyMatrixPoint(m, x + w, y);
  const p3 = applyMatrixPoint(m, x, y + h);
  const p4 = applyMatrixPoint(m, x + w, y + h);
  const minX = Math.min(p1.x, p2.x, p3.x, p4.x);
  const maxX = Math.max(p1.x, p2.x, p3.x, p4.x);
  const minY = Math.min(p1.y, p2.y, p3.y, p4.y);
  const maxY = Math.max(p1.y, p2.y, p3.y, p4.y);
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

export function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
}

function parseLength(raw: string | undefined, refSize = 100): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.endsWith('%')) {
    const pct = Number(trimmed.slice(0, -1));
    return Number.isFinite(pct) ? (pct / 100) * refSize : undefined;
  }
  const num = parseFloat(trimmed.replace(/px$/i, ''));
  return Number.isFinite(num) ? num : undefined;
}

function parseFontShorthand(value: string): Partial<{ fontWeight: string; fontSize: string; fontFamily: string }> {
  // Matches e.g. `600 14px var(--sans)` or `italic 400 11px/1.4 sans-serif`
  const match = value
    .trim()
    .match(/^(?:(normal|italic|oblique)\s+)?(?:(normal|bold|bolder|lighter|\d{3})\s+)?([0-9.]+(?:px|pt|em|rem)?)(?:\/[^\s]+)?\s+(.+)$/i);
  if (!match) return {};
  return {
    ...(match[2] ? { fontWeight: match[2] } : {}),
    ...(match[3] ? { fontSize: match[3] } : {}),
    ...(match[4] ? { fontFamily: match[4] } : {}),
  };
}

function parseCssDeclarations(block: string): Record<string, string> {
  const decls: Record<string, string> = {};
  for (const part of block.split(';')) {
    const colonIdx = part.indexOf(':');
    if (colonIdx <= 0) continue;
    const prop = part.slice(0, colonIdx).trim().toLowerCase();
    const val = part.slice(colonIdx + 1).trim();
    if (!prop || !val) continue;
    decls[prop] = val;
    if (prop === 'font') {
      const sh = parseFontShorthand(val);
      if (sh.fontWeight && !decls['font-weight']) decls['font-weight'] = sh.fontWeight;
      if (sh.fontSize && !decls['font-size']) decls['font-size'] = sh.fontSize;
      if (sh.fontFamily && !decls['font-family']) decls['font-family'] = sh.fontFamily;
    }
  }
  return decls;
}

function resolveCssVars(value: string | undefined, vars: Map<string, string>): string | undefined {
  if (!value) return undefined;
  let current = value;
  for (let pass = 0; pass < 4; pass += 1) {
    const replaced = current.replace(/var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)/g, (_, name, fallback) => {
      return vars.get(name) ?? fallback ?? '';
    });
    if (replaced === current) break;
    current = replaced;
  }
  return current.trim();
}

function parseStyleText(
  cssRaw: string,
  styleStartLine: number,
): {
  rules: StyleRuleInfo[];
  vars: Map<string, string>;
  externalImports: Array<{ raw: string; line: number }>;
  definedClasses: Set<string>;
} {
  const rules: StyleRuleInfo[] = [];
  const vars = new Map<string, string>();
  const externalImports: Array<{ raw: string; line: number }> = [];
  const definedClasses = new Set<string>();

  const css = decodeXmlEntities(cssRaw);
  const lines = css.split('\n');
  lines.forEach((lineText, idx) => {
    if (/@import\s+(?:url\s*\(|['"])/i.test(lineText)) {
      externalImports.push({ raw: lineText.trim(), line: styleStartLine + idx });
    }
  });

  // Check @font-face remote urls
  const fontFaceRe = /@font-face\s*\{([^}]*)\}/gi;
  let ffMatch: RegExpExecArray | null;
  while ((ffMatch = fontFaceRe.exec(css)) !== null) {
    if (/https?:\/\//i.test(ffMatch[1]!)) {
      const prefix = css.slice(0, ffMatch.index);
      const lineOffset = prefix.split('\n').length - 1;
      externalImports.push({ raw: ffMatch[0].slice(0, 120), line: styleStartLine + lineOffset });
    }
  }

  // Strip comments and at-rules like @import (including `;` inside url(...)) / @media wrappers
  const cleaned = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@import\s+(?:url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)|"[^"]*"|'[^']*')[^;]*;/gi, '')
    .replace(/@font-face\s*\{[^}]*\}/gi, '')
    .replace(/@media[^{]*\{([\s\S]*?)\}/gi, '$1');

  const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = ruleRe.exec(cleaned)) !== null) {
    const rawSelectors = match[1]!.trim();
    const rawBody = match[2]!.trim();
    const decls = parseCssDeclarations(rawBody);
    for (const [k, v] of Object.entries(decls)) {
      if (k.startsWith('--')) vars.set(k, v);
    }

    const prefix = cleaned.slice(0, match.index);
    const ruleLine = styleStartLine + prefix.split('\n').length - 1;

    for (const sel of rawSelectors.split(',')) {
      const selector = sel.trim();
      if (!selector) continue;
      const classMatches = [...selector.matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)].map((m) => m[1]!);
      for (const cls of classMatches) definedClasses.add(cls);
      rules.push({
        selector,
        classes: classMatches,
        declarations: decls,
        line: ruleLine,
        matchedCount: 0,
      });
    }
  }

  return { rules, vars, externalImports, definedClasses };
}

interface RawNode {
  tag: string;
  attrs: Record<string, string>;
  selfClosing: boolean;
  line: number;
  column: number;
  children: RawNode[];
  textParts: Array<{ text: string; line: number; column: number }>;
  rawText: string;
}

function parseAttributes(rawAttrStr: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match: RegExpExecArray | null;
  while ((match = attrRe.exec(rawAttrStr)) !== null) {
    attrs[match[1]!] = match[2] ?? match[3] ?? '';
  }
  return attrs;
}

function lineColAt(source: string, index: number): { line: number; column: number } {
  const slice = source.slice(0, index);
  const lines = slice.split('\n');
  return {
    line: lines.length,
    column: lines.at(-1)!.length + 1,
  };
}

function findUnescapedAmpersands(
  text: string,
  baseLine: number,
  errors: ParsedSvgDocument['xmlErrors'],
): void {
  const re = /&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const offsetLines = text.slice(0, m.index).split('\n').length - 1;
    errors.push({
      code: 'XML_UNESCAPED_AMPERSAND',
      message: 'Unescaped `&` character in SVG XML text or attribute.',
      line: baseLine + offsetLines,
      column: 1,
      repairHint: 'Replace raw `&` with `&amp;` so standalone XML parsers and <img> loaders do not fail.',
    });
  }
}

function parseXmlTree(svgSource: string): {
  root: RawNode | null;
  xmlErrors: ParsedSvgDocument['xmlErrors'];
} {
  const xmlErrors: ParsedSvgDocument['xmlErrors'] = [];
  const tokenRe = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<\/?([a-zA-Z_:][a-zA-Z0-9_.:-]*)((?:\s+[a-zA-Z_:][a-zA-Z0-9_.:-]*\s*=\s*(?:"[^"]*"|'[^']*'))*\s*)\s*(\/?)>/g;

  const stack: RawNode[] = [];
  let root: RawNode | null = null;
  let lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = tokenRe.exec(svgSource)) !== null) {
    const textChunk = svgSource.slice(lastIndex, match.index);
    if (textChunk && stack.length > 0) {
      const parent = stack.at(-1)!;
      const pos = lineColAt(svgSource, lastIndex);
      if (parent.tag !== 'style') {
        findUnescapedAmpersands(textChunk, pos.line, xmlErrors);
      }
      parent.textParts.push({ text: textChunk, line: pos.line, column: pos.column });
      parent.rawText += textChunk;
    }

    const full = match[0]!;
    lastIndex = match.index + full.length;

    if (full.startsWith('<!--') || full.startsWith('<?')) {
      continue;
    }
    if (full.startsWith('<![CDATA[')) {
      if (stack.length > 0) {
        const inner = full.slice(9, -3);
        const parent = stack.at(-1)!;
        const pos = lineColAt(svgSource, match.index);
        parent.textParts.push({ text: inner, line: pos.line, column: pos.column });
        parent.rawText += inner;
      }
      continue;
    }

    const pos = lineColAt(svgSource, match.index);
    const isClosing = full.startsWith('</');
    const tagName = match[1]!.toLowerCase();

    if (isClosing) {
      const top = stack.pop();
      if (!top || top.tag !== tagName) {
        xmlErrors.push({
          code: 'XML_TAG_MISMATCH',
          message: `Unexpected closing tag </${tagName}>${top ? ` (expected </${top.tag}>)` : ''}.`,
          line: pos.line,
          column: pos.column,
          repairHint: 'Fix mismatched XML tags so every element closes cleanly.',
        });
      }
      continue;
    }

    const attrs = parseAttributes(match[2] ?? '');
    for (const [attrName, attrVal] of Object.entries(attrs)) {
      findUnescapedAmpersands(attrVal, pos.line, xmlErrors);
      void attrName;
    }
    const selfClosing = match[3] === '/';
    const node: RawNode = {
      tag: tagName,
      attrs,
      selfClosing,
      line: pos.line,
      column: pos.column,
      children: [],
      textParts: [],
      rawText: '',
    };

    if (stack.length > 0) {
      stack.at(-1)!.children.push(node);
    } else if (!root && tagName === 'svg') {
      root = node;
    } else if (!root) {
      root = node;
    }

    if (!selfClosing) {
      stack.push(node);
    }
  }

  if (stack.length > 0) {
    const unclosed = stack.at(-1)!;
    xmlErrors.push({
      code: 'XML_UNCLOSED_TAG',
      message: `Unclosed <${unclosed.tag}> tag.`,
      line: unclosed.line,
      column: unclosed.column,
      repairHint: `Add closing </${unclosed.tag}> tag.`,
    });
  }

  if (!root) {
    xmlErrors.push({
      code: 'XML_MISSING_ROOT',
      message: 'No root <svg> element found.',
      line: 1,
      column: 1,
      repairHint: 'Provide a valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="..."> document.',
    });
  }

  return { root, xmlErrors };
}

function selectorMatchesNode(
  selector: string,
  node: RawNode,
  ancestors: RawNode[],
): boolean {
  const parts = selector.trim().split(/\s+/);
  if (parts.length === 0) return false;

  const matchesSimple = (part: string, target: RawNode): boolean => {
    let rem = part.trim();
    if (!rem || rem === '*') return true;
    const tagMatch = rem.match(/^([a-zA-Z][a-zA-Z0-9_-]*)/);
    if (tagMatch) {
      if (target.tag !== tagMatch[1]!.toLowerCase()) return false;
      rem = rem.slice(tagMatch[0].length);
    }
    const idMatches = [...rem.matchAll(/#([a-zA-Z_-][a-zA-Z0-9_-]*)/g)].map((m) => m[1]!);
    for (const id of idMatches) {
      if (target.attrs.id !== id) return false;
    }
    const classMatches = [...rem.matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)].map((m) => m[1]!);
    const nodeClasses = (target.attrs.class ?? '').split(/\s+/).filter(Boolean);
    for (const cls of classMatches) {
      if (!nodeClasses.includes(cls)) return false;
    }
    return true;
  };

  if (!matchesSimple(parts.at(-1)!, node)) return false;
  if (parts.length === 1) return true;

  let ancIdx = ancestors.length - 1;
  for (let i = parts.length - 2; i >= 0; i -= 1) {
    let matched = false;
    while (ancIdx >= 0) {
      if (matchesSimple(parts[i]!, ancestors[ancIdx]!)) {
        matched = true;
        ancIdx -= 1;
        break;
      }
      ancIdx -= 1;
    }
    if (!matched) return false;
  }
  return true;
}

function computeInlineAndCssStyle(
  node: RawNode,
  ancestors: RawNode[],
  rules: StyleRuleInfo[],
  vars: Map<string, string>,
  inherited: Record<string, string>,
): Record<string, string> {
  const out: Record<string, string> = { ...inherited };

  // Apply matching CSS rules
  for (const rule of rules) {
    if (selectorMatchesNode(rule.selector, node, ancestors)) {
      rule.matchedCount += 1;
      for (const [k, v] of Object.entries(rule.declarations)) {
        if (!k.startsWith('--')) {
          const resolved = resolveCssVars(v, vars);
          if (resolved !== undefined) out[k] = resolved;
        }
      }
    }
  }

  // Apply presentation attributes
  const presAttrs = [
    'fill',
    'fill-opacity',
    'stroke',
    'stroke-width',
    'stroke-opacity',
    'opacity',
    'font-size',
    'font-weight',
    'font-family',
    'text-anchor',
    'display',
    'visibility',
  ];
  for (const attr of presAttrs) {
    const val = node.attrs[attr];
    if (val !== undefined) {
      const resolved = resolveCssVars(val, vars);
      if (resolved !== undefined) out[attr] = resolved;
    }
  }

  // Apply inline style=""
  if (node.attrs.style) {
    const inlineDecls = parseCssDeclarations(node.attrs.style);
    for (const [k, v] of Object.entries(inlineDecls)) {
      const resolved = resolveCssVars(v, vars);
      if (resolved !== undefined) out[k] = resolved;
    }
  }

  return out;
}

function collectTextSegmentsFromPath(d: string): Box | null {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return null;

  let cmd = '';
  let x = 0;
  let y = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const record = (px: number, py: number) => {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  };

  let i = 0;
  const nextNum = () => {
    const val = Number(tokens[i]);
    i += 1;
    return val;
  };

  while (i < tokens.length) {
    const tok = tokens[i]!;
    if (/^[a-zA-Z]$/.test(tok)) {
      cmd = tok;
      i += 1;
      if (cmd === 'Z' || cmd === 'z') continue;
    }

    const isRel = cmd === cmd.toLowerCase();
    const upper = cmd.toUpperCase();
    if (upper === 'M' || upper === 'L' || upper === 'T') {
      if (i + 1 >= tokens.length) break;
      const nx = nextNum();
      const ny = nextNum();
      x = isRel ? x + nx : nx;
      y = isRel ? y + ny : ny;
      record(x, y);
      if (upper === 'M') cmd = isRel ? 'l' : 'L';
    } else if (upper === 'H') {
      if (i >= tokens.length) break;
      const nx = nextNum();
      x = isRel ? x + nx : nx;
      record(x, y);
    } else if (upper === 'V') {
      if (i >= tokens.length) break;
      const ny = nextNum();
      y = isRel ? y + ny : ny;
      record(x, y);
    } else if (upper === 'C') {
      if (i + 5 >= tokens.length) break;
      const x1 = (isRel ? x : 0) + nextNum();
      const y1 = (isRel ? y : 0) + nextNum();
      const x2 = (isRel ? x : 0) + nextNum();
      const y2 = (isRel ? y : 0) + nextNum();
      const x3 = (isRel ? x : 0) + nextNum();
      const y3 = (isRel ? y : 0) + nextNum();
      record(x1, y1);
      record(x2, y2);
      record(x3, y3);
      x = x3;
      y = y3;
    } else if (upper === 'S' || upper === 'Q') {
      if (i + 3 >= tokens.length) break;
      const x1 = (isRel ? x : 0) + nextNum();
      const y1 = (isRel ? y : 0) + nextNum();
      const x2 = (isRel ? x : 0) + nextNum();
      const y2 = (isRel ? y : 0) + nextNum();
      record(x1, y1);
      record(x2, y2);
      x = x2;
      y = y2;
    } else if (upper === 'A') {
      if (i + 6 >= tokens.length) break;
      nextNum();
      nextNum();
      nextNum();
      nextNum();
      nextNum();
      const nx = (isRel ? x : 0) + nextNum();
      const ny = (isRel ? y : 0) + nextNum();
      record(nx, ny);
      x = nx;
      y = ny;
    } else {
      i += 1;
    }
  }

  if (!Number.isFinite(minX)) return null;
  return { x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

function summarizeNode(node: RawNode): string {
  const idPart = node.attrs.id ? `#${node.attrs.id}` : '';
  const clsPart = node.attrs.class ? `.${node.attrs.class.trim().split(/\s+/).join('.')}` : '';
  return `<${node.tag}${idPart}${clsPart}>`;
}

export function parseSvgDocument(svgSource: string): ParsedSvgDocument {
  const { root, xmlErrors } = parseXmlTree(svgSource);

  const doc: ParsedSvgDocument = {
    viewBox: null,
    hasExplicitViewBox: false,
    titleText: '',
    hasAriaLabel: false,
    rects: [],
    lines: [],
    texts: [],
    definedIds: new Set<string>(),
    urlRefs: [],
    externalFontImports: [],
    foreignObjects: [],
    xmlErrors,
    styleRules: [],
    definedStyleClasses: new Set<string>(),
    classUsages: [],
  };

  if (!root) return doc;

  // Determine viewBox
  if (root.attrs.viewBox) {
    const nums = root.attrs.viewBox.trim().split(/[\s,]+/).map(Number);
    if (nums.length === 4 && nums.every((n) => Number.isFinite(n)) && nums[2]! > 0 && nums[3]! > 0) {
      doc.viewBox = { x: nums[0]!, y: nums[1]!, width: nums[2]!, height: nums[3]! };
      doc.hasExplicitViewBox = true;
    }
  }
  if (!doc.viewBox) {
    const w = parseLength(root.attrs.width, 960);
    const h = parseLength(root.attrs.height, 600);
    if (w && h && w > 0 && h > 0) {
      doc.viewBox = { x: 0, y: 0, width: w, height: h };
    }
  }
  doc.hasAriaLabel = Boolean(root.attrs['aria-label'] || root.attrs['aria-labelledby']);

  // First pass: collect IDs, <style>, <title>
  const vars = new Map<string, string>();
  const collectMeta = (node: RawNode) => {
    if (node.attrs.id) doc.definedIds.add(node.attrs.id);
    if (node.tag === 'style') {
      const parsedStyle = parseStyleText(node.rawText, node.line);
      doc.styleRules.push(...parsedStyle.rules);
      for (const [k, v] of parsedStyle.vars) vars.set(k, v);
      doc.externalFontImports.push(...parsedStyle.externalImports);
      for (const cls of parsedStyle.definedClasses) doc.definedStyleClasses.add(cls);
    }
    if (node.tag === 'title' && !doc.titleText) {
      doc.titleText = decodeXmlEntities(node.rawText).trim();
    }
    for (const child of node.children) collectMeta(child);
  };
  collectMeta(root);

  let elementOrder = 0;

  const walk = (
    node: RawNode,
    ancestors: RawNode[],
    currentMatrix: Matrix2D,
    inheritedStyle: Record<string, string>,
    insideDefs: boolean,
  ) => {
    const nextMatrix = node.attrs.transform
      ? multiplyMatrices(currentMatrix, parseTransform(node.attrs.transform))
      : currentMatrix;
    const style = computeInlineAndCssStyle(node, ancestors, doc.styleRules, vars, inheritedStyle);
    const isDefs = insideDefs || node.tag === 'defs' || node.tag === 'marker' || node.tag === 'pattern' || node.tag === 'clippath';

    // Record URL refs
    for (const attrName of ['marker-start', 'marker-mid', 'marker-end', 'fill', 'stroke', 'clip-path', 'mask', 'filter']) {
      const val = node.attrs[attrName] ?? style[attrName];
      if (!val) continue;
      const refMatches = val.matchAll(/url\(\s*['"]?#([^)'"]+)['"]?\s*\)/g);
      for (const rm of refMatches) {
        doc.urlRefs.push({
          refId: rm[1]!,
          attr: attrName,
          line: node.line,
          column: node.column,
          elementSummary: summarizeNode(node),
        });
      }
    }

    // Track class usages for CSS selector typo detection
    if (node.attrs.class && !isDefs) {
      const classes = node.attrs.class.trim().split(/\s+/).filter(Boolean);
      const hasInlineOverride = Boolean(
        node.attrs.style || node.attrs['font-size'] || node.attrs['text-anchor'] || node.attrs.fill,
      );
      for (const cls of classes) {
        const matched = doc.styleRules.some((r) => r.classes.includes(cls) && r.matchedCount > 0);
        doc.classUsages.push({
          className: cls,
          elementSummary: summarizeNode(node),
          line: node.line,
          column: node.column,
          hasStyleMatch: matched,
          hasInlineOverride,
        });
      }
    }

    if (node.tag === 'foreignobject') {
      doc.foreignObjects.push({ line: node.line, column: node.column });
    }

    const displayNone = style.display === 'none' || style.visibility === 'hidden';
    const vbW = doc.viewBox?.width ?? 960;
    const vbH = doc.viewBox?.height ?? 600;

    if (!isDefs && !displayNone) {
      elementOrder += 1;

      if (node.tag === 'rect') {
        const rx = parseLength(node.attrs.x, vbW) ?? 0;
        const ry = parseLength(node.attrs.y, vbH) ?? 0;
        const rw = parseLength(node.attrs.width, vbW) ?? 0;
        const rh = parseLength(node.attrs.height, vbH) ?? 0;
        if (rw > 0 && rh > 0) {
          doc.rects.push({
            order: elementOrder,
            line: node.line,
            column: node.column,
            ...(node.attrs.id ? { id: node.attrs.id } : {}),
            classList: (node.attrs.class ?? '').split(/\s+/).filter(Boolean),
            tagSummary: summarizeNode(node),
            bounds: applyMatrixBox(nextMatrix, rx, ry, rw, rh),
            ...(style.fill ? { fill: style.fill } : {}),
            fillOpacity: Number(style['fill-opacity'] ?? 1) || 0,
            ...(style.stroke ? { stroke: style.stroke } : {}),
            strokeWidth: Number(style['stroke-width'] ?? (style.stroke && style.stroke !== 'none' ? 1 : 0)) || 0,
            strokeOpacity: Number(style['stroke-opacity'] ?? 1) || 0,
            opacity: Number(style.opacity ?? 1) || 0,
            displayNone,
          });
        }
      } else if (node.tag === 'circle') {
        const cx = parseLength(node.attrs.cx, vbW) ?? 0;
        const cy = parseLength(node.attrs.cy, vbH) ?? 0;
        const r = parseLength(node.attrs.r, vbW) ?? 0;
        if (r > 0) {
          doc.rects.push({
            order: elementOrder,
            line: node.line,
            column: node.column,
            classList: (node.attrs.class ?? '').split(/\s+/).filter(Boolean),
            tagSummary: summarizeNode(node),
            bounds: applyMatrixBox(nextMatrix, cx - r, cy - r, r * 2, r * 2),
            ...(style.fill ? { fill: style.fill } : {}),
            fillOpacity: Number(style['fill-opacity'] ?? 1) || 0,
            ...(style.stroke ? { stroke: style.stroke } : {}),
            strokeWidth: Number(style['stroke-width'] ?? 1) || 0,
            strokeOpacity: Number(style['stroke-opacity'] ?? 1) || 0,
            opacity: Number(style.opacity ?? 1) || 0,
            displayNone,
          });
        }
      } else if (node.tag === 'ellipse') {
        const cx = parseLength(node.attrs.cx, vbW) ?? 0;
        const cy = parseLength(node.attrs.cy, vbH) ?? 0;
        const rx = parseLength(node.attrs.rx, vbW) ?? 0;
        const ry = parseLength(node.attrs.ry, vbH) ?? 0;
        if (rx > 0 && ry > 0) {
          doc.rects.push({
            order: elementOrder,
            line: node.line,
            column: node.column,
            classList: (node.attrs.class ?? '').split(/\s+/).filter(Boolean),
            tagSummary: summarizeNode(node),
            bounds: applyMatrixBox(nextMatrix, cx - rx, cy - ry, rx * 2, ry * 2),
            ...(style.fill ? { fill: style.fill } : {}),
            fillOpacity: Number(style['fill-opacity'] ?? 1) || 0,
            ...(style.stroke ? { stroke: style.stroke } : {}),
            strokeWidth: Number(style['stroke-width'] ?? 1) || 0,
            strokeOpacity: Number(style['stroke-opacity'] ?? 1) || 0,
            opacity: Number(style.opacity ?? 1) || 0,
            displayNone,
          });
        }
      } else if (node.tag === 'line') {
        const x1 = parseLength(node.attrs.x1, vbW) ?? 0;
        const y1 = parseLength(node.attrs.y1, vbH) ?? 0;
        const x2 = parseLength(node.attrs.x2, vbW) ?? 0;
        const y2 = parseLength(node.attrs.y2, vbH) ?? 0;
        const p1 = applyMatrixPoint(nextMatrix, x1, y1);
        const p2 = applyMatrixPoint(nextMatrix, x2, y2);
        doc.lines.push({
          order: elementOrder,
          line: node.line,
          column: node.column,
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          ...(style.stroke ? { stroke: style.stroke } : {}),
          strokeWidth: Number(style['stroke-width'] ?? 1) || 1,
          bounds: {
            x: Math.min(p1.x, p2.x),
            y: Math.min(p1.y, p2.y),
            width: Math.max(1, Math.abs(p2.x - p1.x)),
            height: Math.max(1, Math.abs(p2.y - p1.y)),
          },
        });
      } else if (node.tag === 'path' && node.attrs.d) {
        const pBox = collectTextSegmentsFromPath(node.attrs.d);
        if (pBox) {
          const transformed = applyMatrixBox(nextMatrix, pBox.x, pBox.y, pBox.width, pBox.height);
          // Treat full-bleed background path like <path fill="#f8fafc" d="M0 0h860v500H0z"/> as a rect!
          if (
            style.fill &&
            style.fill !== 'none' &&
            doc.viewBox &&
            transformed.width >= doc.viewBox.width * 0.9 &&
            transformed.height >= doc.viewBox.height * 0.9
          ) {
            doc.rects.push({
              order: elementOrder,
              line: node.line,
              column: node.column,
              classList: (node.attrs.class ?? '').split(/\s+/).filter(Boolean),
              tagSummary: summarizeNode(node),
              bounds: transformed,
              fill: style.fill,
              fillOpacity: Number(style['fill-opacity'] ?? 1) || 1,
              strokeWidth: 0,
              strokeOpacity: 1,
              opacity: Number(style.opacity ?? 1) || 1,
              displayNone,
            });
          }
        }
      } else if (node.tag === 'text') {
        const baseX = parseLength(node.attrs.x, vbW) ?? 0;
        const baseY = parseLength(node.attrs.y, vbH) ?? 0;
        const baseFontSize = parseLength(style['font-size']) ?? 16;
        const baseFontWeight = isBoldWeight(style['font-weight']) ? 700 : 400;
        const baseFontFamily = style['font-family'] ?? 'sans-serif';
        const baseAnchor = (style['text-anchor'] === 'middle' || style['text-anchor'] === 'end'
          ? style['text-anchor']
          : 'start') as 'start' | 'middle' | 'end';
        const baseFill = style.fill ?? style.color ?? '#000000';
        const baseFillOpacity = Number(style['fill-opacity'] ?? 1) || 1;
        const baseOpacity = Number(style.opacity ?? 1) || 1;

        interface SpanSegment {
          text: string;
          fontSize: number;
          fontWeight: number;
          fontFamily: string;
          fill: string;
          fillOpacity: number;
          opacity: number;
          anchor: 'start' | 'middle' | 'end';
          line: number;
          column: number;
        }
        interface LineAccumulator {
          x: number;
          y: number;
          anchor: 'start' | 'middle' | 'end';
          segments: SpanSegment[];
          line: number;
          column: number;
        }

        const accumulators: LineAccumulator[] = [];
        let curX = baseX;
        let curY = baseY;

        const pushSegment = (seg: SpanSegment, startsNewLine: boolean, nextX: number, nextY: number) => {
          if (!seg.text) return;
          const prevAcc = accumulators.at(-1);
          if (!prevAcc || startsNewLine) {
            accumulators.push({
              x: nextX,
              y: nextY,
              anchor: seg.anchor,
              segments: [seg],
              line: seg.line,
              column: seg.column,
            });
          } else {
            prevAcc.segments.push(seg);
          }
        };

        if (node.children.length === 0) {
          const decoded = decodeXmlEntities(node.rawText).replace(/\s+/g, ' ').trim();
          if (decoded) {
            pushSegment(
              {
                text: decoded,
                fontSize: baseFontSize,
                fontWeight: baseFontWeight,
                fontFamily: baseFontFamily,
                fill: baseFill,
                fillOpacity: baseFillOpacity,
                opacity: baseOpacity,
                anchor: baseAnchor,
                line: node.line,
                column: node.column,
              },
              true,
              baseX,
              baseY,
            );
          }
        } else {
          // Interleaved text nodes and <tspan> children
          let directIdx = 0;
          for (const child of node.children) {
            if (child.tag !== 'tspan') continue;
            const tspanStyle = computeInlineAndCssStyle(
              child,
              [...ancestors, node],
              doc.styleRules,
              vars,
              style,
            );
            const tFontSize = parseLength(tspanStyle['font-size']) ?? baseFontSize;
            const tFontWeight = isBoldWeight(tspanStyle['font-weight']) ? 700 : 400;
            const tFontFamily = tspanStyle['font-family'] ?? baseFontFamily;
            const tAnchor = (tspanStyle['text-anchor'] === 'middle' || tspanStyle['text-anchor'] === 'end'
              ? tspanStyle['text-anchor']
              : baseAnchor) as 'start' | 'middle' | 'end';

            const explicitX = child.attrs.x !== undefined ? parseLength(child.attrs.x, vbW) : undefined;
            const explicitY = child.attrs.y !== undefined ? parseLength(child.attrs.y, vbH) : undefined;
            const rawDy = child.attrs.dy?.trim();
            let dy = 0;
            if (rawDy) {
              if (rawDy.endsWith('em')) {
                dy = parseFloat(rawDy) * tFontSize;
              } else {
                dy = parseLength(rawDy) ?? 0;
              }
            }

            const prevAcc = accumulators.at(-1);
            const hasLineBreak =
              !prevAcc ||
              Math.abs(dy) > 0.5 ||
              (explicitY !== undefined && Math.abs(explicitY - curY) > 0.5) ||
              (explicitX !== undefined && prevAcc.segments.length > 0 && child.attrs.dx === undefined);

            if (explicitX !== undefined) curX = explicitX;
            if (explicitY !== undefined) curY = explicitY;
            else if (dy !== 0) curY += dy;

            const spanText = decodeXmlEntities(child.rawText).replace(/\s+/g, ' ').trim();
            if (spanText) {
              pushSegment(
                {
                  text: spanText,
                  fontSize: tFontSize,
                  fontWeight: tFontWeight,
                  fontFamily: tFontFamily,
                  fill: tspanStyle.fill ?? baseFill,
                  fillOpacity: Number(tspanStyle['fill-opacity'] ?? baseFillOpacity) || baseFillOpacity,
                  opacity: Number(tspanStyle.opacity ?? baseOpacity) || baseOpacity,
                  anchor: tAnchor,
                  line: child.line,
                  column: child.column,
                },
                hasLineBreak,
                curX,
                curY,
              );
            }
            directIdx += 1;
          }
          if (directIdx === 0) {
            const decoded = decodeXmlEntities(node.rawText).replace(/\s+/g, ' ').trim();
            if (decoded) {
              pushSegment(
                {
                  text: decoded,
                  fontSize: baseFontSize,
                  fontWeight: baseFontWeight,
                  fontFamily: baseFontFamily,
                  fill: baseFill,
                  fillOpacity: baseFillOpacity,
                  opacity: baseOpacity,
                  anchor: baseAnchor,
                  line: node.line,
                  column: node.column,
                },
                true,
                baseX,
                baseY,
              );
            }
          }
        }

        const visualLines: ParsedTextLine[] = accumulators.map((acc, idx) => {
          const lineText = acc.segments.map((s) => s.text).join(' ');
          let lineW = 0;
          let maxFont = 0;
          let maxWeight = 400;
          for (let si = 0; si < acc.segments.length; si += 1) {
            const seg = acc.segments[si]!;
            const spacer = si > 0 ? ' ' : '';
            lineW += measureTextWidth(spacer + seg.text, {
              fontSize: seg.fontSize,
              fontWeight: seg.fontWeight,
              fontFamily: seg.fontFamily,
            });
            if (seg.fontSize > maxFont) maxFont = seg.fontSize;
            if (seg.fontWeight > maxWeight) maxWeight = seg.fontWeight;
          }
          const primarySeg = acc.segments[0]!;
          const pt = applyMatrixPoint(nextMatrix, acc.x, acc.y);
          const scaleX = Math.hypot(nextMatrix.a, nextMatrix.b) || 1;
          const scaleY = Math.hypot(nextMatrix.c, nextMatrix.d) || 1;
          const scaledW = lineW * scaleX;
          const scaledFont = maxFont * scaleY;
          const left =
            acc.anchor === 'middle'
              ? pt.x - scaledW / 2
              : acc.anchor === 'end'
                ? pt.x - scaledW
                : pt.x;
          const top = pt.y - scaledFont * 0.84;
          const height = scaledFont * 1.06;

          return {
            textElementOrder: elementOrder,
            lineIndex: idx,
            text: lineText,
            originX: pt.x,
            baselineY: pt.y,
            textAnchor: acc.anchor,
            fontSize: scaledFont,
            fontWeight: maxWeight,
            fontFamily: primarySeg.fontFamily,
            fill: primarySeg.fill,
            fillOpacity: primarySeg.fillOpacity,
            opacity: primarySeg.opacity,
            bounds: { x: left, y: top, width: scaledW, height },
            line: acc.line,
            column: acc.column,
            elementSummary: summarizeNode(node),
          };
        });

        if (visualLines.length > 0) {
          const minX = Math.min(...visualLines.map((l) => l.bounds.x));
          const minY = Math.min(...visualLines.map((l) => l.bounds.y));
          const maxX = Math.max(...visualLines.map((l) => l.bounds.x + l.bounds.width));
          const maxY = Math.max(...visualLines.map((l) => l.bounds.y + l.bounds.height));
          doc.texts.push({
            order: elementOrder,
            line: node.line,
            column: node.column,
            ...(node.attrs.id ? { id: node.attrs.id } : {}),
            classList: (node.attrs.class ?? '').split(/\s+/).filter(Boolean),
            tagSummary: summarizeNode(node),
            fullText: visualLines.map((l) => l.text).join(' '),
            visualLines,
            bounds: { x: minX, y: minY, width: maxX - minX, height: maxY - minY },
            displayNone,
          });
        }
      }
    }

    if (node.tag !== 'text') {
      for (const child of node.children) {
        walk(child, [...ancestors, node], nextMatrix, style, isDefs);
      }
    }
  };

  walk(root, [], IDENTITY_MATRIX, {}, false);
  return doc;
}
