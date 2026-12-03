/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#f4f2fa", ink: "#241845", mute: "#5d5873", line: "#e0dbee", soft: "#ece7f8",
        p: "#3b2a6b", p2: "#4b3889", deep: "#241845", maroon: "#7a1014", gold: "#f2d400"
      },
      fontFamily: { sans: ["Kanit", '"Noto Sans Thai"', "system-ui", "sans-serif"] },
      boxShadow: { card: "5px 7px 15px #3b2a6b14", hero: "0 18px 40px #24184533" }
    }
  },
  plugins: []
};
