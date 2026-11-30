/**
 * Tailwind v4 runs through PostCSS. Required by NativeWind v5.
 * Expo discovers postcss.config.js and postcss.config.mjs (not .cjs).
 */
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};
