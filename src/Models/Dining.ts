import type { ListQuery } from "./Api";
import type { BranchRef } from "./Portal";

export interface Attraction {
  id: string;
  name: string;
  description: string;
  location: string;
  distance: string;
  branchId: string;
  createdAt: string;
  updatedAt: string;
  branch?: BranchRef;
}

export interface AttractionInput {
  name: string;
  description: string;
  location: string;
  distance: string;
  branchId: string;
}

export interface AttractionQuery extends ListQuery {
  branchId?: string;
  search?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  branchId: string;
  createdAt: string;
  updatedAt: string;
  branch?: BranchRef;
  _count?: { items: number; orders: number };
  items?: MenuItem[];
}

export interface RestaurantInput {
  name: string;
  branchId: string;
}

export interface RestaurantQuery extends ListQuery {
  branchId?: string;
  search?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  /** Decimal string, e.g. "85.00". */
  price: string;
  restaurantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItemInput {
  name: string;
  description: string;
  price: string;
  restaurantId: string;
}

export interface MenuItemQuery extends ListQuery {
  restaurantId?: string;
  search?: string;
}

export interface OrderItemDetail {
  id: string;
  name: string;
  price: string;
  restaurantId: string;
}

export interface Order {
  id: string;
  totalPrice: number;
  date: string;
  /** Item ids; an id repeats once per unit ordered. */
  items: string[];
  restaurantId: string;
  createdAt: string;
  updatedAt: string;
  restaurant?: { id: string; name: string; branchId: string };
  itemDetails?: (OrderItemDetail | null)[];
}

export interface OrderInput {
  restaurantId: string;
  items: string[];
  totalPrice?: number;
  date?: string;
}

export interface OrderQuery extends ListQuery {
  restaurantId?: string;
  from?: string;
  to?: string;
}
