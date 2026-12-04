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
        }
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"]
      },
      borderRadius: {
        card: "0.75rem"
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 42, 67, 0.04), 0 8px 24px rgba(16, 42, 67, 0.04)"
      }
    }
  },
  plugins: []
};
