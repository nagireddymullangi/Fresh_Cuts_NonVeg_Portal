/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif']
      },
      colors: {
        brand: {
          50: '#FFF1F4',
          100: '#FFE0E7',
          200: '#FFC5D3',
          500: '#E11D48',
          600: '#D11243',
          700: '#B00E37',
          900: '#6D0924'
        }
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(15, 23, 42, 0.06), 0 1px 4px -1px rgba(15, 23, 42, 0.04)',
        elevated: '0 16px 40px -12px rgba(15, 23, 42, 0.16)'
      }
    }
  },
  plugins: []
}
