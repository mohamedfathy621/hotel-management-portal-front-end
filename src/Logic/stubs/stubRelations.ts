import { stubDb } from "./stubDb";
import type { BranchRef } from "../../Models/Portal";

/** Relation lookups shared by stub services (mirror the back end's `include`s). */
export function branchRef(branchId: string, withLocation = true): BranchRef | undefined {
  const branch = stubDb.branches.find((candidate) => candidate.id === branchId);
  if (!branch) return undefined;
  return withLocation
    ? { id: branch.id, name: branch.name, location: branch.location }
    : { id: branch.id, name: branch.name };
}

export function clientRef(clientId: string) {
  const client = stubDb.clients.find((candidate) => candidate.id === clientId);
  return client
    ? { id: client.id, name: client.name, email: client.email, phone: client.phone }
    : undefined;
}
