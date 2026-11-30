/** Auth domain types: credentials, tokens, and the signed-in user. */
export type User = {
  id: string;
  email: string;
  name: string;
};

export type LoginCredentials = {
  email: string;
  password: string;
};

export type RegisterPayload = LoginCredentials & {
  name: string;
};

/** Bearer tokens — stored in expo-secure-store, never in AsyncStorage. */
export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  /** Epoch ms when the access token expires, if the API reports it. */
  expiresAt?: number;
};

export type AuthSession = {
  user: User;
  tokens: AuthTokens;
};
