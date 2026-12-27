import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        canvas: "#FAFAFA",
        paper: "#FFFFFF",
        ink: "#232323",
        muted: "#666666",
        faint: "#737373",
        line: "#E5E5E5",
        stage: "#111111",
        accent: { DEFAULT: "#EA580C", hover: "#D9520B", dark: "#C2410C", soft: "#F8C5AA" },
        key: { DEFAULT: "#F3F3F3", hover: "#EAEAEA", line: "#C7C7C7", ink: "#484848" },
      },
      fontFamily: {
        sans: ['"Inter Variable"', "system-ui", "sans-serif"],
        display: ['"Host Grotesk Variable"', '"Inter Variable"', "sans-serif"],
        mono: ['"Geist Mono Variable"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        raised:
          "inset 0 2px 1px #ffffff40, inset 0 -3px 1px #00000018, 0 0 0 4px #23232308, 0 2px 3px #17213a20, 0 5px 10px #17213a12",
        pressed: "inset 0 1px 3px #00000024, inset 0 -1px 0 #ffffff20, 0 0 0 4px #23232308, 0 1px 2px #17213a12",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out": "cubic-bezier(0.77, 0, 0.175, 1)",
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: { rise: "rise 500ms cubic-bezier(0.23, 1, 0.32, 1) both" },
    },
  },
  plugins: [plugin(({ addVariant }) => addVariant("starting", "@starting-style"))],
} satisfies Config;
