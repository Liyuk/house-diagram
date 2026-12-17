import { compileHouseToMermaid } from '../compiler/mermaid-emitter.ts';
import { compileHouseToSvg } from '../compiler/svg-emitter.ts';
import { HOUSE_THEMES } from '../compiler/themes.ts';
import { parseHouseSpec } from '../dsl/parser.ts';
import { VALID_THEMES, type HouseSpec, type ThemeId } from '../dsl/types.ts';
import { compareSpecs, validateHouseSemantics } from '../dsl/validator.ts';
import { BROKEN_AI_SVG_SAMPLE, BUILTIN_EXAMPLES, getBuiltinExample } from '../examples/catalog.ts';
import { lintSvg } from '../linter/engine.ts';
import { extractHouseSpecFromSvg } from '../linter/repair.ts';
import type { Box, LintDiagnostic, LintReport } from '../linter/types.ts';

type InputTab = 'spec' | 'raw-svg';
type PreviewTab = 'preview' | 'compare' | 'mermaid' | 'diagnostics';
type LocaleSwitch = 'en' | 'zh';
type ViewportMode = 'desktop' | 'mobile';
type ZoomMode = 'fit' | '100';

interface AppState {
  exampleId: string;
  locale: LocaleSwitch;
  themeOverride: ThemeId | 'spec';
  viewport: ViewportMode;
  zoomMode: ZoomMode;
  inputTab: InputTab;
  previewTab: PreviewTab;
  showOverlay: boolean;
  selectedDiagIndex: number | null;
  yamlText: string;
  rawSvgText: string;
}

const THEME_LABELS_ZH: Record<ThemeId, string> = {
  'editorial-paper': '编辑纸白 (Editorial Paper)',
  'blueprint-slate': '蓝图石青 (Blueprint Slate)',
  'warm-stone': '暖石温润 (Warm Stone)',
  'dark-studio': '深色工作室 (Dark Studio)',
  'high-contrast': '高对比度 (High Contrast)',
};

const UI_COPY = {
  en: {
    pageTitle: 'house-diagram — Goal-Driven Capability House Compiler & Visual SVG Linter',
    brandKicker: 'v1.2.0 · ZERO-SERVER',
    brandSub: 'Goal-Driven Capability House Compiler & Visual SVG Linter',
    themeFromSpec: 'Theme: From Spec',
    viewportDesktop: 'Desktop 1080px',
    viewportMobile: 'Mobile 375px',
    inputTabSpec: 'House Spec (YAML/JSON)',
    inputTabSvg: 'Standalone SVG Linter',
    downloadYaml: 'Download .yaml',
    resetBrokenSvg: 'Load Broken AI SVG',
    specEditorNote: 'Enforces tension-carrying roof goal, 3–5 layers, 2–5 modules, rail omission & invariant.',
    rawSvgNote: 'Paste any raw SVG (AI-generated or hand-drawn) to audit overflow, overlap, CSS typos & 375px legibility.',
    rawSvgRepairHint: 'Rescue structure & labels from this raw SVG into a 0-error editable House spec.',
    compareRepairHint: 'Turn the broken AI SVG on the left into a live, editable 0-error House YAML spec:',
    repairSvgBtn: 'Convert Broken SVG → Clean House Spec',
    repairToast: (beforeErr: number, afterErr: number, rescued: number, flagged: number) =>
      `Converted Broken SVG → Clean House Spec: ${beforeErr} errors -> ${afterErr} errors (${rescued} rescued · ${flagged} flagged)`,
    customStructurePill: (layers: number, modules: number) => `Repaired Spec (${layers} layers · ${modules} modules)`,
    tabPreview: 'Rendered SVG',
    tabCompare: 'Broken AI SVG vs Clean',
    tabMermaid: 'Mermaid',
    tabDiagnostics: 'Lint JSON',
    zoomFit: 'Fit View',
    zoom100: '100%',
    toggleOverlay: 'Lint Overlay',
    copySvg: 'Copy SVG',
    copyMmd: 'Copy .mmd',
    exportSvg: 'Export .svg',
    copied: 'Copied!',
    copyUnavailable: 'Copy unavailable',
    compareBrokenTitle: 'Broken AI-Generated SVG',
    compareBrokenBadge: 'Unlinted',
    compareCleanTitle: 'Compiled House Diagram',
    compareCleanBadge: '0 Errors',
    diagEmpty: '0 errors, 0 warnings — clean geometry, safe <img> CSS, WCAG AA+ contrast, and verified legibility.',
    fixPrefix: 'Fix:',
    linePrefix: 'line',
    sevError: 'ERROR',
    sevWarning: 'WARNING',
    sevInfo: 'INFO',
    mermaidPlaceholder: '// Fix spec errors to emit Mermaid source',
    passLabel: 'PASS',
    needsFixLabel: 'NEEDS FIX',
    errorsLabel: (n: number) => `${n} error(s)`,
    warningsLabel: (n: number) => `${n} warning(s)`,
    dslSummary: (err: number, warn: number) => `DSL: ${err} err / ${warn} warn`,
    parityOk: (layers: number, modules: number) => `Bilingual Parity OK (${layers} layers · ${modules} modules)`,
    parityDrift: (n: number) => `Parity drift (${n})`,
    compareBrokenPill: (err: number, warn: number) => `Broken AI SVG: ${err} errors, ${warn} warnings`,
    compareCleanPill: (err: number, warn: number) => `Compiled House SVG: ${err} errors, ${warn} warnings`,
    compareRuler: (brokenPx: number, viewport: string, cleanPx: number) =>
      `Compare Mode · Broken min@375px: ${brokenPx}px vs Compiled (${viewport}) min@375px: ${cleanPx}px`,
    rawLintPill: (err: number, warn: number) => `Standalone SVG Lint: ${err} error(s), ${warn} warning(s)`,
    canvasLabel: (dims: string) => `Canvas ${dims}`,
    rawRuler: (scale: string | number, minFont: string | number, eff: string | number) =>
      `375px Mobile Scale: ${scale}x · Min font: ${minFont}px (${eff}px effective)`,
    mobileRuler: (eff: number | null) => `Mobile Reflow 375px · 1.00x scale · Min effective font: ${eff}px`,
    desktopRuler: (w: number, h: number, eff: number | null) =>
      `Desktop Poster ${w}×${h}px · (Shrinks to ${eff}px at 375px unless paired with Mobile Reflow)`,
    parseErrPill: (n: number) => `Spec Parse Error (${n})`,
    parseErrRuler: 'Fix YAML/JSON errors to compile SVG',
  },
  zh: {
    pageTitle: 'house-diagram — 目标驱动能力屋架构图编译器与独立 SVG 视觉校验器',
    brandKicker: 'v1.2.0 · 零服务端',
    brandSub: '目标驱动能力屋编译器与独立 SVG 视觉校验器',
    themeFromSpec: '主题：跟随规范',
    viewportDesktop: '桌面 1080px',
    viewportMobile: '移动端 375px',
    inputTabSpec: '能力屋规范 (YAML/JSON)',
    inputTabSvg: '独立 SVG 校验器',
    downloadYaml: '下载 .yaml',
    resetBrokenSvg: '载入缺陷 AI SVG',
    specEditorNote: '强制校验含张力的屋顶目标、3–5 职责层、2–5 模块、空侧栏省略与底部不变量。',
    rawSvgNote: '粘贴任意原始 SVG（AI 生成或手绘）即可审计文字溢出、盒体碰撞、CSS 拼写与 375px 可读性。',
    rawSvgRepairHint: '从当前原始 SVG 中抢救结构与文案，一键生成 0 错误可编辑能力屋 YAML 规范。',
    compareRepairHint: '将左侧缺陷 AI SVG 一键转为可实时编辑的 0 错误能力屋 YAML 规范：',
    repairSvgBtn: '一键转为可编译 House YAML',
    repairToast: (beforeErr: number, afterErr: number, rescued: number, flagged: number) =>
      `已将缺陷 SVG 转为洁净能力屋规范：${beforeErr} errors -> ${afterErr} errors（恢复 ${rescued} 项 · 标记待补 ${flagged} 项）`,
    customStructurePill: (layers: number, modules: number) => `已修复规范 (${layers} 层 · ${modules} 模块)`,
    tabPreview: '渲染 SVG',
    tabCompare: '缺陷 SVG vs 编译输出',
    tabMermaid: 'Mermaid 源码',
    tabDiagnostics: '校验 JSON',
    zoomFit: '适应视口',
    zoom100: '100% 原寸',
    toggleOverlay: '问题红框高亮',
    copySvg: '复制 SVG',
    copyMmd: '复制 .mmd',
    exportSvg: '导出 .svg',
    copied: '已复制！',
    copyUnavailable: '无法复制',
    compareBrokenTitle: '缺陷 AI 生成 SVG',
    compareBrokenBadge: '未校验',
    compareCleanTitle: '编译洁净能力屋',
    compareCleanBadge: '0 错误',
    diagEmpty: '0 错误，0 警告 — 几何零溢出碰撞、<img> CSS 安全、WCAG AA+ 对比度及移动端可读性均通过。',
    fixPrefix: '修复建议：',
    linePrefix: '第',
    sevError: '错误',
    sevWarning: '警告',
    sevInfo: '提示',
    mermaidPlaceholder: '// 请先修复规范错误以生成 Mermaid 源码',
    passLabel: '通过',
    needsFixLabel: '待修复',
    errorsLabel: (n: number) => `${n} 个错误`,
    warningsLabel: (n: number) => `${n} 个警告`,
    dslSummary: (err: number, warn: number) => `DSL 语义: ${err} 错误 / ${warn} 警告`,
    parityOk: (layers: number, modules: number) => `双语结构一致 (${layers} 层 · ${modules} 模块)`,
    parityDrift: (n: number) => `结构存在偏差 (${n})`,
    compareBrokenPill: (err: number, warn: number) => `缺陷 AI SVG: ${err} 个错误, ${warn} 个警告`,
    compareCleanPill: (err: number, warn: number) => `编译洁净 SVG: ${err} 个错误, ${warn} 个警告`,
    compareRuler: (brokenPx: number, viewport: string, cleanPx: number) =>
      `对比模式 · 缺陷图@375px 最小字号: ${brokenPx}px vs 编译输出 (${viewport === 'mobile' ? '移动端' : '桌面'}) @375px: ${cleanPx}px`,
    rawLintPill: (err: number, warn: number) => `独立 SVG 校验: ${err} 个错误, ${warn} 个警告`,
    canvasLabel: (dims: string) => `画布 ${dims}`,
    rawRuler: (scale: string | number, minFont: string | number, eff: string | number) =>
      `375px 缩放倍率: ${scale}x · 最小字号: ${minFont}px (等效 ${eff}px)`,
    mobileRuler: (eff: number | null) => `375px 移动端重排 · 1.00x 原寸 · 最小等效字号: ${eff}px`,
    desktopRuler: (w: number, h: number, eff: number | null) =>
      `桌面海报 ${w}×${h}px · (若不配合移动端重排，在 375px 屏将缩至 ${eff}px)`,
    parseErrPill: (n: number) => `规范解析失败 (${n})`,
    parseErrRuler: '请先修复 YAML/JSON 语法错误以编译 SVG',
  },
} as const;

const el = <T extends HTMLElement>(id: string): T => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing DOM element #${id}`);
  return node as T;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildOverlaySvg(viewBox: Box | null, diagnostics: LintDiagnostic[], selectedIdx: number | null): string {
  if (!viewBox) return '';
  const items = diagnostics
    .map((diag, idx) => ({ diag, idx }))
    .filter(({ diag }) => diag.bounds && diag.bounds.width > 0 && diag.bounds.height > 0);

  if (items.length === 0) return '';

  const shapes = items
    .map(({ diag, idx }) => {
      const b = diag.bounds!;
      const isSelected = selectedIdx === idx;
      const stroke = diag.severity === 'error' ? '#dc2626' : '#d97706';
      const fill = diag.severity === 'error' ? 'rgba(220, 38, 38, 0.14)' : 'rgba(217, 119, 6, 0.14)';
      const sw = isSelected ? 3 : 1.75;
      const rel = diag.relatedBounds
        ? `<rect x="${diag.relatedBounds.x}" y="${diag.relatedBounds.y}" width="${diag.relatedBounds.width}" height="${diag.relatedBounds.height}" fill="none" stroke="${stroke}" stroke-width="1" stroke-dasharray="4 3" opacity="0.7"/>`
        : '';
      return `<g class="lint-overlay-item" data-diag-index="${idx}">
        ${rel}
        <rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" rx="2"/>
        <rect x="${b.x}" y="${Math.max(0, b.y - 16)}" width="22" height="15" rx="3" fill="${stroke}"/>
        <text x="${b.x + 11}" y="${Math.max(11, b.y - 5)}" fill="#ffffff" font-size="10" font-weight="700" font-family="ui-monospace, monospace" text-anchor="middle">${idx + 1}</text>
      </g>`;
    })
    .join('\n');

  return `<svg class="lint-overlay-svg" viewBox="${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${shapes}</svg>`;
}

function wrapSvgLayer(svgMarkup: string, overlayMarkup: string, viewBox: Box | null): string {
  if (!viewBox || viewBox.width <= 0 || viewBox.height <= 0) {
    return `<div class="svg-layer-wrap">${svgMarkup}${overlayMarkup}</div>`;
  }
  const ratio = (viewBox.width / viewBox.height).toFixed(6);
  const styleAttr = `--vb-w: ${viewBox.width}; --vb-h: ${viewBox.height}; --vb-ratio: ${ratio}; --vb-w-px: ${viewBox.width}px; aspect-ratio: ${viewBox.width} / ${viewBox.height};`;
  return `<div class="svg-layer-wrap has-viewbox" style="${styleAttr}">${svgMarkup}${overlayMarkup}</div>`;
}

function renderDiagnosticList(
  diagnostics: LintDiagnostic[],
  selectedIdx: number | null,
  locale: LocaleSwitch,
): string {
  const copy = UI_COPY[locale];
  if (diagnostics.length === 0) {
    return `<div class="diag-empty">${escapeHtml(copy.diagEmpty)}</div>`;
  }
  return diagnostics
    .map((d, idx) => {
      const active = selectedIdx === idx ? ' active' : '';
      const loc = d.line
        ? locale === 'zh'
          ? `第 ${d.line} 行`
          : `${copy.linePrefix} ${d.line}`
        : d.element ?? '';
      const sevLabel =
        d.severity === 'error' ? copy.sevError : d.severity === 'warning' ? copy.sevWarning : copy.sevInfo;
      return `<button type="button" class="diag-card sev-${d.severity}${active}" data-diag-index="${idx}">
        <div class="diag-top">
          <span class="diag-badge">${idx + 1} · ${sevLabel}</span>
          <code class="diag-code">${escapeHtml(d.code)}</code>
          <span class="diag-meta">${escapeHtml(d.category)}${loc ? ` · ${escapeHtml(loc)}` : ''}</span>
        </div>
        <div class="diag-msg">${escapeHtml(d.message)}</div>
        <div class="diag-fix">${copy.fixPrefix} ${escapeHtml(d.repairHint)}</div>
      </button>`;
    })
    .join('');
}

function copyToClipboard(text: string, button: HTMLButtonElement, locale: LocaleSwitch): void {
  const copy = UI_COPY[locale];
  const original = button.textContent ?? '';
  navigator.clipboard?.writeText(text).then(
    () => {
      button.textContent = copy.copied;
      setTimeout(() => {
        button.textContent = original;
      }, 1300);
    },
    () => {
      button.textContent = copy.copyUnavailable;
      setTimeout(() => {
        button.textContent = original;
      }, 1300);
    },
  );
}

function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function syncLangQueryParam(locale: LocaleSwitch): void {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('lang', locale);
    window.history.replaceState(null, '', url.toString());
  } catch {
    // Ignore when running under restricted file:// origins
  }
}

function initApp(): void {
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  const initialLocale: LocaleSwitch = queryLang === 'zh' || queryLang === 'zh-CN' ? 'zh' : 'en';
  const queryExample = params.get('example');
  const initial = (queryExample && getBuiltinExample(queryExample)) || BUILTIN_EXAMPLES[0]!;

  const state: AppState = {
    exampleId: initial.id,
    locale: initialLocale,
    themeOverride: 'spec',
    viewport: 'desktop',
    zoomMode: 'fit',
    inputTab: 'spec',
    previewTab: 'preview',
    showOverlay: true,
    selectedDiagIndex: null,
    yamlText: initialLocale === 'zh' ? initial.zhYaml : initial.yaml,
    rawSvgText: BROKEN_AI_SVG_SAMPLE,
  };

  const exampleSelect = el<HTMLSelectElement>('example-select');
  const themeSelect = el<HTMLSelectElement>('theme-select');
  const editorTextarea = el<HTMLTextAreaElement>('spec-editor');
  const rawSvgTextarea = el<HTMLTextAreaElement>('raw-svg-editor');

  const populateSelectors = () => {
    const copy = UI_COPY[state.locale];
    exampleSelect.innerHTML = BUILTIN_EXAMPLES.map((ex) => {
      const label = state.locale === 'zh' ? ex.zhLabel : ex.label;
      return `<option value="${escapeHtml(ex.id)}">${escapeHtml(label)}</option>`;
    }).join('');
    exampleSelect.value = state.exampleId;

    themeSelect.innerHTML =
      `<option value="spec">${escapeHtml(copy.themeFromSpec)}</option>` +
      VALID_THEMES.map((id) => {
        const label = state.locale === 'zh' ? THEME_LABELS_ZH[id] : HOUSE_THEMES[id].label;
        return `<option value="${id}">${escapeHtml(label)}</option>`;
      }).join('');
    themeSelect.value = state.themeOverride;
  };

  editorTextarea.value = state.yamlText;
  rawSvgTextarea.value = state.rawSvgText;

  let lastCompiledSvg = '';
  let lastMermaid = '';
  let lastSpecId = initial.id;
  let lastCompiledLintErrors = 0;
  let toastTimer: number | undefined;

  const showToast = (message: string) => {
    const banner = el('toast-banner');
    el('toast-text').textContent = message;
    banner.hidden = false;
    if (toastTimer !== undefined) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      banner.hidden = true;
    }, 6500);
  };

  const applyChromeCopy = () => {
    const copy = UI_COPY[state.locale];
    document.documentElement.lang = state.locale === 'zh' ? 'zh-CN' : 'en';
    document.title = copy.pageTitle;
    el('brand-kicker').textContent = copy.brandKicker;
    el('brand-sub').textContent = copy.brandSub;
    el('viewport-desktop').textContent = copy.viewportDesktop;
    el('viewport-mobile').textContent = copy.viewportMobile;
    el('input-tab-spec').textContent = copy.inputTabSpec;
    el('input-tab-svg').textContent = copy.inputTabSvg;
    el('btn-download-yaml').textContent = copy.downloadYaml;
    el('reset-broken-svg').textContent = copy.resetBrokenSvg;
    el('spec-editor-note').textContent = copy.specEditorNote;
    el('raw-svg-note').textContent = copy.rawSvgNote;
    el('raw-svg-repair-hint').textContent = copy.rawSvgRepairHint;
    el('compare-repair-hint').textContent = copy.compareRepairHint;
    el('btn-repair-svg').textContent = copy.repairSvgBtn;
    el('btn-repair-svg-compare').textContent = copy.repairSvgBtn;
    el('tab-preview').textContent = copy.tabPreview;
    el('tab-compare').textContent = copy.tabCompare;
    el('tab-mermaid').textContent = copy.tabMermaid;
    el('tab-diagnostics').textContent = copy.tabDiagnostics;
    el('zoom-fit').textContent = copy.zoomFit;
    el('zoom-100').textContent = copy.zoom100;
    el('toggle-overlay').textContent = copy.toggleOverlay;
    el('btn-copy-svg').textContent = copy.copySvg;
    el('btn-copy-mmd').textContent = copy.copyMmd;
    el('btn-download-svg').textContent = copy.exportSvg;
    el('compare-broken-title').textContent = copy.compareBrokenTitle;
    el('compare-broken-badge').textContent = copy.compareBrokenBadge;
    el('compare-clean-title').textContent = copy.compareCleanTitle;
    el('compare-clean-badge').textContent = copy.compareCleanBadge;
    populateSelectors();
  };

  const update = () => {
    applyChromeCopy();
    const copy = UI_COPY[state.locale];
    const example = getBuiltinExample(state.exampleId);
    const hasZh = Boolean(example?.zhYaml);
    const localeBtnEn = el<HTMLButtonElement>('locale-en');
    const localeBtnZh = el<HTMLButtonElement>('locale-zh');
    localeBtnZh.disabled = !hasZh;
    localeBtnEn.classList.toggle('active', state.locale === 'en');
    localeBtnZh.classList.toggle('active', state.locale === 'zh' && hasZh);

    el('viewport-desktop').classList.toggle('active', state.viewport === 'desktop');
    el('viewport-mobile').classList.toggle('active', state.viewport === 'mobile');
    el('zoom-fit').classList.toggle('active', state.zoomMode === 'fit');
    el('zoom-100').classList.toggle('active', state.zoomMode === '100');

    el('input-tab-spec').classList.toggle('active', state.inputTab === 'spec');
    el('input-tab-svg').classList.toggle('active', state.inputTab === 'raw-svg');
    el('spec-editor-wrap').hidden = state.inputTab !== 'spec';
    el('raw-svg-wrap').hidden = state.inputTab !== 'raw-svg';

    el('tab-preview').classList.toggle('active', state.previewTab === 'preview');
    el('tab-compare').classList.toggle('active', state.previewTab === 'compare');
    el('tab-mermaid').classList.toggle('active', state.previewTab === 'mermaid');
    el('tab-diagnostics').classList.toggle('active', state.previewTab === 'diagnostics');

    const overlayBtn = el<HTMLButtonElement>('toggle-overlay');
    overlayBtn.classList.toggle('active', state.showOverlay);
    overlayBtn.setAttribute('aria-pressed', String(state.showOverlay));

    // Parse & compile house spec
    const parsed = parseHouseSpec(state.yamlText);
    const semanticDiags = parsed.spec
      ? [...parsed.diagnostics, ...validateHouseSemantics(parsed.spec, parsed.rawFlags)]
      : [...parsed.diagnostics];

    let compiledSpec: HouseSpec | null = parsed.spec;
    let compiledSvg = '';
    let compiledMermaid = '';
    let compiledLint: LintReport | null = null;
    let parityNote = '';

    if (compiledSpec) {
      if (state.themeOverride !== 'spec') {
        compiledSpec = { ...compiledSpec, theme: state.themeOverride };
      }
      lastSpecId = compiledSpec.id;
      const compiled = compileHouseToSvg(compiledSpec, { mode: state.viewport });
      compiledSvg = compiled.svg;
      compiledMermaid = compileHouseToMermaid(compiledSpec);
      compiledLint = lintSvg(compiledSvg, {
        viewport: state.viewport,
        strict: true,
        spec: compiledSpec,
        rawFlags: parsed.rawFlags,
      });

      if (example?.zhYaml && compiledSpec.id === example.id) {
        const siblingSource = state.locale === 'zh' ? example.yaml : example.zhYaml;
        const siblingParsed = parseHouseSpec(siblingSource);
        if (siblingParsed.spec) {
          const parity = compareSpecs(compiledSpec, siblingParsed.spec);
          parityNote = parity.equal
            ? copy.parityOk(parity.summary.layersLeft, parity.summary.modulesLeft)
            : copy.parityDrift(parity.diagnostics.length);
        }
      } else {
        const moduleTotal = compiledSpec.layers.reduce((sum, l) => sum + l.modules.length, 0);
        parityNote = copy.customStructurePill(compiledSpec.layers.length, moduleTotal);
      }
    }

    lastCompiledSvg = compiledSvg;
    lastMermaid = compiledMermaid;
    lastCompiledLintErrors = compiledLint?.summary.errors ?? semanticDiags.filter((d) => d.severity === 'error').length;

    // Raw SVG lint (for broken AI SVG or pasted SVG)
    const rawSvgLint = lintSvg(state.rawSvgText, { viewport: 'all' });

    const mappedSemanticDiags: LintDiagnostic[] = semanticDiags.map((d) => ({
      code: d.code,
      severity: d.severity,
      category: 'semantic',
      message: d.message,
      element: d.path,
      ...(d.actual !== undefined ? { actual: d.actual } : {}),
      ...(d.expected !== undefined ? { expected: d.expected } : {}),
      repairHint: d.repairHint,
    }));

    const activeLint = state.inputTab === 'raw-svg' ? rawSvgLint : compiledLint;

    // Status pills & scale ruler
    const statusBar = el('status-strip');
    const rulerBar = el('scale-ruler');

    const semErrors = semanticDiags.filter((d) => d.severity === 'error').length;
    const semWarnings = semanticDiags.filter((d) => d.severity === 'warning').length;

    if (state.previewTab === 'compare') {
      const cleanMobileInfo = compiledLint?.metrics.minEffectiveMobilePx ?? 0;
      const brokenMobileInfo = rawSvgLint.metrics.minEffectiveMobilePx ?? 0;
      statusBar.innerHTML = `
        <span class="pill pill-error">${escapeHtml(copy.compareBrokenPill(rawSvgLint.summary.errors, rawSvgLint.summary.warnings))}</span>
        <span class="pill pill-ok">${escapeHtml(copy.compareCleanPill(compiledLint?.summary.errors ?? 0, compiledLint?.summary.warnings ?? 0))}</span>
        ${parityNote ? `<span class="pill pill-neutral">${escapeHtml(parityNote)}</span>` : ''}
      `;
      rulerBar.textContent = copy.compareRuler(brokenMobileInfo, state.viewport, cleanMobileInfo);
    } else if (state.inputTab === 'raw-svg') {
      const pillClass = rawSvgLint.ok ? 'pill-ok' : 'pill-error';
      const dims = rawSvgLint.metrics.viewBox
        ? `${rawSvgLint.metrics.viewBox.width}×${rawSvgLint.metrics.viewBox.height}`
        : '?';
      statusBar.innerHTML = `
        <span class="pill ${pillClass}">${escapeHtml(copy.rawLintPill(rawSvgLint.summary.errors, rawSvgLint.summary.warnings))}</span>
        <span class="pill pill-neutral">${escapeHtml(copy.canvasLabel(dims))}</span>
      `;
      rulerBar.textContent = copy.rawRuler(
        rawSvgLint.metrics.mobileScaleFactor ?? '-',
        rawSvgLint.metrics.minFontSizePx ?? '-',
        rawSvgLint.metrics.minEffectiveMobilePx ?? '-',
      );
    } else if (compiledLint && compiledSpec) {
      const okAll = compiledLint.ok && semErrors === 0;
      statusBar.innerHTML = `
        <span class="pill ${okAll ? 'pill-ok' : 'pill-error'}">${okAll ? copy.passLabel : copy.needsFixLabel} · ${copy.errorsLabel(compiledLint.summary.errors)}, ${copy.warningsLabel(compiledLint.summary.warnings)}</span>
        <span class="pill pill-neutral">${escapeHtml(copy.dslSummary(semErrors, semWarnings))}</span>
        ${parityNote ? `<span class="pill pill-neutral">${escapeHtml(parityNote)}</span>` : ''}
      `;
      const vb = compiledLint.metrics.viewBox;
      rulerBar.textContent =
        state.viewport === 'mobile'
          ? copy.mobileRuler(compiledLint.metrics.minEffectiveMobilePx)
          : copy.desktopRuler(vb?.width ?? 1080, vb?.height ?? 0, compiledLint.metrics.minEffectiveMobilePx);
    } else {
      statusBar.innerHTML = `<span class="pill pill-error">${escapeHtml(copy.parseErrPill(semErrors))}</span>`;
      rulerBar.textContent = copy.parseErrRuler;
    }

    // Render Right Pane Views
    const previewPane = el('pane-preview');
    const comparePane = el('pane-compare');
    const mermaidPane = el('pane-mermaid');
    const diagPane = el('pane-diagnostics');

    previewPane.hidden = state.previewTab !== 'preview';
    comparePane.hidden = state.previewTab !== 'compare';
    mermaidPane.hidden = state.previewTab !== 'mermaid';
    diagPane.hidden = state.previewTab !== 'diagnostics';

    const zoomClass = state.zoomMode === 'fit' ? 'zoom-fit' : 'zoom-100';

    if (state.previewTab === 'preview') {
      const stage = el('svg-stage');
      if (state.inputTab === 'raw-svg') {
        stage.className = `svg-stage ${zoomClass} viewport-desktop`;
        const overlay = state.showOverlay
          ? buildOverlaySvg(rawSvgLint.metrics.viewBox, rawSvgLint.diagnostics, state.selectedDiagIndex)
          : '';
        stage.innerHTML = wrapSvgLayer(state.rawSvgText, overlay, rawSvgLint.metrics.viewBox);
      } else if (compiledSvg) {
        stage.className = `svg-stage ${zoomClass} viewport-${state.viewport}`;
        const overlay =
          state.showOverlay && compiledLint
            ? buildOverlaySvg(compiledLint.metrics.viewBox, compiledLint.diagnostics, state.selectedDiagIndex)
            : '';
        stage.innerHTML = wrapSvgLayer(compiledSvg, overlay, compiledLint?.metrics.viewBox ?? null);
      } else {
        stage.className = 'svg-stage';
        stage.innerHTML = `<div class="compile-error-box">${renderDiagnosticList(mappedSemanticDiags, null, state.locale)}</div>`;
      }
      el('inline-diag-drawer').innerHTML = renderDiagnosticList(
        state.inputTab === 'raw-svg' ? rawSvgLint.diagnostics : compiledLint?.diagnostics ?? mappedSemanticDiags,
        state.selectedDiagIndex,
        state.locale,
      );
    } else if (state.previewTab === 'compare') {
      const brokenOverlay = state.showOverlay
        ? buildOverlaySvg(rawSvgLint.metrics.viewBox, rawSvgLint.diagnostics, state.selectedDiagIndex)
        : '';
      el('compare-broken-canvas').innerHTML = wrapSvgLayer(
        state.rawSvgText,
        brokenOverlay,
        rawSvgLint.metrics.viewBox,
      );
      el('compare-clean-canvas').innerHTML = wrapSvgLayer(
        compiledSvg,
        '',
        compiledLint?.metrics.viewBox ?? null,
      );
      el('compare-broken-diags').innerHTML = renderDiagnosticList(
        rawSvgLint.diagnostics,
        state.selectedDiagIndex,
        state.locale,
      );
    } else if (state.previewTab === 'mermaid') {
      el('mermaid-code').textContent = compiledMermaid || copy.mermaidPlaceholder;
    } else if (state.previewTab === 'diagnostics') {
      const targetReport = activeLint ?? {
        ok: false,
        summary: { errors: semErrors, warnings: semWarnings, info: 0 },
        diagnostics: mappedSemanticDiags,
      };
      el('diag-json').textContent = JSON.stringify(targetReport, null, 2);
      el('diag-full-list').innerHTML = renderDiagnosticList(
        targetReport.diagnostics,
        state.selectedDiagIndex,
        state.locale,
      );
    }

    // Bind click handlers for diagnostic cards & overlay boxes
    document.querySelectorAll<HTMLElement>('[data-diag-index]').forEach((node) => {
      node.addEventListener('click', () => {
        const idx = Number(node.dataset.diagIndex);
        state.selectedDiagIndex = state.selectedDiagIndex === idx ? null : idx;
        update();
      });
    });
  };

  exampleSelect.addEventListener('change', () => {
    const ex = getBuiltinExample(exampleSelect.value);
    if (!ex) return;
    state.exampleId = ex.id;
    state.selectedDiagIndex = null;
    if (state.locale === 'zh' && ex.zhYaml) {
      state.yamlText = ex.zhYaml;
    } else {
      state.locale = 'en';
      state.yamlText = ex.yaml;
    }
    editorTextarea.value = state.yamlText;
    update();
  });

  themeSelect.addEventListener('change', () => {
    state.themeOverride = themeSelect.value as ThemeId | 'spec';
    update();
  });

  el('locale-en').addEventListener('click', () => {
    const ex = getBuiltinExample(state.exampleId);
    if (!ex) return;
    state.locale = 'en';
    state.yamlText = ex.yaml;
    editorTextarea.value = state.yamlText;
    syncLangQueryParam('en');
    update();
  });

  el('locale-zh').addEventListener('click', () => {
    const ex = getBuiltinExample(state.exampleId);
    if (!ex?.zhYaml) return;
    state.locale = 'zh';
    state.yamlText = ex.zhYaml;
    editorTextarea.value = state.yamlText;
    syncLangQueryParam('zh');
    update();
  });

  el('viewport-desktop').addEventListener('click', () => {
    state.viewport = 'desktop';
    update();
  });

  el('viewport-mobile').addEventListener('click', () => {
    state.viewport = 'mobile';
    update();
  });

  el('zoom-fit').addEventListener('click', () => {
    state.zoomMode = 'fit';
    update();
  });

  el('zoom-100').addEventListener('click', () => {
    state.zoomMode = '100';
    update();
  });

  el('input-tab-spec').addEventListener('click', () => {
    state.inputTab = 'spec';
    state.selectedDiagIndex = null;
    update();
  });

  el('input-tab-svg').addEventListener('click', () => {
    state.inputTab = 'raw-svg';
    state.selectedDiagIndex = null;
    update();
  });

  el('tab-preview').addEventListener('click', () => {
    state.previewTab = 'preview';
    update();
  });
  el('tab-compare').addEventListener('click', () => {
    state.previewTab = 'compare';
    update();
  });
  el('tab-mermaid').addEventListener('click', () => {
    state.previewTab = 'mermaid';
    update();
  });
  el('tab-diagnostics').addEventListener('click', () => {
    state.previewTab = 'diagnostics';
    update();
  });

  el('toggle-overlay').addEventListener('click', () => {
    state.showOverlay = !state.showOverlay;
    update();
  });

  editorTextarea.addEventListener('input', () => {
    state.yamlText = editorTextarea.value;
    state.selectedDiagIndex = null;
    update();
  });

  rawSvgTextarea.addEventListener('input', () => {
    state.rawSvgText = rawSvgTextarea.value;
    state.selectedDiagIndex = null;
    update();
  });

  el('reset-broken-svg').addEventListener('click', () => {
    state.rawSvgText = BROKEN_AI_SVG_SAMPLE;
    rawSvgTextarea.value = BROKEN_AI_SVG_SAMPLE;
    state.selectedDiagIndex = null;
    update();
  });

  const repairRawSvgToSpec = () => {
    const extracted = extractHouseSpecFromSvg(
      state.rawSvgText,
      state.themeOverride !== 'spec' ? { theme: state.themeOverride } : {},
    );
    state.yamlText = extracted.yaml;
    editorTextarea.value = extracted.yaml;
    state.inputTab = 'spec';
    state.previewTab = 'preview';
    state.selectedDiagIndex = null;
    update();
    const copy = UI_COPY[state.locale];
    showToast(
      copy.repairToast(
        extracted.repairSummary.beforeErrors,
        lastCompiledLintErrors,
        extracted.repairSummary.rescued.length,
        extracted.repairSummary.flagged.length,
      ),
    );
  };

  el('btn-repair-svg').addEventListener('click', repairRawSvgToSpec);
  el('btn-repair-svg-compare').addEventListener('click', repairRawSvgToSpec);
  el('toast-close').addEventListener('click', () => {
    el('toast-banner').hidden = true;
    if (toastTimer !== undefined) {
      window.clearTimeout(toastTimer);
    }
  });

  el('btn-copy-svg').addEventListener('click', (e) => {
    if (lastCompiledSvg) copyToClipboard(lastCompiledSvg, e.currentTarget as HTMLButtonElement, state.locale);
  });

  el('btn-download-svg').addEventListener('click', () => {
    if (!lastCompiledSvg) return;
    const suffix = state.viewport === 'mobile' ? '.mobile.svg' : '.svg';
    downloadFile(`${lastSpecId}${suffix}`, lastCompiledSvg, 'image/svg+xml');
  });

  el('btn-copy-mmd').addEventListener('click', (e) => {
    if (lastMermaid) copyToClipboard(lastMermaid, e.currentTarget as HTMLButtonElement, state.locale);
  });

  el('btn-download-yaml').addEventListener('click', () => {
    downloadFile(`${lastSpecId}.house.yaml`, state.yamlText, 'text/yaml');
  });

  update();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
