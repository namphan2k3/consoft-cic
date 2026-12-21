import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#EA580C",
          "primary-hover": "#C2410C",
          "primary-active": "#9A3412",
          "primary-light": "#FFF7ED",
          "primary-border": "#FDBA74",
          navy: "#0B1B36",
          "navy-light": "#152A4D",
          footer: "#060F20",
          focus: "#EA580C",
        },
        surface: {
          soft: "#F8FAFC",
          editorial: "#F1F5F9",
          dark: "#020617",
        },
        ink: {
          primary: "#0F172A",
          body: "#475569",
          muted: "#64748B",
          subtle: "#94A3B8",
        },
        line: {
          DEFAULT: "#E2E8F0",
          input: "#CBD5E1",
          divider: "#F1F5F9",
        },
      },
      fontFamily: {
        sans: ["var(--font-noto-sans)", "Noto Sans", "Arial", "sans-serif"],
      },
      fontSize: {
        "display-hero": [
          "clamp(2.375rem, 4.7vw, 4.25rem)",
          { lineHeight: "1.15", letterSpacing: "-0.035em", fontWeight: "700" },
        ],
        "display-banner": [
          "clamp(2.125rem, 3.65vw, 3.125rem)",
          { lineHeight: "1.3", letterSpacing: "-0.025em", fontWeight: "700" },
        ],
        "heading-article": [
          "clamp(2rem, 3.2vw, 2.75rem)",
          { lineHeight: "1.3", letterSpacing: "-0.025em", fontWeight: "700" },
        ],
        "heading-masthead": [
          "clamp(2rem, 3vw, 2.5rem)",
          { lineHeight: "1.3", letterSpacing: "-0.025em", fontWeight: "700" },
        ],
        "heading-section": [
          "clamp(1.6875rem, 2.5vw, 2rem)",
          { lineHeight: "1.25", letterSpacing: "-0.025em", fontWeight: "700" },
        ],
        "heading-card": [
          "1.3125rem",
          { lineHeight: "1.3", letterSpacing: "-0.025em", fontWeight: "700" },
        ],
        "body-lead": ["1.125rem", { lineHeight: "1.8" }],
        "body-std": ["1rem", { lineHeight: "1.8" }],
        "body-sub": ["0.875rem", { lineHeight: "1.65" }],
        "caption-tag": ["0.8125rem", { lineHeight: "1.5", fontWeight: "700" }],
      },
      maxWidth: {
        wrap: "1280px",
      },
      boxShadow: {
        card: "0 12px 32px rgba(11, 27, 54, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
