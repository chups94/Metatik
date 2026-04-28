import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "#0a0a0a",
        surface: "#141414",
        "surface-2": "#1a1a1a",
        border: "#1e1e1e",
        accent: "#FF0050",
        brand: {
          teal: "#00D2A0",
          pink: "#FF003C",
        },
        ink: {
          primary: "#FFFFFF",
          muted: "#A0A0A0",
          faint: "#666666",
        },
      },
      fontFamily: {
        display: ["var(--font-sans)", "sans-serif"],
        body: ["var(--font-sans)", "sans-serif"],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        pulse_soft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
      animation: {
        float: "float 3.5s ease-in-out infinite",
        pulse_soft: "pulse_soft 2.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;