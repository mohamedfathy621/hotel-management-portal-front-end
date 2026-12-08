import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IAttractionService } from "../interfaces/IAttractionService";
import type { Attraction, AttractionInput, AttractionQuery } from "../../Models/Dining";
import { CrudService } from "./CrudService";

export class AttractionService
  extends CrudService<Attraction, AttractionInput, Partial<AttractionInput>, AttractionQuery>
  implements IAttractionService
{
  public static inject = ["ISendRequest"] as const;
  constructor(sendRequest: ISendRequest) {
    super(sendRequest, "/attractions");
  }
}
