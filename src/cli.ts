import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { compileHouseToMermaid } from './compiler/mermaid-emitter.ts';
import { compileHouseToSvg } from './compiler/svg-emitter.ts';
import { parseHouseSpec } from './dsl/parser.ts';
import { VALID_THEMES, type HouseSpec, type SemanticDiagnostic, type ThemeId } from './dsl/types.ts';
import { compareSpecs, validateHouseSemantics } from './dsl/validator.ts';
import { BUILTIN_EXAMPLES, getBuiltinExample } from './examples/catalog.ts';
import { lintSvg } from './linter/engine.ts';
import { extractHouseSpecFromSvg } from './linter/repair.ts';
import type { LintReport } from './linter/types.ts';

function printHelp(): void {
  console.log(`house-diagram — Goal-driven capability house compiler & standalone visual SVG linter

Usage:
  house-diagram compile <spec.yaml|json> [options]
  house-diagram lint <file.svg> [options]
  house-diagram repair <broken.svg> [-o starter.house.yaml] [--compile <clean.svg>] [--json]
  house-diagram mermaid <spec.yaml|json> [-o out.mmd]
  house-diagram check <spec.yaml|json> [--strict] [--parity <sibling.yaml>] [--json]
  house-diagram compare <zh.house.yaml> <en.house.yaml> [--json]
  house-diagram init [out.house.yaml] [--example <id>]

Compile options:
  -o, --out <file>         Write compiled SVG to file (default: stdout)
  --mobile                 Compile 375px vertical mobile reflow layout
  --responsive             Write both desktop .svg and .mobile.svg when -o is given
  --theme <name>           Override theme (${VALID_THEMES.join(' | ')})
  --width <px>             Desktop canvas width (default: 1080 standard, 1440 poster)
  --mermaid <file>         Also write canonical Mermaid flowchart TB output
  --parity <sibling.yaml>  Assert bilingual structural parity with sibling spec
  --lint                   Run visual SVG linter after compilation
  --strict                 Promote semantic warnings to errors
  --json                   Emit structured JSON result

Lint options:
  --spec <spec.yaml|json>  Enable House Semantic Gate + spec-vs-SVG drift check
  --parity <sibling.yaml>  Enable bilingual zh/en parity check (requires --spec)
  --viewport <mode>        all (default, includes 375px check) | desktop | mobile
  --mobile-width <px>      Target mobile viewport width (default: 375)
  --strict                 Fail (exit 1) on warnings as well as errors
  --json                   Emit machine-readable JSON diagnostics

Repair options:
  -o, --out <file>         Write extracted starter .house.yaml (default: stdout)
  --compile <clean.svg>    Compile the extracted spec into a clean 0-error House SVG
  --mobile                 When paired with --compile, render 375px mobile reflow SVG
  --responsive             When paired with --compile, also write .mobile.svg
  --theme <name>           Override theme (${VALID_THEMES.join(' | ')})
  --json                   Emit structured JSON result with repairSummary & lint counts

Built-in examples for init:
  ${BUILTIN_EXAMPLES.map((ex) => `${ex.id} (${ex.label})`).join('\n  ')}`);
}

interface ParsedArgs {
  command: string;
  positionals: string[];
  flags: Record<string, string | boolean>;
}

function parseArgs(argv: string[]): ParsedArgs {
  const [command = 'help', ...rest] = argv;
  const positionals: string[] = [];
  const flags: Record<string, string | boolean> = {};

  const valueFlags = new Set([
    '-o',
    '--out',
    '--compile',
    '--theme',
    '--width',
    '--mermaid',
    '--parity',
    '--spec',
    '--viewport',
    '--mobile-width',
    '--example',
  ]);

  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i]!;
    if (arg === '-h' || arg === '--help') {
      flags.help = true;
      continue;
    }
    if (valueFlags.has(arg)) {
      const next = rest[i + 1];
      if (!next || next.startsWith('-')) {
        throw new Error(`Missing value for flag ${arg}`);
      }
      const key = arg === '-o' ? 'out' : arg.replace(/^--/, '');
      flags[key] = next;
      i += 1;
      continue;
    }
    if (arg.startsWith('--')) {
      const eqIdx = arg.indexOf('=');
      if (eqIdx > 0) {
        flags[arg.slice(2, eqIdx)] = arg.slice(eqIdx + 1);
      } else {
        flags[arg.slice(2)] = true;
      }
      continue;
    }
    positionals.push(arg);
  }

  return { command, positionals, flags };
}

function loadSpecFile(filePath: string, strict: boolean): {
  spec: HouseSpec;
  diagnostics: SemanticDiagnostic[];
  rawFlags: ReturnType<typeof parseHouseSpec>['rawFlags'];
} {
  const source = readFileSync(filePath, 'utf8');
  const parsed = parseHouseSpec(source);
  const allDiags = [...parsed.diagnostics];
  if (parsed.spec) {
    allDiags.push(...validateHouseSemantics(parsed.spec, parsed.rawFlags, { strict }));
  }
  if (!parsed.spec) {
    throw new Error(allDiags.map((d) => `[${d.code}] ${d.message}`).join('\n'));
  }
  return { spec: parsed.spec, diagnostics: allDiags, rawFlags: parsed.rawFlags };
}

function formatSemanticDiagnostics(diags: SemanticDiagnostic[]): string {
  return diags
    .map((d) => {
      const tag = d.severity.toUpperCase();
      return `${tag} [${d.code}] (${d.path}): ${d.message}\n  -> Fix: ${d.repairHint}`;
    })
    .join('\n');
}

function formatLintReportText(report: LintReport, targetLabel: string): string {
  const lines: string[] = [];
  const status = report.ok ? 'PASS' : 'FAIL';
  lines.push(
    `${status} ${targetLabel} — ${report.summary.errors} error(s), ${report.summary.warnings} warning(s)`,
  );
  if (report.metrics.viewBox) {
    lines.push(
      `  Canvas: ${report.metrics.viewBox.width}x${report.metrics.viewBox.height} | Scale@375px: ${report.metrics.mobileScaleFactor ?? '-'}x | Min font: ${report.metrics.minFontSizePx ?? '-'}px (${report.metrics.minEffectiveMobilePx ?? '-'}px mobile)`,
    );
  }
  for (const d of report.diagnostics) {
    const loc = d.line ? `line ${d.line}` : d.element ?? '';
    lines.push(`  ${d.severity.toUpperCase()} [${d.code}] (${d.category}${loc ? `, ${loc}` : ''}): ${d.message}`);
    lines.push(`    -> Fix: ${d.repairHint}`);
  }
  return lines.join('\n');
}

function ensureParentDir(filePath: string): void {
  mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true });
}

export function runCli(argv: string[]): number {
  let parsedArgs: ParsedArgs;
  try {
    parsedArgs = parseArgs(argv);
  } catch (error) {
    console.error(`Argument error: ${(error as Error).message}`);
    return 2;
  }

  const { command, positionals, flags } = parsedArgs;
  if (flags.help || command === 'help' || command === '--help' || command === '-h') {
    printHelp();
    return 0;
  }

  const strict = flags.strict === true;
  const asJson = flags.json === true;

  if (command === 'init') {
    const exampleId = typeof flags.example === 'string' ? flags.example : 'multi-domain-commerce';
    const example = getBuiltinExample(exampleId);
    if (!example) {
      console.error(`Unknown example "${exampleId}". Available: ${BUILTIN_EXAMPLES.map((e) => e.id).join(', ')}`);
      return 2;
    }
    const outPath = positionals[0] ?? `${example.id}.house.yaml`;
    ensureParentDir(outPath);
    writeFileSync(outPath, example.yaml, 'utf8');
    console.log(`Wrote starter house spec (${example.id}) to ${outPath}`);
    return 0;
  }

  if (command === 'check') {
    const target = positionals[0];
    if (!target) {
      console.error('Usage: house-diagram check <spec.yaml|json>');
      return 2;
    }
    try {
      const { spec, diagnostics } = loadSpecFile(target, strict);
      if (typeof flags.parity === 'string') {
        const sibling = loadSpecFile(flags.parity, strict);
        const parity = compareSpecs(spec, sibling.spec);
        diagnostics.push(...parity.diagnostics);
      }
      const errors = diagnostics.filter((d) => d.severity === 'error').length;
      const warnings = diagnostics.filter((d) => d.severity === 'warning').length;
      const ok = strict ? errors === 0 && warnings === 0 : errors === 0;
      if (asJson) {
        console.log(JSON.stringify({ ok, summary: { errors, warnings }, diagnostics }, null, 2));
      } else {
        console.log(`${ok ? 'PASS' : 'FAIL'} ${target} (${errors} error(s), ${warnings} warning(s))`);
        if (diagnostics.length > 0) console.log(formatSemanticDiagnostics(diagnostics));
      }
      return ok ? 0 : 1;
    } catch (error) {
      console.error((error as Error).message);
      return 1;
    }
  }

  if (command === 'compare') {
    const [leftPath, rightPath] = positionals;
    if (!leftPath || !rightPath) {
      console.error('Usage: house-diagram compare <zh.house.yaml> <en.house.yaml>');
      return 2;
    }
    try {
      const left = loadSpecFile(leftPath, strict);
      const right = loadSpecFile(rightPath, strict);
      const parity = compareSpecs(left.spec, right.spec);
      const errors = parity.diagnostics.filter((d) => d.severity === 'error').length;
      const warnings = parity.diagnostics.filter((d) => d.severity === 'warning').length;
      const ok = strict ? errors === 0 && warnings === 0 : errors === 0;

      if (asJson) {
        console.log(JSON.stringify({ ok, ...parity }, null, 2));
      } else {
        console.log(
          `${ok ? 'PARITY OK' : 'PARITY MISMATCH'} (${leftPath} <-> ${rightPath}) — layers: ${parity.summary.layersLeft}/${parity.summary.layersRight}, modules: ${parity.summary.modulesLeft}/${parity.summary.modulesRight}`,
        );
        if (parity.diagnostics.length > 0) {
          console.log(formatSemanticDiagnostics(parity.diagnostics));
        }
      }
      return ok ? 0 : 1;
    } catch (error) {
      console.error((error as Error).message);
      return 1;
    }
  }

  if (command === 'mermaid') {
    const target = positionals[0];
    if (!target) {
      console.error('Usage: house-diagram mermaid <spec.yaml|json> [-o out.mmd]');
      return 2;
    }
    try {
      const { spec } = loadSpecFile(target, strict);
      const mmd = compileHouseToMermaid(spec);
      if (typeof flags.out === 'string') {
        ensureParentDir(flags.out);
        writeFileSync(flags.out, mmd, 'utf8');
        console.log(`Wrote Mermaid source to ${flags.out}`);
      } else {
        process.stdout.write(mmd);
      }
      return 0;
    } catch (error) {
      console.error((error as Error).message);
      return 1;
    }
  }

  if (command === 'compile') {
    const target = positionals[0];
    if (!target) {
      console.error('Usage: house-diagram compile <spec.yaml|json> [-o out.svg]');
      return 2;
    }
    try {
      const { spec, diagnostics, rawFlags } = loadSpecFile(target, strict);
      if (typeof flags.theme === 'string') {
        if (!(VALID_THEMES as readonly string[]).includes(flags.theme)) {
          console.error(`Invalid theme "${flags.theme}". Expected: ${VALID_THEMES.join(', ')}`);
          return 2;
        }
        spec.theme = flags.theme as ThemeId;
      }

      if (typeof flags.parity === 'string') {
        const sibling = loadSpecFile(flags.parity, strict);
        const parity = compareSpecs(spec, sibling.spec);
        diagnostics.push(...parity.diagnostics);
      }

      const errors = diagnostics.filter((d) => d.severity === 'error');
      const warnings = diagnostics.filter((d) => d.severity === 'warning');
      if (errors.length > 0 || (strict && warnings.length > 0)) {
        if (asJson) {
          console.log(JSON.stringify({ ok: false, diagnostics }, null, 2));
        } else {
          console.error(formatSemanticDiagnostics(diagnostics));
        }
        return 1;
      }

      const mode = flags.mobile === true ? 'mobile' : 'desktop';
      const width = typeof flags.width === 'string' ? Number(flags.width) : undefined;
      const compiled = compileHouseToSvg(spec, {
        mode,
        ...(width && Number.isFinite(width) ? { width } : {}),
      });

      let mobileSvg: string | undefined;
      if (flags.responsive === true) {
        mobileSvg = compileHouseToSvg(spec, { mode: 'mobile' }).svg;
      }

      if (typeof flags.mermaid === 'string') {
        ensureParentDir(flags.mermaid);
        writeFileSync(flags.mermaid, compileHouseToMermaid(spec), 'utf8');
      }

      let lintReport: LintReport | undefined;
      if (flags.lint === true) {
        lintReport = lintSvg(compiled.svg, {
          viewport: mode === 'mobile' ? 'mobile' : 'desktop',
          strict,
          spec,
          rawFlags,
        });
      }

      if (typeof flags.out === 'string') {
        ensureParentDir(flags.out);
        writeFileSync(flags.out, compiled.svg, 'utf8');
        if (mobileSvg) {
          const mobileOut = flags.out.replace(/\.svg$/i, '') + '.mobile.svg';
          writeFileSync(mobileOut, mobileSvg, 'utf8');
        }
        if (asJson) {
          console.log(
            JSON.stringify(
              {
                ok: lintReport ? lintReport.ok : true,
                out: flags.out,
                ...(mobileSvg ? { mobileOut: flags.out.replace(/\.svg$/i, '') + '.mobile.svg' } : {}),
                width: compiled.layout.width,
                height: compiled.layout.height,
                warnings,
                ...(lintReport ? { lint: lintReport } : {}),
              },
              null,
              2,
            ),
          );
        } else {
          console.error(
            `Compiled ${spec.id} (${mode} ${compiled.layout.width}x${compiled.layout.height}) -> ${flags.out}`,
          );
          if (warnings.length > 0) console.error(formatSemanticDiagnostics(warnings));
          if (lintReport) console.error(formatLintReportText(lintReport, flags.out));
        }
      } else if (asJson) {
        console.log(
          JSON.stringify(
            {
              ok: lintReport ? lintReport.ok : true,
              svg: compiled.svg,
              ...(mobileSvg ? { mobileSvg } : {}),
              warnings,
              ...(lintReport ? { lint: lintReport } : {}),
            },
            null,
            2,
          ),
        );
      } else {
        if (warnings.length > 0) console.error(formatSemanticDiagnostics(warnings));
        process.stdout.write(compiled.svg);
      }

      return lintReport && !lintReport.ok ? 1 : 0;
    } catch (error) {
      console.error((error as Error).message);
      return 1;
    }
  }

  if (command === 'lint') {
    const target = positionals[0];
    if (!target) {
      console.error('Usage: house-diagram lint <file.svg> [--spec <spec.yaml>] [--json]');
      return 2;
    }
    try {
      const svgSource = readFileSync(target, 'utf8');
      let specData: ReturnType<typeof loadSpecFile> | undefined;
      let paritySpec: HouseSpec | undefined;

      if (typeof flags.spec === 'string') {
        specData = loadSpecFile(flags.spec, strict);
      }
      if (typeof flags.parity === 'string') {
        paritySpec = loadSpecFile(flags.parity, strict).spec;
      }

      const viewport =
        flags.viewport === 'desktop' || flags.viewport === 'mobile' || flags.viewport === 'all'
          ? flags.viewport
          : 'all';
      const mobileWidth =
        typeof flags['mobile-width'] === 'string' && Number.isFinite(Number(flags['mobile-width']))
          ? Number(flags['mobile-width'])
          : 375;

      const report = lintSvg(svgSource, {
        viewport,
        mobileWidth,
        strict,
        ...(specData ? { spec: specData.spec, rawFlags: specData.rawFlags } : {}),
        ...(paritySpec ? { paritySpec } : {}),
      });

      if (asJson) {
        console.log(JSON.stringify(report, null, 2));
      } else {
        console.log(formatLintReportText(report, target));
      }
      return report.ok ? 0 : 1;
    } catch (error) {
      console.error((error as Error).message);
      return 1;
    }
  }

  if (command === 'repair') {
    const target = positionals[0];
    if (!target) {
      console.error('Usage: house-diagram repair <broken.svg> [-o starter.house.yaml] [--compile <clean.svg>] [--json]');
      return 2;
    }
    try {
      let themeOverride: ThemeId | undefined;
      if (typeof flags.theme === 'string') {
        if (!(VALID_THEMES as readonly string[]).includes(flags.theme)) {
          console.error(`Invalid theme "${flags.theme}". Expected: ${VALID_THEMES.join(', ')}`);
          return 2;
        }
        themeOverride = flags.theme as ThemeId;
      }

      const svgSource = readFileSync(target, 'utf8');
      const extracted = extractHouseSpecFromSvg(
        svgSource,
        themeOverride ? { theme: themeOverride } : {},
      );

      const mode = flags.mobile === true ? 'mobile' : 'desktop';
      const width = typeof flags.width === 'string' ? Number(flags.width) : undefined;
      const compiled = compileHouseToSvg(extracted.spec, {
        mode,
        ...(width && Number.isFinite(width) ? { width } : {}),
      });
      const afterLint = lintSvg(compiled.svg, {
        viewport: mode === 'mobile' ? 'mobile' : 'desktop',
        strict: true,
        spec: extracted.spec,
      });

      let mobileOut: string | undefined;
      if (typeof flags.compile === 'string') {
        ensureParentDir(flags.compile);
        writeFileSync(flags.compile, compiled.svg, 'utf8');
        if (flags.responsive === true) {
          const mobileSvg = compileHouseToSvg(extracted.spec, { mode: 'mobile' }).svg;
          mobileOut = flags.compile.replace(/\.svg$/i, '') + '.mobile.svg';
          writeFileSync(mobileOut, mobileSvg, 'utf8');
        }
      }

      if (typeof flags.out === 'string') {
        ensureParentDir(flags.out);
        writeFileSync(flags.out, extracted.yaml, 'utf8');
      }

      if (asJson) {
        console.log(
          JSON.stringify(
            {
              ok: afterLint.ok,
              ...(typeof flags.out === 'string' ? { out: flags.out } : {}),
              ...(typeof flags.compile === 'string' ? { compileOut: flags.compile } : {}),
              ...(mobileOut ? { mobileOut } : {}),
              spec: extracted.spec,
              yaml: extracted.yaml,
              repairSummary: extracted.repairSummary,
              beforeErrors: extracted.repairSummary.beforeErrors,
              beforeWarnings: extracted.repairSummary.beforeWarnings,
              afterErrors: afterLint.summary.errors,
              afterWarnings: afterLint.summary.warnings,
            },
            null,
            2,
          ),
        );
      } else {
        const summaryLines = [
          `REPAIRED ${target} — ${extracted.repairSummary.beforeErrors} error(s) -> ${afterLint.summary.errors} error(s), ${extracted.repairSummary.beforeWarnings} warning(s) -> ${afterLint.summary.warnings} warning(s)`,
          `  Rescued (${extracted.repairSummary.rescued.length}): ${extracted.repairSummary.rescued.join(' | ')}`,
          `  Flagged (${extracted.repairSummary.flagged.length}): ${extracted.repairSummary.flagged.join(' | ') || 'none'}`,
          ...(typeof flags.out === 'string' ? [`  Wrote starter spec -> ${flags.out}`] : []),
          ...(typeof flags.compile === 'string' ? [`  Compiled clean SVG -> ${flags.compile}`] : []),
          ...(mobileOut ? [`  Compiled mobile SVG -> ${mobileOut}`] : []),
        ];
        if (typeof flags.out === 'string') {
          console.log(summaryLines.join('\n'));
        } else {
          console.error(summaryLines.join('\n'));
          process.stdout.write(extracted.yaml);
        }
      }
      return afterLint.ok ? 0 : 1;
    } catch (error) {
      console.error((error as Error).message);
      return 1;
    }
  }

  console.error(`Unknown command "${command}". Run \`house-diagram --help\` for usage.`);
  return 2;
}
