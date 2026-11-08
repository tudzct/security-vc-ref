/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: { fontFamily: { 'public-sans': ['Public Sans', 'Inter', 'ui-sans-serif', 'system-ui'] } } },
  plugins: [],
};
