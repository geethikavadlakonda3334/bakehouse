/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/three/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FBF8F4',
        'hero-beige': '#F3E8DF',
        peach: '#F5E4E1',
        cocoa: '#6B0F2B',
        'cocoa-dark': '#500A1F',
        espresso: '#251319',
        blueberry: '#222B4A',
        'berry-sauce': '#6B0F2B',
        biscuit: '#C88E4B',
        mint: '#346E3E',
        rose: '#D9959E',
        footer: '#1F1118',
        taupe: '#DECED2',
        card: '#F4ECE6',
      },
      fontFamily: {
        serif: ['var(--font-serif-global)', 'Georgia', 'serif'],
        sans: ['var(--font-sans-global)', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(37, 19, 25, 0.12)',
        elevated: '0 22px 45px -15px rgba(34, 43, 74, 0.22)',
      },
    },
  },
  plugins: [],
};
