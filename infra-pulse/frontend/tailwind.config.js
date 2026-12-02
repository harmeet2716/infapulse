/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#07080a",
        charcoal: "#111318",
        graphite: "#181b22",
        neon: "#22ff88",
      },
    },
  },
  plugins: [],
};
