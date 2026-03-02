/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        teal:   '#00FF94',
        violet: '#4D9FFF',
        gold:   '#F5C842',
        dark:   '#050D1A',
        darker: '#030810',
      },
      fontFamily: {
        sora:   ['Sora', 'sans-serif'],
        nunito: ['Nunito', 'sans-serif'],
      },
      boxShadow: {
        neon:  '0 0 20px rgba(0,255,148,0.4), 0 0 60px rgba(0,255,148,0.15)',
        blue:  '0 0 20px rgba(77,159,255,0.4), 0 0 60px rgba(77,159,255,0.15)',
      }
    },
  },
  plugins: [],
}