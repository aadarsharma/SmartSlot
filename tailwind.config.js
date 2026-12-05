/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-poppins)", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#fdf2f7",
          100: "#fbe4ee",
          200: "#f5c2d8",
          500: "#c13a73",
          600: "#a2255a",
          700: "#861c4b",
          900: "#4e1244",
        },
      },
    },
  },
  plugins: [],
};
