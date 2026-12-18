import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BIN = path.join(ROOT, 'bin/house-diagram.mjs');

test('CLI supports init, check, compare, mermaid, compile --responsive --lint, and lint --json', () => {
  const work = mkdtempSync(path.join(tmpdir(), 'house-diagram-cli-'));
  try {
    const specOut = path.join(work, 'demo.house.yaml');
    execFileSync(process.execPath, [BIN, 'init', specOut, '--example', 'ai-gateway'], {
      cwd: ROOT,
      encoding: 'utf8',
    });

    const checkOut = execFileSync(process.execPath, [BIN, 'check', specOut, '--strict', '--json'], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    assert.equal(JSON.parse(checkOut).ok, true);

    const compareOut = execFileSync(
      process.execPath,
      [
        BIN,
        'compare',
        path.join(ROOT, 'examples/ai-gateway.zh.house.yaml'),
        path.join(ROOT, 'examples/ai-gateway.house.yaml'),
        '--json',
      ],
      { cwd: ROOT, encoding: 'utf8' },
    );
    assert.equal(JSON.parse(compareOut).equal, true);

    const mmdOut = path.join(work, 'ai-gateway.mmd');
    execFileSync(process.execPath, [BIN, 'mermaid', specOut, '-o', mmdOut], { cwd: ROOT });
    assert.ok(readFileSync(mmdOut, 'utf8').includes('flowchart TB'));

    const svgOut = path.join(work, 'ai-gateway.svg');
    const compileJson = execFileSync(
      process.execPath,
      [BIN, 'compile', specOut, '-o', svgOut, '--responsive', '--lint', '--strict', '--json'],
      { cwd: ROOT, encoding: 'utf8' },
    );
    const compiledMeta = JSON.parse(compileJson);
    assert.equal(compiledMeta.ok, true);
    assert.ok(readFileSync(svgOut, 'utf8').includes('<svg'));
    assert.ok(readFileSync(path.join(work, 'ai-gateway.mobile.svg'), 'utf8').includes('viewBox="0 0 375'));

    // Broken SVG lint returns exit code 1 and structured diagnostics
    const brokenRes = spawnSync(
      process.execPath,
      [BIN, 'lint', path.join(ROOT, 'examples/broken-ai-sample.svg'), '--json'],
      { cwd: ROOT, encoding: 'utf8' },
    );
    assert.equal(brokenRes.status, 1);
    const brokenReport = JSON.parse(brokenRes.stdout);
    assert.equal(brokenReport.ok, false);
    assert.ok(brokenReport.summary.errors >= 5);

    // Repair broken AI SVG into clean YAML + 0-error compiled SVG
    const repairedYamlOut = path.join(work, 'repaired.house.yaml');
    const repairedSvgOut = path.join(work, 'repaired.svg');
    const repairJson = execFileSync(
      process.execPath,
      [
        BIN,
        'repair',
        path.join(ROOT, 'examples/broken-ai-sample.svg'),
        '-o',
        repairedYamlOut,
        '--compile',
        repairedSvgOut,
        '--responsive',
        '--json',
      ],
      { cwd: ROOT, encoding: 'utf8' },
    );
    const repairMeta = JSON.parse(repairJson);
    assert.equal(repairMeta.ok, true);
    assert.equal(repairMeta.beforeErrors, 23);
    assert.equal(repairMeta.afterErrors, 0);
    assert.ok(readFileSync(repairedYamlOut, 'utf8').includes('[ADD TENSION]'));
    assert.ok(readFileSync(repairedSvgOut, 'utf8').includes('<svg'));
    assert.ok(readFileSync(path.join(work, 'repaired.mobile.svg'), 'utf8').includes('viewBox="0 0 375'));

    // Re-lint the compiled repaired SVG directly in strict desktop mode
    const cleanLintOut = execFileSync(
      process.execPath,
      [BIN, 'lint', repairedSvgOut, '--spec', repairedYamlOut, '--viewport', 'desktop', '--strict', '--json'],
      { cwd: ROOT, encoding: 'utf8' },
    );
    assert.equal(JSON.parse(cleanLintOut).ok, true);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});

test('CLI compiles v2.0.0 poster spec at 1440px desktop and 375px mobile with strict lint and compares bilingual pairs', () => {
  const work = mkdtempSync(path.join(tmpdir(), 'house-diagram-poster-cli-'));
  try {
    const zhPoster = path.join(ROOT, 'examples/global-commerce-os.zh.house.yaml');
    const enPoster = path.join(ROOT, 'examples/global-commerce-os.house.yaml');

    const compareOut = execFileSync(process.execPath, [BIN, 'compare', zhPoster, enPoster, '--json'], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    assert.equal(JSON.parse(compareOut).equal, true);

    const svgOut = path.join(work, 'poster.svg');
    const compileJson = execFileSync(
      process.execPath,
      [BIN, 'compile', enPoster, '-o', svgOut, '--responsive', '--lint', '--strict', '--json'],
      { cwd: ROOT, encoding: 'utf8' },
    );
    const meta = JSON.parse(compileJson);
    assert.equal(meta.ok, true);
    assert.ok(readFileSync(svgOut, 'utf8').includes('viewBox="0 0 1440 '));
    assert.ok(readFileSync(path.join(work, 'poster.mobile.svg'), 'utf8').includes('viewBox="0 0 375 '));
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
