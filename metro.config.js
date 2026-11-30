// Learn more https://docs.expo.io/guides/customizing-metro
/**
 * NativeWind v5 compiles Tailwind at build time through Metro.
 * Note: v5 drops the v4 `{ input: './global.css' }` option — the CSS file is
 * discovered from the import in app/_layout.tsx instead.
 */
const { getDefaultConfig } = require('expo/metro-config');
const { withNativewind } = require('nativewind/metro');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

module.exports = withNativewind(config);
