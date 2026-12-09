/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        ink: "var(--ink)",
        muted: "var(--ink-muted)",
        primary: "var(--primary)",
        accent: "var(--accent)",
        calm: "var(--calm)",
        sun: "var(--sun)",
        line: "var(--line)",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: { card: "20px" },
      boxShadow: { soft: "0 1px 2px rgba(42,31,45,.04), 0 8px 24px rgba(42,31,45,.06)" },
    },
  },
  plugins: [],
};
