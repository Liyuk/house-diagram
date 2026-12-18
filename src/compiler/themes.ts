import type { ThemeId } from '../dsl/types.ts';

export interface HouseToneTokens {
  bg: string;
  stroke: string;
  ink: string;
}

export interface HouseTheme {
  id: ThemeId;
  label: string;
  canvasBg: string;
  layerBg: string;
  groupBg: string;
  groupStroke: string;
  cardBg: string;
  cardAccentBg: string;
  railBg: string;
  roofBg: string;
  roofStroke: string;
  bottomBg: string;
  ink: string;
  muted: string;
  accent: string;
  badgeBg: string;
  badgeInk: string;
  pillBg: string;
  pillStroke: string;
  pillInk: string;
  metaBg: string;
  metaInk: string;
  flowStroke: string;
  border: string;
  divider: string;
  cardStroke: string;
  railStroke: string;
  tones: Record<'info' | 'warn' | 'ok', HouseToneTokens>;
}

export const HOUSE_THEMES: Record<ThemeId, HouseTheme> = {
  'editorial-paper': {
    id: 'editorial-paper',
    label: 'Editorial Paper',
    canvasBg: '#f7f6f2',
    layerBg: '#f0eee7',
    groupBg: '#f8f6f0',
    groupStroke: '#ccc5b7',
    cardBg: '#ffffff',
    cardAccentBg: '#fdf6f3',
    railBg: '#eae7de',
    roofBg: '#fbf0ec',
    roofStroke: '#b8421e',
    bottomBg: '#eae7de',
    ink: '#1f2430',
    muted: '#475569',
    accent: '#a63a19',
    badgeBg: '#e2dfd5',
    badgeInk: '#252c3b',
    pillBg: '#edeae1',
    pillStroke: '#d2ccc0',
    pillInk: '#1f2430',
    metaBg: '#f4f2ec',
    metaInk: '#334155',
    flowStroke: '#9c9484',
    border: '#cfc9bc',
    divider: '#e3dfd5',
    cardStroke: '#cbc5b8',
    railStroke: '#c7c1b4',
    tones: {
      info: { bg: '#eff6ff', stroke: '#2563eb', ink: '#1e3a8a' },
      warn: { bg: '#fffbeb', stroke: '#d97706', ink: '#78350f' },
      ok: { bg: '#ecfdf5', stroke: '#059669', ink: '#064e3b' },
    },
  },
  'blueprint-slate': {
    id: 'blueprint-slate',
    label: 'Blueprint Slate',
    canvasBg: '#f2f6fb',
    layerBg: '#e8eff8',
    groupBg: '#f4f8fe',
    groupStroke: '#bfd0e6',
    cardBg: '#ffffff',
    cardAccentBg: '#f1f6ff',
    railBg: '#e2ebf6',
    roofBg: '#e7efff',
    roofStroke: '#1d4ed8',
    bottomBg: '#e4ecf6',
    ink: '#0f1e36',
    muted: '#384c69',
    accent: '#1d4ed8',
    badgeBg: '#dbeafe',
    badgeInk: '#1e3a8a',
    pillBg: '#e2ecf8',
    pillStroke: '#bdd0e8',
    pillInk: '#0f1e36',
    metaBg: '#edf3fc',
    metaInk: '#273c5c',
    flowStroke: '#7f9bc0',
    border: '#bfd0e4',
    divider: '#dce5f0',
    cardStroke: '#bccde2',
    railStroke: '#b6c8de',
    tones: {
      info: { bg: '#e8f1ff', stroke: '#1d4ed8', ink: '#1e3a8a' },
      warn: { bg: '#fff8e6', stroke: '#b45309', ink: '#78350f' },
      ok: { bg: '#e9fbf3', stroke: '#047857', ink: '#064e3b' },
    },
  },
  'warm-stone': {
    id: 'warm-stone',
    label: 'Warm Stone',
    canvasBg: '#f5f0e9',
    layerBg: '#ece4d9',
    groupBg: '#f8f4ee',
    groupStroke: '#cfc2b0',
    cardBg: '#fcfaf7',
    cardAccentBg: '#faf2e8',
    railBg: '#e6ddd0',
    roofBg: '#f6ebdf',
    roofStroke: '#8a4816',
    bottomBg: '#e8dfd3',
    ink: '#241e18',
    muted: '#52463a',
    accent: '#8a4816',
    badgeBg: '#e7dac8',
    badgeInk: '#3d2511',
    pillBg: '#ece2d5',
    pillStroke: '#cfc0ad',
    pillInk: '#241e18',
    metaBg: '#f5efe7',
    metaInk: '#453a2f',
    flowStroke: '#9c8b76',
    border: '#cfc2b0',
    divider: '#e4dacb',
    cardStroke: '#ccbfad',
    railStroke: '#c7b9a5',
    tones: {
      info: { bg: '#eef5fb', stroke: '#1d5b8c', ink: '#143c5c' },
      warn: { bg: '#fbf1e4', stroke: '#9a4d12', ink: '#5c2b06' },
      ok: { bg: '#ebf7ef', stroke: '#156f49', ink: '#0a462b' },
    },
  },
  'dark-studio': {
    id: 'dark-studio',
    label: 'Dark Studio',
    canvasBg: '#0f141d',
    layerBg: '#161e2b',
    groupBg: '#192232',
    groupStroke: '#384a68',
    cardBg: '#1d2738',
    cardAccentBg: '#1d2d44',
    railBg: '#172130',
    roofBg: '#182a42',
    roofStroke: '#38bdf8',
    bottomBg: '#17202e',
    ink: '#eef2f7',
    muted: '#a4b4ca',
    accent: '#66d1ff',
    badgeBg: '#27354c',
    badgeInk: '#dbeafe',
    pillBg: '#243147',
    pillStroke: '#3e5170',
    pillInk: '#e2ebf8',
    metaBg: '#151e2c',
    metaInk: '#b7c7dc',
    flowStroke: '#64748b',
    border: '#324159',
    divider: '#2c394f',
    cardStroke: '#364660',
    railStroke: '#33425b',
    tones: {
      info: { bg: '#182b44', stroke: '#38bdf8', ink: '#93ddff' },
      warn: { bg: '#2f2518', stroke: '#f59e0b', ink: '#fcd34d' },
      ok: { bg: '#142f26', stroke: '#34d399', ink: '#6ee7b7' },
    },
  },
  'high-contrast': {
    id: 'high-contrast',
    label: 'High Contrast',
    canvasBg: '#ffffff',
    layerBg: '#f3f5f8',
    groupBg: '#fafbfd',
    groupStroke: '#1e293b',
    cardBg: '#ffffff',
    cardAccentBg: '#eff4ff',
    railBg: '#edf1f7',
    roofBg: '#e8efff',
    roofStroke: '#0b4fd6',
    bottomBg: '#edf1f7',
    ink: '#000000',
    muted: '#1e293b',
    accent: '#0b4fd6',
    badgeBg: '#dbeafe',
    badgeInk: '#001e5a',
    pillBg: '#e2e8f0',
    pillStroke: '#334155',
    pillInk: '#000000',
    metaBg: '#f1f5f9',
    metaInk: '#0f172a',
    flowStroke: '#1e293b',
    border: '#1e293b',
    divider: '#cbd5e1',
    cardStroke: '#1e293b',
    railStroke: '#1e293b',
    tones: {
      info: { bg: '#e8f0fe', stroke: '#0b4fd6', ink: '#001e5a' },
      warn: { bg: '#fef3c7', stroke: '#92400e', ink: '#451a03' },
      ok: { bg: '#dcfce7', stroke: '#047857', ink: '#022c22' },
    },
  },
};

export function getTheme(id: ThemeId): HouseTheme {
  return HOUSE_THEMES[id] ?? HOUSE_THEMES['editorial-paper'];
}
