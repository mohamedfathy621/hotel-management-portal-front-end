import type { ICrudService } from "./ICrudService";
import type { Room, RoomInput, RoomQuery } from "../../Models/Portal";

/**
 * Rooms. `update(id, { reservationId })` assigns a reservation (same branch, not held by
 * another room); `reservationId: null` frees the room.
 */
export interface IRoomService extends ICrudService<Room, RoomInput, Partial<RoomInput>, RoomQuery> {
  free(id: string): Promise<Room>;
}
