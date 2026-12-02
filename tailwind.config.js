/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Soft Lavender & Blush Palette matching reference image
        lavender: {
          50: '#FAF8FF',
          100: '#F4EFFE',
          200: '#EAE0FC',
          300: '#D7C3F8',
          400: '#BD9EF3',
          500: '#9E6CEB',
          600: '#8442DE',
          700: '#6C26CA',
          800: '#5619A5',
          900: '#431281',
          950: '#2A0856',
        },
        plum: {
          900: '#260E45',
          850: '#34155B',
          800: '#441D72',
          700: '#592A8E',
          600: '#723DAE',
          500: '#8C52CD',
          400: '#A975E6',
        },
        blush: {
          50: '#FFF5F8',
          100: '#FFE8EF',
          200: '#FFD3E1',
          300: '#FFAFC9',
          400: '#FF7EA7',
          500: '#FF4D82',
          600: '#F43068',
        },
        mint: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          200: '#BBF7D0',
          500: '#22C55E',
          600: '#16A34A',
        },
        cream: {
          50: '#FFFDF9',
          100: '#FEF8EE',
          200: '#FDF0DC',
        },
        brand: {
          primary: '#9333EA',
          primaryHover: '#7E22CE',
          primaryLight: '#C084FC',
          accent: '#EC4899',
          danger: '#FF4D82',
          warning: '#F59E0B',
          success: '#10B981',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        '3xl': '24px',
        '2xl': '18px',
        'xl': '14px',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(147, 51, 234, 0.07), 0 2px 6px -1px rgba(0, 0, 0, 0.02)',
        'soft-hover': '0 8px 30px -4px rgba(147, 51, 234, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.03)',
        'soft-pink': '0 8px 25px -4px rgba(255, 77, 130, 0.35)',
        'sos-ring': '0 0 0 10px rgba(255, 233, 240, 0.9), 0 8px 25px rgba(255, 77, 130, 0.4)',
      },
    },
  },
  plugins: [],
}
