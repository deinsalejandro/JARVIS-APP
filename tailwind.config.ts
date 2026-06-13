import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#d9e6ff",
          200: "#bcd2ff",
          300: "#8eb4ff",
          400: "#598bff",
          500: "#3563ff",
          600: "#1f41f5",
          700: "#172fe1",
          800: "#1929b6",
          900: "#1b298f",
        },
      },
    },
  },
  plugins: [],
};

export default config;
