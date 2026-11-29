/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        pixel: ['"Silkscreen"', 'monospace'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'dex': '0 6px 0 0 rgba(15, 23, 42, 0.9)',
        'dex-sm': '0 3px 0 0 rgba(15, 23, 42, 0.9)',
        'dex-red': '0 4px 0 0 #881337',
        'dex-amber': '0 4px 0 0 #92400e',
        'dex-blue': '0 4px 0 0 #075985',
      },
      animation: {
        'float-slow': 'floatSlow 3.2s ease-in-out infinite',
        'pokeball-wobble': 'pokeballWobble 0.75s ease-in-out infinite',
        'pokeball-throw': 'pokeballThrow 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'flash-capture': 'flashCapture 0.5s ease-out forwards',
        'lens-pulse': 'lensPulse 3s ease-in-out infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-7px)' },
        },
        pokeballWobble: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-20deg)' },
          '75%': { transform: 'rotate(20deg)' },
        },
        pokeballThrow: {
          '0%': { transform: 'translate(0, 120px) scale(1.3) rotate(0deg)', opacity: '1' },
          '60%': { transform: 'translate(0, -40px) scale(0.9) rotate(360deg)', opacity: '1' },
          '100%': { transform: 'translate(0, 0px) scale(1) rotate(540deg)', opacity: '1' },
        },
        flashCapture: {
          '0%': { transform: 'scale(1)', filter: 'brightness(1)' },
          '50%': { transform: 'scale(1.25)', filter: 'brightness(3)' },
          '100%': { transform: 'scale(0)', filter: 'brightness(4)', opacity: '0' },
        },
        lensPulse: {
          '0%, 100%': { boxShadow: '0 0 12px rgba(56, 189, 248, 0.7), inset 0 0 8px rgba(255,255,255,0.6)' },
          '50%': { boxShadow: '0 0 22px rgba(56, 189, 248, 0.95), inset 0 0 12px rgba(255,255,255,0.85)' },
        },
      },
    },
  },
  plugins: [],
};
