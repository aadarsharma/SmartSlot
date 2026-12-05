const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./lib/**/*.js"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "var(--font-inter)", "Segoe UI", "sans-serif"],
      },
      colors: {
        // Theme tokens, defined for light and dark in globals.css
        page: token("page"),
        surface: token("surface"),
        soft: token("soft"),
        ink: token("ink"),
        body: token("body"),
        muted: token("muted"),
        line: token("line"),
        accent: token("accent"),
        tint: token("tint"),
        brand: { 500: "#c13a73", 600: "#a2255a", 700: "#861c4b", 900: "#4e1244" },
      },
      boxShadow: { float: "0 24px 60px -20px rgb(0 0 0 / 0.22)" },
      keyframes: { rise: { from: { opacity: 0, transform: "translateY(14px)" }, to: { opacity: 1, transform: "none" } } },
      animation: { rise: "rise .7s cubic-bezier(.2,.7,.2,1) both" },
    },
  },
  plugins: [],
};
