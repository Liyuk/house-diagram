import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { BUILTIN_EXAMPLES, compileHouseToSvg, parseHouseSpec } from '../src/index.ts';

const cases = [];

for (const ex of BUILTIN_EXAMPLES) {
  for (const [localeKey, source] of [
    ['en', ex.yaml],
    ['zh-CN', ex.zhYaml],
  ]) {
    const parsed = parseHouseSpec(source);
    if (!parsed.spec) {
      throw new Error(`Failed to parse ${ex.id} (${localeKey}): ${JSON.stringify(parsed.diagnostics)}`);
    }
    const itemsByModule = {};
    for (const layer of parsed.spec.layers) {
      for (const mod of layer.modules) {
        itemsByModule[mod.id] = mod.items;
      }
    }
    for (const mode of ['desktop', 'mobile']) {
      const { svg } = compileHouseToSvg(parsed.spec, { mode });
      cases.push({
        id: ex.id,
        locale: localeKey,
        mode,
        svg,
        itemsByModule,
      });
    }
  }
}

const workDir = mkdtempSync(path.join(tmpdir(), 'house-diagram-bbox-'));
const payloadPath = path.join(workDir, 'cases.json');
writeFileSync(payloadPath, JSON.stringify(cases), 'utf8');

const pyScript = `
import json, sys
from playwright.sync_api import sync_playwright

with open(sys.argv[1], 'r', encoding='utf-8') as f:
    cases = json.load(f)

EVAL_JS = """(c) => {
  document.body.innerHTML = c.svg;
  const svg = document.querySelector('svg');
  const vb = svg.viewBox.baseVal;
  const issues = [];

  const rectBox = (r) => {
    const b = r.getBBox();
    return { x: b.x, y: b.y, width: b.width, height: b.height };
  };

  const allTextEls = Array.from(svg.querySelectorAll('text'));
  const textBoxes = allTextEls.map((el, idx) => {
    const b = el.getBBox();
    const roleGroup = el.closest('[data-house-role]');
    const role = roleGroup ? roleGroup.getAttribute('data-house-role') : 'root';
    return {
      idx,
      role,
      text: el.textContent.trim(),
      lines: Array.from(el.querySelectorAll('tspan')).map(t => t.textContent),
      x: b.x,
      y: b.y,
      width: b.width,
      height: b.height,
      el,
    };
  });

  let minHorizMargin = Infinity;
  let minVertMargin = Infinity;

  // 1. Check every text against viewBox
  for (const tb of textBoxes) {
    if (tb.x < vb.x || tb.x + tb.width > vb.x + vb.width || tb.y < vb.y || tb.y + tb.height > vb.y + vb.height) {
      issues.push({ type: 'VIEWBOX_OVERFLOW', text: tb.text, bbox: { x: tb.x, y: tb.y, w: tb.width, h: tb.height }, vb: { w: vb.width, h: vb.height } });
    }
  }

  // 2. Check every text against its enclosing container rect
  const findContainerRect = (tb) => {
    const el = tb.el;
    const g = el.closest('[data-house-role]');
    if (!g) return null;
    const role = g.getAttribute('data-house-role');
    const rects = Array.from(g.querySelectorAll(':scope > rect')).map(r => ({ r, b: rectBox(r) }));
    if (role === 'header') return null;
    if (role === 'roof') {
      return rects.find(item => item.b.height > 10)?.b ?? null;
    }
    if (role === 'bottom-bar') {
      return rects[0]?.b ?? null;
    }
    if (role === 'left-rail' || role === 'right-rail') {
      // Check if inside a chip rect (index > 0)
      const chips = rects.slice(1);
      for (const chip of chips) {
        if (tb.x >= chip.b.x - 2 && tb.x + tb.width <= chip.b.x + chip.b.width + 8 && tb.y + tb.height / 2 >= chip.b.y - 2 && tb.y + tb.height / 2 <= chip.b.y + chip.b.height + 2) {
          return chip.b;
        }
      }
      return rects[0]?.b ?? null;
    }
    if (role === 'module') {
      const cardRect = rects[0]?.b;
      if (rects.length > 1) {
        const badgeRect = rects[1].b;
        const cx = tb.x + tb.width / 2;
        const cy = tb.y + tb.height / 2;
        if (cx >= badgeRect.x - 4 && cx <= badgeRect.x + badgeRect.width + 4 && cy >= badgeRect.y - 4 && cy <= badgeRect.y + badgeRect.height + 4) {
          return badgeRect;
        }
      }
      return cardRect ?? null;
    }
    if (role === 'layer') {
      const layerRect = rects[0]?.b;
      if (rects.length > 1) {
        const idxRect = rects[1].b;
        const cx = tb.x + tb.width / 2;
        const cy = tb.y + tb.height / 2;
        if (cx >= idxRect.x - 4 && cx <= idxRect.x + idxRect.width + 4 && cy >= idxRect.y - 4 && cy <= idxRect.y + idxRect.height + 4) {
          return idxRect;
        }
      }
      return layerRect ?? null;
    }
    return null;
  };

  for (const tb of textBoxes) {
    const box = findContainerRect(tb);
    if (!box) continue;
    const leftM = tb.x - box.x;
    const rightM = (box.x + box.width) - (tb.x + tb.width);
    const topM = tb.y - box.y;
    const bottomM = (box.y + box.height) - (tb.y + tb.height);
    minHorizMargin = Math.min(minHorizMargin, leftM, rightM);
    minVertMargin = Math.min(minVertMargin, topM, bottomM);
    if (leftM < 0 || rightM < 0 || topM < 0 || bottomM < 0) {
      issues.push({
        type: 'BOX_OVERFLOW',
        role: tb.role,
        text: tb.text,
        margins: { leftM, rightM, topM, bottomM },
      });
    }
  }

  // 3. Sibling text overlap check
  for (let i = 0; i < textBoxes.length; i++) {
    for (let j = i + 1; j < textBoxes.length; j++) {
      const a = textBoxes[i];
      const b = textBoxes[j];
      const ox = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      if (ox > 0.5 && oy > 0.5) {
        issues.push({ type: 'TEXT_OVERLAP', a: a.text, b: b.text, ox, oy });
      }
    }
  }

  // 4. Divider line collision check
  const lineEls = Array.from(svg.querySelectorAll('line'));
  for (const line of lineEls) {
    const x1 = Number(line.getAttribute('x1'));
    const y1 = Number(line.getAttribute('y1'));
    const x2 = Number(line.getAttribute('x2'));
    const y2 = Number(line.getAttribute('y2'));
    const lx1 = Math.min(x1, x2);
    const lx2 = Math.max(x1, x2);
    const ly1 = Math.min(y1, y2);
    const ly2 = Math.max(y1, y2);
    for (const tb of textBoxes) {
      if (tb.x + tb.width > lx1 && tb.x < lx2 && tb.y + tb.height > ly1 && tb.y < ly2) {
        issues.push({ type: 'LINE_COLLISION', text: tb.text, lineY: y1, textY: [tb.y, tb.y + tb.height] });
      }
    }
  }

  // 5. Bottom bar padding check (>= 14px or report exact)
  const bottomBar = svg.querySelector('[data-house-role="bottom-bar"]');
  let bottomPadding = null;
  if (bottomBar) {
    const barRect = rectBox(bottomBar.querySelector(':scope > rect'));
    const barTexts = Array.from(bottomBar.querySelectorAll('text')).map(t => t.getBBox());
    const maxTextBottom = Math.max(...barTexts.map(b => b.y + b.height));
    bottomPadding = (barRect.y + barRect.height) - maxTextBottom;
    if (bottomPadding < 13.5) {
      issues.push({ type: 'BOTTOM_BAR_TIGHT', bottomPadding });
    }
  }

  // 6. Roof clipPath check
  const roof = svg.querySelector('[data-house-role="roof"]');
  if (roof) {
    const rects = roof.querySelectorAll(':scope > rect');
    if (rects.length >= 2) {
      const accent = rects[1];
      const cp = accent.getAttribute('clip-path') || '';
      const m = cp.match(/url\\(#([^)]+)\\)/);
      if (!m || !svg.getElementById(m[1])) {
        issues.push({ type: 'ROOF_CLIP_MISSING', cp });
      }
    }
  }

  // 7. Desktop sibling card alignment & module item phrase integrity
  const layers = Array.from(svg.querySelectorAll('[data-house-role="layer"]'));
  for (const layer of layers) {
    const mods = Array.from(layer.querySelectorAll('[data-house-role="module"]'));
    if (c.mode === 'desktop' && mods.length > 1) {
      const divYs = mods.map(m => Number(m.querySelector('line').getAttribute('y1')));
      const titleYs = mods.map(m => {
        const texts = Array.from(m.querySelectorAll('text'));
        const rects = Array.from(m.querySelectorAll('rect'));
        // Title is first text not inside badge
        const titleEl = rects.length > 1 ? texts[1] : texts[0];
        return Number(titleEl.getAttribute('y'));
      });
      if (Math.max(...divYs) - Math.min(...divYs) > 0.5) {
        issues.push({ type: 'DIVIDER_MISALIGNED', layer: layer.getAttribute('data-layer-id'), divYs });
      }
      if (Math.max(...titleYs) - Math.min(...titleYs) > 0.5) {
        issues.push({ type: 'TITLE_MISALIGNED', layer: layer.getAttribute('data-layer-id'), titleYs });
      }
    }
    for (const mod of mods) {
      const modId = mod.getAttribute('data-module-id');
      const items = c.itemsByModule[modId] || [];
      const texts = Array.from(mod.querySelectorAll('text'));
      const rects = Array.from(mod.querySelectorAll('rect'));
      const itemsEl = texts[rects.length > 1 ? 2 : 1];
      if (itemsEl && items.length > 0) {
        const tspans = Array.from(itemsEl.querySelectorAll('tspan')).map(t => t.textContent);
        const lineTexts = tspans.length > 0 ? tspans : [itemsEl.textContent];
        if (!lineTexts.some(l => l.startsWith('• '))) {
          for (const item of items) {
            if (!lineTexts.some(l => l.includes(item))) {
              issues.push({ type: 'MID_PHRASE_SPLIT', modId, item, lineTexts });
            }
          }
        }
      }
    }
  }

  return {
    id: c.id,
    locale: c.locale,
    mode: c.mode,
    viewBox: { width: vb.width, height: vb.height },
    textCount: textBoxes.length,
    minHorizMargin: Number(minHorizMargin.toFixed(1)),
    minVertMargin: Number(minVertMargin.toFixed(1)),
    bottomPadding: bottomPadding !== null ? Number(bottomPadding.toFixed(1)) : null,
    issues,
  };
}"""

results = []
with sync_playwright() as p:
    exe = '/usr/bin/google-chrome'
    browser = p.chromium.launch(executable_path=exe, headless=True) if __import__('os').path.exists(exe) else p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 900})
    page.set_content('<!doctype html><html><body style="margin:0;padding:0;"></body></html>')
    for c in cases:
        res = page.evaluate(EVAL_JS, c)
        results.append(res)
    browser.close()

print(json.dumps(results, ensure_ascii=False))
`;

const chromeBin = existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : '';
let results;

try {
  const res = spawnSync('python3', ['-c', pyScript, payloadPath], {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
  if (res.status !== 0) {
    throw new Error(`Python Playwright verifier failed (exit ${res.status}):\n${res.stderr || res.stdout}`);
  }
  results = JSON.parse(res.stdout);
} finally {
  rmSync(workDir, { recursive: true, force: true });
}

void chromeBin;

let totalIssues = 0;
console.log(`Verified ${results.length} compiled SVGs via real Chromium getBBox():`);
for (const r of results) {
  const status = r.issues.length === 0 ? 'PASS' : 'FAIL';
  console.log(
    `  [${status}] ${r.id} (${r.locale}, ${r.mode}) ${r.viewBox.width}x${r.viewBox.height} · ${r.textCount} texts · minH=${r.minHorizMargin}px minV=${r.minVertMargin}px bottomPad=${r.bottomPadding}px`,
  );
  if (r.issues.length > 0) {
    totalIssues += r.issues.length;
    console.log('    Issues:', JSON.stringify(r.issues, null, 2));
  }
}

if (totalIssues > 0) {
  console.error(`\nFAILED: ${totalIssues} real DOM getBBox() issue(s) found.`);
  process.exit(1);
}
console.log(`\nALL ${results.length} SVGs PASSED real Chromium getBBox() verification (0 overflows, 0 overlaps, 0 mid-phrase splits).`);
