/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        love: {
          50: '#FFF0F0',
          100: '#FFE0E0',
          200: '#FFB4B4',
          300: '#FF8E8E',
          400: '#FF6B6B',
          500: '#FF4757',
          600: '#E84050',
        },
        romantic: {
          bg: '#FFF5F5',
          purple: '#F0E6FF',
          gradient1: '#FFDEE9',
          gradient2: '#B5FFFC',
        },
        // 预设背景色系列
        preset: {
          'pink-purple-from': '#fbc2eb',
          'pink-purple-to': '#a6c1ee',
          'blue-green-from': '#89f7fe',
          'blue-green-to': '#66a6ff',
          'warm-orange-from': '#ffecd2',
          'warm-orange-to': '#fcb69f',
          'mint-green-from': '#a8edea',
          'mint-green-to': '#fed6e3',
        },
      },
      fontFamily: {
        cute: ['"ZCOOL KuaiLe"', 'cursive'],
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)', opacity: '1' },
          '50%': { transform: 'translateY(-20px) rotate(10deg)', opacity: '0.8' },
        },
        floatUp: {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '1' },
          '100%': { transform: 'translateY(-120vh) scale(0.5)', opacity: '0' },
        },
        pulseScale: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.3)' },
          '100%': { transform: 'scale(1)' },
        },
        ripple: {
          '0%': { transform: 'scale(0)', opacity: '0.6' },
          '100%': { transform: 'scale(4)', opacity: '0' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(100%)', opacity: '0' },
        },
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)' },
          '14%': { transform: 'scale(1.15)' },
          '28%': { transform: 'scale(1)' },
          '42%': { transform: 'scale(1.15)' },
          '70%': { transform: 'scale(1)' },
        },
        bounceNumber: {
          '0%': { transform: 'scale(1)', color: '#FF6B6B' },
          '30%': { transform: 'scale(1.5)', color: '#FF4757' },
          '60%': { transform: 'scale(0.9)', color: '#FF8E8E' },
          '100%': { transform: 'scale(1)', color: '#FF6B6B' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideOutRight: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        float: 'float 3s ease-in-out infinite',
        floatUp: 'floatUp 6s ease-in forwards',
        pulseScale: 'pulseScale 0.3s ease-in-out',
        ripple: 'ripple 0.6s ease-out',
        slideUp: 'slideUp 0.4s ease-out',
        slideDown: 'slideDown 0.3s ease-in forwards',
        heartbeat: 'heartbeat 1.5s ease-in-out infinite',
        bounceNumber: 'bounceNumber 0.5s ease-out',
        slideInRight: 'slideInRight 0.3s ease-out',
        slideOutRight: 'slideOutRight 0.3s ease-in forwards',
      },
    },
  },
  plugins: [],
};
