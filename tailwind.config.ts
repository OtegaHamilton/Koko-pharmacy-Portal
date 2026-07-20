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
        // KOKO / CALM Global brand palette (from screenshots)
        brand: {
          DEFAULT: "#2563eb", // primary royal blue (buttons, links)
          hover: "#1d4ed8",
          light: "#eff4ff", // input fill / subtle surfaces
          ring: "#93b4fb",
        },
        navy: {
          DEFAULT: "#0f2a5e", // sidebar background
          deep: "#0a1f47",
          soft: "#1b3d7a",
        },
        surface: {
          DEFAULT: "#ffffff",
          muted: "#f5f7fb", // app content background
          border: "#e5e9f2",
        },
        ink: {
          DEFAULT: "#0f172a",
          soft: "#475569",
          faint: "#94a3b8",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "Arial", "Helvetica", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)",
        panel: "0 10px 40px rgba(15, 23, 42, 0.12)",
      },
      borderRadius: {
        xl2: "1rem",
      },
    },
  },
  plugins: [],
};
export default config;
