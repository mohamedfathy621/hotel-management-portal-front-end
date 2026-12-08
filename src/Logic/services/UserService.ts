import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IUserService } from "../interfaces/IUserService";
import type { RegisterUserRequest, User } from "../../Models/Auth";
import { createApi, type Api } from "./apiHelpers";

export class UserService implements IUserService {
  public static inject = ["ISendRequest"] as const;
  private api: Api;

  constructor(sendRequest: ISendRequest) {
    this.api = createApi(sendRequest);
  }

  register(request: RegisterUserRequest): Promise<User> {
    return this.api.post<User>("/users/register", request);
  }

  getById(id: string): Promise<User> {
    return this.api.get<User>(`/users/${id}`);
  }

  activate(id: string): Promise<User> {
    return this.api.patch<User>(`/users/${id}/activate`);
  }

  deactivate(id: string): Promise<User> {
    return this.api.patch<User>(`/users/${id}/deactivate`);
  }
}
