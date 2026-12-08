import type { IBranchService } from "../interfaces/IBranchService";
import type { Branch, BranchInput, BranchQuery } from "../../Models/Portal";
import { stubDb } from "./stubDb";
import { StubCrud, patch } from "./StubCrud";
import { conflict, matchesSearch, nowIso, uuid } from "./stubUtils";

export class BranchStubService
  extends StubCrud<Branch, BranchInput, Partial<BranchInput>, BranchQuery>
  implements IBranchService
{
  constructor() {
    super({
      entity: "Branch",
      collection: () => stubDb.branches,
      filter: (branch, query) => matchesSearch(query.search, branch.name, branch.location),
      sort: (a, b) => b.createdAt.localeCompare(a.createdAt),
      build: (input) => ({ id: uuid(), ...input, createdAt: nowIso(), updatedAt: nowIso() }),
      apply: (branch, input) => patch(branch, input),
      beforeRemove: (branch) => {
        const counts = countsFor(branch.id);
        if (counts.rooms || counts.reservations || counts.restaurants) {
          conflict("Branch still has rooms, reservations or restaurants");
        }
        // Attractions describe the branch's surroundings and go with it.
        stubDb.attractions = stubDb.attractions.filter((a) => a.branchId !== branch.id);
      },
      expand: (branch) => ({ ...branch, _count: countsFor(branch.id) }),
    });
  }

  async getById(id: string): Promise<Branch> {
    const branch = await super.getById(id);
    return {
      ...branch,
      rooms: stubDb.rooms
        .filter((room) => room.branchId === id)
        .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber)),
    };
  }
}

function countsFor(branchId: string) {
  return {
    rooms: stubDb.rooms.filter((room) => room.branchId === branchId).length,
    reservations: stubDb.reservations.filter((r) => r.branchId === branchId).length,
    restaurants: stubDb.restaurants.filter((r) => r.branchId === branchId).length,
  };
}
