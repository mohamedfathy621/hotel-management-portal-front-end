import type { Paginated } from "../../Models/Api";
import type { RoomServiceQuery, RoomServiceRequest } from "../../Models/Live";

/**
 * Room service. Guests request during a stay in progress (400 otherwise); staff are notified
 * live (room_service:requested) and resolve (409 if already resolved); the guest is notified
 * (room_service:resolved). Guests only list their own requests.
 */
export interface IRoomServiceService {
  request(message: string): Promise<RoomServiceRequest>;
  list(query?: RoomServiceQuery): Promise<Paginated<RoomServiceRequest>>;
  resolve(id: string, note?: string): Promise<RoomServiceRequest>;
}
