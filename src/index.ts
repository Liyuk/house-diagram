export * from './dsl/types.ts';
export { parseHouseSpec } from './dsl/parser.ts';
export { compareSpecs, validateHouseSemantics } from './dsl/validator.ts';
export {
  classifyCharWidth,
  measureTextWidth,
  wrapTextLines,
  isAmbiguousWidthChar,
  isFullwidthCjkCodePoint,
  stringHasCjk,
} from './compiler/text-metrics.ts';
export { HOUSE_THEMES, getTheme, type HouseTheme } from './compiler/themes.ts';
export {
  computeHouseLayout,
  type CompileMode,
  type CompileOptions,
  type HouseLayout,
} from './compiler/layout.ts';
export { compileHouseToSvg, renderHouseSvgFromLayout } from './compiler/svg-emitter.ts';
export { compileHouseToMermaid } from './compiler/mermaid-emitter.ts';
export * from './linter/types.ts';
export { lintSvg } from './linter/engine.ts';
export {
  extractHouseSpecFromSvg,
  type ExtractHouseSpecOptions,
  type ExtractHouseSpecResult,
  type RepairSummary,
} from './linter/repair.ts';
export { parseSvgDocument } from './linter/svg-parser.ts';
export { contrastRatio, parseCssColor } from './linter/contrast.ts';
export { BUILTIN_EXAMPLES, BROKEN_AI_SVG_SAMPLE, getBuiltinExample } from './examples/catalog.ts';
