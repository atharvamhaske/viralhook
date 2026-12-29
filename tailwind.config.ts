import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}", "./scripts/pages.mjs"],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        canvas: "#FFFFFF",
        tile: { DEFAULT: "#F4F4F5", hover: "#EAEAEB" },
        paper: { DEFAULT: "#FFFFFF", hover: "#F7F7F8" },
        ink: { DEFAULT: "#1C1C1E", hover: "#333336" },
        muted: "#666666",
        faint: "#6F6F6F",
        brand: { DEFAULT: "#F4590B", hover: "#FF6A1A", deep: "#C2410C" },
        line: "#E3E3E3",
        stage: "#111111",
      },
      fontFamily: {
        sans: ['"Open Runde"', "system-ui", "sans-serif"],
        mono: ['"Geist Mono Variable"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        outline: "inset 0 1px 0 #ffffff, inset 0 -0.5px 0 #d0d0d0, 0 0 0 0.5px #0000002b, 0 1px 2px #0000001f",
        "outline-pressed": "inset 0 1px 2px #00000024, 0 0 0 0.5px #0000002b",
        solid: "inset 0 1px 0.5px #ffffff99, inset 0 -1.5px 1px #c2410c73, 0 0 0 0.5px #c2410c, 0 1px 2px #7a2c0047",
        "solid-pressed": "inset 0 1.5px 2px #a8340080, 0 0 0 0.5px #c2410c",
        dark: "inset 0 1px 0.5px #ffffff4d, inset 0 -1px 1px #000000, 0 0 0 0.5px #000000, 0 1px 2px #00000059",
        device:
          "inset 0 1px 1px #ffffff47, inset 0 -1.5px 1.5px #000000, 0 0 0 1px #000000, 0 2px 4px #0000003d, -8px 22px 30px -10px #0000005c",
        plate:
          "inset 0 1px 0 #ffffff, inset 0 -1px 0.5px #0000001a, 0 0 0 0.5px #00000029, 0 2px 4px #00000014, -8px 22px 30px -12px #0000003d",
        well: "inset 0 1px 3px #00000080, inset 0 0 0 0.5px #000000, 0 0.5px 0 #ffffff29",
        track: "inset 0 1px 2px #00000014, inset 0 0 0 0.5px #0000001a, 0 1px 0 #ffffff",
        card: "inset 0 1px 0 #ffffff, 0 0 0 0.5px #00000024, 0 1px 1px #0000000a, 0 2px 4px #0000000a, 0 8px 16px -6px #00000014",
        "card-hover": "inset 0 1px 0 #ffffff, 0 0 0 0.5px #0000002e, 0 2px 2px #0000000a, 0 6px 10px #0000000d, 0 18px 28px -10px #0000001f",
        frame: "inset 0 0 0 0.5px #00000029",
        sheet: "0 0 0 0.5px #0000001f, 0 2px 6px #0000000f, 0 32px 80px -20px #00000047",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out": "cubic-bezier(0.77, 0, 0.175, 1)",
      },
      keyframes: {
        sweep: {
          from: { clipPath: "inset(0 100% 0 0 round 0.14em)" },
          to: { clipPath: "inset(0 0 0 0 round 0.14em)" },
        },
        rise: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: {
        sweep: "sweep 650ms cubic-bezier(0.77, 0, 0.175, 1) 700ms both",
        rise: "rise 500ms cubic-bezier(0.23, 1, 0.32, 1) both",
      },
    },
  },
  plugins: [plugin(({ addVariant }) => addVariant("starting", "@starting-style"))],
} satisfies Config;
