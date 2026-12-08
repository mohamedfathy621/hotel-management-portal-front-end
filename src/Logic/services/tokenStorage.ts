import type { AuthTokens } from "../../Models/Auth";

const ACCESS_KEY = "hotel.accessToken";
const REFRESH_KEY = "hotel.refreshToken";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // storage unavailable (private mode); tokens live for this page only
  }
}

/** Persists the JWT pair. Used by the Axios transport and the auth service. */
export const tokenStorage = {
  getAccessToken: () => read(ACCESS_KEY),
  getRefreshToken: () => read(REFRESH_KEY),
  setTokens: ({ accessToken, refreshToken }: AuthTokens) => {
    write(ACCESS_KEY, accessToken);
    write(REFRESH_KEY, refreshToken);
  },
  clear: () => {
    write(ACCESS_KEY, null);
    write(REFRESH_KEY, null);
  },
};
