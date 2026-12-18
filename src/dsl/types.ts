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

export type DensityMode = 'standard' | 'poster';
export type ModuleTone = 'default' | 'accent' | 'info' | 'warn' | 'ok';

export interface ModuleSpec {
  id: string;
  title: string;
  badge?: string;
  accent?: boolean;
  tone?: ModuleTone;
  items: string[];
  pills?: string[];
  meta?: string;
}

export interface GroupSpec {
  id: string;
  title: string;
  badge?: string;
  tone?: ModuleTone;
  modules: ModuleSpec[];
}

export interface LayerSpec {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  columns?: number;
  flowLabel?: string;
  groups?: GroupSpec[];
  modules: ModuleSpec[];
}

export interface RailSectionSpec {
  title: string;
  items: string[];
}

export interface RailSpec {
  id: string;
  title: string;
  subtitle?: string;
  items: string[];
  sections?: RailSectionSpec[];
}

export interface InvariantPillarSpec {
  title: string;
  detail: string;
}

export interface HouseSpec {
  id: string;
  kicker?: string;
  title: string;
  subtitle?: string;
  locale: 'en' | 'zh-CN';
  theme: ThemeId;
  density?: DensityMode;
  roof: {
    label: string;
    goal: string;
    metrics?: string[];
  };
  leftRail?: RailSpec;
  layers: LayerSpec[];
  rightRail?: RailSpec;
  bottomBar: {
    label: string;
    invariant: string;
    note?: string;
    pillars?: InvariantPillarSpec[];
  };
}

export function getLayerModules(layer: LayerSpec): ModuleSpec[] {
  const grouped = layer.groups ? layer.groups.flatMap((group) => group.modules) : [];
  return [...grouped, ...layer.modules];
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
