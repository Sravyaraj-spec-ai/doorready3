/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f4f6fa',
          100: '#e6ebf2',
          200: '#c9d4e4',
          300: '#9db4cf',
          400: '#6a8bb2',
          500: '#48709a',
          600: '#38597f',
          700: '#2e4867',
          800: '#293d55',
          900: '#16263c',
          950: '#0d1929',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
