import type { RegisterUserRequest, User } from "../../Models/Auth";

/** Staff accounts (ADMIN only, except register which is public without a role). */
export interface IUserService {
  register(request: RegisterUserRequest): Promise<User>;
  getById(id: string): Promise<User>;
  activate(id: string): Promise<User>;
  deactivate(id: string): Promise<User>;
}
