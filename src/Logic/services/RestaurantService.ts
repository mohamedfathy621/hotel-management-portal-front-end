import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IRestaurantService } from "../interfaces/IRestaurantService";
import type { Restaurant, RestaurantInput, RestaurantQuery } from "../../Models/Dining";
import { CrudService } from "./CrudService";

export class RestaurantService
  extends CrudService<Restaurant, RestaurantInput, Partial<RestaurantInput>, RestaurantQuery>
  implements IRestaurantService
{
  public static inject = ["ISendRequest"] as const;
  constructor(sendRequest: ISendRequest) {
    super(sendRequest, "/restaurants");
  }
}
