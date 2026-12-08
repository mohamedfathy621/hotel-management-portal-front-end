import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IClientService } from "../interfaces/IClientService";
import type { Paginated } from "../../Models/Api";
import type { Client, ClientInput, ClientQuery } from "../../Models/Portal";
import { createApi, type Api } from "./apiHelpers";

export class ClientService implements IClientService {
  public static inject = ["ISendRequest"] as const;
  private api: Api;

  constructor(sendRequest: ISendRequest) {
    this.api = createApi(sendRequest);
  }

  list(query?: ClientQuery): Promise<Paginated<Client>> {
    return this.api.list<Client>("/clients", query);
  }

  getById(id: string): Promise<Client> {
    return this.api.get<Client>(`/clients/${id}`);
  }

  update(id: string, input: Partial<ClientInput>): Promise<Client> {
    return this.api.patch<Client>(`/clients/${id}`, input);
  }
}
