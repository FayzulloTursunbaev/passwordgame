/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        serif: ['Instrument Serif', 'Georgia', 'Times New Roman', 'serif'],
      },
      animation: {
        'slide-down': 'slideDown 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'pop-in': 'popIn 0.24s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'shake': 'shake 0.35s ease-in-out',
        'fire-pulse': 'firePulse 0.9s ease-in-out infinite alternate',
      },
      keyframes: {
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' },
        },
        firePulse: {
          '0%': { boxShadow: '0 0 0 2px rgba(249, 115, 22, 0.45), 0 0 18px rgba(239, 68, 68, 0.22)' },
          '100%': { boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.7), 0 0 28px rgba(249, 115, 22, 0.38)' },
        },
      },
    },
  },
  plugins: [],
};
