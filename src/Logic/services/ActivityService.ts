import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IActivityService } from "../interfaces/IActivityService";
import type { Activity, ActivityInput, ActivityQuery } from "../../Models/Activities";
import { CrudService } from "./CrudService";

export class ActivityService
  extends CrudService<Activity, ActivityInput, Partial<ActivityInput>, ActivityQuery>
  implements IActivityService
{
  public static inject = ["ISendRequest"] as const;
  constructor(sendRequest: ISendRequest) {
    super(sendRequest, "/activities");
  }
}
