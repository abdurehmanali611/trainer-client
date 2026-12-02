/**
 * FitPilot theme — near-black base, vivid green/lime brand, colourful accents.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0B1220',
    background: '#F3F7FB',
    backgroundElement: '#E4EEF5',
    backgroundSelected: '#CBE8F0',
    textSecondary: '#5B6B7C',
    primary: '#16A34A',
    accent: '#65A30D',
  },
  dark: {
    text: '#F0FDFA',
    background: '#070B14',
    backgroundElement: '#101826',
    backgroundSelected: '#16222F',
    textSecondary: '#94A3B8',
    primary: '#34D860',
    accent: '#A3E635',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

/**
 * FitPilot design tokens (hex, for SVG / inline styles). The CSS twins live in
 * global.css so NativeWind classes and these values stay in step.
 * The app runs dark; `light` mirrors the CSS light block.
 */
export const Palette = {
  dark: {
    background: '#070B14',
    surface: '#0B1220',
    elevated: '#111A2B',
    border: '#1B2433',
    text: '#ECF4EF',
    textMuted: '#94A3B8', // 7.0:1 on surface
    primary: '#3ADD6C', // brand green
    accent: '#A3E635', // supporting lime
    accent2: '#A78BFA', // violet, used for progress / insight
    success: '#34D399',
    warning: '#FBBF24',
    danger: '#FB7185',
    info: '#38BDF8',
    neutral: ['#070B14', '#1B2433', '#64748B', '#94A3B8', '#ECF4EF'],
  },
  light: {
    background: '#F4F9F6',
    surface: '#FFFFFF',
    elevated: '#FFFFFF',
    border: '#DCE6E0',
    text: '#0B1220',
    textMuted: '#4B5B6B', // 6.9:1 on white
    primary: '#15803D',
    accent: '#4D7C0F',
    accent2: '#6D3FD0',
    success: '#14774A',
    warning: '#9A5B0B',
    danger: '#C0243F',
    info: '#0B6FA8',
    neutral: ['#F1F5F9', '#DDE5EC', '#8493A3', '#4B5B6B', '#0B1220'],
  },
} as const;

/** Type scale (px) — heading / title / body / caption / micro. */
export const Type = { display: 30, title: 22, heading: 18, body: 15, caption: 12, micro: 10.5 } as const;
export const Radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 } as const;
