import type { IRoomServiceService } from "../interfaces/IRoomServiceService";
import type { Paginated } from "../../Models/Api";
import { ApiError } from "../../Models/Api";
import type { RoomServiceNotification, RoomServiceQuery, RoomServiceRequest } from "../../Models/Live";
import { stubDb, type StubRoomServiceRequest } from "./stubDb";
import { currentStubUser, isStubStaff } from "./stubSession";
import { stubBus, toClient, toStaff } from "./stubBus";
import { conflict, delay, findOr404, nowIso, paginate, uuid } from "./stubUtils";

function expand(r: StubRoomServiceRequest): RoomServiceRequest {
  const client = stubDb.clients.find((c) => c.id === r.clientId);
  const room = stubDb.rooms.find((candidate) => candidate.id === r.roomId);
  const reservation = stubDb.reservations.find((candidate) => candidate.id === r.reservationId);
  const branch = reservation && stubDb.branches.find((b) => b.id === reservation.branchId);
  const resolver = stubDb.users.find((u) => u.id === r.resolvedById);
  return {
    ...r,
    client: { id: r.clientId, name: client?.name ?? "" },
    room: room ? { id: room.id, roomNumber: room.roomNumber } : null,
    reservation: reservation ? { id: reservation.id, branch: { id: reservation.branchId, name: branch?.name ?? "" } } : null,
    resolvedBy: resolver ? { id: resolver.id, name: resolver.name } : null,
  };
}

export function toNotification(r: RoomServiceRequest): RoomServiceNotification {
  return {
    id: r.id,
    status: r.status,
    message: r.message,
    client: r.client ?? { id: r.clientId, name: "" },
    room: r.room ?? null,
    branch: r.reservation?.branch ?? null,
    resolvedBy: r.resolvedBy ?? null,
    resolutionNote: r.resolutionNote,
    resolvedAt: r.resolvedAt,
    createdAt: r.createdAt,
  };
}

export class RoomServiceStubService implements IRoomServiceService {
  async request(message: string): Promise<RoomServiceRequest> {
    const user = currentStubUser();
    if (user.role !== "CLIENT" || !user.clientId) throw new ApiError(403, "Only guests can request room service");
    const now = new Date();
    const stay = stubDb.reservations.find(
      (r) => r.clientId === user.clientId && new Date(r.dateFrom) <= now && new Date(r.dateTo) > now,
    );
    if (!stay) throw new ApiError(400, "Room service is only available during a stay in progress");
    const room = stubDb.rooms.find((candidate) => candidate.reservationId === stay.id);
    const stored: StubRoomServiceRequest = {
      id: uuid(),
      clientId: user.clientId,
      reservationId: stay.id,
      roomId: room?.id ?? null,
      message: message.trim(),
      status: "PENDING",
      resolvedById: null,
      resolutionNote: null,
      resolvedAt: null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    stubDb.roomServiceRequests.push(stored);
    const request = expand(stored);
    stubBus.emit("room_service:requested", toNotification(request), toStaff);
    return delay(request);
  }

  async list(query: RoomServiceQuery = {}): Promise<Paginated<RoomServiceRequest>> {
    const user = currentStubUser();
    const items = stubDb.roomServiceRequests
      .filter(
        (r) =>
          (isStubStaff(user) || r.clientId === user.clientId) &&
          (!query.status || r.status === query.status) &&
          (!query.clientId || r.clientId === query.clientId),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(expand);
    return paginate(items, query);
  }

  async resolve(id: string, note?: string): Promise<RoomServiceRequest> {
    const user = currentStubUser();
    if (!isStubStaff(user)) throw new ApiError(403, "You do not have permission to perform this action");
    const stored = findOr404(stubDb.roomServiceRequests, id, "Room service request");
    if (stored.status === "RESOLVED") conflict("This request is already resolved");
    Object.assign(stored, {
      status: "RESOLVED",
      resolvedById: user.id,
      resolutionNote: note?.trim() || null,
      resolvedAt: nowIso(),
      updatedAt: nowIso(),
    });
    const request = expand(stored);
    const toBoth = (u: Parameters<typeof toStaff>[0]) => toStaff(u) || toClient(stored.clientId)(u);
    stubBus.emit("room_service:resolved", toNotification(request), toBoth);
    return delay(request);
  }
}
