import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';

export type ButtonStyle = 'square' | 'rounded' | 'pill';

export interface ThemeColors {
  primary: string;
  primaryHover: string;
  primaryForeground: string;
  accent: string;
  accentForeground: string;
  background: string;
  surface: string;
  foreground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  sale: string;
  success: string;
  danger: string;
}

export interface ThemeFonts {
  heading: string;
  body: string;
}

export interface ThemeConfig {
  id: string;
  name: string;
  colors: ThemeColors;
  buttonStyle: ButtonStyle;
  radius: string;
  fonts: ThemeFonts;
}

/**
 * Single source of truth for the storefront theme fallback.
 * Used when Setting "theme" is missing or unreachable.
 */
export const defaultTheme: ThemeConfig = {
  id: 'storefront-editorial',
  name: 'Editorial Default',
  colors: {
    primary: '#7A1F2B',
    primaryHover: '#5C151F',
    primaryForeground: '#FFFFFF',
    accent: '#C59B5F',
    accentForeground: '#181615',
    background: '#FFFFFF',
    surface: '#FAF7F2',
    foreground: '#1C1917',
    muted: '#F3EEE7',
    mutedForeground: '#68615B',
    border: '#E5DED4',
    sale: '#B81D33',
    success: '#1E7E4E',
    danger: '#C92A2A',
  },
  buttonStyle: 'square',
  radius: '0.25rem',
  fonts: {
    heading: 'Cormorant Garamond',
    body: 'Plus Jakarta Sans',
  },
};

const BUTTON_RADIUS_MAP: Record<ButtonStyle, string> = {
  square: '0px',
  rounded: '0.375rem',
  pill: '9999px',
};

function hexToRgbTriplet(hex: string): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `${r} ${g} ${b}`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `${r} ${g} ${b}`;
  }
  return '0 0 0';
}

const getCachedTheme = unstable_cache(
  async (): Promise<ThemeConfig> => {
    const row = await prisma.setting.findUnique({
      where: { key: 'theme' },
      select: { value: true },
    });

    const raw = row?.value as Partial<ThemeConfig> | null | undefined;
    if (!raw || typeof raw !== 'object') {
      return defaultTheme;
    }

    const buttonStyle: ButtonStyle =
      raw.buttonStyle === 'square' ||
      raw.buttonStyle === 'rounded' ||
      raw.buttonStyle === 'pill'
        ? raw.buttonStyle
        : defaultTheme.buttonStyle;

    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : defaultTheme.id,
      name:
        typeof raw.name === 'string' && raw.name.trim()
          ? raw.name
          : defaultTheme.name,
      buttonStyle,
      radius:
        typeof raw.radius === 'string' && raw.radius.trim()
          ? raw.radius
          : defaultTheme.radius,
      colors: {
        ...defaultTheme.colors,
        ...(raw.colors && typeof raw.colors === 'object' ? raw.colors : {}),
      },
      fonts: {
        ...defaultTheme.fonts,
        ...(raw.fonts && typeof raw.fonts === 'object' ? raw.fonts : {}),
      },
    };
  },
  ['store-theme-setting'],
  { tags: ['settings'], revalidate: 3600 }
);

/**
 * Loads theme configuration from Setting "theme", falling back to defaultTheme.
 */
export async function getTheme(): Promise<ThemeConfig> {
  try {
    return await getCachedTheme();
  } catch (err) {
    console.warn(
      '[theme] Falling back to defaultTheme:',
      err instanceof Error ? err.message : err
    );
    return defaultTheme;
  }
}

export function themeToCssVariables(theme: ThemeConfig): Record<string, string> {
  return {
    '--color-primary': theme.colors.primary,
    '--color-primary-hover': theme.colors.primaryHover,
    '--color-primary-foreground': theme.colors.primaryForeground,
    '--color-accent': theme.colors.accent,
    '--color-accent-foreground': theme.colors.accentForeground,
    '--color-background': theme.colors.background,
    '--color-surface': theme.colors.surface,
    '--color-foreground': theme.colors.foreground,
    '--color-muted': theme.colors.muted,
    '--color-muted-foreground': theme.colors.mutedForeground,
    '--color-border': theme.colors.border,
    '--color-sale': theme.colors.sale,
    '--color-success': theme.colors.success,
    '--color-danger': theme.colors.danger,
    '--rgb-primary': hexToRgbTriplet(theme.colors.primary),
    '--rgb-primary-hover': hexToRgbTriplet(theme.colors.primaryHover),
    '--rgb-primary-foreground': hexToRgbTriplet(theme.colors.primaryForeground),
    '--rgb-accent': hexToRgbTriplet(theme.colors.accent),
    '--rgb-accent-foreground': hexToRgbTriplet(theme.colors.accentForeground),
    '--rgb-background': hexToRgbTriplet(theme.colors.background),
    '--rgb-surface': hexToRgbTriplet(theme.colors.surface),
    '--rgb-foreground': hexToRgbTriplet(theme.colors.foreground),
    '--rgb-muted': hexToRgbTriplet(theme.colors.muted),
    '--rgb-muted-foreground': hexToRgbTriplet(theme.colors.mutedForeground),
    '--rgb-border': hexToRgbTriplet(theme.colors.border),
    '--rgb-sale': hexToRgbTriplet(theme.colors.sale),
    '--rgb-success': hexToRgbTriplet(theme.colors.success),
    '--rgb-danger': hexToRgbTriplet(theme.colors.danger),
    '--radius-base': theme.radius,
    '--radius-button': BUTTON_RADIUS_MAP[theme.buttonStyle],
  };
}
