export interface TextStyleMetrics {
  fontSize: number;
  fontWeight?: number | string;
  fontFamily?: string;
}

const ASCII_RATIO: Record<string, number> = {
  ' ': 0.28,
  '!': 0.30,
  '"': 0.40,
  '#': 0.70,
  '$': 0.60,
  '%': 0.88,
  '&': 0.72,
  "'": 0.26,
  '(': 0.35,
  ')': 0.35,
  '*': 0.50,
  '+': 0.60,
  ',': 0.29,
  '-': 0.36,
  '.': 0.29,
  '/': 0.36,
  ':': 0.30,
  ';': 0.30,
  '<': 0.60,
  '=': 0.60,
  '>': 0.60,
  '?': 0.52,
  '@': 0.92,
  '[': 0.34,
  '\\': 0.36,
  ']': 0.34,
  '^': 0.54,
  _: 0.54,
  '`': 0.36,
  '{': 0.38,
  '|': 0.28,
  '}': 0.38,
  '~': 0.60,
};

const NARROW_LOWER = new Set(['i', 'j', 'l']);
const SLIM_LOWER = new Set(['f', 'r', 't']);
const WIDE_LOWER = new Set(['m', 'w']);
const WIDE_UPPER = new Set(['M', 'W']);
const BROAD_UPPER = new Set(['D', 'G', 'H', 'N', 'O', 'Q', 'U']);
const MEDIUM_UPPER = new Set(['A', 'B', 'C', 'E', 'F', 'K', 'L', 'P', 'R', 'S', 'T', 'V', 'X', 'Y', 'Z']);

const AMBIGUOUS_WIDE_SYMBOLS = new Set([
  '\u2014', // — em dash
  '\u2015', // ― horizontal bar
  '\u2013', // – en dash
  '\u2026', // … horizontal ellipsis
  '\u2025', // ‥ two dot leader
  '\u00a7', // § section
  '\u00b6', // ¶ pilcrow
  '\u203b', // ※ reference mark
  '\u2103', // ℃
  '\u2109', // ℉
  '\u2116', // №
  '\u00b1', // ±
  '\u00d7', // ×
  '\u00f7', // ÷
  '\u2248', // ≈
  '\u2260', // ≠
  '\u2264', // ≤
  '\u2265', // ≥
  '\u221e', // ∞
]);

const AMBIGUOUS_MEDIUM_SYMBOLS = new Set([
  '\u00b7', // · middle dot
  '\u2022', // • bullet
  '\u2023', // ‣ triangular bullet
  '\u2043', // ⁃ hyphen bullet
  '\u2018', // ‘
  '\u2019', // ’
  '\u201c', // “
  '\u201d', // ”
  '\u00b0', // °
]);

const KIN_NO_LINE_START = new Set([
  ',', '.', ':', ';', '!', '?', ')', ']', '}', '·',
  '，', '。', '、', '；', '：', '！', '？', '）', '】', '」', '』', '》', '〉', '…', '—',
]);

const KIN_NO_LINE_END = new Set(['(', '[', '{', '（', '【', '「', '『', '《', '〈']);

export function isZeroWidthCodePoint(cp: number): boolean {
  return (
    (cp >= 0x0300 && cp <= 0x036f) ||
    (cp >= 0x200b && cp <= 0x200f) ||
    (cp >= 0x202a && cp <= 0x202e) ||
    (cp >= 0x2060 && cp <= 0x206f) ||
    (cp >= 0xfe00 && cp <= 0xfe0f) ||
    (cp >= 0xe0100 && cp <= 0xe01ef)
  );
}

export function isFullwidthCjkCodePoint(cp: number): boolean {
  return (
    (cp >= 0x2e80 && cp <= 0x2eff) || // CJK Radicals Supplement
    (cp >= 0x2f00 && cp <= 0x2fdf) || // Kangxi Radicals
    (cp >= 0x3000 && cp <= 0x303f) || // CJK Symbols & Punctuation
    (cp >= 0x3040 && cp <= 0x30ff) || // Hiragana & Katakana
    (cp >= 0x3100 && cp <= 0x312f) || // Bopomofo
    (cp >= 0x3190 && cp <= 0x31ef) || // Kanbun / CJK Strokes
    (cp >= 0x3200 && cp <= 0x4dbf) || // Enclosed CJK + Extension A
    (cp >= 0x4e00 && cp <= 0x9fff) || // CJK Unified Ideographs
    (cp >= 0xa960 && cp <= 0xa97f) || // Hangul Jamo Extended-A
    (cp >= 0xac00 && cp <= 0xd7af) || // Hangul Syllables
    (cp >= 0xf900 && cp <= 0xfaff) || // CJK Compatibility Ideographs
    (cp >= 0xfe10 && cp <= 0xfe1f) || // Vertical Forms
    (cp >= 0xfe30 && cp <= 0xfe6f) || // CJK Compatibility Forms
    (cp >= 0xff01 && cp <= 0xff60) || // Fullwidth ASCII variants
    (cp >= 0xffe0 && cp <= 0xffe6) || // Fullwidth symbols
    (cp >= 0x1f300 && cp <= 0x1faff) || // Emoji / Pictographs
    (cp >= 0x20000 && cp <= 0x3134f) // CJK Extension B-G
  );
}

export function isAmbiguousWidthChar(ch: string): boolean {
  const cp = ch.codePointAt(0);
  if (cp === undefined) return false;
  if (AMBIGUOUS_WIDE_SYMBOLS.has(ch) || AMBIGUOUS_MEDIUM_SYMBOLS.has(ch)) return true;
  if (cp >= 0x2190 && cp <= 0x21ff) return true; // Arrows
  if (cp >= 0x2500 && cp <= 0x25ff) return true; // Box drawing, block elements, geometric shapes (□, ◆, ●)
  if (cp >= 0x2460 && cp <= 0x24ff) return true; // Enclosed alphanumerics
  return false;
}

export function stringHasCjk(text: string): boolean {
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp !== undefined && isFullwidthCjkCodePoint(cp)) {
      return true;
    }
  }
  return false;
}

export function isMonospaceFont(fontFamily?: string): boolean {
  if (!fontFamily) return false;
  return /\b(?:ui-monospace|monospace|geist mono|jetbrains mono|fira code|sfmono-regular|menlo|consolas|courier)\b/i.test(
    fontFamily,
  );
}

export function isBoldWeight(fontWeight?: number | string): boolean {
  if (typeof fontWeight === 'number') return fontWeight >= 600;
  if (typeof fontWeight === 'string') {
    const trimmed = fontWeight.trim().toLowerCase();
    if (trimmed === 'bold' || trimmed === 'bolder') return true;
    const numeric = Number(trimmed);
    return Number.isFinite(numeric) && numeric >= 600;
  }
  return false;
}

/**
 * Estimate normalized width ratio (width / fontSize) for a single code point.
 * Distinguishes narrow ASCII, wide Latin, East Asian Ambiguous-Width symbols
 * (preventing the ~42% under-estimation common in naive Latin-only tables),
 * and fullwidth CJK characters.
 */
export function classifyCharWidth(
  ch: string,
  options: { contextHasCjk?: boolean; monospace?: boolean; bold?: boolean } = {},
): number {
  const cp = ch.codePointAt(0);
  if (cp === undefined) return 0;
  if (isZeroWidthCodePoint(cp)) return 0;

  const { contextHasCjk = false, monospace = false, bold = false } = options;
  const latinScale = bold ? 1.2 : 1.05;
  const cjkScale = bold ? 1.14 : 1.0;

  if (isFullwidthCjkCodePoint(cp)) {
    return 1.02 * cjkScale;
  }

  // East Asian Ambiguous-Width characters
  if (AMBIGUOUS_WIDE_SYMBOLS.has(ch) || (cp >= 0x2190 && cp <= 0x21ff) || (cp >= 0x2500 && cp <= 0x25ff)) {
    // Em-dash, arrows, boxes, and math symbols render ~0.95-1.02em in mixed CJK/sans stacks
    return 0.98 * cjkScale;
  }
  if (AMBIGUOUS_MEDIUM_SYMBOLS.has(ch)) {
    if (ch === '\u00b7') {
      return (contextHasCjk ? 0.92 : 0.56) * cjkScale;
    }
    return (contextHasCjk ? 0.95 : 0.72) * cjkScale;
  }

  if (monospace && cp >= 0x20 && cp <= 0x7e) {
    return 0.61 * (bold ? 1.14 : 1.0);
  }

  const fixed = ASCII_RATIO[ch];
  if (fixed !== undefined) {
    return fixed * latinScale;
  }

  if (cp >= 0x30 && cp <= 0x39) return 0.60 * latinScale; // 0-9
  if (NARROW_LOWER.has(ch)) return 0.33 * latinScale;
  if (SLIM_LOWER.has(ch)) return 0.42 * latinScale;
  if (WIDE_LOWER.has(ch)) return 0.85 * latinScale;
  if (ch >= 'a' && ch <= 'z') return 0.59 * latinScale;
  if (WIDE_UPPER.has(ch)) return 0.91 * latinScale;
  if (BROAD_UPPER.has(ch)) return 0.76 * latinScale;
  if (MEDIUM_UPPER.has(ch)) return 0.68 * latinScale;
  if (ch === 'I' || ch === 'J') return 0.45 * latinScale;
  if (cp >= 0xff61 && cp <= 0xff9f) return 0.54 * cjkScale; // halfwidth katakana
  if (cp < 0x0250) return 0.58 * latinScale; // Extended Latin
  return 0.78 * cjkScale;
}

export function measureTextWidth(text: string, style: TextStyleMetrics): number {
  if (!text) return 0;
  const contextHasCjk = stringHasCjk(text);
  const monospace = isMonospaceFont(style.fontFamily);
  const bold = isBoldWeight(style.fontWeight);
  let totalRatio = 0;

  for (const ch of text) {
    totalRatio += classifyCharWidth(ch, { contextHasCjk, monospace, bold });
  }
  return totalRatio * style.fontSize;
}

interface WrapToken {
  text: string;
  isSpace: boolean;
  isCjk: boolean;
}

function tokenizeForWrap(text: string): WrapToken[] {
  const tokens: WrapToken[] = [];
  let buffer = '';

  const flushBuffer = () => {
    if (buffer.length > 0) {
      tokens.push({ text: buffer, isSpace: false, isCjk: false });
      buffer = '';
    }
  };

  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    if (ch === ' ' || ch === '\t') {
      flushBuffer();
      tokens.push({ text: ch, isSpace: true, isCjk: false });
    } else if (isFullwidthCjkCodePoint(cp) || isAmbiguousWidthChar(ch)) {
      flushBuffer();
      tokens.push({ text: ch, isSpace: false, isCjk: true });
    } else if (ch === '-' || ch === '/' || ch === '·') {
      buffer += ch;
      flushBuffer();
    } else {
      buffer += ch;
    }
  }
  flushBuffer();
  return tokens;
}

function wrapParagraphTokens(
  trimmedPara: string,
  safeMax: number,
  style: TextStyleMetrics,
): string[] {
  const tokens = tokenizeForWrap(trimmedPara);
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i]!;
    if (tok.isSpace && !current) {
      continue;
    }

    const candidate = current + tok.text;
    if (measureTextWidth(candidate, style) <= safeMax) {
      current = candidate;
      continue;
    }

    if (!current) {
      // Single long Latin token wider than safeMax: break by character
      let chunk = '';
      for (const ch of tok.text) {
        if (chunk && measureTextWidth(chunk + ch, style) > safeMax) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      current = chunk;
      continue;
    }

    // Kinsoku check: avoid starting a new line with closing punctuation without exceeding safeMax
    const firstChar = [...tok.text][0] ?? '';
    if (KIN_NO_LINE_START.has(firstChar) && current.length > 1) {
      if (measureTextWidth(current + tok.text, style) <= safeMax) {
        lines.push((current + tok.text).trimEnd());
        current = '';
      } else {
        const chars = [...current];
        const moved = chars.pop() ?? '';
        const head = chars.join('').trimEnd();
        if (head) lines.push(head);
        current = moved + tok.text;
      }
      continue;
    }

    // Avoid stranding an opening bracket at end of previous line
    const currentChars = [...current.trimEnd()];
    const lastChar = currentChars.at(-1) ?? '';
    if (KIN_NO_LINE_END.has(lastChar) && currentChars.length > 1) {
      const prefix = currentChars.slice(0, -1).join('').trimEnd();
      lines.push(prefix);
      current = tok.isSpace ? lastChar : lastChar + tok.text;
      continue;
    }

    lines.push(current.trimEnd());
    current = tok.isSpace ? '' : tok.text;
  }

  if (current.trimEnd()) {
    lines.push(current.trimEnd());
  }

  return lines;
}

function wrapDotJoinedParagraph(
  trimmedPara: string,
  safeMax: number,
  style: TextStyleMetrics,
): string[] {
  const segments = trimmedPara
    .split(/\s*·\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (segments.length <= 1) {
    return wrapParagraphTokens(trimmedPara, safeMax, style);
  }

  const lines: string[] = [];
  let current = '';

  for (const seg of segments) {
    if (measureTextWidth(seg, style) > safeMax) {
      if (current) {
        lines.push(current);
        current = '';
      }
      lines.push(...wrapParagraphTokens(seg, safeMax, style));
      continue;
    }

    if (!current) {
      current = seg;
      continue;
    }

    const candidate = `${current} · ${seg}`;
    if (measureTextWidth(candidate, style) <= safeMax) {
      current = candidate;
    } else {
      lines.push(current);
      current = seg;
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines;
}

/**
 * Wrap text at Latin word boundaries, atomic `·`-joined item boundaries, and CJK
 * character boundaries (respecting basic kinsoku rules) so rendered text stays
 * strictly inside `maxWidth`.
 */
export function wrapTextLines(
  text: string,
  maxWidth: number,
  style: TextStyleMetrics,
): string[] {
  const clean = text.replace(/\r\n/g, '\n').trim();
  if (!clean) return [];
  const safeMax = Math.max(maxWidth, style.fontSize * 1.5);
  const paragraphs = clean.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmedPara = para.trim();
    if (!trimmedPara) {
      lines.push('');
      continue;
    }

    if (trimmedPara.includes('·')) {
      lines.push(...wrapDotJoinedParagraph(trimmedPara, safeMax, style));
    } else {
      lines.push(...wrapParagraphTokens(trimmedPara, safeMax, style));
    }
  }

  return lines.length > 0 ? lines : [clean];
}
