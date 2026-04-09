import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': 'var(--bg-primary)',
        'bg-secondary': 'var(--bg-secondary)',
        'bg-card': 'var(--bg-card)',
        'accent-green': 'var(--accent-green)',
        'accent-lime': 'var(--accent-lime)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-muted': 'var(--text-muted)',
        'reaction-hot': 'var(--reaction-hot)',
        'reaction-empathy': 'var(--reaction-empathy)',
        'reaction-meme': 'var(--reaction-meme)',
      },
      borderColor: {
        'bamboo': 'var(--border)',
      },
      fontFamily: {
        'serif-kr': ['var(--font-noto-serif-kr)', 'serif'],
        'sans-kr': ['var(--font-noto-sans-kr)', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
