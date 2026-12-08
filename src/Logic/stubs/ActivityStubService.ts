import type { IActivityService } from "../interfaces/IActivityService";
import type { Activity, ActivityInput, ActivityQuery } from "../../Models/Activities";
import { stubDb } from "./stubDb";
import { StubCrud, patch } from "./StubCrud";
import { conflict, matchesSearch, nowIso, uuid } from "./stubUtils";

/** "150" / 150 → "150.00" like the back end's price string. */
export function toPriceString(price: string | number): string {
  return Number(price).toFixed(2);
}

export class ActivityStubService
  extends StubCrud<Activity, ActivityInput, Partial<ActivityInput>, ActivityQuery>
  implements IActivityService
{
  constructor() {
    super({
      entity: "Activity",
      collection: () => stubDb.activities,
      filter: (activity, query) => matchesSearch(query.search, activity.name, activity.description),
      sort: (a, b) => a.name.localeCompare(b.name),
      build: (input) => ({
        id: uuid(),
        ...input,
        price: toPriceString(input.price),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }),
      apply: (activity, input) =>
        patch(activity, { ...input, price: input.price === undefined ? undefined : toPriceString(input.price) }),
      beforeRemove: (activity) => {
        if (stubDb.activityReservations.some((booking) => booking.activityId === activity.id)) {
          conflict("This activity has bookings and can't be deleted");
        }
      },
      expand: (activity) => ({
        ...activity,
        _count: { reservations: stubDb.activityReservations.filter((b) => b.activityId === activity.id).length },
      }),
    });
  }
}
