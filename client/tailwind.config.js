/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#FBF8F3", 
        surface: "#FFFFFF",
        ink: "#23211C",
        muted: "#6B655C",
        primary: {
          DEFAULT: "#D2492F", 
          dark: "#A83A24", 
        },
        accent: "#3F7A57",
        gold: "#E0A22B",
        line: "#EAE3D8",
      },
      fontFamily: {
        display: ['"Fraunces"', "serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
        caveat: ['"Caveat"', "cursive"],
      },
      borderRadius: {
        card: "14px",
      },
    },
  },
  plugins: [],
};
