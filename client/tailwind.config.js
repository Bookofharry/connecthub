/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        mist: "#f4f7fb",
        brand: "#2f6fed",
        teal: "#14b8a6"
      }
    }
  },
  plugins: []
};
