/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        background: '#F7F6F2',
        surface: {
          light: '#FFFFFF',
          DEFAULT: '#FDFDFB',
          dark: '#171916',
          darker: '#111210',
          card: '#FFFFFF',
          border: '#E5E4DE'
        },
        charcoal: {
          DEFAULT: '#20211F',
          light: '#2D2E2B',
          dark: '#141513'
        },
        muted: {
          DEFAULT: '#85857F',
          light: '#B2B2AC',
          dark: '#5C5C57'
        },
        accent: {
          DEFAULT: '#FF6B35',
          hover: '#E8551B',
          light: '#FFF0EB',
          subtle: '#FFE2D6'
        },
        lavender: {
          DEFAULT: '#DCD7F5',
          light: '#EDE9FC',
          dark: '#B5ACEE'
        }
      },
      fontFamily: {
        sans: ['Lora', 'Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        heading: ['EB Garamond', 'serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)',
        'card': '0 2px 8px -2px rgba(0, 0, 0, 0.05), 0 1px 4px -1px rgba(0, 0, 0, 0.03)',
        'modal': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      }
    }
  },
  plugins: []
};
