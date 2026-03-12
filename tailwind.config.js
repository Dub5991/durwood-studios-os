/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0a0a0c',
        deep: '#0f0f13',
        surface: '#14141a',
        panel: '#1a1a24',
        border: '#2a2a3a',
        'border-gold': '#8B6914',
        gold: {
          DEFAULT: '#C9A84C',
          light: '#E2C47A',
          dim: '#3A2A0A',
          subtle: '#1a1500',
          dark: '#8B6914'
        },
        emerald: {
          DEFAULT: '#1A3A2A',
          mid: '#2A5A3A',
          bright: '#3DAA6A'
        },
        marble: {
          DEFAULT: '#D4CFC8',
          dim: '#7A756E'
        },
        cream: '#F0EBE2',
        crimson: {
          DEFAULT: '#3A1010',
          bright: '#C44444'
        }
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        body: ['Cormorant Garamond', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      boxShadow: {
        gold: '0 0 24px rgba(201,168,76,.15)',
        'gold-lg': '0 0 48px rgba(201,168,76,.25)',
        modal: '0 32px 80px rgba(0,0,0,.85)'
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' }
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-4px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(4px)' }
        },
        'pulse-gold': {
          '0%, 100%': { boxShadow: '0 0 8px rgba(201,168,76,.1)' },
          '50%': { boxShadow: '0 0 24px rgba(201,168,76,.3)' }
        }
      },
      animation: {
        'fade-up': 'fade-up 0.35s ease-out both',
        'fade-in': 'fade-in 0.25s ease-out both',
        'slide-in': 'slide-in 0.3s ease-out both',
        shake: 'shake 0.5s ease-in-out',
        'pulse-gold': 'pulse-gold 2s ease-in-out infinite'
      },
      borderRadius: {
        vault: '2px'
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #C9A84C, #8B6914)',
        'gold-gradient-light': 'linear-gradient(135deg, #E2C47A, #C9A84C)'
      }
    }
  },
  plugins: []
}
