import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#070B16",
          900: "#0B1020",
          850: "#0F1629",
          800: "#141C33",
          700: "#1D2845",
          600: "#2A3A63",
        },
        brand: {
          50: "#EEF4FF",
          100: "#DCE7FE",
          200: "#BBCFFC",
          300: "#8FAEF9",
          400: "#6088F4",
          500: "#3D63EE",
          600: "#2A47E0",
          700: "#2237BE",
          800: "#212F99",
          900: "#1F2C7A",
        },
        mint: {
          300: "#5EEAD4",
          400: "#2DD4BF",
          500: "#14B8A6",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-up": "fadeUp 0.6s ease both",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      boxShadow: {
        glow: "0 0 40px -8px rgba(61, 99, 238, 0.45)",
        card: "0 1px 2px rgba(0,0,0,0.25), 0 8px 32px -12px rgba(0,0,0,0.45)",
      },
    },
  },
  plugins: [],
};
export default config;
