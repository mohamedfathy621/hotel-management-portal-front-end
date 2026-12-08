import type { ICrudService } from "./ICrudService";
import type { Order, OrderInput, OrderQuery } from "../../Models/Dining";

/** Restaurant orders (staff only). items = item ids, repeated per unit; every item must be on the restaurant's menu. Omitted totalPrice = sum of item prices (recomputed when items / restaurant change); omitted date = now. Responses include itemDetails. */
export type IOrderService = ICrudService<Order, OrderInput, Partial<OrderInput>, OrderQuery>;
