import type { Config } from 'tailwindcss';

// The palette follows the ChildDev spec: warm peach ground, warm orange
// primary, and a small set of status colours that always mean the same thing
// (achieved, upcoming, due for review, concern). Domain colours are reused
// across the milestone views so each area of development reads consistently.
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#FFF7F0',
        surface: '#FFFFFF',
        border: '#FED7AA',
        primary: {
          DEFAULT: '#EA580C',
          dark: '#C2410C',
        },
        ink: {
          DEFAULT: '#1F2937',
          soft: '#4B5563',
          faint: '#94A3B8',
        },
        achieved: '#16A34A',
        upcoming: '#94A3B8',
        review: '#D97706',
        concern: '#DC2626',
        domain: {
          gross_motor: '#3B82F6',
          fine_motor: '#0EA5E9',
          language: '#8B5CF6',
          social_emotional: '#F59E0B',
          cognitive: '#14B8A6',
          self_care: '#EC4899',
          vision: '#6366F1',
          hearing: '#10B981',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(234, 88, 12, 0.05), 0 8px 24px rgba(234, 88, 12, 0.06)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
};

export default config;
