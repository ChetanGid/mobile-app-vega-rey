// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

/**
 * Intl constructors that Hermes does NOT implement.
 *
 * These are the dangerous ones: they exist in Node (so jest passes) and in
 * every browser (so the web build renders), then throw
 * "undefined is not a constructor" the first time the screen using them mounts
 * on a device. TypeScript cannot catch it either, because lib.dom/es2020
 * declares all of them. Lint is the only place this gets caught before a user
 * does, so it is an error rather than a warning.
 */
const HERMES_MISSING_INTL = [
  'RelativeTimeFormat',
  'ListFormat',
  'DisplayNames',
  'Segmenter',
  'PluralRules',
  'DurationFormat',
];

/**
 * Components whose `className` NativeWind v5 does NOT process on native.
 *
 * Metro rewrites imports only for React Native CORE components. Anything
 * third-party receives `className` as an unrecognised prop and drops it — but
 * on WEB the same class compiles to real CSS and works. So the mistake renders
 * correctly in the browser and silently breaks on the device, with no error.
 *
 * This cost a full debugging session: `className="flex-1"` on a SafeAreaView
 * left every screen's container with no height, so the ScrollView inside
 * measured 0 and every tab rendered blank.
 *
 * Use a `style` object on these instead.
 */
const NO_CLASSNAME_ON = ['SafeAreaView', 'Link', 'DraggableFlatList', 'Svg'];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'expo-env.d.ts'],
  },
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...NO_CLASSNAME_ON.map((name) => ({
          selector: `JSXOpeningElement[name.name="${name}"] > JSXAttribute[name.name="className"]`,
          message:
            `NativeWind does not process className on <${name}> on native — it ` +
            `works on web and is silently dropped on the device. Use a style object.`,
        })),
        ...HERMES_MISSING_INTL.map((name) => ({
          selector: `MemberExpression[object.name="Intl"][property.name="${name}"]`,
          message:
            `Intl.${name} does not exist in Hermes — it works in jest and on web, ` +
            `then throws on device. Write the formatting by hand in src/lib/format.ts.`,
        })),
      ],
    },
  },
]);
