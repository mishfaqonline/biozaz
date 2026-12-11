/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
    "./src/features/**/*.{js,jsx,ts,tsx}",
    "./src/lib/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F4F7FA",
        surface: "#FFFFFF",
        ink: "#102A43",
        muted: "#486581",
        line: "#D9E2EC",
        brand: {
          navy: "#102A43",
          teal: "#087F8C",
          mist: "#E8F3F8",
          soft: "#F4F7FA"
        },
        admin: {
          blue: "#1D4ED8",
          "blue-strong": "#1E40AF",
          "blue-soft": "#EFF4FF",
          teal: "#0F766E",
          "teal-soft": "#ECFDF5",
          ink: "#0F172A",
          muted: "#5B6B7F",
          canvas: "#F5F7FB",
          line: "#E3E9F1",
          amber: "#B45309",
          "amber-soft": "#FFFBEB",
          rose: "#BE123C",
          "rose-soft": "#FFF1F2"
        }
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"]
      },
      borderRadius: {
        card: "0.75rem",
        admin: "1rem"
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 42, 67, 0.04), 0 8px 24px rgba(16, 42, 67, 0.04)",
        admin: "0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px -12px rgba(15, 23, 42, 0.12)",
        "admin-lg": "0 24px 60px -20px rgba(15, 23, 42, 0.25)"
      },
      transitionTimingFunction: {
        admin: "cubic-bezier(0.22, 1, 0.36, 1)"
      }
    }
  },
  plugins: []
};
