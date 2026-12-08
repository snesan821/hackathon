import type { Config } from 'tailwindcss'

/**
 * RallyPoint design tokens: the community board.
 * ink = text and shell, board = page ground, paper = cards,
 * signal = the one action color, stock = copier-paper colors, one per category.
 */
const ink = {
  50: '#F5F6F8',
  100: '#ECEEF1',
  200: '#DADEE4',
  300: '#BEC4CD',
  400: '#8E96A3',
  500: '#606875',
  600: '#515966',
  700: '#3C434E',
  800: '#272C34',
  900: '#181C22',
  950: '#0F1216',
}

const signal = {
  50: '#FFF3EB',
  100: '#FFE2CC',
  200: '#FFC49C',
  300: '#FF9F63',
  400: '#FF8236',
  500: '#FF6B1A',
  600: '#C94A00',
  700: '#A33C00',
  800: '#7E2F02',
  900: '#5E2405',
}

const config: Config = {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}'],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '1.25rem',
      screens: { '2xl': '1320px' },
    },
    extend: {
      fontFamily: {
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-body)', 'ui-sans-serif', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      fontSize: {
        'display-xl': ['clamp(3.25rem, 2rem + 5vw, 6.5rem)', { lineHeight: '0.9', letterSpacing: '-0.01em' }],
        'display-lg': ['clamp(2.5rem, 1.8rem + 3vw, 4.25rem)', { lineHeight: '0.92', letterSpacing: '-0.005em' }],
        'display-md': ['clamp(2rem, 1.6rem + 1.6vw, 3rem)', { lineHeight: '0.95' }],
      },
      colors: {
        ink,
        slate: ink,
        signal,
        orange: signal,
        board: '#E9ECF0',
        paper: '#FFFFFF',
        stock: {
          housing: '#F4B63F',
          education: '#B49CF2',
          transit: '#5CC8F5',
          safety: '#F47C6B',
          health: '#F7A3C7',
          jobs: '#F2DD4B',
          environment: '#63CC84',
          rights: '#93A9FF',
          services: '#4FD1C1',
          budget: '#B9DE5A',
          zoning: '#D9B48A',
          other: '#C5CAD3',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
        secondary: { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
        destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--destructive-foreground))' },
        muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
        accent: { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
        popover: { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
        card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 1px)',
        sm: 'calc(var(--radius) - 2px)',
      },
      boxShadow: {
        paper: '0 1px 0 rgba(15, 18, 22, 0.04), 0 1px 2px rgba(15, 18, 22, 0.06), 0 8px 24px -12px rgba(15, 18, 22, 0.18)',
        lift: '0 2px 0 rgba(15, 18, 22, 0.04), 0 12px 32px -12px rgba(15, 18, 22, 0.32)',
        pinned: '0 18px 40px -18px rgba(0, 0, 0, 0.55), 0 2px 6px rgba(0, 0, 0, 0.25)',
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fill: {
          from: { transform: 'scaleX(0)' },
          to: { transform: 'scaleX(1)' },
        },
        tear: {
          '0%': { transform: 'translateY(0) rotate(0deg)' },
          '45%': { transform: 'translateY(-5px) rotate(-3deg)' },
          '100%': { transform: 'translateY(0) rotate(-1.25deg)' },
        },
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
      },
      animation: {
        rise: 'rise 480ms cubic-bezier(0.2, 0.7, 0.2, 1) both',
        fill: 'fill 900ms cubic-bezier(0.25, 0.8, 0.25, 1) both',
        tear: 'tear 420ms cubic-bezier(0.3, 0.7, 0.3, 1) both',
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config

export default config
