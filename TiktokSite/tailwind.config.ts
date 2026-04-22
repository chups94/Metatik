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
        base: "#000000",
        surface: "#121212",
        "surface-2": "#1E1E1E",
        border: "#2A2A2A",
        accent: "#FF0050",
        "accent-light": "#FF4D7E",
        brand: {
          teal: "#00F2EA",
          pink: "#ff6b9d",
          yellow: "#ffd166",
        },
        ink: {
          primary: "#FFFFFF",
          muted: "#8A8A8A",
          faint: "#444444",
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