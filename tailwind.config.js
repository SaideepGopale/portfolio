/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#eefbf4',
          100: '#d5f5e3',
          200: '#aeeac9',
          300: '#78d8a9',
          400: '#43be85',
          500: '#1fa46c',
          600: '#138356',
          700: '#116947',
          800: '#10543a',
          900: '#0e4530',
          950: '#06271b',
        },
      },
      animation: {
        'fade-up':        'fadeUp 0.7s cubic-bezier(0.16,1,0.3,1) both',
        'fade-in':        'fadeIn 0.5s ease-out both',
        'fade-left':      'fadeLeft 0.7s cubic-bezier(0.16,1,0.3,1) both',
        'fade-right':     'fadeRight 0.7s cubic-bezier(0.16,1,0.3,1) both',
        'slide-down':     'slideDown 0.35s cubic-bezier(0.16,1,0.3,1) both',
        'float':          'float 6s ease-in-out infinite',
        'float-delayed':  'float 6s ease-in-out 2s infinite',
        'pulse-slow':     'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'spin-slow':      'spin 14s linear infinite',
        'spin-reverse':   'spinReverse 10s linear infinite',
        'shimmer':        'shimmer 2.5s linear infinite',
        'glow-pulse':     'glowPulse 3s ease-in-out infinite',
        'gradient-shift': 'gradientShift 6s ease infinite',
        'scale-in':       'scaleIn 0.5s cubic-bezier(0.16,1,0.3,1) both',
        'draw-line':      'drawLine 1.2s cubic-bezier(0.16,1,0.3,1) both',
        'cursor-blink':   'cursorBlink 1s step-end infinite',
        'badge-pop':      'badgePop 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
        'orbit':          'orbit 12s linear infinite',
        'orbit-reverse':  'orbit 16s linear reverse infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(32px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        fadeLeft: {
          from: { opacity: '0', transform: 'translateX(-32px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        fadeRight: {
          from: { opacity: '0', transform: 'translateX(32px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-12px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%':     { transform: 'translateY(-16px)' },
        },
        spinReverse: {
          from: { transform: 'rotate(360deg)' },
          to:   { transform: 'rotate(0deg)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        glowPulse: {
          '0%,100%': { opacity: '0.5', transform: 'scale(1)' },
          '50%':     { opacity: '1',   transform: 'scale(1.05)' },
        },
        gradientShift: {
          '0%,100%': { backgroundPosition: '0% 50%' },
          '50%':     { backgroundPosition: '100% 50%' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.88)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        drawLine: {
          from: { transform: 'scaleY(0)', transformOrigin: 'top' },
          to:   { transform: 'scaleY(1)', transformOrigin: 'top' },
        },
        cursorBlink: {
          '0%,100%': { opacity: '1' },
          '50%':     { opacity: '0' },
        },
        badgePop: {
          from: { opacity: '0', transform: 'scale(0.6)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        orbit: {
          from: { transform: 'rotate(0deg) translateX(90px) rotate(0deg)' },
          to:   { transform: 'rotate(360deg) translateX(90px) rotate(-360deg)' },
        },
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.34,1.56,0.64,1)',
      },
      backgroundSize: {
        '300%': '300%',
      },
    },
  },
  plugins: [],
};
