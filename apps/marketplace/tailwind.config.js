/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "on-primary": "#ffffff",
        "primary-fixed-dim": "#7fda8e",
        "background": "#f9f9ff",
        "on-tertiary": "#ffffff",
        "secondary-fixed-dim": "#ffb690",
        "on-surface": "#111c2d",
        "error": "#ba1a1a",
        "tertiary-container": "#9f4137",
        "surface-dim": "#cfdaf2",
        "surface-tint": "#006e2f",
        "surface-container-high": "#dee8ff",
        "primary-container": "#22c55e",
        "on-tertiary-fixed-variant": "#7f2921",
        "outline-variant": "#bccbb9",
        "surface-bright": "#f9f9ff",
        "surface-container-highest": "#d8e3fb",
        "on-secondary-fixed-variant": "#783200",
        "error-container": "#ffdad6",
        "tertiary-fixed": "#ffdad5",
        "outline": "#6f7a6e",
        "on-primary-fixed-variant": "#005321",
        "inverse-on-surface": "#ecf1ff",
        "primary": "#005322",
        "on-secondary": "#ffffff",
        "tertiary-fixed-dim": "#ffb4aa",
        "primary-fixed": "#9af7a8",
        "surface-container-low": "#f0f3ff",
        "on-primary-fixed": "#002109",
        "on-error-container": "#93000a",
        "on-surface-variant": "#3f493f",
        "secondary-container": "#fd761a",
        "surface-variant": "#d8e3fb",
        "surface": "#f9f9ff",
        "on-tertiary-fixed": "#410001",
        "on-primary-container": "#91ee9f",
        "inverse-primary": "#7fda8e",
        "on-background": "#111c2d",
        "secondary-fixed": "#ffdbca",
        "on-secondary-container": "#5c2400",
        "surface-container-lowest": "#ffffff",
        "on-tertiary-container": "#ffcec8",
        "on-secondary-fixed": "#341100",
        "secondary": "#9d4300",
        "on-error": "#ffffff",
        "tertiary": "#802a22",
        "surface-container": "#e7eeff",
        "inverse-surface": "#263143"
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      spacing: {
        "container-max": "1440px",
        "margin-mobile": "16px",
        "gutter": "24px",
        "margin-tablet": "32px",
        "margin-desktop": "64px",
        "base": "8px"
      },
      fontFamily: {
        "display-lg-mobile": ["Geist", "sans-serif"],
        "label-md": ["Geist", "sans-serif"],
        "headline-xl": ["Geist", "sans-serif"],
        "display-lg": ["Geist", "sans-serif"],
        "body-lg": ["Inter", "sans-serif"],
        "headline-lg": ["Geist", "sans-serif"],
        "body-md": ["Inter", "sans-serif"],
        "label-sm": ["Geist", "sans-serif"]
      },
      boxShadow: {
        "level-2": "0 4px 12px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.05)"
      }
    }
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/container-queries"),
  ],
}
