import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IRoomServiceService } from "../interfaces/IRoomServiceService";
import type { Paginated } from "../../Models/Api";
import type { RoomServiceQuery, RoomServiceRequest } from "../../Models/Live";
import { createApi, type Api } from "./apiHelpers";

export class RoomServiceService implements IRoomServiceService {
  public static inject = ["ISendRequest"] as const;
  private api: Api;

  constructor(sendRequest: ISendRequest) {
    this.api = createApi(sendRequest);
  }

  request(message: string): Promise<RoomServiceRequest> {
    return this.api.post<RoomServiceRequest>("/room-service", { message });
  }

  list(query?: RoomServiceQuery): Promise<Paginated<RoomServiceRequest>> {
    return this.api.list<RoomServiceRequest>("/room-service", query);
  }

  resolve(id: string, note?: string): Promise<RoomServiceRequest> {
    return this.api.patch<RoomServiceRequest>(`/room-service/${id}/resolve`, note ? { note } : {});
  }
}
