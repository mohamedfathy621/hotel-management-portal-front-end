import type { Paginated } from "../../Models/Api";
import type { Client, ClientInput, ClientQuery } from "../../Models/Portal";

/** Clients are created / deleted through reservations; here they are only read and updated. */
export interface IClientService {
  /** `search` matches name, email and phone. */
  list(query?: ClientQuery): Promise<Paginated<Client>>;
  /** Includes the client's reservations. */
  getById(id: string): Promise<Client>;
  update(id: string, input: Partial<ClientInput>): Promise<Client>;
}
