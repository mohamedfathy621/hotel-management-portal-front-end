import type { IClientService } from "../interfaces/IClientService";
import type { Paginated } from "../../Models/Api";
import type { Client, ClientInput, ClientQuery } from "../../Models/Portal";
import { stubDb } from "./stubDb";
import { branchRef } from "./stubRelations";
import { patch } from "./StubCrud";
import { conflict, delay, findOr404, matchesSearch, nowIso, paginate } from "./stubUtils";

export class ClientStubService implements IClientService {
  async list(query: ClientQuery = {}): Promise<Paginated<Client>> {
    const items = stubDb.clients
      .filter((c) => matchesSearch(query.search, c.name, c.email, c.phone))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => ({ ...c, _count: { reservations: stubDb.reservations.filter((r) => r.clientId === c.id).length } }));
    return paginate(items, query);
  }

  async getById(id: string): Promise<Client> {
    const client = findOr404(stubDb.clients, id, "Client");
    const reservations = stubDb.reservations
      .filter((r) => r.clientId === id)
      .sort((a, b) => b.dateFrom.localeCompare(a.dateFrom))
      .map((r) => {
        const room = stubDb.rooms.find((candidate) => candidate.reservationId === r.id);
        return {
          ...r,
          branch: branchRef(r.branchId, false),
          room: room ? { id: room.id, roomNumber: room.roomNumber, type: room.type } : null,
        };
      });
    return delay({ ...client, reservations });
  }

  async update(id: string, input: Partial<ClientInput>): Promise<Client> {
    const client = findOr404(stubDb.clients, id, "Client");
    const email = input.email?.toLowerCase();
    if (stubDb.clients.some((c) => c.id !== id && ((email && c.email === email) || (input.phone && c.phone === input.phone)))) {
      conflict("A client with this email or phone already exists");
    }
    patch(client, { ...input, email });
    client.updatedAt = nowIso();
    // Keep the guest account in sync, like the back end.
    const account = stubDb.users.find((u) => u.clientId === id);
    if (account) {
      if (input.name) account.name = input.name;
      if (email) account.email = email;
    }
    return delay(client);
  }
}
