/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: { extend: {
    colors: {
      canvas:"#F4F5F7", surface:"#FFFFFF", edge:"#E4E5E9",
      ink:"#1B1A1F", soft:"#6B7280", brand:"#3B2233", "brand-2":"#A23A55",
      ok:"#15803D", warn:"#B45309", info:"#1D4ED8", danger:"#B91C1C"
    },
    fontFamily: { sans:["var(--font-figtree)","system-ui","sans-serif"] }
  }},
  plugins: []
};
