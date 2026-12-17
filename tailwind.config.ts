import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      colors: {
        // Teal brand scale used for primary buttons, active links and highlights
        brand: {
          50: "#effaf9",
          100: "#d5f3f0",
          200: "#aee6e2",
          300: "#7cd2d0",
          400: "#4ab8b9",
          500: "#2a9ca0",
          600: "#1f7f86",
          700: "#1d666d",
          800: "#1c5359",
          900: "#1b454a",
        },
        // Text colours (deep blue-green instead of pure black)
        ink: {
          DEFAULT: "#10242e",
          soft: "#3d5560",
          muted: "#6b8290",
        },
        canvas: "#f5f8fa",
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,36,46,0.04), 0 6px 18px -6px rgba(16,36,46,0.08)",
      },
    },
  },
  plugins: [animate],
};

export default config;
