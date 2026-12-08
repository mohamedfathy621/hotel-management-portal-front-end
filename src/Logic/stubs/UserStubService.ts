import type { IUserService } from "../interfaces/IUserService";
import type { RegisterUserRequest, User } from "../../Models/Auth";
import { publicUser, stubDb } from "./stubDb";
import { conflict, delay, findOr404, nowIso, uuid } from "./stubUtils";

export class UserStubService implements IUserService {
  async register(request: RegisterUserRequest): Promise<User> {
    const email = request.email.trim().toLowerCase();
    if (stubDb.users.some((user) => user.email === email)) {
      conflict("A record with this email already exists");
    }
    const user = {
      id: uuid(),
      name: request.name.trim(),
      email,
      password: request.password,
      role: request.role ?? "STAFF",
      isActive: true,
      clientId: null,
      expiresAt: null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    stubDb.users.push(user);
    return delay(publicUser(user));
  }

  async getById(id: string): Promise<User> {
    return delay(publicUser(findOr404(stubDb.users, id, "User")));
  }

  async activate(id: string): Promise<User> {
    return this.setActive(id, true);
  }

  async deactivate(id: string): Promise<User> {
    return this.setActive(id, false);
  }

  private setActive(id: string, isActive: boolean) {
    const user = findOr404(stubDb.users, id, "User");
    user.isActive = isActive;
    user.updatedAt = nowIso();
    return delay(publicUser(user));
  }
}
