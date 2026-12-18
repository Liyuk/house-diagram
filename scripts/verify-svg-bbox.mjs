import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILTIN_EXAMPLES, compileHouseToSvg, getLayerModules, parseHouseSpec } from '../src/index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');

if (!existsSync(path.join(DOCS_DIR, 'playground.js'))) {
  throw new Error('Missing docs/playground.js — run `npm run build:demo` before `npm run verify:bbox`.');
}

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
      for (const mod of getLayerModules(layer)) {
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

const sampleSvgForImg = cases[0].svg;
const standardDesktopCase = cases.find((c) => c.id === 'multi-domain-commerce' && c.mode === 'desktop');
const sampleStandardSvgForImg = standardDesktopCase ? standardDesktopCase.svg : cases[0].svg;

// Serve docs/ via ephemeral localhost server for live browser DOM checks
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const fullPath = path.resolve(DOCS_DIR, relPath);
  if (!fullPath.startsWith(DOCS_DIR) || !existsSync(fullPath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(fullPath);
  const mime =
    ext === '.html'
      ? 'text/html; charset=utf-8'
      : ext === '.js'
        ? 'application/javascript; charset=utf-8'
        : ext === '.svg'
          ? 'image/svg+xml'
          : 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': mime });
  res.end(readFileSync(fullPath));
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
const baseUrl = `http://127.0.0.1:${address.port}/`;

const workDir = mkdtempSync(path.join(tmpdir(), 'house-diagram-bbox-'));
const payloadPath = path.join(workDir, 'cases.json');
writeFileSync(payloadPath, JSON.stringify({ cases, sampleSvgForImg, sampleStandardSvgForImg, baseUrl }), 'utf8');

const pyScript = `
import json, os, sys
from playwright.sync_api import sync_playwright

with open(sys.argv[1], 'r', encoding='utf-8') as f:
    payload = json.load(f)

cases = payload['cases']
sample_svg = payload['sampleSvgForImg']
sample_std_svg = payload['sampleStandardSvgForImg']
base_url = payload['baseUrl']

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
  let minRightHeadroom = Infinity;
  let maxBadgeVertDiff = 0;

  // 1. Check every text against viewBox + CJK widow check
  const cjkRe = /[\\u3040-\\u30ff\\u3400-\\u4dbf\\u4e00-\\u9fff\\uac00-\\ud7af]/;
  const punctRe = /^[，。、；：！？）》」】]$/;
  for (const tb of textBoxes) {
    if (tb.x < vb.x || tb.x + tb.width > vb.x + vb.width || tb.y < vb.y || tb.y + tb.height > vb.y + vb.height) {
      issues.push({ type: 'VIEWBOX_OVERFLOW', text: tb.text, bbox: { x: tb.x, y: tb.y, w: tb.width, h: tb.height }, vb: { w: vb.width, h: vb.height } });
    }
    if (tb.lines.length >= 2) {
      const lastLine = tb.lines[tb.lines.length - 1].trim();
      const chars = Array.from(lastLine);
      const isOrphan =
        (chars.length === 1 && cjkRe.test(chars[0])) ||
        (chars.length === 2 && cjkRe.test(chars[0]) && punctRe.test(chars[1]));
      if (isOrphan) {
        issues.push({ type: 'CJK_ORPHAN_LINE', text: tb.text, lastLine });
      }
    }
  }

  // 2. Check every text against its enclosing container rect (supporting all v1 + v2 roles)
  const findContainerRect = (tb) => {
    const el = tb.el;
    const g = el.closest('[data-house-role]');
    if (!g) return null;
    const role = g.getAttribute('data-house-role');
    const rects = Array.from(g.querySelectorAll(':scope > rect')).map(r => ({ r, b: rectBox(r) }));
    if (role === 'header') return null;
    if (role === 'roof') {
      const box = rects.find(item => item.b.height > 10)?.b ?? null;
      return box ? { box, isBadge: false } : null;
    }
    if (role === 'roof-metric' || role === 'layer-badge' || role === 'module-pill' || role === 'flow-connector') {
      return rects[0] ? { box: rects[0].b, isBadge: true } : null;
    }
    if (role === 'module-meta' || role === 'invariant-pillar' || role === 'bottom-bar') {
      return rects[0] ? { box: rects[0].b, isBadge: false } : null;
    }
    if (role === 'rail-section') {
      const chips = rects;
      for (const chip of chips) {
        if (tb.x >= chip.b.x - 2 && tb.x + tb.width <= chip.b.x + chip.b.width + 8 && tb.y + tb.height / 2 >= chip.b.y - 2 && tb.y + tb.height / 2 <= chip.b.y + chip.b.height + 2) {
          return { box: chip.b, isBadge: false };
        }
      }
      const railG = g.closest('[data-house-role="left-rail"], [data-house-role="right-rail"]');
      const railRect = railG ? railG.querySelector(':scope > rect') : null;
      return railRect ? { box: rectBox(railRect), isBadge: false } : null;
    }
    if (role === 'left-rail' || role === 'right-rail') {
      const chips = rects.slice(1);
      for (const chip of chips) {
        if (tb.x >= chip.b.x - 2 && tb.x + tb.width <= chip.b.x + chip.b.width + 8 && tb.y + tb.height / 2 >= chip.b.y - 2 && tb.y + tb.height / 2 <= chip.b.y + chip.b.height + 2) {
          return { box: chip.b, isBadge: false };
        }
      }
      return rects[0] ? { box: rects[0].b, isBadge: false } : null;
    }
    if (role === 'group') {
      const grpRect = rects[0]?.b;
      if (rects.length > 1) {
        const badgeRect = rects[1].b;
        const cx = tb.x + tb.width / 2;
        const cy = tb.y + tb.height / 2;
        if (cx >= badgeRect.x - 4 && cx <= badgeRect.x + badgeRect.width + 4 && cy >= badgeRect.y - 4 && cy <= badgeRect.y + badgeRect.height + 4) {
          return { box: badgeRect, isBadge: true };
        }
      }
      return grpRect ? { box: grpRect, isBadge: false } : null;
    }
    if (role === 'module') {
      const cardRect = rects[0]?.b;
      if (rects.length > 1) {
        const badgeRect = rects[1].b;
        const cx = tb.x + tb.width / 2;
        const cy = tb.y + tb.height / 2;
        if (cx >= badgeRect.x - 4 && cx <= badgeRect.x + badgeRect.width + 4 && cy >= badgeRect.y - 4 && cy <= badgeRect.y + badgeRect.height + 4) {
          return { box: badgeRect, isBadge: true };
        }
      }
      return cardRect ? { box: cardRect, isBadge: false } : null;
    }
    if (role === 'layer') {
      const layerRect = rects[0]?.b;
      if (rects.length > 1) {
        const idxRect = rects[1].b;
        const cx = tb.x + tb.width / 2;
        const cy = tb.y + tb.height / 2;
        if (cx >= idxRect.x - 4 && cx <= idxRect.x + idxRect.width + 4 && cy >= idxRect.y - 4 && cy <= idxRect.y + idxRect.height + 4) {
          return { box: idxRect, isBadge: true };
        }
      }
      return layerRect ? { box: layerRect, isBadge: false } : null;
    }
    return null;
  };

  for (const tb of textBoxes) {
    const found = findContainerRect(tb);
    if (!found) continue;
    const { box, isBadge } = found;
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
    if (isBadge) {
      const vertDiff = Math.abs(topM - bottomM);
      maxBadgeVertDiff = Math.max(maxBadgeVertDiff, vertDiff);
      if (vertDiff > 2.5) {
        issues.push({
          type: 'BADGE_VERTICAL_OFFCENTER',
          role: tb.role,
          text: tb.text,
          topM: Number(topM.toFixed(2)),
          bottomM: Number(bottomM.toFixed(2)),
          diff: Number(vertDiff.toFixed(2)),
        });
      }
    } else {
      minRightHeadroom = Math.min(minRightHeadroom, rightM);
      if (rightM < 5) {
        issues.push({
          type: 'INSUFFICIENT_RIGHT_HEADROOM',
          role: tb.role,
          text: tb.text,
          rightM: Number(rightM.toFixed(2)),
        });
      }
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

  // 4. Divider/flow line collision check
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

  // 5. Bottom bar padding check (>= 14px)
  const bottomBar = svg.querySelector('[data-house-role="bottom-bar"]');
  let bottomPadding = null;
  if (bottomBar) {
    const barRect = rectBox(bottomBar.querySelector(':scope > rect'));
    const barTexts = Array.from(bottomBar.querySelectorAll('text')).map(t => t.getBBox());
    const pillarRects = Array.from(bottomBar.querySelectorAll('[data-house-role="invariant-pillar"] > rect')).map(r => rectBox(r));
    const maxContentBottom = Math.max(
      ...barTexts.map(b => b.y + b.height),
      ...pillarRects.map(b => b.y + b.height),
    );
    bottomPadding = (barRect.y + barRect.height) - maxContentBottom;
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
      const m = cp.match(/url\\\\(#([^)]+)\\\\)/);
      if (!m || !svg.getElementById(m[1])) {
        issues.push({ type: 'ROOF_CLIP_MISSING', cp });
      }
    }
  }

  // 7. Desktop sibling card alignment per (group, row), uniform layer item style, and item phrase integrity
  const layers = Array.from(svg.querySelectorAll('[data-house-role="layer"]'));
  for (const layer of layers) {
    const layerId = layer.getAttribute('data-layer-id');
    const mods = Array.from(layer.querySelectorAll('[data-house-role="module"]'));
    if (c.mode === 'desktop' && mods.length > 1) {
      const byRowGroup = new Map();
      for (const m of mods) {
        const gEl = m.closest('[data-house-role="group"]');
        const gKey = gEl ? gEl.getAttribute('data-group-id') : '__flat__';
        const rKey = m.getAttribute('data-module-row') || '0';
        const key = gKey + '::' + rKey;
        if (!byRowGroup.has(key)) byRowGroup.set(key, []);
        byRowGroup.get(key).push(m);
      }
      for (const [rgKey, rowMods] of byRowGroup.entries()) {
        if (rowMods.length <= 1) continue;
        const divYs = rowMods.map(m => Number(m.querySelector('line').getAttribute('y1')));
        if (Math.max(...divYs) - Math.min(...divYs) > 0.5) {
          issues.push({ type: 'DIVIDER_MISALIGNED', layer: layerId, groupRow: rgKey, divYs });
        }
        const titleGroups = new Map();
        for (const m of rowMods) {
          const titleEl = m.querySelector('[data-module-part="title"]');
          const lineCnt = Math.max(1, titleEl.querySelectorAll('tspan').length);
          const key = String(lineCnt);
          if (!titleGroups.has(key)) titleGroups.set(key, []);
          titleGroups.get(key).push(Number(titleEl.getAttribute('y')));
        }
        for (const [lineCnt, ys] of titleGroups.entries()) {
          if (ys.length > 1 && Math.max(...ys) - Math.min(...ys) > 0.5) {
            issues.push({ type: 'TITLE_MISALIGNED', layer: layerId, groupRow: rgKey, lineCnt, titleYs: ys });
          }
        }
      }
    }

    const layerStyles = new Set();
    for (const mod of mods) {
      const modId = mod.getAttribute('data-module-id');
      const items = c.itemsByModule[modId] || [];
      const itemsEl = mod.querySelector('[data-module-part="items"]');
      if (itemsEl && items.length > 0) {
        const tspans = Array.from(itemsEl.querySelectorAll('tspan')).map(t => t.textContent);
        const lineTexts = tspans.length > 0 ? tspans : [itemsEl.textContent];
        if (lineTexts.some(l => l.startsWith('• '))) {
          layerStyles.add('bullet');
        } else if (lineTexts.some(l => l.includes(' · '))) {
          layerStyles.add('middot');
        } else {
          layerStyles.add('plain');
        }
        if (!lineTexts.some(l => l.startsWith('• '))) {
          for (const item of items) {
            if (!lineTexts.some(l => l.includes(item))) {
              issues.push({ type: 'MID_PHRASE_SPLIT', modId, item, lineTexts });
            }
          }
        }
      }
    }
    if (layerStyles.size > 1 || layerStyles.has('plain')) {
      issues.push({ type: 'MIXED_ITEM_STYLES', layer: layerId, styles: Array.from(layerStyles) });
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
    minRightHeadroom: Number(minRightHeadroom.toFixed(1)),
    maxBadgeVertDiff: Number(maxBadgeVertDiff.toFixed(2)),
    bottomPadding: bottomPadding !== null ? Number(bottomPadding.toFixed(1)) : null,
    issues,
  };
}"""

def verify_playground(p, engine_name):
    if engine_name == 'chromium' and os.path.exists('/usr/bin/google-chrome'):
        browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True)
    else:
        browser = getattr(p, engine_name).launch(headless=True)

    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    console_errors = []
    page_errors = []
    page.on('console', lambda msg: console_errors.append(msg.text) if msg.type == 'error' else None)
    page.on('pageerror', lambda err: page_errors.append(str(err)))

    page.goto(base_url, wait_until='networkidle')
    page.wait_for_selector('#svg-stage svg')

    # 1. Desktop Fit Width check (default flagship 1440px poster)
    desktop_metrics = page.evaluate("""() => {
      const stage = document.getElementById('svg-stage');
      const svg = stage.querySelector('svg');
      const r = svg.getBoundingClientRect();
      const vb = svg.viewBox.baseVal;
      return {
        fitWidthActive: document.getElementById('zoom-fit-width').classList.contains('active'),
        stageClass: stage.className,
        hasXmlProlog: stage.innerHTML.includes('<?xml'),
        width: r.width,
        height: r.height,
        vbW: vb.width,
        vbH: vb.height,
        scaleX: r.width / vb.width,
        scaleY: r.height / vb.height,
      };
    }""")
    assert desktop_metrics['fitWidthActive'], f"{engine_name}: Fit Width not active by default"
    assert not desktop_metrics['hasXmlProlog'], f"{engine_name}: <?xml prolog leaked into inline HTML"
    assert desktop_metrics['vbW'] == 1440, f"{engine_name}: Expected 1440px poster viewBox: {desktop_metrics}"
    assert desktop_metrics['width'] >= 720, f"{engine_name}: Desktop Fit Width SVG width too small: {desktop_metrics}"
    assert abs(desktop_metrics['scaleX'] - desktop_metrics['scaleY']) <= 0.02, f"{engine_name}: Desktop aspect distortion: {desktop_metrics}"

    # 2. <img src="data:image/svg+xml,..."> load check for both 1440px poster & 1080px standard SVGs
    img_metrics = page.evaluate("""(svgText) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ ok: true, complete: img.complete, w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => resolve({ ok: false });
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
    })""", sample_svg)
    assert img_metrics['ok'] and img_metrics['w'] == 1440 and img_metrics['h'] > 1000, f"{engine_name}: 1440px <img> SVG failed: {img_metrics}"

    std_img_metrics = page.evaluate("""(svgText) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ ok: true, complete: img.complete, w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => resolve({ ok: false });
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
    })""", sample_std_svg)
    assert std_img_metrics['ok'] and std_img_metrics['w'] == 1080 and std_img_metrics['h'] > 700, f"{engine_name}: 1080px <img> SVG failed: {std_img_metrics}"

    # 3. Desktop Fit Page check
    page.click('#zoom-fit-page')
    fit_page_metrics = page.evaluate("""() => {
      const r = document.querySelector('#svg-stage svg').getBoundingClientRect();
      return { width: r.width, height: r.height, active: document.getElementById('zoom-fit-page').classList.contains('active') };
    }""")
    assert fit_page_metrics['active'] and fit_page_metrics['width'] >= 300, f"{engine_name}: Fit Page failed: {fit_page_metrics}"

    # 4. Mobile 375px check under BOTH fit-page and fit-width (no toothpick collapse!)
    page.click('#viewport-mobile')
    for zbtn in ('#zoom-fit-page', '#zoom-fit-width'):
        page.click(zbtn)
        mob_metrics = page.evaluate("""() => {
          const bezel = document.querySelector('#svg-stage .phone-bezel');
          const svg = document.querySelector('#svg-stage svg');
          const r = svg.getBoundingClientRect();
          const vb = svg.viewBox.baseVal;
          return {
            hasBezel: Boolean(bezel),
            width: r.width,
            height: r.height,
            vbW: vb.width,
            vbH: vb.height,
            scaleX: r.width / vb.width,
            scaleY: r.height / vb.height,
          };
        }""")
        assert mob_metrics['hasBezel'], f"{engine_name}: Missing .phone-bezel in mobile mode"
        assert mob_metrics['width'] >= 340, f"{engine_name}: Mobile SVG crushed ({zbtn}): {mob_metrics}"
        assert abs(mob_metrics['scaleX'] - mob_metrics['scaleY']) <= 0.02, f"{engine_name}: Mobile aspect distortion ({zbtn}): {mob_metrics}"

    # 5. Compare Mode: overlay alignment, badge anti-collision, and mobile Compare Mode
    page.click('#tab-compare')
    compare_metrics = page.evaluate("""() => {
      const brokenSvg = document.querySelector('#compare-broken-canvas svg:first-child');
      const overlaySvg = document.querySelector('#compare-broken-canvas .lint-overlay-svg');
      const br = brokenSvg.getBoundingClientRect();
      const or = overlaySvg.getBoundingClientRect();
      const badgeRects = Array.from(overlaySvg.querySelectorAll('.lint-overlay-item')).map((g) => {
        const rects = g.querySelectorAll('rect');
        const pill = rects[rects.length - 1];
        return {
          x: Number(pill.getAttribute('x')),
          y: Number(pill.getAttribute('y')),
          w: Number(pill.getAttribute('width')),
          h: Number(pill.getAttribute('height')),
        };
      });
      let badgeOverlaps = 0;
      for (let i = 0; i < badgeRects.length; i++) {
        for (let j = i + 1; j < badgeRects.length; j++) {
          const a = badgeRects[i], b = badgeRects[j];
          if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) {
            badgeOverlaps++;
          }
        }
      }
      const cleanCanvas = document.getElementById('compare-clean-canvas');
      const cleanBezel = cleanCanvas.querySelector('.phone-bezel');
      const cleanSvg = cleanCanvas.querySelector('svg');
      const cr = cleanSvg.getBoundingClientRect();
      const cvb = cleanSvg.viewBox.baseVal;
      return {
        overlayAlignDx: Math.abs(br.width - or.width),
        overlayAlignDy: Math.abs(br.height - or.height),
        badgeCount: badgeRects.length,
        badgeOverlaps,
        cleanHasBezel: Boolean(cleanBezel),
        cleanWidth: cr.width,
        cleanScaleDiff: Math.abs(cr.width / cvb.width - cr.height / cvb.height),
        cleanScrolls: cleanCanvas.scrollHeight > cleanCanvas.clientHeight,
      };
    }""")
    assert compare_metrics['overlayAlignDx'] <= 2 and compare_metrics['overlayAlignDy'] <= 2, f"{engine_name}: Overlay misaligned: {compare_metrics}"
    assert compare_metrics['badgeOverlaps'] == 0, f"{engine_name}: Overlapping overlay badges: {compare_metrics}"
    assert compare_metrics['cleanHasBezel'] and compare_metrics['cleanWidth'] >= 340 and compare_metrics['cleanScaleDiff'] <= 0.02, f"{engine_name}: Compare mobile broken: {compare_metrics}"

    browser.close()
    assert len(console_errors) == 0, f"{engine_name} console errors: {console_errors}"
    assert len(page_errors) == 0, f"{engine_name} page errors: {page_errors}"
    return {
        'engine': engine_name,
        'desktopWidth': round(desktop_metrics['width'], 1),
        'mobileWidth': round(mob_metrics['width'], 1),
        'overlayBadges': compare_metrics['badgeCount'],
        'badgeOverlaps': compare_metrics['badgeOverlaps'],
    }

results = []
browser_results = []
with sync_playwright() as p:
    exe = '/usr/bin/google-chrome'
    browser = p.chromium.launch(executable_path=exe, headless=True) if os.path.exists(exe) else p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 900})
    page.set_content('<!doctype html><html><body style="margin:0;padding:0;"></body></html>')
    for c in cases:
        res = page.evaluate(EVAL_JS, c)
        results.append(res)
    browser.close()

    for eng in ('chromium', 'webkit', 'firefox'):
        browser_results.append(verify_playground(p, eng))

print(json.dumps({'svgResults': results, 'browserResults': browser_results}, ensure_ascii=False))
`;

let output;
try {
  const res = await new Promise((resolve, reject) => {
    const child = spawn('python3', ['-c', pyScript, payloadPath], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', reject);
    child.on('close', (status) => resolve({ status, stdout, stderr }));
  });
  if (res.status !== 0) {
    throw new Error(`Python Playwright verifier failed (exit ${res.status}):\n${res.stderr || res.stdout}`);
  }
  output = JSON.parse(res.stdout);
} finally {
  server.close();
  rmSync(workDir, { recursive: true, force: true });
}

let totalIssues = 0;
console.log(`Verified ${output.svgResults.length} compiled SVGs via real Chromium getBBox():`);
for (const r of output.svgResults) {
  const status = r.issues.length === 0 ? 'PASS' : 'FAIL';
  console.log(
    `  [${status}] ${r.id} (${r.locale}, ${r.mode}) ${r.viewBox.width}x${r.viewBox.height} · ${r.textCount} texts · minH=${r.minHorizMargin}px minRight=${r.minRightHeadroom}px badgeDiff=${r.maxBadgeVertDiff}px bottomPad=${r.bottomPadding}px`,
  );
  if (r.issues.length > 0) {
    totalIssues += r.issues.length;
    console.log('    Issues:', JSON.stringify(r.issues, null, 2));
  }
}

console.log(`\nVerified live Playground DOM across ${output.browserResults.length} browser engines:`);
for (const br of output.browserResults) {
  console.log(
    `  [PASS] ${br.engine}: desktopWidth=${br.desktopWidth}px mobileWidth=${br.mobileWidth}px overlayBadges=${br.overlayBadges} overlaps=${br.badgeOverlaps}`,
  );
}

if (totalIssues > 0) {
  console.error(`\nFAILED: ${totalIssues} real DOM getBBox() issue(s) found.`);
  process.exit(1);
}
console.log(`\nALL ${output.svgResults.length} SVGs and ${output.browserResults.length} browser engines PASSED verification.`);
