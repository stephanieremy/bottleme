/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.tsx",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
    "./UI/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: "#F5F0E8",
        bgAlt: "#EDE7D9",
        surface: "#FDFAF5",
        surfaceUp: "#F0E8D8",
        border: "#DDD4C0",
        borderStrong: "#C4B89A",
        terracotta: "#C4522A",
        terraMuted: "#E8C4AD",
        gold: "#A67C2E",
        goldMuted: "#EDE0B0",
        indigo: "#3D4F9E",
        indigoMuted: "#D0D6F5",
        sage: "#3D7A58",
        sageMuted: "#C4E0D0",
        ink: "#1E1A14",
        inkMid: "#6B5F4E",
        inkLight: "#A89880",
        error: "#B83020",
        errorMuted: "#F5DDD8",
        headerBg: "#1E1A14",
        // Palette spécifique à l'écran d'accueil
        homeBg: "#1A0C06",
        homeContent: "#FAF7F2",
        homeInk: "#2C1810",
        homeMuted: "#9B8F87",
        homeBorder: "#EDE8E1",
      },
    },
  },
  plugins: [],
};
