import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  BUILTIN_EXAMPLES,
  compileHouseToSvg,
  extractHouseSpecFromSvg,
  getBuiltinExample,
  lintSvg,
  parseHouseSpec,
  validateHouseSemantics,
} from '../src/index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BROKEN_SVG = readFileSync(path.resolve(__dirname, '../examples/broken-ai-sample.svg'), 'utf8');

test('extractHouseSpecFromSvg rescues broken-ai-sample.svg into a 0-error compilable HouseSpec', () => {
  const result = extractHouseSpecFromSvg(BROKEN_SVG);

  assert.equal(result.repairSummary.beforeErrors, 23);
  assert.equal(result.repairSummary.beforeWarnings, 2);
  assert.equal(result.spec.locale, 'en');
  assert.equal(result.spec.title, 'Comment System Architecture (Unlinted AI Output)');
  assert.ok(result.spec.roof.goal.includes('[ADD TENSION]'));
  assert.ok(result.spec.bottomBar.invariant.includes('375px phone screen'));
  assert.ok(result.spec.layers.length >= 3 && result.spec.layers.length <= 5);
  for (const layer of result.spec.layers) {
    assert.ok(layer.modules.length >= 2 && layer.modules.length <= 5);
  }

  // Rescued all 4 cards including CJK ambiguous-width and multi-line tspan content
  const allModuleTitles = result.spec.layers.flatMap((l) => l.modules.map((m) => m.title));
  for (const expectedTitle of [
    'Expression and submission',
    'Conversation & co-creation',
    'Discovery & Ranking',
    'Governance & Trust',
  ]) {
    assert.ok(allModuleTitles.includes(expectedTitle), `Missing rescued card "${expectedTitle}"`);
  }
  const allItems = result.spec.layers.flatMap((l) => l.modules.flatMap((m) => m.items));
  assert.ok(allItems.includes('同步→校验—归档与恢复「全链路」'));
  assert.ok(allItems.includes('Anti-abuse & Appeals'));

  // Returned YAML round-trips cleanly and passes strict semantic + visual lint
  const reparsed = parseHouseSpec(result.yaml);
  assert.ok(reparsed.spec);
  assert.equal(reparsed.diagnostics.length, 0);
  const semDiags = validateHouseSemantics(reparsed.spec, reparsed.rawFlags, { strict: true });
  assert.equal(semDiags.length, 0, `Unexpected semantic diagnostics: ${JSON.stringify(semDiags)}`);

  const desktop = compileHouseToSvg(reparsed.spec, { mode: 'desktop' });
  const desktopLint = lintSvg(desktop.svg, { viewport: 'desktop', strict: true, spec: reparsed.spec });
  assert.equal(desktopLint.ok, true, `Desktop lint failed: ${JSON.stringify(desktopLint.diagnostics)}`);
  assert.equal(desktopLint.summary.errors, 0);

  const mobile = compileHouseToSvg(reparsed.spec, { mode: 'mobile' });
  const mobileLint = lintSvg(mobile.svg, { viewport: 'all', strict: true, spec: reparsed.spec });
  assert.equal(mobileLint.ok, true, `Mobile lint failed: ${JSON.stringify(mobileLint.diagnostics)}`);
  assert.equal(mobileLint.summary.errors, 0);
});

test('extractHouseSpecFromSvg handles Chinese SVGs with missing roof/bottom and preserves CJK labels', () => {
  const rawZhSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 620">
    <rect x="0" y="0" width="960" height="620" fill="#ffffff"/>
    <text x="40" y="48" font-size="22" font-weight="700" fill="#111827">智能风控平台架构草图</text>

    <rect x="40" y="90" width="420" height="120" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="56" y="120" font-size="14" font-weight="700" fill="#111827">实时规则引擎</text>
    <text x="56" y="146" font-size="11" fill="#475569">规则编排 · 特征窗口 · 决策树</text>

    <rect x="490" y="90" width="420" height="120" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="506" y="120" font-size="14" font-weight="700" fill="#111827">图谱与异常检测</text>
    <text x="506" y="146" font-size="11" fill="#475569">关联团伙 · 时序异常</text>

    <rect x="40" y="240" width="420" height="120" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="56" y="270" font-size="14" font-weight="700" fill="#111827">统一特征中心</text>
    <text x="56" y="296" font-size="11" fill="#475569">在线缓存 · 离线回填</text>

    <rect x="490" y="240" width="420" height="120" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="506" y="270" font-size="14" font-weight="700" fill="#111827">指标与模型评估</text>
    <text x="506" y="296" font-size="11" fill="#475569">召回率 · 误杀监控</text>

    <rect x="40" y="390" width="420" height="120" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="56" y="420" font-size="14" font-weight="700" fill="#111827">处置与复核台</text>
    <text x="56" y="446" font-size="11" fill="#475569">人工申诉 · 审计留痕</text>

    <rect x="490" y="390" width="420" height="120" fill="#f8fafc" stroke="#cbd5e1"/>
    <text x="506" y="420" font-size="14" font-weight="700" fill="#111827">灰度与发布控制</text>
    <text x="506" y="446" font-size="11" fill="#475569">影子流量 · 秒级回滚</text>
  </svg>`;

  const result = extractHouseSpecFromSvg(rawZhSvg);
  assert.equal(result.spec.locale, 'zh-CN');
  assert.equal(result.spec.title, '智能风控平台架构草图');
  assert.equal(result.spec.layers.length, 3);
  assert.ok(result.spec.roof.goal.includes('[ADD TENSION]'));
  assert.ok(result.spec.bottomBar.invariant.includes('[ADD INVARIANT]'));
  assert.equal(result.repairSummary.stats.synthesizedPlaceholders, 2);

  const reparsed = parseHouseSpec(result.yaml).spec!;
  const compiled = compileHouseToSvg(reparsed, { mode: 'mobile' });
  const report = lintSvg(compiled.svg, { viewport: 'all', strict: true, spec: reparsed });
  assert.equal(report.ok, true, `Unexpected ZH repair failures: ${JSON.stringify(report.diagnostics)}`);
});

test('extractHouseSpecFromSvg clamps oversized >5-layer / >5-module SVGs and handles degenerate SVGs', () => {
  // 6 bands x 2 cards + 1 band with 6 cards
  const rects: string[] = ['<rect x="0" y="0" width="1200" height="900" fill="#ffffff"/>'];
  rects.push('<text x="40" y="40" font-size="22" font-weight="700" fill="#111111">Oversized Grid</text>');
  for (let row = 0; row < 6; row += 1) {
    const cols = row === 0 ? 6 : 2;
    const y = 80 + row * 125;
    for (let col = 0; col < cols; col += 1) {
      const x = 40 + col * 185;
      rects.push(`<rect x="${x}" y="${y}" width="170" height="100" fill="#f8fafc" stroke="#cbd5e1"/>`);
      rects.push(`<text x="${x + 12}" y="${y + 32}" font-size="13" font-weight="700" fill="#111111">Box ${row}-${col}</text>`);
      rects.push(`<text x="${x + 12}" y="${y + 56}" font-size="11" fill="#475569">item a · item b</text>`);
    }
  }
  const bigSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">${rects.join('\n')}</svg>`;
  const bigRes = extractHouseSpecFromSvg(bigSvg);
  assert.ok(bigRes.spec.layers.length >= 3 && bigRes.spec.layers.length <= 5);
  for (const l of bigRes.spec.layers) {
    assert.ok(l.modules.length >= 2 && l.modules.length <= 5, `Layer "${l.title}" had ${l.modules.length} modules`);
  }
  const bigCompiled = compileHouseToSvg(bigRes.spec, { mode: 'desktop' });
  const bigLint = lintSvg(bigCompiled.svg, { viewport: 'desktop', strict: true, spec: bigRes.spec });
  assert.equal(bigLint.ok, true, `Oversized repair failed lint: ${JSON.stringify(bigLint.diagnostics)}`);

  // Completely empty SVG still yields valid compilable starter spec
  const emptyRes = extractHouseSpecFromSvg('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
  assert.equal(emptyRes.spec.layers.length, 3);
  const emptyCompiled = compileHouseToSvg(emptyRes.spec, { mode: 'mobile' });
  const emptyLint = lintSvg(emptyCompiled.svg, { viewport: 'all', strict: true, spec: emptyRes.spec });
  assert.equal(emptyLint.ok, true);
});

test('extractHouseSpecFromSvg round-trips a compiled House SVG cleanly preserving goal, rails, layers, and invariant', () => {
  const commerce = parseHouseSpec(getBuiltinExample('multi-domain-commerce')!.yaml).spec!;
  const compiled = compileHouseToSvg(commerce, { mode: 'desktop' });
  const roundTripped = extractHouseSpecFromSvg(compiled.svg);

  assert.equal(roundTripped.spec.title, commerce.title);
  assert.equal(roundTripped.spec.roof.goal, commerce.roof.goal);
  assert.ok(!roundTripped.spec.roof.goal.includes('[ADD TENSION]'));
  assert.equal(roundTripped.spec.layers.length, commerce.layers.length);
  assert.ok(roundTripped.spec.leftRail && roundTripped.spec.leftRail.items.length === 4);
  assert.ok(roundTripped.spec.rightRail && roundTripped.spec.rightRail.items.length === 4);
  assert.equal(roundTripped.spec.bottomBar.invariant, commerce.bottomBar.invariant);
});
