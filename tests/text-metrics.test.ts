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

test('wraps dot-joined module items strictly on dot boundaries without splitting CJK/EN phrases', () => {
  const style = { fontSize: 11, fontWeight: 400 };
  const samples = [
    { text: '密钥擦除 · 域名白名单 · 审计标签', maxWidth: 145, items: ['密钥擦除', '域名白名单', '审计标签'] },
    { text: '可用性校验 · 能力标记 · 上下文窗口', maxWidth: 145, items: ['可用性校验', '能力标记', '上下文窗口'] },
    { text: '真实开销 · 缓存命中 · 配额快照', maxWidth: 145, items: ['真实开销', '缓存命中', '配额快照'] },
    { text: 'layout slots · localized copy · feature flags', maxWidth: 150, items: ['layout slots', 'localized copy', 'feature flags'] },
  ];

  for (const sample of samples) {
    const wrapped = wrapTextLines(sample.text, sample.maxWidth, style);
    assert.ok(wrapped.length >= 2, `Expected multi-line wrap for "${sample.text}"`);
    for (const line of wrapped) {
      assert.ok(
        measureTextWidth(line, style) <= sample.maxWidth + 0.5,
        `Line "${line}" exceeded ${sample.maxWidth}px`,
      );
      assert.ok(!line.endsWith('·') && !line.startsWith('·'), `Dangling middle dot in "${line}"`);
    }
    for (const item of sample.items) {
      assert.ok(
        wrapped.some((line) => line.includes(item)),
        `Item "${item}" was broken mid-phrase across lines: ${JSON.stringify(wrapped)}`,
      );
    }
  }
});

test('applies >= 1.14x bold text width safety factor across Latin, CJK, and monospace', () => {
  for (const sample of ['Channel Composer', '多域电商平台能力架构', 'ARCHITECTURAL INVARIANT']) {
    const regularW = measureTextWidth(sample, { fontSize: 13, fontWeight: 400 });
    const boldW = measureTextWidth(sample, { fontSize: 13, fontWeight: 700 });
    const ratio = boldW / regularW;
    assert.ok(
      ratio >= 1.14,
      `Expected bold/regular ratio >= 1.14 for "${sample}", got ${ratio.toFixed(3)}`,
    );
  }
  const monoReg = measureTextWidth('DESIGN GOAL', { fontSize: 11, fontWeight: 400, fontFamily: 'monospace' });
  const monoBold = measureTextWidth('DESIGN GOAL', { fontSize: 11, fontWeight: 700, fontFamily: 'monospace' });
  assert.ok(monoBold / monoReg >= 1.14);
});

test('prevents 1-character CJK widows on final wrapped lines while staying inside maxWidth', () => {
  const railStyle = { fontSize: 11.5, fontWeight: 500 };
  const railMax = 138;
  const wrapped = wrapTextLines('Search Console 查询报表', railMax, railStyle);
  assert.deepEqual(wrapped, ['Search Console', '查询报表']);
  for (const line of wrapped) {
    assert.ok(measureTextWidth(line, railStyle) <= railMax + 0.5);
  }

  // Pure Chinese string that would otherwise wrap to a 1-char final line
  const pureStyle = { fontSize: 12, fontWeight: 400 };
  const tenCharW = measureTextWidth('一二三四五六七八九十', pureStyle);
  const pureWrapped = wrapTextLines('一二三四五六七八九十甲', tenCharW + 1, pureStyle);
  assert.equal(pureWrapped.length, 2);
  assert.ok([...pureWrapped[1]!].length >= 2, `Expected >= 2 chars on last line, got ${JSON.stringify(pureWrapped)}`);
  for (const line of pureWrapped) {
    assert.ok(measureTextWidth(line, pureStyle) <= tenCharW + 1.5);
  }
});
