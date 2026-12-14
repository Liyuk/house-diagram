import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyCharWidth, measureTextWidth, wrapTextLines } from '../src/index.ts';

test('prices CJK fullwidth and Ambiguous-Width symbols accurately without Latin underestimation', () => {
  // Narrow Latin vs Fullwidth CJK
  const narrowI = classifyCharWidth('i');
  const wideW = classifyCharWidth('W');
  const cjk = classifyCharWidth('构');
  assert.ok(narrowI < 0.35);
  assert.ok(wideW > 0.8);
  assert.ok(cjk >= 1.0);

  // Ambiguous-Width symbols (— → □) must not be priced as 0.55 Latin
  for (const sym of ['—', '→', '□', '「', '」']) {
    const ratio = classifyCharWidth(sym, { contextHasCjk: true });
    assert.ok(ratio >= 0.95, `Expected ambiguous symbol "${sym}" ratio >= 0.95, got ${ratio}`);
  }

  // Mixed string with 4 ambiguous-width symbols (13 chars total) at 12px
  const sample = '同步→校验—归档「全链路」';
  const charCount = [...sample].length;
  assert.equal(charCount, 13);
  const measured = measureTextWidth(sample, { fontSize: 12 });
  assert.ok(measured >= charCount * 12 * 0.98, `Measured width ${measured} too low for CJK+ambiguous text`);
});

test('wraps English and Chinese lines strictly inside maxWidth and respects kinsoku punctuation', () => {
  const maxWidth = 140;
  const style = { fontSize: 12, fontWeight: 400 };

  const enWrapped = wrapTextLines(
    'price · inventory · orders · entitlements · refunds · fulfillment',
    maxWidth,
    style,
  );
  assert.ok(enWrapped.length >= 2);
  for (const line of enWrapped) {
    assert.ok(
      measureTextWidth(line, style) <= maxWidth + 0.5,
      `Wrapped EN line "${line}" exceeded ${maxWidth}px`,
    );
  }

  const zhWrapped = wrapTextLines(
    '复用稳定的核心交易能力，同时保持多国家与多渠道差异可控可治理。',
    maxWidth,
    style,
  );
  assert.ok(zhWrapped.length >= 2);
  for (const line of zhWrapped) {
    assert.ok(
      measureTextWidth(line, style) <= maxWidth + 0.5,
      `Wrapped ZH line "${line}" exceeded ${maxWidth}px`,
    );
    assert.ok(!/^[，。、；：！？）》」】]/.test(line), `Line "${line}" violated kinsoku start rule`);
  }
});
