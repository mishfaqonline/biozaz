/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#f6f7fb",
        surface: "#ffffff",
        ink: "#0f172a",
        muted: "#64748b",
        line: "#e2e8f0",
        brand: {
          ink: "#0f172a",
          sky: "#0ea5e9",
          teal: "#0d9488"
        }
      },
      borderRadius: {
        card: "1rem"
      }
    }
  },
  plugins: []
};
