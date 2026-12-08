import type { ICrudService } from "./ICrudService";
import type { Restaurant, RestaurantInput, RestaurantQuery } from "../../Models/Dining";

/** Restaurants. getById includes the menu (items). Delete fails (409) while it has orders; its items go with it. */
export type IRestaurantService = ICrudService<Restaurant, RestaurantInput, Partial<RestaurantInput>, RestaurantQuery>;
