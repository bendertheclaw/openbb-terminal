/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        terminal: {
          bg: '#0a0a0a',
          panel: '#111111',
          border: '#2a2a2a',
          text: '#e0e0e0',
          muted: '#666666',
          accent: '#00ff88',
          up: '#00ff00',
          down: '#ff3333',
          warning: '#ffaa00',
          info: '#00aaff',
        },
        bloomberg: {
          orange: '#ff6600',
          dark: '#1a1a1a',
          panel: '#242424',
          text: '#ffffff',
          muted: '#888888',
          green: '#00d084',
          red: '#ff4757',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
