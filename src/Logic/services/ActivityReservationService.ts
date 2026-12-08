import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IActivityReservationService } from "../interfaces/IActivityReservationService";
import type {
  ActivityReservation,
  ActivityReservationInput,
  ActivityReservationQuery,
} from "../../Models/Activities";
import { CrudService } from "./CrudService";

export class ActivityReservationService
  extends CrudService<
    ActivityReservation,
    ActivityReservationInput,
    Partial<ActivityReservationInput>,
    ActivityReservationQuery
  >
  implements IActivityReservationService
{
  public static inject = ["ISendRequest"] as const;
  constructor(sendRequest: ISendRequest) {
    super(sendRequest, "/activity-reservations");
  }
}
