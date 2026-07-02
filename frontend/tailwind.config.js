/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#102033',
        sea: '#075e63',
        mint: '#0f8b8d',
        sun: '#f4a261',
        cloud: '#f5f8fb'
      }
    }
  },
  plugins: []
};

