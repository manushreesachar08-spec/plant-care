/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#1F4D3A',
          hover: '#173d2e',
          light: '#2d6d52',
          surface: '#EBF3EE',
        },
        leaf: {
          DEFAULT: '#6BBF59',
          hover: '#5ca64c',
          light: '#F0F9EE',
          dark: '#458536',
        },
        cream: {
          DEFAULT: '#FAF6EC',
          surface: '#F4EFE2',
        },
        soft: {
          DEFAULT: '#2B2B2B',
          muted: '#636363',
          light: '#9E9E9E',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Kannada', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'subtle': '0 2px 10px rgba(0, 0, 0, 0.04), 0 1px 3px rgba(0, 0, 0, 0.02)',
        'premium': '0 10px 25px -5px rgba(31, 77, 58, 0.08), 0 8px 10px -6px rgba(31, 77, 58, 0.04)',
      }
    },
  },
  plugins: [],
}
