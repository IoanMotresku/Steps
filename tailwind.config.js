const {
  colors,
  fontFamilies,
  fontSizes,
  fontWeights,
  spacing,
  borderRadius,
} = require("./styles/theme");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: colors,
      fontFamily: fontFamilies,
      fontSize: fontSizes,
      fontWeight: fontWeights,
      spacing: spacing,
      borderRadius: borderRadius,
    },
  },
  plugins: [],
}