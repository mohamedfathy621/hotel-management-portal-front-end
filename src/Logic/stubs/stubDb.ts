import type { User } from "../../Models/Auth";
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
};

/** Strips the password like the back end's public user. */
export function publicUser({ password: _password, ...rest }: StubUser): User {
  return rest;
}
