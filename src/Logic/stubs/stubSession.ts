import { ApiError } from "../../Models/Api";
import type { AuthTokens } from "../../Models/Auth";
import { tokenStorage } from "../services/tokenStorage";
import { stubDb, type StubUser } from "./stubDb";

const PREFIX = "stub-access.";

export function stubTokensFor(userId: string): AuthTokens {
  return { accessToken: `${PREFIX}${userId}`, refreshToken: `stub-refresh.${userId}` };
}

/** The stub user behind the stored (fake) token, like the back end's `req.user`. */
export function currentStubUser(): StubUser {
  const token = tokenStorage.getAccessToken();
  const id = token?.startsWith(PREFIX) ? token.slice(PREFIX.length) : null;
  const user = stubDb.users.find((candidate) => candidate.id === id);
  if (!user) throw new ApiError(401, "Authentication token is required");
  if (!user.isActive) throw new ApiError(403, "Account is deactivated");
  return user;
}

export function isStubStaff(user: StubUser): boolean {
  return user.role !== "CLIENT";
}
