import type { ICrudService } from "./ICrudService";
import type { Activity, ActivityInput, ActivityQuery } from "../../Models/Activities";

/** Bookable activities. Delete fails (409) while the activity has bookings. */
export type IActivityService = ICrudService<Activity, ActivityInput, Partial<ActivityInput>, ActivityQuery>;
