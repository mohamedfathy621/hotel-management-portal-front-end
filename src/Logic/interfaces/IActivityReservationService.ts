import type { ICrudService } from "./ICrudService";
import type {
  ActivityReservation,
  ActivityReservationInput,
  ActivityReservationQuery,
} from "../../Models/Activities";

/**
 * Activity bookings. Omitted `price` = activity price × totalPersons (recomputed on update when
 * the activity or totalPersons change). `discount: null` removes the discount.
 */
export type IActivityReservationService = ICrudService<
  ActivityReservation,
  ActivityReservationInput,
  Partial<ActivityReservationInput>,
  ActivityReservationQuery
>;
