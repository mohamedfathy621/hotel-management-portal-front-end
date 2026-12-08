import type { IAuthService } from "../interfaces/IAuthService";
import type { AuthSession, LoginRequest, User } from "../../Models/Auth";
import { ApiError } from "../../Models/Api";
import { tokenStorage } from "../services/tokenStorage";
import { publicUser, stubDb } from "./stubDb";
import { currentStubUser, stubTokensFor } from "./stubSession";
import { delay } from "./stubUtils";

/** Demo logins: admin@hotel.local / Admin@12345, manager@…, staff@…, guest@hotel.local / Guest@1234. */
export class AuthStubService implements IAuthService {
  async login({ email, password }: LoginRequest): Promise<AuthSession> {
    const user = stubDb.users.find(
      (candidate) => candidate.email === email.toLowerCase() && candidate.password === password,
    );
    if (!user) throw new ApiError(401, "Invalid email or password");
    if (!user.isActive) throw new ApiError(403, "Account is deactivated");
    const session = { user: publicUser(user), ...stubTokensFor(user.id) };
    this.storeSession(session);
    return delay(session);
  }

  async logout(): Promise<void> {
    tokenStorage.clear();
  }

  async me(): Promise<User> {
    return delay(publicUser(currentStubUser()));
  }

  hasSession(): boolean {
    return tokenStorage.getRefreshToken() !== null;
  }

  storeSession(session: AuthSession): void {
    tokenStorage.setTokens(session);
  }
}
