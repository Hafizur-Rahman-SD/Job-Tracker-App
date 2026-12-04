/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: {
          light: '#F7F8F7',
          dark: '#090A0B',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#111214',
        },
        border: {
          light: '#E4E7E5',
          dark: '#22252A',
        },
        accent: {
          DEFAULT: '#0D9488',
          hover: '#0F766E',
          soft: '#CCFBF1',
        },
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(15, 23, 42, 0.04)',
        elevated: '0 10px 30px -10px rgba(15, 23, 42, 0.10)',
      },
    },
  },
  plugins: [],
};
