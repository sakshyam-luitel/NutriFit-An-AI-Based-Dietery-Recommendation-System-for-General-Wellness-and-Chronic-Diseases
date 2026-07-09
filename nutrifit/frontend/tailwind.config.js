/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dark-first black/white palette
        background: {
          primary: '#000000',
          secondary: '#0a0a0a',
          tertiary: '#141414',
          elevated: '#1a1a1a',
        },
        text: {
          primary: '#ffffff',
          secondary: '#a0a0a0',
          tertiary: '#666666',
        },
        border: {
          DEFAULT: '#262626',
          light: '#333333',
        },
        accent: '#ffffff',
        // Suitability score colors
        score: {
          excellent: '#22c55e',
          good: '#84cc16',
          moderate: '#eab308',
          low: '#f97316',
          poor: '#ef4444',
        },
        // Status colors
        success: '#22c55e',
        warning: '#eab308',
        error: '#ef4444',
        info: '#3b82f6',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
