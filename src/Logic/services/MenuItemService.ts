import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IMenuItemService } from "../interfaces/IMenuItemService";
import type { MenuItem, MenuItemInput, MenuItemQuery } from "../../Models/Dining";
import { CrudService } from "./CrudService";

export class MenuItemService
  extends CrudService<MenuItem, MenuItemInput, Partial<MenuItemInput>, MenuItemQuery>
  implements IMenuItemService
{
  public static inject = ["ISendRequest"] as const;
  constructor(sendRequest: ISendRequest) {
    super(sendRequest, "/menu-items");
  }
}
