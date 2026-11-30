/**
 * Babel config. `babel-preset-expo` already wires up expo-router and — because
 * react-native-worklets is installed — the Reanimated 4 worklets plugin.
 * Do not add `react-native-reanimated/plugin` by hand; it is obsolete in v4.
 */
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
  };
};
