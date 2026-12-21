/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FAF9F5',
        forest: {
          50: '#F2F5F0',
          100: '#EAF0EA',
          200: '#D4DFD4',
          300: '#B5C8B7',
          400: '#8FA593',
          500: '#4F775C',
          600: '#2A5C40',
          700: '#1B5237',
          800: '#13462E',
          900: '#0F3623',
          950: '#0A2518',
        },
        carbon: {
          700: '#1E2D24',
          800: '#15221B',
          850: '#111C16',
          900: '#0D1712',
          950: '#08100C',
        },
        emerald: {
          50: '#F2F5F0',
          100: '#EAF0EA',
          200: '#D4DFD4',
          300: '#9CC0A7',
          400: '#4EA075',
          500: '#237A50',
          600: '#13462E',
          700: '#0F3825',
          800: '#0C2D1E',
          900: '#092216',
          950: '#061810',
        },
        primary: {
          50: '#F2F5F0',
          100: '#EAF0EA',
          200: '#D4DFD4',
          300: '#9CC0A7',
          400: '#4EA075',
          500: '#237A50',
          600: '#13462E',
          700: '#0F3825',
          800: '#0C2D1E',
          900: '#092216',
          950: '#061810',
        },
        amber: {
          50: '#FBF6EA',
          100: '#F8F0DC',
          200: '#E8D6AC',
          300: '#D9BC7A',
          400: '#C4953F',
          500: '#B4690E',
          600: '#9A5B13',
          700: '#7C480E',
          800: '#5F360A',
          900: '#462707',
        },
        slate: {
          50: '#FAF9F5',
          100: '#F2F3EE',
          200: '#DFE3DC',
          300: '#C7CEC4',
          400: '#8E9991',
          500: '#647169',
          600: '#4F5C54',
          700: '#35413A',
          800: '#212B25',
          900: '#16211B',
          950: '#0C1410',
        }
      },
      boxShadow: {
        'xs': '0 1px 2px 0 rgba(16, 33, 24, 0.04)',
        'subtle': '0 1px 2px 0 rgba(16, 33, 24, 0.05)',
        'panel': '0 4px 16px -4px rgba(16, 33, 24, 0.06)',
        'panel-dark': '0 10px 30px -5px rgba(0, 0, 0, 0.5), 0 0 1px 1px rgba(255, 255, 255, 0.08)',
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        display: ['"Newsreader"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slideUp 0.25s ease-out',
        'fade-in': 'fadeIn 0.25s ease-out',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        }
      }
    },
  },
  plugins: [],
}
