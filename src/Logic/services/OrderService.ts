import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IOrderService } from "../interfaces/IOrderService";
import type { Order, OrderInput, OrderQuery } from "../../Models/Dining";
import { CrudService } from "./CrudService";

export class OrderService
  extends CrudService<Order, OrderInput, Partial<OrderInput>, OrderQuery>
  implements IOrderService
{
  public static inject = ["ISendRequest"] as const;
  constructor(sendRequest: ISendRequest) {
    super(sendRequest, "/orders");
  }
}
