import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IAuthService } from "../interfaces/IAuthService";
import type { AuthSession, LoginRequest, User } from "../../Models/Auth";
import { createApi, type Api } from "./apiHelpers";
import { tokenStorage } from "./tokenStorage";

export class AuthService implements IAuthService {
  public static inject = ["ISendRequest"] as const;
  private api: Api;

  constructor(sendRequest: ISendRequest) {
    this.api = createApi(sendRequest);
  }

  async login(request: LoginRequest): Promise<AuthSession> {
    const session = await this.api.post<AuthSession>("/auth/login", request);
    this.storeSession(session);
    return session;
  }

  async logout(): Promise<void> {
    const refreshToken = tokenStorage.getRefreshToken();
    tokenStorage.clear();
    if (refreshToken) {
      await this.api.post("/auth/logout", { refreshToken }).catch(() => undefined);
    }
  }

  me(): Promise<User> {
    return this.api.get<User>("/auth/me");
  }

  hasSession(): boolean {
    return tokenStorage.getRefreshToken() !== null;
  }

  storeSession(session: AuthSession): void {
    tokenStorage.setTokens(session);
  }
}
