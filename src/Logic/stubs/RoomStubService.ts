import type { IRoomService } from "../interfaces/IRoomService";
import type { Room, RoomInput, RoomQuery } from "../../Models/Portal";
import { stubDb } from "./stubDb";
import { branchRef } from "./stubRelations";
import { StubCrud, patch } from "./StubCrud";
import { badRequest, conflict, findOr404, nowIso, uuid } from "./stubUtils";

/** Same rules as the back end: unique number, existing branch, one reservation per room. */
function checkRoom(room: Pick<Room, "id" | "roomNumber" | "branchId" | "reservationId">) {
  if (stubDb.rooms.some((other) => other.id !== room.id && other.roomNumber === room.roomNumber)) {
    conflict("A record with this roomNumber already exists");
  }
  findOr404(stubDb.branches, room.branchId, "Branch");
  if (room.reservationId) {
    const reservation = findOr404(stubDb.reservations, room.reservationId, "Reservation");
    if (reservation.branchId !== room.branchId) {
      badRequest("The reservation belongs to another branch");
    }
    if (stubDb.rooms.some((other) => other.id !== room.id && other.reservationId === room.reservationId)) {
      conflict("The reservation is already assigned to another room");
    }
  }
}

export class RoomStubService
  extends StubCrud<Room, RoomInput, Partial<RoomInput>, RoomQuery>
  implements IRoomService
{
  constructor() {
    super({
      entity: "Room",
      collection: () => stubDb.rooms,
      filter: (room, query) =>
        (!query.branchId || room.branchId === query.branchId) &&
        (!query.type || room.type === query.type) &&
        (query.available === undefined || (room.reservationId === null) === query.available),
      sort: (a, b) => a.roomNumber.localeCompare(b.roomNumber),
      build: (input) => {
        const room: Room = {
          id: uuid(),
          ...input,
          reservationId: input.reservationId ?? null,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        checkRoom(room);
        return room;
      },
      apply: (room, input) => {
        checkRoom({ ...room, ...stripUndefined(input) });
        patch(room, input);
      },
      expand: (room) => ({
        ...room,
        branch: branchRef(room.branchId),
        reservation: stubDb.reservations.find((r) => r.id === room.reservationId) ?? null,
      }),
    });
  }

  free(id: string): Promise<Room> {
    return this.update(id, { reservationId: null });
  }
}

function stripUndefined<T extends object>(input: T): Partial<T> {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined)) as Partial<T>;
}
