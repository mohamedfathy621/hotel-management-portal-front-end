import type { ICrudService } from "./ICrudService";
import type { MenuItem, MenuItemInput, MenuItemQuery } from "../../Models/Dining";

/** Menu items (price is a decimal string, e.g. "85.00"). */
export type IMenuItemService = ICrudService<MenuItem, MenuItemInput, Partial<MenuItemInput>, MenuItemQuery>;
