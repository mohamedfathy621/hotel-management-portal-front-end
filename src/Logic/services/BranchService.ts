import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IBranchService } from "../interfaces/IBranchService";
import type { Branch, BranchInput, BranchQuery } from "../../Models/Portal";
import { CrudService } from "./CrudService";

export class BranchService
  extends CrudService<Branch, BranchInput, Partial<BranchInput>, BranchQuery>
  implements IBranchService
{
  public static inject = ["ISendRequest"] as const;
  constructor(sendRequest: ISendRequest) {
    super(sendRequest, "/branches");
  }
}
