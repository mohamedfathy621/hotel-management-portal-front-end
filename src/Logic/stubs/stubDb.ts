import type { User } from "../../Models/Auth";
import type { Branch, Client, Reservation, Room } from "../../Models/Portal";
import { daysFromNow } from "./stubUtils";

/**
 * In-memory "database" shared by every stub service, so cross-references stay consistent
 * (a guest user → its client → its reservations ...). Reset on page reload.
 * Each feature adds its collection below.
 */

/** Fixed ids so seeds can reference each other. */
export const STUB_IDS = {
  admin: "00000000-0000-4000-8000-000000000001",
  manager: "00000000-0000-4000-8000-000000000002",
  staff: "00000000-0000-4000-8000-000000000003",
  guestUser: "00000000-0000-4000-8000-000000000004",
  branchCairo: "10000000-0000-4000-8000-000000000001",
  branchAlex: "10000000-0000-4000-8000-000000000002",
  clientGuest: "20000000-0000-4000-8000-000000000001",
  clientSara: "20000000-0000-4000-8000-000000000002",
  clientOmar: "20000000-0000-4000-8000-000000000003",
  reservationGuest: "30000000-0000-4000-8000-000000000001",
  reservationSara: "30000000-0000-4000-8000-000000000002",
  reservationOmar: "30000000-0000-4000-8000-000000000003",
  room101: "40000000-0000-4000-8000-000000000101",
  room102: "40000000-0000-4000-8000-000000000102",
  room201: "40000000-0000-4000-8000-000000000201",
  roomA01: "40000000-0000-4000-8000-000000000a01",
};

export type StubUser = User & { password: string };

const created = daysFromNow(-30);

function user(id: string, name: string, email: string, role: User["role"], password: string, extra: Partial<User> = {}): StubUser {
  return {
    id,
    name,
    email,
    role,
    password,
    isActive: true,
    clientId: null,
    expiresAt: null,
    createdAt: created,
    updatedAt: created,
    ...extra,
  };
}

function room(id: string, roomNumber: string, branchId: string, type: Room["type"], price: number): Room {
  return { id, roomNumber, branchId, type, price, reservationId: null, createdAt: created, updatedAt: created };
}

export const stubDb = {
  users: [
    user(STUB_IDS.admin, "Administrator", "admin@hotel.local", "ADMIN", "Admin@12345"),
    user(STUB_IDS.manager, "Mona Manager", "manager@hotel.local", "MANAGER", "Manager@123"),
    user(STUB_IDS.staff, "Samir Staff", "staff@hotel.local", "STAFF", "Staff@1234"),
    user(STUB_IDS.guestUser, "Ali Hassan", "guest@hotel.local", "CLIENT", "Guest@1234", {
      clientId: STUB_IDS.clientGuest,
      expiresAt: daysFromNow(4),
    }),
  ] as StubUser[],

  branches: [
    { id: STUB_IDS.branchCairo, name: "Nile View Cairo", location: "Corniche El Nil, Cairo", createdAt: created, updatedAt: created },
    { id: STUB_IDS.branchAlex, name: "Mediterranean Alexandria", location: "Stanley Bay, Alexandria", createdAt: created, updatedAt: created },
  ] as Branch[],

  rooms: [
    room(STUB_IDS.room101, "101", STUB_IDS.branchCairo, "studio", 950),
    room(STUB_IDS.room102, "102", STUB_IDS.branchCairo, "double", 1400),
    room("40000000-0000-4000-8000-000000000103", "103", STUB_IDS.branchCairo, "double", 1400),
    room(STUB_IDS.room201, "201", STUB_IDS.branchCairo, "king", 2200),
    room("40000000-0000-4000-8000-000000000301", "301", STUB_IDS.branchCairo, "penthouse", 5200),
    room(STUB_IDS.roomA01, "A01", STUB_IDS.branchAlex, "studio", 900),
    room("40000000-0000-4000-8000-000000000a02", "A02", STUB_IDS.branchAlex, "king", 2100),
    room("40000000-0000-4000-8000-000000000a03", "A03", STUB_IDS.branchAlex, "double", 1300),
  ] as Room[],

  clients: [] as Client[],
  reservations: [] as Reservation[],
};

/** Strips the password like the back end's public user. */
export function publicUser({ password: _password, ...rest }: StubUser): User {
  return rest;
}
