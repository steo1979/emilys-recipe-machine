/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#f7f0e3",
        ink: "#162218",
        pine: "#23412f",
        ember: "#b65931",
        sand: "#e8d8bd",
        mist: "#fefbf5"
      },
      boxShadow: {
        card: "0 24px 60px rgba(22, 34, 24, 0.12)"
      },
      fontFamily: {
        display: ["Georgia", "Times New Roman", "serif"],
        body: ["Helvetica", "Arial", "sans-serif"]
      },
      backgroundImage: {
        "hero-glow":
          "radial-gradient(circle at top, rgba(182, 89, 49, 0.18), transparent 30%), radial-gradient(circle at right, rgba(35, 65, 47, 0.14), transparent 32%)"
      }
    }
  },
  plugins: []
};
