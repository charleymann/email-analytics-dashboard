/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#000000',
          light: '#1a1a1a',
          dark: '#000000',
        },
        secondary: {
          DEFAULT: '#ffffff',
          light: '#f5f5f5',
          dark: '#e5e5e5',
        },
        accent: {
          yellow: {
            DEFAULT: '#FFD700',
            light: '#FFED4E',
            dark: '#FFC700',
          },
          red: {
            DEFAULT: '#FF0000',
            light: '#FF3333',
            dark: '#CC0000',
          }
        },
        success: '#10B981',
        warning: '#FFD700',
        danger: '#FF0000',
        info: '#3B82F6',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Montserrat', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
