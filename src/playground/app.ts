import { compileHouseToMermaid } from '../compiler/mermaid-emitter.ts';
import { compileHouseToSvg } from '../compiler/svg-emitter.ts';
import { HOUSE_THEMES } from '../compiler/themes.ts';
import { parseHouseSpec } from '../dsl/parser.ts';
import { VALID_THEMES, type HouseSpec, type SemanticDiagnostic, type ThemeId } from '../dsl/types.ts';
import { compareSpecs, validateHouseSemantics } from '../dsl/validator.ts';
import { BROKEN_AI_SVG_SAMPLE, BUILTIN_EXAMPLES, getBuiltinExample } from '../examples/catalog.ts';
import { lintSvg } from '../linter/engine.ts';
import type { Box, LintDiagnostic, LintReport } from '../linter/types.ts';

type InputTab = 'spec' | 'raw-svg';
type PreviewTab = 'preview' | 'compare' | 'mermaid' | 'diagnostics';
type LocaleSwitch = 'en' | 'zh';
type ViewportMode = 'desktop' | 'mobile';

interface AppState {
  exampleId: string;
  locale: LocaleSwitch;
  themeOverride: ThemeId | 'spec';
  viewport: ViewportMode;
  inputTab: InputTab;
  previewTab: PreviewTab;
  showOverlay: boolean;
  selectedDiagIndex: number | null;
  yamlText: string;
  rawSvgText: string;
}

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

  return `<svg class="lint-overlay-svg" viewBox="${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}" xmlns="http://www.w3.org/2000/svg">${shapes}</svg>`;
}

function renderDiagnosticList(diagnostics: LintDiagnostic[], selectedIdx: number | null): string {
  if (diagnostics.length === 0) {
    return `<div class="diag-empty">0 errors, 0 warnings — clean geometry, safe &lt;img&gt; CSS, WCAG AA+ contrast, and verified legibility.</div>`;
  }
  return diagnostics
    .map((d, idx) => {
      const active = selectedIdx === idx ? ' active' : '';
      const loc = d.line ? `line ${d.line}` : d.element ?? '';
      return `<button type="button" class="diag-card sev-${d.severity}${active}" data-diag-index="${idx}">
        <div class="diag-top">
          <span class="diag-badge">${idx + 1} · ${d.severity.toUpperCase()}</span>
          <code class="diag-code">${escapeHtml(d.code)}</code>
          <span class="diag-meta">${escapeHtml(d.category)}${loc ? ` · ${escapeHtml(loc)}` : ''}</span>
        </div>
        <div class="diag-msg">${escapeHtml(d.message)}</div>
        <div class="diag-fix">Fix: ${escapeHtml(d.repairHint)}</div>
      </button>`;
    })
    .join('');
}

function copyToClipboard(text: string, button: HTMLButtonElement): void {
  const original = button.textContent ?? '';
  navigator.clipboard?.writeText(text).then(
    () => {
      button.textContent = 'Copied!';
      setTimeout(() => {
        button.textContent = original;
      }, 1300);
    },
    () => {
      button.textContent = 'Copy unavailable';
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

function initApp(): void {
  const initial = BUILTIN_EXAMPLES[0]!;
  const state: AppState = {
    exampleId: initial.id,
    locale: 'en',
    themeOverride: 'spec',
    viewport: 'desktop',
    inputTab: 'spec',
    previewTab: 'preview',
    showOverlay: true,
    selectedDiagIndex: null,
    yamlText: initial.yaml,
    rawSvgText: BROKEN_AI_SVG_SAMPLE,
  };

  const exampleSelect = el<HTMLSelectElement>('example-select');
  const themeSelect = el<HTMLSelectElement>('theme-select');
  const editorTextarea = el<HTMLTextAreaElement>('spec-editor');
  const rawSvgTextarea = el<HTMLTextAreaElement>('raw-svg-editor');

  // Populate example selector
  exampleSelect.innerHTML = BUILTIN_EXAMPLES.map(
    (ex) => `<option value="${escapeHtml(ex.id)}">${escapeHtml(ex.label)}</option>`,
  ).join('');
  exampleSelect.value = state.exampleId;

  // Populate theme selector
  themeSelect.innerHTML =
    `<option value="spec">Theme: From Spec</option>` +
    VALID_THEMES.map((id) => `<option value="${id}">${escapeHtml(HOUSE_THEMES[id].label)}</option>`).join('');

  editorTextarea.value = state.yamlText;
  rawSvgTextarea.value = state.rawSvgText;

  let lastCompiledSvg = '';
  let lastMermaid = '';
  let lastSpecId = initial.id;

  const update = () => {
    const example = getBuiltinExample(state.exampleId);
    const hasZh = Boolean(example?.zhYaml);
    const localeBtnEn = el<HTMLButtonElement>('locale-en');
    const localeBtnZh = el<HTMLButtonElement>('locale-zh');
    localeBtnZh.disabled = !hasZh;
    localeBtnEn.classList.toggle('active', state.locale === 'en');
    localeBtnZh.classList.toggle('active', state.locale === 'zh' && hasZh);

    el('viewport-desktop').classList.toggle('active', state.viewport === 'desktop');
    el('viewport-mobile').classList.toggle('active', state.viewport === 'mobile');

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

      if (example?.zhYaml) {
        const siblingSource = state.locale === 'zh' ? example.yaml : example.zhYaml;
        const siblingParsed = parseHouseSpec(siblingSource);
        if (siblingParsed.spec) {
          const parity = compareSpecs(compiledSpec, siblingParsed.spec);
          parityNote = parity.equal
            ? `Bilingual Parity OK (${parity.summary.layersLeft} layers · ${parity.summary.modulesLeft} modules)`
            : `Parity drift (${parity.diagnostics.length})`;
        }
      }
    }

    lastCompiledSvg = compiledSvg;
    lastMermaid = compiledMermaid;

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

    const activeLint =
      state.inputTab === 'raw-svg' ? rawSvgLint : compiledLint;

    // Status pills & scale ruler
    const statusBar = el('status-strip');
    const rulerBar = el('scale-ruler');

    const semErrors = semanticDiags.filter((d) => d.severity === 'error').length;
    const semWarnings = semanticDiags.filter((d) => d.severity === 'warning').length;

    if (state.previewTab === 'compare') {
      const cleanMobileInfo = compiledLint?.metrics.minEffectiveMobilePx ?? 0;
      const brokenMobileInfo = rawSvgLint.metrics.minEffectiveMobilePx ?? 0;
      statusBar.innerHTML = `
        <span class="pill pill-error">Broken AI SVG: ${rawSvgLint.summary.errors} errors, ${rawSvgLint.summary.warnings} warnings</span>
        <span class="pill pill-ok">Compiled House SVG: ${compiledLint?.summary.errors ?? 0} errors, ${compiledLint?.summary.warnings ?? 0} warnings</span>
        ${parityNote ? `<span class="pill pill-neutral">${escapeHtml(parityNote)}</span>` : ''}
      `;
      rulerBar.textContent = `Compare Mode · Broken min@375px: ${brokenMobileInfo}px vs Compiled (${state.viewport}) min@375px: ${cleanMobileInfo}px`;
    } else if (state.inputTab === 'raw-svg') {
      const pillClass = rawSvgLint.ok ? 'pill-ok' : 'pill-error';
      statusBar.innerHTML = `
        <span class="pill ${pillClass}">Standalone SVG Lint: ${rawSvgLint.summary.errors} error(s), ${rawSvgLint.summary.warnings} warning(s)</span>
        <span class="pill pill-neutral">Canvas ${rawSvgLint.metrics.viewBox ? `${rawSvgLint.metrics.viewBox.width}×${rawSvgLint.metrics.viewBox.height}` : 'unknown'}</span>
      `;
      rulerBar.textContent = `375px Mobile Scale: ${rawSvgLint.metrics.mobileScaleFactor ?? '-'}x · Min font: ${rawSvgLint.metrics.minFontSizePx ?? '-'}px (${rawSvgLint.metrics.minEffectiveMobilePx ?? '-'}px effective)`;
    } else if (compiledLint && compiledSpec) {
      const okAll = compiledLint.ok && semErrors === 0;
      statusBar.innerHTML = `
        <span class="pill ${okAll ? 'pill-ok' : 'pill-error'}">${okAll ? 'PASS' : 'NEEDS FIX'} · ${compiledLint.summary.errors} error(s), ${compiledLint.summary.warnings} warning(s)</span>
        <span class="pill pill-neutral">DSL: ${semErrors} err / ${semWarnings} warn</span>
        ${parityNote ? `<span class="pill pill-neutral">${escapeHtml(parityNote)}</span>` : ''}
      `;
      const vb = compiledLint.metrics.viewBox;
      const scaleText =
        state.viewport === 'mobile'
          ? `Mobile Reflow 375px · 1.00x scale · Min effective font: ${compiledLint.metrics.minEffectiveMobilePx}px`
          : `Desktop Poster ${vb?.width ?? 1080}×${vb?.height ?? 0}px · (Shrinks to ${compiledLint.metrics.minEffectiveMobilePx}px at 375px unless paired with Mobile Reflow)`;
      rulerBar.textContent = scaleText;
    } else {
      statusBar.innerHTML = `<span class="pill pill-error">Spec Parse Error (${semErrors})</span>`;
      rulerBar.textContent = 'Fix YAML/JSON errors to compile SVG';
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

    if (state.previewTab === 'preview') {
      const stage = el('svg-stage');
      if (state.inputTab === 'raw-svg') {
        stage.className = 'svg-stage viewport-desktop';
        const overlay = state.showOverlay
          ? buildOverlaySvg(rawSvgLint.metrics.viewBox, rawSvgLint.diagnostics, state.selectedDiagIndex)
          : '';
        stage.innerHTML = `<div class="svg-layer-wrap">${state.rawSvgText}${overlay}</div>`;
      } else if (compiledSvg) {
        stage.className = `svg-stage viewport-${state.viewport}`;
        const overlay =
          state.showOverlay && compiledLint
            ? buildOverlaySvg(compiledLint.metrics.viewBox, compiledLint.diagnostics, state.selectedDiagIndex)
            : '';
        stage.innerHTML = `<div class="svg-layer-wrap">${compiledSvg}${overlay}</div>`;
      } else {
        stage.className = 'svg-stage';
        stage.innerHTML = `<div class="compile-error-box">${renderDiagnosticList(mappedSemanticDiags, null)}</div>`;
      }
      el('inline-diag-drawer').innerHTML = renderDiagnosticList(
        state.inputTab === 'raw-svg' ? rawSvgLint.diagnostics : compiledLint?.diagnostics ?? mappedSemanticDiags,
        state.selectedDiagIndex,
      );
    } else if (state.previewTab === 'compare') {
      const brokenOverlay = state.showOverlay
        ? buildOverlaySvg(rawSvgLint.metrics.viewBox, rawSvgLint.diagnostics, state.selectedDiagIndex)
        : '';
      el('compare-broken-canvas').innerHTML = `<div class="svg-layer-wrap">${state.rawSvgText}${brokenOverlay}</div>`;
      el('compare-clean-canvas').innerHTML = `<div class="svg-layer-wrap">${compiledSvg}</div>`;
      el('compare-broken-diags').innerHTML = renderDiagnosticList(
        rawSvgLint.diagnostics,
        state.selectedDiagIndex,
      );
    } else if (state.previewTab === 'mermaid') {
      el('mermaid-code').textContent = compiledMermaid || '// Fix spec errors to emit Mermaid source';
    } else if (state.previewTab === 'diagnostics') {
      const targetReport = activeLint ?? { ok: false, summary: { errors: semErrors, warnings: semWarnings, info: 0 }, diagnostics: mappedSemanticDiags };
      el('diag-json').textContent = JSON.stringify(targetReport, null, 2);
      el('diag-full-list').innerHTML = renderDiagnosticList(
        targetReport.diagnostics,
        state.selectedDiagIndex,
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
    update();
  });

  el('locale-zh').addEventListener('click', () => {
    const ex = getBuiltinExample(state.exampleId);
    if (!ex?.zhYaml) return;
    state.locale = 'zh';
    state.yamlText = ex.zhYaml;
    editorTextarea.value = state.yamlText;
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

  el('btn-copy-svg').addEventListener('click', (e) => {
    if (lastCompiledSvg) copyToClipboard(lastCompiledSvg, e.currentTarget as HTMLButtonElement);
  });

  el('btn-download-svg').addEventListener('click', () => {
    if (!lastCompiledSvg) return;
    const suffix = state.viewport === 'mobile' ? '.mobile.svg' : '.svg';
    downloadFile(`${lastSpecId}${suffix}`, lastCompiledSvg, 'image/svg+xml');
  });

  el('btn-copy-mmd').addEventListener('click', (e) => {
    if (lastMermaid) copyToClipboard(lastMermaid, e.currentTarget as HTMLButtonElement);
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
