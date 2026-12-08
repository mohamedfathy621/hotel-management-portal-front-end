import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IRoomService } from "../interfaces/IRoomService";
import type { Room, RoomInput, RoomQuery } from "../../Models/Portal";
import { CrudService } from "./CrudService";

export class RoomService
  extends CrudService<Room, RoomInput, Partial<RoomInput>, RoomQuery>
  implements IRoomService
{
  public static inject = ["ISendRequest"] as const;
  constructor(sendRequest: ISendRequest) {
    super(sendRequest, "/rooms");
  }

  free(id: string): Promise<Room> {
    return this.update(id, { reservationId: null });
  }
}
