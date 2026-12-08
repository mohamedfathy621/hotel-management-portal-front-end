import type { IReservationService } from "../interfaces/IReservationService";
import type { Paginated } from "../../Models/Api";
import type {
  Reservation,
  ReservationCreateInput,
  ReservationDeleteResult,
  ReservationQuery,
  ReservationUpdateInput,
  Room,
} from "../../Models/Portal";
import { stubDb } from "./stubDb";
import { branchRef, clientRef } from "./stubRelations";
import { badRequest, conflict, delay, findOr404, notFound, nowIso, paginate, uuid } from "./stubUtils";

function expand(reservation: Reservation): Reservation {
  const room = stubDb.rooms.find((candidate) => candidate.reservationId === reservation.id);
  return {
    ...reservation,
    client: clientRef(reservation.clientId),
    branch: branchRef(reservation.branchId),
    room: room ? { id: room.id, roomNumber: room.roomNumber, type: room.type, price: room.price } : null,
  };
}

function checkDates(dateFrom: string, dateTo: string) {
  if (new Date(dateTo) <= new Date(dateFrom)) badRequest("dateTo must be after dateFrom");
}

function findRoom(roomId?: string, roomNumber?: string): Room | undefined {
  if (roomId) return findOr404(stubDb.rooms, roomId, "Room");
  if (roomNumber) {
    return stubDb.rooms.find((room) => room.roomNumber === roomNumber) ?? notFound("Room");
  }
  return undefined;
}

function checkRoomFree(room: Room, branchId: string, reservationId?: string) {
  if (room.branchId !== branchId) badRequest("The room belongs to another branch");
  if (room.reservationId && room.reservationId !== reservationId) {
    conflict(`Room ${room.roomNumber} already holds a reservation`);
  }
}

/** Same rules as the back end's reservation service, on the shared stub DB. */
export class ReservationStubService implements IReservationService {
  async list(query: ReservationQuery = {}): Promise<Paginated<Reservation>> {
    const items = stubDb.reservations
      .filter(
        (r) =>
          (!query.branchId || r.branchId === query.branchId) &&
          (!query.clientId || r.clientId === query.clientId),
      )
      .sort((a, b) => b.dateFrom.localeCompare(a.dateFrom))
      .map(expand);
    return paginate(items, query);
  }

  async getById(id: string): Promise<Reservation> {
    return delay(expand(findOr404(stubDb.reservations, id, "Reservation")));
  }

  async create(input: ReservationCreateInput): Promise<Reservation> {
    checkDates(input.dateFrom, input.dateTo);
    const room = findRoom(input.roomId, input.roomNumber);
    const branchId = input.branchId ?? room?.branchId ?? badRequest("branchId is required when no room is provided");
    findOr404(stubDb.branches, branchId, "Branch");
    if (room) checkRoomFree(room, branchId);

    let clientId = input.clientId;
    if (clientId) {
      findOr404(stubDb.clients, clientId, "Client");
    } else if (input.client) {
      const { email, phone, name } = input.client;
      if (stubDb.clients.some((c) => c.email === email.toLowerCase() || c.phone === phone)) {
        conflict("A client with this email or phone already exists");
      }
      clientId = uuid();
      stubDb.clients.push({ id: clientId, name, phone, email: email.toLowerCase(), createdAt: nowIso(), updatedAt: nowIso() });
    } else {
      badRequest("Client data (name, phone, email) is required when clientId is not provided");
    }

    const reservation: Reservation = {
      id: uuid(),
      dateFrom: new Date(input.dateFrom).toISOString(),
      dateTo: new Date(input.dateTo).toISOString(),
      discount: input.discount ?? null,
      clientId,
      branchId,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    stubDb.reservations.push(reservation);
    if (room) room.reservationId = reservation.id;
    return delay(expand(reservation));
  }

  async update(id: string, input: ReservationUpdateInput): Promise<Reservation> {
    const reservation = findOr404(stubDb.reservations, id, "Reservation");
    const dateFrom = input.dateFrom ? new Date(input.dateFrom).toISOString() : reservation.dateFrom;
    const dateTo = input.dateTo ? new Date(input.dateTo).toISOString() : reservation.dateTo;
    checkDates(dateFrom, dateTo);
    const branchId = input.branchId ?? reservation.branchId;

    const current = stubDb.rooms.find((room) => room.reservationId === id);
    let next: Room | null | undefined = current;
    if (input.roomId === null) next = null;
    else if (input.roomId || input.roomNumber) next = findRoom(input.roomId ?? undefined, input.roomNumber);
    if (next) checkRoomFree(next, branchId, id);
    else if (current && current.branchId !== branchId && next !== null) {
      badRequest("The current room belongs to another branch; assign a new room or unassign it");
    }
    if (input.clientId) findOr404(stubDb.clients, input.clientId, "Client");

    if (current && current !== next) current.reservationId = null;
    if (next) next.reservationId = id;
    reservation.dateFrom = dateFrom;
    reservation.dateTo = dateTo;
    reservation.branchId = branchId;
    if (input.clientId) reservation.clientId = input.clientId;
    if (input.discount !== undefined) reservation.discount = input.discount;
    reservation.updatedAt = nowIso();
    return delay(expand(reservation));
  }

  async remove(id: string): Promise<ReservationDeleteResult> {
    const reservation = findOr404(stubDb.reservations, id, "Reservation");
    stubDb.rooms.forEach((room) => {
      if (room.reservationId === id) room.reservationId = null;
    });
    stubDb.reservations.splice(stubDb.reservations.indexOf(reservation), 1);

    const clientDeleted = !stubDb.reservations.some((r) => r.clientId === reservation.clientId);
    if (clientDeleted) {
      stubDb.clients = stubDb.clients.filter((c) => c.id !== reservation.clientId);
      stubDb.users = stubDb.users.filter((u) => u.clientId !== reservation.clientId);
    }
    return delay({ id, clientDeleted });
  }
}
