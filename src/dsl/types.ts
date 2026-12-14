export type ThemeId =
  | 'editorial-paper'
  | 'blueprint-slate'
  | 'warm-stone'
  | 'dark-studio'
  | 'high-contrast';

export const VALID_THEMES: readonly ThemeId[] = [
  'editorial-paper',
  'blueprint-slate',
  'warm-stone',
  'dark-studio',
  'high-contrast',
] as const;

export type DiagnosticSeverity = 'error' | 'warning' | 'info';

export interface SemanticDiagnostic {
  code: string;
  severity: DiagnosticSeverity;
  path: string;
  message: string;
  actual?: string | number;
  expected?: string | number;
  repairHint: string;
}

export interface ModuleSpec {
  id: string;
  title: string;
  badge?: string;
  accent?: boolean;
  items: string[];
}

export interface LayerSpec {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  modules: ModuleSpec[];
}

export interface RailSpec {
  id: string;
  title: string;
  subtitle?: string;
  items: string[];
}

export interface HouseSpec {
  id: string;
  kicker?: string;
  title: string;
  subtitle?: string;
  locale: 'en' | 'zh-CN';
  theme: ThemeId;
  roof: {
    label: string;
    goal: string;
  };
  leftRail?: RailSpec;
  layers: LayerSpec[];
  rightRail?: RailSpec;
  bottomBar: {
    label: string;
    invariant: string;
    note?: string;
  };
}

export interface RawRailCheck {
  leftRailProvided: boolean;
  leftRailEmpty: boolean;
  rightRailProvided: boolean;
  rightRailEmpty: boolean;
}

export interface ParseHouseResult {
  spec: HouseSpec | null;
  rawFlags: RawRailCheck;
  diagnostics: SemanticDiagnostic[];
}

export interface ValidationOptions {
  strict?: boolean;
}

export interface BilingualCompareResult {
  equal: boolean;
  diagnostics: SemanticDiagnostic[];
  summary: {
    layersLeft: number;
    layersRight: number;
    modulesLeft: number;
    modulesRight: number;
    railsMatch: boolean;
  };
}
