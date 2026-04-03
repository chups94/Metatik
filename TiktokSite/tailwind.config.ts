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
        void: "#09070d",
        neon: {
          green: "#39ff14",
          pink: "#ff2d95",
          cyan: "#00f5d4",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      keyframes: {
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 0 rgba(57,255,20,0.0), 0 0 16px rgba(57,255,20,0.28)" },
          "50%": { boxShadow: "0 0 0 rgba(57,255,20,0.0), 0 0 32px rgba(255,45,149,0.42)" },
        },
      },
      animation: {
        glowPulse: "glowPulse 2.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
