import type { IRestaurantService } from "../interfaces/IRestaurantService";
import type { Restaurant, RestaurantInput, RestaurantQuery } from "../../Models/Dining";
import { stubDb } from "./stubDb";
import { branchRef } from "./stubRelations";
import { StubCrud, patch } from "./StubCrud";
import { conflict, findOr404, matchesSearch, nowIso, uuid } from "./stubUtils";

export class RestaurantStubService
  extends StubCrud<Restaurant, RestaurantInput, Partial<RestaurantInput>, RestaurantQuery>
  implements IRestaurantService
{
  constructor() {
    super({
      entity: "Restaurant",
      collection: () => stubDb.restaurants,
      filter: (r, query) => (!query.branchId || r.branchId === query.branchId) && matchesSearch(query.search, r.name),
      sort: (a, b) => a.name.localeCompare(b.name),
      build: (input) => {
        findOr404(stubDb.branches, input.branchId, "Branch");
        return { id: uuid(), ...input, createdAt: nowIso(), updatedAt: nowIso() };
      },
      apply: (restaurant, input) => {
        if (input.branchId) findOr404(stubDb.branches, input.branchId, "Branch");
        patch(restaurant, input);
      },
      beforeRemove: (restaurant) => {
        if (stubDb.orders.some((o) => o.restaurantId === restaurant.id)) {
          conflict("This restaurant has orders and can't be deleted");
        }
        stubDb.menuItems = stubDb.menuItems.filter((i) => i.restaurantId !== restaurant.id);
      },
      expand: (r) => ({
        ...r,
        branch: branchRef(r.branchId, false),
        _count: {
          items: stubDb.menuItems.filter((i) => i.restaurantId === r.id).length,
          orders: stubDb.orders.filter((o) => o.restaurantId === r.id).length,
        },
      }),
    });
  }

  async getById(id: string): Promise<Restaurant> {
    const restaurant = await super.getById(id);
    return {
      ...restaurant,
      items: stubDb.menuItems.filter((i) => i.restaurantId === id).sort((a, b) => a.name.localeCompare(b.name)),
    };
  }
}
