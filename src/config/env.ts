/**
 * The ONLY module that reads values out of the Expo config.
 * Everything else imports `env` from here, so swapping the config source
 * (or stubbing it in tests) touches exactly one file.
 *
 * This module must NEVER throw at import time. It is pulled in by the API
 * client, which the auth provider loads inside the root layout — so throwing
 * here is an unrecoverable red screen before any UI can render. A bad or
 * missing config degrades to safe defaults and is reported via
 * `env.configProblems`, which the More screen displays.
 */
import Constants from 'expo-constants';

export type AppEnv = 'development' | 'uat' | 'production';

type Extra = {
  APP_ENV?: AppEnv;
  apiUrl?: string;
  /** Dev-only: use the in-memory fake backend in src/api/mock*.ts. */
  MOCK_API?: boolean;
};

/**
 * `expoConfig` can be null very early in startup, or when a cached manifest is
 * served, so every access is optional and the result is treated as untrusted.
 */
const extra: Extra = (() => {
  try {
    return (Constants.expoConfig?.extra ?? {}) as Extra;
  } catch {
    return {};
  }
})();

const problems: string[] = [];

function readString(value: string | undefined, key: string, fallback: string): string {
  if (typeof value === 'string' && value.length > 0) return value;
  problems.push(`Missing "${key}" in app config extra — using "${fallback}".`);
  return fallback;
}

const VALID_ENVS: AppEnv[] = ['development', 'uat', 'production'];

function readAppEnv(value: AppEnv | undefined): AppEnv {
  if (value && VALID_ENVS.includes(value)) return value;
  problems.push('Missing or invalid "APP_ENV" in app config extra — assuming development.');
  return 'development';
}

const appEnv = readAppEnv(extra.APP_ENV);
const apiUrl = readString(extra.apiUrl, 'apiUrl', 'http://localhost:3000').replace(/\/+$/, '');

export const env = {
  appEnv,
  apiUrl,
  /**
   * When true, every API module serves from src/api/mock*.ts and NOTHING
   * hits the network. Default in development; force-disabled in production.
   * If the config could not be read at all, default to mocks rather than
   * firing requests at a URL we are not confident in.
   */
  mockApi:
    appEnv !== 'production' && (extra.MOCK_API === true || problems.length > 0),
  /** Empty when the config loaded cleanly. Surfaced in the More screen. */
  configProblems: problems as readonly string[],
} as const;

export const isProduction = env.appEnv === 'production';
export const isDevelopment = env.appEnv === 'development';
