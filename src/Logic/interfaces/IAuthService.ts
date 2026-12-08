import type { AuthSession, LoginRequest, User } from "../../Models/Auth";

export interface IAuthService {
  /** Logs in and persists the token pair. */
  login(request: LoginRequest): Promise<AuthSession>;
  /** Revokes the refresh token (best effort) and clears stored tokens. */
  logout(): Promise<void>;
  /** The user behind the stored access token. */
  me(): Promise<User>;
  /** True when a token pair is stored (the session may still be expired). */
  hasSession(): boolean;
  /** Persists a session obtained elsewhere (e.g. guest activation). */
  storeSession(session: AuthSession): void;
}
