/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: 'var(--color-primary)',
          'primary-hover': 'var(--color-primary-hover)',
          accent: 'var(--color-accent)',
          'accent-fg': 'var(--color-accent-fg)',
          bg: 'var(--color-bg)',
          surface: 'var(--color-surface)',
          'surface-muted': 'var(--color-surface-muted)',
          border: 'var(--color-border)',
          text: 'var(--color-text)',
          'text-muted': 'var(--color-text-muted)',
          danger: 'var(--color-danger)',
        },
        status: {
          'waiting-bg': 'var(--status-waiting-bg)',
          'waiting-fg': 'var(--status-waiting-fg)',
          'waiting-dot': 'var(--status-waiting-dot)',

          'accepted-bg': 'var(--status-accepted-bg)',
          'accepted-fg': 'var(--status-accepted-fg)',
          'accepted-dot': 'var(--status-accepted-dot)',

          'completed-bg': 'var(--status-completed-bg)',
          'completed-fg': 'var(--status-completed-fg)',
          'completed-dot': 'var(--status-completed-dot)',

          'rejected-bg': 'var(--status-rejected-bg)',
          'rejected-fg': 'var(--status-rejected-fg)',
          'rejected-dot': 'var(--status-rejected-dot)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      }
    },
  },
  plugins: [],
}
