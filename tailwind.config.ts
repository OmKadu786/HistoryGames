import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FCF9F4",
        ink: "#1C1C19",
        vermilion: "#971F0C",
        brass: "#81551B",
        carto: "#00537C",
        rule: "#8D716B",
        vellum: "#F0EDE9",
        wash: "#F6F3EE",
      },
      fontFamily: {
        display: ["var(--font-instrument)", "serif"],
        sans: ["var(--font-jakarta)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      borderRadius: { sm: "2px", DEFAULT: "2px", md: "4px", lg: "6px" },
      transitionDuration: { stamp: "240ms" },
      transitionTimingFunction: { stamp: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
};

export default config;
