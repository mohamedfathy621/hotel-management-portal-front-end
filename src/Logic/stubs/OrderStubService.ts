import type { IOrderService } from "../interfaces/IOrderService";
import type { Order, OrderInput, OrderQuery } from "../../Models/Dining";
import { ApiError } from "../../Models/Api";
import { stubDb } from "./stubDb";
import { StubCrud } from "./StubCrud";
import { findOr404, nowIso, uuid } from "./stubUtils";

/** Every item must be on the restaurant's menu; returns the summed price. */
function priceItems(restaurantId: string, itemIds: string[]): number {
  findOr404(stubDb.restaurants, restaurantId, "Restaurant");
  const invalid = itemIds.filter(
    (id) => !stubDb.menuItems.some((i) => i.id === id && i.restaurantId === restaurantId),
  );
  if (invalid.length) {
    throw new ApiError(400, "Some items are not on this restaurant's menu", { items: [...new Set(invalid)] });
  }
  if (itemIds.length === 0) throw new ApiError(400, "An order needs at least one item");
  const total = itemIds.reduce((sum, id) => sum + Number(stubDb.menuItems.find((i) => i.id === id)!.price), 0);
  return Math.round(total * 100) / 100;
}

export class OrderStubService
  extends StubCrud<Order, OrderInput, Partial<OrderInput>, OrderQuery>
  implements IOrderService
{
  constructor() {
    super({
      entity: "Order",
      collection: () => stubDb.orders,
      filter: (o, query) =>
        (!query.restaurantId || o.restaurantId === query.restaurantId) &&
        (!query.from || new Date(o.date) >= new Date(query.from)) &&
        (!query.to || new Date(o.date) <= new Date(query.to)),
      sort: (a, b) => b.date.localeCompare(a.date),
      build: (input) => {
        const sum = priceItems(input.restaurantId, input.items);
        return {
          id: uuid(),
          restaurantId: input.restaurantId,
          items: [...input.items],
          totalPrice: input.totalPrice ?? sum,
          date: input.date ? new Date(input.date).toISOString() : nowIso(),
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
      },
      apply: (order, input) => {
        const restaurantId = input.restaurantId ?? order.restaurantId;
        const items = input.items ?? order.items;
        const repriced = input.items !== undefined || input.restaurantId !== undefined;
        const sum = repriced ? priceItems(restaurantId, items) : order.totalPrice;
        order.restaurantId = restaurantId;
        order.items = [...items];
        order.totalPrice = input.totalPrice ?? sum;
        if (input.date) order.date = new Date(input.date).toISOString();
      },
      expand: (o) => {
        const restaurant = stubDb.restaurants.find((r) => r.id === o.restaurantId);
        return {
          ...o,
          restaurant: restaurant && { id: restaurant.id, name: restaurant.name, branchId: restaurant.branchId },
          itemDetails: o.items.map((id) => {
            const item = stubDb.menuItems.find((i) => i.id === id);
            return item ? { id: item.id, name: item.name, price: item.price, restaurantId: item.restaurantId } : null;
          }),
        };
      },
    });
  }
}
