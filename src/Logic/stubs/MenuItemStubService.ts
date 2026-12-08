import type { IMenuItemService } from "../interfaces/IMenuItemService";
import type { MenuItem, MenuItemInput, MenuItemQuery } from "../../Models/Dining";
import { stubDb } from "./stubDb";
import { toPriceString } from "./ActivityStubService";
import { StubCrud, patch } from "./StubCrud";
import { findOr404, matchesSearch, nowIso, uuid } from "./stubUtils";

export class MenuItemStubService
  extends StubCrud<MenuItem, MenuItemInput, Partial<MenuItemInput>, MenuItemQuery>
  implements IMenuItemService
{
  constructor() {
    super({
      entity: "Item",
      collection: () => stubDb.menuItems,
      filter: (i, query) =>
        (!query.restaurantId || i.restaurantId === query.restaurantId) &&
        matchesSearch(query.search, i.name, i.description),
      sort: (a, b) => a.name.localeCompare(b.name),
      build: (input) => {
        findOr404(stubDb.restaurants, input.restaurantId, "Restaurant");
        return { id: uuid(), ...input, price: toPriceString(input.price), createdAt: nowIso(), updatedAt: nowIso() };
      },
      apply: (item, input) => {
        if (input.restaurantId) findOr404(stubDb.restaurants, input.restaurantId, "Restaurant");
        patch(item, { ...input, price: input.price === undefined ? undefined : toPriceString(input.price) });
      },
    });
  }
}
