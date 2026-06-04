/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#020204',
          900: '#06060a',
          800: '#0b0b14',
          700: '#11111c',
          600: '#1a1a28',
        },
        titanium: {
          50: '#f6f7fb',
          100: '#e8eaf2',
          200: '#c7c9d6',
          300: '#9ea1b3',
          400: '#73768b',
          500: '#52556b',
          600: '#3a3d4f',
        },
        royal: {
          400: '#7aa2ff',
          500: '#3b6dff',
          600: '#1d4ff5',
          700: '#0e3bd1',
        },
        iridescent: {
          pink: '#ff8ad1',
          violet: '#b48bff',
          cyan: '#7ee6ff',
          mint: '#a7ffd6',
          gold: '#ffd98a',
        },
      },
      fontFamily: {
        display: [
          '-apple-system',
          'BlinkMacSystemFont',
          'SF Pro Display',
          'Inter',
          'system-ui',
          'sans-serif',
        ],
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'SF Pro Text',
          'Inter',
          'system-ui',
          'sans-serif',
        ],
        mono: ['SF Mono', 'JetBrains Mono', 'Menlo', 'monospace'],
      },
      letterSpacing: {
        widest2: '0.25em',
        widest3: '0.4em',
      },
      backgroundImage: {
        'iridescent-1':
          'linear-gradient(135deg, #b48bff 0%, #7ee6ff 35%, #a7ffd6 65%, #ffd98a 100%)',
        'iridescent-2':
          'linear-gradient(135deg, #ff8ad1 0%, #b48bff 40%, #7ee6ff 100%)',
        'glass-sheen':
          'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.08) 100%)',
        'royal-grad':
          'linear-gradient(135deg, #1d4ff5 0%, #3b6dff 50%, #7aa2ff 100%)',
        'noise':
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.06 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        'glass-1': '0 1px 0 rgba(255,255,255,0.06) inset, 0 24px 60px -20px rgba(0,0,0,0.7)',
        'glass-2': '0 1px 0 rgba(255,255,255,0.08) inset, 0 40px 80px -30px rgba(0,0,0,0.8)',
        'float-1': '0 30px 60px -20px rgba(20, 30, 80, 0.6), 0 10px 20px -10px rgba(0,0,0,0.6)',
        'float-2': '0 50px 100px -30px rgba(60, 80, 200, 0.4), 0 20px 40px -20px rgba(0,0,0,0.6)',
        'royal-glow': '0 0 40px rgba(59, 109, 255, 0.55), 0 0 80px rgba(59, 109, 255, 0.25)',
        'titanium': 'inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(0,0,0,0.4), 0 30px 60px -20px rgba(0,0,0,0.8)',
        'iridescent-glow': '0 0 60px rgba(180, 139, 255, 0.35), 0 0 120px rgba(126, 230, 255, 0.25)',
        'dock': '0 30px 60px -20px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.05) inset',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotateX(0deg)' },
          '50%': { transform: 'translateY(-12px) rotateX(2deg)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
          '50%': { transform: 'translateY(-20px) translateX(8px)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-120%)' },
          '100%': { transform: 'translateX(220%)' },
        },
        'shimmer-slow': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(200%)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.05)' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'orbit-1': {
          '0%': { transform: 'rotate(0deg) translateX(140px) rotate(0deg)' },
          '100%': { transform: 'rotate(360deg) translateX(140px) rotate(-360deg)' },
        },
        'orbit-2': {
          '0%': { transform: 'rotate(0deg) translateX(180px) rotate(0deg)' },
          '100%': { transform: 'rotate(-360deg) translateX(180px) rotate(360deg)' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'boot-orb': {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '40%': { transform: 'scale(1.1)', opacity: '1' },
          '100%': { transform: 'scale(40)', opacity: '0' },
        },
        'beam-flow': {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float-slow 10s ease-in-out infinite',
        shimmer: 'shimmer 2.4s ease-in-out infinite',
        'shimmer-slow': 'shimmer-slow 4s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2.4s ease-in-out infinite',
        'spin-slow': 'spin-slow 30s linear infinite',
        'orbit-1': 'orbit-1 18s linear infinite',
        'orbit-2': 'orbit-2 24s linear infinite',
        'fade-in-up': 'fade-in-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'boot-orb': 'boot-orb 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'beam-flow': 'beam-flow 3s linear infinite',
      },
    },
  },
  plugins: [],
};
