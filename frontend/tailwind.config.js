/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Open Sans", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        skct: {
          primary: "var(--skct-primary)",
          royal: "var(--skct-royal)",
          navy: "var(--skct-navy)",
          crimson: "var(--skct-crimson)",
          "crimson-dark": "var(--skct-crimson-dark)",
          surface: "var(--skct-surface)",
          ice: "var(--skct-ice)",
          border: "var(--skct-border)",
          ink: "var(--skct-ink)",
          muted: "var(--skct-muted)",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      boxShadow: {
        card: "0 1px 3px rgba(23, 33, 77, 0.06), 0 4px 14px rgba(19, 50, 147, 0.04)",
        elevated: "0 10px 30px -10px rgba(23, 33, 77, 0.14)",
      },
    },
  },
  plugins: [],
};
