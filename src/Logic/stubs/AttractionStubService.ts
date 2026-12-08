import type { IAttractionService } from "../interfaces/IAttractionService";
import type { Attraction, AttractionInput, AttractionQuery } from "../../Models/Dining";
import { stubDb } from "./stubDb";
import { branchRef } from "./stubRelations";
import { StubCrud, patch } from "./StubCrud";
import { findOr404, matchesSearch, nowIso, uuid } from "./stubUtils";

export class AttractionStubService
  extends StubCrud<Attraction, AttractionInput, Partial<AttractionInput>, AttractionQuery>
  implements IAttractionService
{
  constructor() {
    super({
      entity: "Attraction",
      collection: () => stubDb.attractions,
      filter: (a, query) =>
        (!query.branchId || a.branchId === query.branchId) &&
        matchesSearch(query.search, a.name, a.description, a.location),
      sort: (a, b) => a.name.localeCompare(b.name),
      build: (input) => {
        findOr404(stubDb.branches, input.branchId, "Branch");
        return { id: uuid(), ...input, createdAt: nowIso(), updatedAt: nowIso() };
      },
      apply: (attraction, input) => {
        if (input.branchId) findOr404(stubDb.branches, input.branchId, "Branch");
        patch(attraction, input);
      },
      expand: (a) => ({ ...a, branch: branchRef(a.branchId) }),
    });
  }
}
