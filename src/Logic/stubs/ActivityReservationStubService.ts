import type { IActivityReservationService } from "../interfaces/IActivityReservationService";
import type {
  ActivityReservation,
  ActivityReservationInput,
  ActivityReservationQuery,
} from "../../Models/Activities";
import { stubDb } from "./stubDb";
import { clientRef } from "./stubRelations";
import { StubCrud } from "./StubCrud";
import { findOr404, nowIso, uuid } from "./stubUtils";

function defaultPrice(activityId: string, totalPersons: number): number {
  const activity = findOr404(stubDb.activities, activityId, "Activity");
  return Math.round(Number(activity.price) * totalPersons * 100) / 100;
}

export class ActivityReservationStubService
  extends StubCrud<
    ActivityReservation,
    ActivityReservationInput,
    Partial<ActivityReservationInput>,
    ActivityReservationQuery
  >
  implements IActivityReservationService
{
  constructor() {
    super({
      entity: "Activity reservation",
      collection: () => stubDb.activityReservations,
      filter: (booking, query) =>
        (!query.activityId || booking.activityId === query.activityId) &&
        (!query.clientId || booking.clientId === query.clientId) &&
        (!query.from || new Date(booking.date) >= new Date(query.from)) &&
        (!query.to || new Date(booking.date) <= new Date(query.to)),
      sort: (a, b) => a.date.localeCompare(b.date),
      build: (input) => {
        findOr404(stubDb.activities, input.activityId, "Activity");
        findOr404(stubDb.clients, input.clientId, "Client");
        return {
          id: uuid(),
          activityId: input.activityId,
          clientId: input.clientId,
          date: new Date(input.date).toISOString(),
          totalPersons: input.totalPersons,
          price: input.price ?? defaultPrice(input.activityId, input.totalPersons),
          discount: input.discount ?? null,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
      },
      apply: (booking, input) => {
        if (input.clientId) findOr404(stubDb.clients, input.clientId, "Client");
        const repriced = input.activityId !== undefined || input.totalPersons !== undefined;
        Object.assign(booking, {
          activityId: input.activityId ?? booking.activityId,
          clientId: input.clientId ?? booking.clientId,
          date: input.date ? new Date(input.date).toISOString() : booking.date,
          totalPersons: input.totalPersons ?? booking.totalPersons,
          discount: input.discount === undefined ? booking.discount : input.discount,
        });
        if (input.price !== undefined) booking.price = input.price;
        else if (repriced) booking.price = defaultPrice(booking.activityId, booking.totalPersons);
      },
      expand: (booking) => {
        const activity = stubDb.activities.find((a) => a.id === booking.activityId);
        return {
          ...booking,
          client: clientRef(booking.clientId),
          activity: activity && { id: activity.id, name: activity.name, price: activity.price },
        };
      },
    });
  }
}
