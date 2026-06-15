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
        "primary-container": "#22c55e",
        "outline-variant": "#becabc",
        "primary": "#005322",
        "surface-bright": "#f9f9ff",
        "on-tertiary-container": "#ffcec8",
        "on-secondary-fixed": "#341100",
        "on-secondary-fixed-variant": "#783200",
        "inverse-on-surface": "#ecf1ff",
        "on-tertiary-fixed-variant": "#7f2921",
        "on-secondary-container": "#5c2400",
        "on-error": "#ffffff",
        "tertiary-fixed": "#ffdad5",
        "secondary-fixed-dim": "#ffb690",
        "on-surface-variant": "#3f493f",
        "on-tertiary": "#ffffff",
        "on-secondary": "#ffffff",
        "on-primary": "#ffffff",
        "inverse-surface": "#263143",
        "surface-container-lowest": "#ffffff",
        "on-surface": "#111c2d",
        "tertiary-fixed-dim": "#ffb4aa",
        "on-error-container": "#93000a",
        "surface-container": "#e7eeff",
        "surface": "#f9f9ff",
        "secondary-fixed": "#ffdbca",
        "on-primary-container": "#91ee9f",
        "outline": "#6f7a6e",
        "surface-dim": "#cfdaf2",
        "on-background": "#111c2d",
        "surface-tint": "#006e2f",
        "tertiary": "#802a22",
        "primary-fixed": "#9af7a8",
        "surface-container-high": "#dee8ff",
        "on-tertiary-fixed": "#410001",
        "inverse-primary": "#7fda8e",
        "background": "#f9f9ff",
        "surface-container-low": "#f0f3ff",
        "on-primary-fixed": "#002109",
        "error-container": "#ffdad6",
        "secondary": "#9d4300",
        "primary-fixed-dim": "#7fda8e",
        "surface-variant": "#d8e3fb",
        "on-primary-fixed-variant": "#005321",
        "error": "#ba1a1a",
        "tertiary-container": "#9f4137",
        "secondary-container": "#fd761a",
        "surface-container-highest": "#d8e3fb"
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      spacing: {
        "margin-desktop": "64px",
        "base": "8px",
        "margin-mobile": "16px",
        "gutter": "24px",
        "margin-tablet": "32px",
        "container-max": "1440px"
      },
      fontFamily: {
        "label-sm": ["Geist"],
        "body-md": ["Inter"],
        "label-md": ["Geist"],
        "display-lg-mobile": ["Geist"],
        "headline-xl": ["Geist"],
        "headline-lg": ["Geist"],
        "display-lg": ["Geist"],
        "body-lg": ["Inter"]
      },
      fontSize: {
        "label-sm": [
          "12px",
          {
            "lineHeight": "1.2",
            "fontWeight": "600"
          }
        ],
        "body-md": [
          "16px",
          {
            "lineHeight": "1.5",
            "fontWeight": "400"
          }
        ],
        "label-md": [
          "14px",
          {
            "lineHeight": "1.4",
            "letterSpacing": "0.01em",
            "fontWeight": "500"
          }
        ],
        "display-lg-mobile": [
          "36px",
          {
            "lineHeight": "1.2",
            "letterSpacing": "-0.02em",
            "fontWeight": "600"
          }
        ],
        "headline-xl": [
          "32px",
          {
            "lineHeight": "1.2",
            "letterSpacing": "-0.01em",
            "fontWeight": "600"
          }
        ],
        "headline-lg": [
          "24px",
          {
            "lineHeight": "1.3",
            "fontWeight": "500"
          }
        ],
        "display-lg": [
          "48px",
          {
            "lineHeight": "1.1",
            "letterSpacing": "-0.02em",
            "fontWeight": "600"
          }
        ],
        "body-lg": [
          "18px",
          {
            "lineHeight": "1.6",
            "fontWeight": "400"
          }
        ]
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
}
