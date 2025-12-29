/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      // === НАСТРОЙКИ АНИМАЦИИ ===
      animation: {
        'blob': 'blob 10s infinite', // Быстрая проверка
        'mist-1': 'mist1 20s ease-in-out infinite alternate',
        'mist-2': 'mist2 25s ease-in-out infinite alternate',
      },
      keyframes: {
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        mist1: {
          '0%': { transform: 'translate(0%, 0%) scale(1)', opacity: 0.3 },
          '100%': { transform: 'translate(20%, -10%) scale(1.2)', opacity: 0.6 },
        },
        mist2: {
          '0%': { transform: 'translate(0%, 0%) scale(1.2)', opacity: 0.3 },
          '100%': { transform: 'translate(-20%, 15%) scale(1)', opacity: 0.5 },
        }
      }
    },
  },
  plugins: [],
}