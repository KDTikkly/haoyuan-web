/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warm neutral + Terracotta design system (Light / Dark CSS variables)
        'canvas': 'var(--bg-canvas)',
        'surface-glass': 'var(--bg-glass)',
        'fg': 'var(--text-primary)',
        'fg-secondary': 'var(--text-secondary)',
        'fg-muted': 'var(--text-muted)',
        'accent': 'var(--accent)',
        'accent-soft': 'var(--accent-soft)',
        'status-ok': 'var(--status-green)',
        // Legacy aliases preserved for full backward compatibility
        'warm-white': '#FAF9F6',
        'warm-beige': '#F3F1EC',
        'ink': '#18181B',
        'ink-light': '#52525B',
        // Accent palette
        'terracotta': '#D97757',
        'memphis-yellow': '#FFD600',
        'memphis-blue': '#2979FF',
        'memphis-coral': '#D97757',
        'memphis-mint': '#10B981',
        'memphis-pink': '#FF4081',
        'memphis-purple': '#7C4DFF',
      },
      fontFamily: {
        sans: [
          '"Google Sans Flex"',
          '"Google Sans"',
          '"Plus Jakarta Sans"',
          '"Noto Sans SC"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          'sans-serif',
        ],
        display: [
          '"Google Sans Flex"',
          '"Google Sans"',
          '"Plus Jakarta Sans"',
          '"Noto Sans SC"',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      boxShadow: {
        'glass': 'var(--shadow-glass)',
        'glass-hover': 'var(--shadow-glass-hover)',
        'hard-sm': '0 2px 10px -2px rgba(24, 24, 27, 0.08)',
        'hard': '0 4px 20px -2px rgba(24, 24, 27, 0.08)',
        'hard-lg': '0 10px 30px -4px rgba(24, 24, 27, 0.12)',
        'hard-xl': '0 16px 40px -6px rgba(24, 24, 27, 0.16)',
        'hard-yellow': '0 6px 20px -4px rgba(217, 119, 87, 0.28)',
        'hard-blue': '0 6px 20px -4px rgba(41, 121, 255, 0.25)',
        'hard-coral': '0 6px 20px -4px rgba(217, 119, 87, 0.28)',
        'hard-mint': '0 6px 20px -4px rgba(16, 185, 129, 0.25)',
      },
      borderWidth: {
        '3': '3px',
      },
    }
  },
  plugins: []
}
