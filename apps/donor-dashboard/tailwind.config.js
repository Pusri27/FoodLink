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
        "on-error": "#ffffff",
        "surface-container-lowest": "#ffffff",
        "on-primary": "#ffffff",
        "tertiary-fixed-dim": "#ffb4aa",
        "error-container": "#ffdad6",
        "surface-bright": "#f9f9ff",
        "on-tertiary-fixed-variant": "#7f2921",
        "on-secondary-container": "#5c2400",
        "background": "#f9f9ff",
        "on-surface-variant": "#3f493f",
        "on-secondary-fixed-variant": "#783200",
        "error": "#ba1a1a",
        "primary": "#005322",
        "outline": "#6f7a6e",
        "surface-container-low": "#f0f3ff",
        "on-error-container": "#93000a",
        "on-surface": "#111c2d",
        "on-tertiary-fixed": "#410001",
        "primary-container": "#006e2f",
        "surface-container-high": "#dee8ff",
        "secondary": "#9d4300",
        "primary-fixed": "#9af7a8",
        "on-tertiary": "#ffffff",
        "primary-fixed-dim": "#7fda8e",
        "inverse-surface": "#263143",
        "surface-tint": "#006e2f",
        "secondary-fixed-dim": "#ffb690",
        "secondary-fixed": "#ffdbca",
        "outline-variant": "#bccbb9",
        "surface": "#f9f9ff",
        "on-secondary": "#ffffff",
        "secondary-container": "#fd761a",
        "tertiary-fixed": "#ffdad5",
        "on-primary-container": "#91ee9f",
        "inverse-primary": "#7fda8e",
        "surface-container": "#e7eeff",
        "on-background": "#111c2d",
        "on-tertiary-container": "#ffcec8",
        "on-primary-fixed-variant": "#005321",
        "on-secondary-fixed": "#341100",
        "inverse-on-surface": "#ecf1ff",
        "surface-container-highest": "#d8e3fb",
        "tertiary": "#802a22",
        "on-primary-fixed": "#002109",
        "surface-variant": "#d8e3fb",
        "tertiary-container": "#9f4137",
        "surface-dim": "#cfdaf2"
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
        "base": "8px",
        "gutter": "24px",
        "margin-desktop": "64px",
        "margin-tablet": "32px"
      },
      fontFamily: {
        "headline-xl": ["Geist", "sans-serif"],
        "body-lg": ["Inter", "sans-serif"],
        "headline-lg": ["Geist", "sans-serif"],
        "display-lg": ["Geist", "sans-serif"],
        "label-sm": ["Geist", "sans-serif"],
        "display-lg-mobile": ["Geist", "sans-serif"],
        "body-md": ["Inter", "sans-serif"],
        "label-md": ["Geist", "sans-serif"]
      },
      fontSize: {
        "headline-xl": ["32px", { "lineHeight": "1.2", "letterSpacing": "-0.01em", "fontWeight": "600" }],
        "body-lg": ["18px", { "lineHeight": "1.6", "fontWeight": "400" }],
        "headline-lg": ["24px", { "lineHeight": "1.3", "fontWeight": "500" }],
        "display-lg": ["48px", { "lineHeight": "1.1", "letterSpacing": "-0.02em", "fontWeight": "600" }],
        "label-sm": ["12px", { "lineHeight": "1.2", "fontWeight": "600" }],
        "display-lg-mobile": ["36px", { "lineHeight": "1.2", "letterSpacing": "-0.02em", "fontWeight": "600" }],
        "body-md": ["16px", { "lineHeight": "1.5", "fontWeight": "400" }],
        "label-md": ["14px", { "lineHeight": "1.4", "letterSpacing": "0.01em", "fontWeight": "500" }]
      }
    }
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
}
