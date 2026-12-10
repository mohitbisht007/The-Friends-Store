/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}', './context/**/*.{js,jsx}', './lib/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // warm neutrals
        cream: { 50: '#FFFDF9', 100: '#FBF7F0', 200: '#F4ECDF', 300: '#EADFCB', 400: '#DCCBAE' },
        // soft pinks
        blush: { 50: '#FCF3F1', 100: '#F8E7E4', 200: '#F1D3CE', 300: '#E6B8B2' },
        // text & dark sections
        ink: { DEFAULT: '#231C19', 900: '#1B1614', 800: '#2B2320', 700: '#3B302B', 500: '#6E625B', 400: '#8C8078', 300: '#B3A79F' },
        // single accent: a muted rosewood used sparingly (discounts, hearts, links on hover)
        rose: { DEFAULT: '#A64B55', dark: '#8C3A44', light: '#C9757E' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(35,28,25,.04), 0 8px 30px -12px rgba(35,28,25,.12)',
        lift: '0 2px 4px rgba(35,28,25,.05), 0 24px 48px -20px rgba(35,28,25,.22)',
      },
      keyframes: {
        'fade-up': { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        'fade-in': { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'slide-in': { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'translateX(0)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        'fade-up': 'fade-up .7s cubic-bezier(.22,.61,.36,1) both',
        'fade-in': 'fade-in .35s ease both',
        'slide-in': 'slide-in .35s cubic-bezier(.22,.61,.36,1) both',
      },
    },
  },
  plugins: [],
};
