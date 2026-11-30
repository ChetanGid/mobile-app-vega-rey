/**
 * Expo app config — the single source of truth for per-environment native identity
 * (app name, iOS bundle identifier, Android package) and the API base URL.
 *
 * Driven by the APP_ENV environment variable: development | uat | production.
 * Values land in `extra`, and `src/config/env.ts` is the ONLY module that reads them.
 *
 *   APP_ENV=uat npx expo start
 *   APP_ENV=production eas build --profile production
 */
import type { ConfigContext, ExpoConfig } from 'expo/config';

type AppEnv = 'development' | 'uat' | 'production';

const APP_ENV = (process.env.APP_ENV ?? 'development') as AppEnv;

type EnvProfile = {
  name: string;
  bundleIdentifier: string;
  androidPackage: string;
  scheme: string;
  apiUrl: string;
};

/** Per-environment identity. Bundle IDs must be unique so all three can coexist on one device. */
const PROFILES: Record<AppEnv, EnvProfile> = {
  development: {
    name: 'Vega Rey (Dev)',
    bundleIdentifier: 'com.vegarey.mobileapp.dev',
    androidPackage: 'com.vegarey.mobileapp.dev',
    scheme: 'vegarey-dev',
    // Local LAN IP — a device on the same network cannot reach "localhost".
    apiUrl: process.env.API_URL ?? 'http://192.168.1.10:3000',
  },
  uat: {
    name: 'Vega Rey (UAT)',
    bundleIdentifier: 'com.vegarey.mobileapp.uat',
    androidPackage: 'com.vegarey.mobileapp.uat',
    scheme: 'vegarey-uat',
    apiUrl: process.env.API_URL ?? 'https://uat-api.example.com',
  },
  production: {
    name: 'Mobile App Vega Rey',
    bundleIdentifier: 'com.vegarey.mobileapp',
    androidPackage: 'com.vegarey.mobileapp',
    scheme: 'vegarey',
    apiUrl: process.env.API_URL ?? 'https://api.example.com',
  },
};

const profile = PROFILES[APP_ENV];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: profile.name,
  slug: 'mobile-app-vega-rey',
  version: '1.0.0',
  scheme: profile.scheme,
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    supportsTablet: true,
    bundleIdentifier: profile.bundleIdentifier,
  },
  android: {
    package: profile.androidPackage,
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  // Android and iOS are the real targets; web is here so `expo start --web`
  // works for quick layout checks. It needs react-dom + react-native-web.
  web: {
    bundler: 'metro',
    favicon: './assets/favicon.png',
  },
  plugins: ['expo-router', 'expo-secure-store'],
  experiments: {
    typedRoutes: true,
  },
  // Read only through src/config/env.ts — except `eas`, which EAS itself reads.
  extra: {
    /**
     * EAS project this app is linked to. Normally written by `eas init`, but
     * that only edits a static app.json; a dynamic config like this one has to
     * carry it by hand. Required before `eas build` will run.
     *
     * Not a secret — it identifies the project, it does not grant access.
     */
    eas: {
      projectId: '94c35ffa-36c3-4e00-bc6f-7ea650553e33',
    },
    APP_ENV,
    apiUrl: profile.apiUrl,
    // In-memory fake backend (src/api/mock*.ts). ON BY DEFAULT in development
    // so the app runs with no server and makes no network requests at all.
    // Opt out once the Node API exists:  MOCK_API=0 npx expo start
    // Always off for uat/production builds.
    MOCK_API: APP_ENV === 'development' && process.env.MOCK_API !== '0',
  },
});
