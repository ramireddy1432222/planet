/** @type {import('tailwindcss').Config} */
module.exports = {
  // Paths to every file that uses NativeWind classes. This project keeps its
  // code in src/ (screens in src/app, the rest in src/components, src/features …).
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {},
  },
  plugins: [],
};
