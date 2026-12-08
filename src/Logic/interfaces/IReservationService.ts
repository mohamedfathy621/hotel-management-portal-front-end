import type { Paginated } from "../../Models/Api";
import type {
  Reservation,
  ReservationCreateInput,
  ReservationDeleteResult,
  ReservationQuery,
  ReservationUpdateInput,
} from "../../Models/Portal";

/**
 * Reservations.
 * - create: either `clientId` or `client` ({ name, phone, email }) to create a new client;
 *   room optional (`roomId` | `roomNumber`); `branchId` may come from the room.
 * - update: `roomId: null` unassigns the room, `discount: null` removes the discount.
 * - remove: frees the room; deletes the client when it was their last reservation.
 */
export interface IReservationService {
  list(query?: ReservationQuery): Promise<Paginated<Reservation>>;
  getById(id: string): Promise<Reservation>;
  create(input: ReservationCreateInput): Promise<Reservation>;
  update(id: string, input: ReservationUpdateInput): Promise<Reservation>;
  remove(id: string): Promise<ReservationDeleteResult>;
}
