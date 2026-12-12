import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'rgb(var(--rgb-primary) / <alpha-value>)',
          hover: 'rgb(var(--rgb-primary-hover) / <alpha-value>)',
          foreground: 'rgb(var(--rgb-primary-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--rgb-accent) / <alpha-value>)',
          foreground: 'rgb(var(--rgb-accent-foreground) / <alpha-value>)',
        },
        background: 'rgb(var(--rgb-background) / <alpha-value>)',
        surface: 'rgb(var(--rgb-surface) / <alpha-value>)',
        foreground: 'rgb(var(--rgb-foreground) / <alpha-value>)',
        muted: {
          DEFAULT: 'rgb(var(--rgb-muted) / <alpha-value>)',
          foreground: 'rgb(var(--rgb-muted-foreground) / <alpha-value>)',
        },
        border: 'rgb(var(--rgb-border) / <alpha-value>)',
        sale: 'rgb(var(--rgb-sale) / <alpha-value>)',
        success: 'rgb(var(--rgb-success) / <alpha-value>)',
        danger: 'rgb(var(--rgb-danger) / <alpha-value>)',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'Georgia', 'serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        theme: 'var(--radius-base)',
        btn: 'var(--radius-button)',
      },
      boxShadow: {
        editorial: '0 10px 34px rgba(28, 25, 23, 0.08)',
        card: '0 2px 12px rgba(28, 25, 23, 0.05)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'cart-bump': {
          '0%, 100%': { transform: 'scale(1)' },
          '35%': { transform: 'scale(1.25)' },
          '70%': { transform: 'scale(0.92)' },
        },
        'heart-pop': {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.35)' },
          '75%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite linear',
        'cart-bump': 'cart-bump 0.35s ease-out',
        'heart-pop': 'heart-pop 0.35s ease-out',
      },
    },
  },
  plugins: [],
};

export default config;
