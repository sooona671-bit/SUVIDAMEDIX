import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  safelist: ["bg-teal-50", "bg-blue-50", "bg-rose-50", "bg-amber-50", "bg-purple-50", "bg-sky-50", "bg-indigo-50", "bg-emerald-50"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-jakarta)", "Inter", "sans-serif"],
      },
      letterSpacing: { tightest: "-0.04em" },
    },
  },
  plugins: [forms],
};

export default config;
