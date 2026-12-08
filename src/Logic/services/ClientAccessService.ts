import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IClientAccessService } from "../interfaces/IClientAccessService";
import type { ActivateClientRequest, AuthSession, ClientInvitation } from "../../Models/Auth";
import { createApi, type Api } from "./apiHelpers";

export class ClientAccessService implements IClientAccessService {
  public static inject = ["ISendRequest"] as const;
  private api: Api;

  constructor(sendRequest: ISendRequest) {
    this.api = createApi(sendRequest);
  }

  sendInvitation(reservationId: string): Promise<ClientInvitation> {
    return this.api.post<ClientInvitation>("/client-access/invitations", { reservationId });
  }

  activate(request: ActivateClientRequest): Promise<AuthSession> {
    return this.api.post<AuthSession>("/client-access/activate", request);
  }
}
