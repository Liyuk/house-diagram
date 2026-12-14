import type { HouseSpec, RawRailCheck } from '../dsl/types.ts';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type LintCategory =
  | 'overflow'
  | 'collision'
  | 'hygiene'
  | 'mobile'
  | 'contrast'
  | 'semantic';

export interface LintDiagnostic {
  code: string;
  severity: 'error' | 'warning' | 'info';
  category: LintCategory;
  message: string;
  element?: string;
  line?: number;
  column?: number;
  bounds?: Box;
  relatedBounds?: Box;
  actual?: string | number;
  expected?: string | number;
  repairHint: string;
}

export interface LintOptions {
  viewport?: 'all' | 'desktop' | 'mobile';
  mobileWidth?: number;
  strict?: boolean;
  spec?: HouseSpec;
  rawFlags?: RawRailCheck;
  paritySpec?: HouseSpec;
}

export interface LintReport {
  ok: boolean;
  summary: {
    errors: number;
    warnings: number;
    info: number;
  };
  metrics: {
    viewBox: Box | null;
    rectCount: number;
    textElementCount: number;
    textLineCount: number;
    mobileScaleFactor: number | null;
    minFontSizePx: number | null;
    minEffectiveMobilePx: number | null;
  };
  diagnostics: LintDiagnostic[];
}
