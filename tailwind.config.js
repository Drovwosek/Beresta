/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Основные цвета редактора
        canvas: {
          bg: '#F5F5F5',
        },
        panel: {
          bg: '#FFFFFF',
          border: '#E5E5E5',
        },
      },
    },
  },
  plugins: [],
}
