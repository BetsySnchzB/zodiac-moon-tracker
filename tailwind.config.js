/****** Tailwind config ******/
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        night: {
          900: '#0b0d1a',
          800: '#111327',
          700: '#171a33',
          600: '#1f2242',
          500: '#2a2e57',
        },
      },
      boxShadow: {
        glow: '0 0 40px rgba(124, 93, 250, 0.35)',
      },
    },
  },
  plugins: [],
};
