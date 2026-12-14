import type { ThemeId } from '../dsl/types.ts';

export interface HouseTheme {
  id: ThemeId;
  label: string;
  canvasBg: string;
  layerBg: string;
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
  border: string;
  divider: string;
  cardStroke: string;
  railStroke: string;
}

export const HOUSE_THEMES: Record<ThemeId, HouseTheme> = {
  'editorial-paper': {
    id: 'editorial-paper',
    label: 'Editorial Paper',
    canvasBg: '#f7f6f2',
    layerBg: '#f0eee7',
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
    border: '#cfc9bc',
    divider: '#e3dfd5',
    cardStroke: '#cbc5b8',
    railStroke: '#c7c1b4',
  },
  'blueprint-slate': {
    id: 'blueprint-slate',
    label: 'Blueprint Slate',
    canvasBg: '#f2f6fb',
    layerBg: '#e8eff8',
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
    border: '#bfd0e4',
    divider: '#dce5f0',
    cardStroke: '#bccde2',
    railStroke: '#b6c8de',
  },
  'warm-stone': {
    id: 'warm-stone',
    label: 'Warm Stone',
    canvasBg: '#f5f0e9',
    layerBg: '#ece4d9',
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
    border: '#cfc2b0',
    divider: '#e4dacb',
    cardStroke: '#ccbfad',
    railStroke: '#c7b9a5',
  },
  'dark-studio': {
    id: 'dark-studio',
    label: 'Dark Studio',
    canvasBg: '#0f141d',
    layerBg: '#161e2b',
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
    border: '#324159',
    divider: '#2c394f',
    cardStroke: '#364660',
    railStroke: '#33425b',
  },
  'high-contrast': {
    id: 'high-contrast',
    label: 'High Contrast',
    canvasBg: '#ffffff',
    layerBg: '#f3f5f8',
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
    border: '#1e293b',
    divider: '#cbd5e1',
    cardStroke: '#1e293b',
    railStroke: '#1e293b',
  },
};

export function getTheme(id: ThemeId): HouseTheme {
  return HOUSE_THEMES[id] ?? HOUSE_THEMES['editorial-paper'];
}
