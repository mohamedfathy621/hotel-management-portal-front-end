import type { User } from "../../Models/Auth";
import type { Branch, Client, Reservation, Room } from "../../Models/Portal";
import type { Activity, ActivityReservation } from "../../Models/Activities";
import type { Attraction, MenuItem, Order, Restaurant } from "../../Models/Dining";
import type { ChatSenderType, RoomServiceStatus } from "../../Models/Live";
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
  activityDiving: "50000000-0000-4000-8000-000000000001",
  activitySpa: "50000000-0000-4000-8000-000000000002",
  activityTour: "50000000-0000-4000-8000-000000000003",
  restaurantNile: "60000000-0000-4000-8000-000000000001",
  restaurantSea: "60000000-0000-4000-8000-000000000002",
  itemKoshary: "61000000-0000-4000-8000-000000000001",
  itemMolokhia: "61000000-0000-4000-8000-000000000002",
  itemTea: "61000000-0000-4000-8000-000000000003",
  itemFish: "61000000-0000-4000-8000-000000000004",
  itemSalad: "61000000-0000-4000-8000-000000000005",
  room101: "40000000-0000-4000-8000-000000000101",
  room102: "40000000-0000-4000-8000-000000000102",
  room201: "40000000-0000-4000-8000-000000000201",
  roomA01: "40000000-0000-4000-8000-000000000a01",
};

export type StubUser = User & { password: string };

/** Stored rows (relations are added by the stub services). */
export interface StubRoomServiceRequest {
  id: string;
  clientId: string;
  reservationId: string | null;
  roomId: string | null;
  message: string;
  status: RoomServiceStatus;
  resolvedById: string | null;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StubConversation {
  id: string;
  clientId: string;
  staffId: string;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface StubChatMessage {
  id: string;
  conversationId: string;
  senderId: string | null;
  senderType: ChatSenderType;
  body: string;
  createdAt: string;
}

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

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

function client(id: string, name: string, phone: string, email: string): Client {
  return { id, name, phone, email, createdAt: created, updatedAt: created };
}

function reservation(id: string, clientId: string, branchId: string, fromDay: number, toDay: number, discount: number | null): Reservation {
  return { id, clientId, branchId, dateFrom: daysFromNow(fromDay), dateTo: daysFromNow(toDay), discount, createdAt: created, updatedAt: created };
}

function item(id: string, name: string, description: string, price: string, restaurantId: string): MenuItem {
  return { id, name, description, price, restaurantId, createdAt: created, updatedAt: created };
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

  clients: [
    client(STUB_IDS.clientGuest, "Ali Hassan", "+20 1012345678", "guest@hotel.local"),
    client(STUB_IDS.clientSara, "Sara Adel", "+20 1098765432", "sara@example.com"),
    client(STUB_IDS.clientOmar, "Omar Khaled", "+971 501234567", "omar@example.com"),
  ] as Client[],

  reservations: [
    reservation(STUB_IDS.reservationGuest, STUB_IDS.clientGuest, STUB_IDS.branchCairo, -1, 4, null),
    reservation(STUB_IDS.reservationSara, STUB_IDS.clientSara, STUB_IDS.branchCairo, 3, 7, null),
    reservation(STUB_IDS.reservationOmar, STUB_IDS.clientOmar, STUB_IDS.branchAlex, -10, -5, 10),
  ] as Reservation[],

  activities: [
    { id: STUB_IDS.activityDiving, name: "Red Sea diving", description: "Two guided dives with full equipment.", price: "1500.00", createdAt: created, updatedAt: created },
    { id: STUB_IDS.activitySpa, name: "Spa day", description: "Massage, sauna and pool access.", price: "800.00", createdAt: created, updatedAt: created },
    { id: STUB_IDS.activityTour, name: "Pyramids tour", description: "Half-day guided tour of Giza with transport.", price: "650.00", createdAt: created, updatedAt: created },
  ] as Activity[],

  activityReservations: [
    { id: "51000000-0000-4000-8000-000000000001", date: daysFromNow(1), clientId: STUB_IDS.clientGuest, activityId: STUB_IDS.activityTour, totalPersons: 2, price: 1300, discount: null, createdAt: created, updatedAt: created },
    { id: "51000000-0000-4000-8000-000000000002", date: daysFromNow(5), clientId: STUB_IDS.clientSara, activityId: STUB_IDS.activitySpa, totalPersons: 1, price: 800, discount: 15, createdAt: created, updatedAt: created },
  ] as ActivityReservation[],

  restaurants: [
    { id: STUB_IDS.restaurantNile, name: "Nile Terrace", branchId: STUB_IDS.branchCairo, createdAt: created, updatedAt: created },
    { id: STUB_IDS.restaurantSea, name: "Sea Breeze Grill", branchId: STUB_IDS.branchAlex, createdAt: created, updatedAt: created },
  ] as Restaurant[],

  menuItems: [
    item(STUB_IDS.itemKoshary, "Koshary", "Rice, lentils, pasta and spicy tomato sauce.", "85.00", STUB_IDS.restaurantNile),
    item(STUB_IDS.itemMolokhia, "Molokhia with chicken", "Jute leaf stew served with rice.", "160.00", STUB_IDS.restaurantNile),
    item(STUB_IDS.itemTea, "Mint tea", "Fresh mint, black tea.", "35.00", STUB_IDS.restaurantNile),
    item(STUB_IDS.itemFish, "Grilled sea bass", "Catch of the day with tahini.", "320.00", STUB_IDS.restaurantSea),
    item(STUB_IDS.itemSalad, "Fattoush", "Crispy bread salad with sumac.", "95.00", STUB_IDS.restaurantSea),
  ] as MenuItem[],

  orders: [
    { id: "62000000-0000-4000-8000-000000000001", restaurantId: STUB_IDS.restaurantNile, items: [STUB_IDS.itemKoshary, STUB_IDS.itemKoshary, STUB_IDS.itemTea], totalPrice: 205, date: daysFromNow(-1), createdAt: created, updatedAt: created },
    { id: "62000000-0000-4000-8000-000000000002", restaurantId: STUB_IDS.restaurantSea, items: [STUB_IDS.itemFish, STUB_IDS.itemSalad], totalPrice: 415, date: daysFromNow(0), createdAt: created, updatedAt: created },
  ] as Order[],

  attractions: [
    { id: "70000000-0000-4000-8000-000000000001", name: "Egyptian Museum", description: "Home of Tutankhamun's treasures.", location: "Tahrir Square", distance: "3 km", branchId: STUB_IDS.branchCairo, createdAt: created, updatedAt: created },
    { id: "70000000-0000-4000-8000-000000000002", name: "Khan el-Khalili", description: "Historic bazaar with cafés and crafts.", location: "Islamic Cairo", distance: "5 km", branchId: STUB_IDS.branchCairo, createdAt: created, updatedAt: created },
    { id: "70000000-0000-4000-8000-000000000003", name: "Bibliotheca Alexandrina", description: "Modern library and cultural center.", location: "Shatby", distance: "6 km", branchId: STUB_IDS.branchAlex, createdAt: created, updatedAt: created },
  ] as Attraction[],

  roomServiceRequests: [
    { id: "80000000-0000-4000-8000-000000000001", clientId: STUB_IDS.clientGuest, reservationId: STUB_IDS.reservationGuest, roomId: STUB_IDS.room201, message: "Could we get two extra towels, please?", status: "PENDING", resolvedById: null, resolutionNote: null, resolvedAt: null, createdAt: minutesAgo(20), updatedAt: minutesAgo(20) },
    { id: "80000000-0000-4000-8000-000000000002", clientId: STUB_IDS.clientGuest, reservationId: STUB_IDS.reservationGuest, roomId: STUB_IDS.room201, message: "The AC remote isn't working.", status: "RESOLVED", resolvedById: STUB_IDS.staff, resolutionNote: "Batteries replaced.", resolvedAt: minutesAgo(900), createdAt: minutesAgo(960), updatedAt: minutesAgo(900) },
  ] as StubRoomServiceRequest[],

  conversations: [
    { id: "90000000-0000-4000-8000-000000000001", clientId: STUB_IDS.clientGuest, staffId: STUB_IDS.admin, lastMessageAt: minutesAgo(5), createdAt: minutesAgo(60), updatedAt: minutesAgo(5) },
    { id: "90000000-0000-4000-8000-000000000002", clientId: STUB_IDS.clientGuest, staffId: STUB_IDS.staff, lastMessageAt: minutesAgo(300), createdAt: minutesAgo(300), updatedAt: minutesAgo(300) },
  ] as StubConversation[],

  chatMessages: [
    { id: "91000000-0000-4000-8000-000000000001", conversationId: "90000000-0000-4000-8000-000000000001", senderId: STUB_IDS.admin, senderType: "STAFF", body: "Welcome to Nile View! Let us know if you need anything.", createdAt: minutesAgo(60) },
    { id: "91000000-0000-4000-8000-000000000002", conversationId: "90000000-0000-4000-8000-000000000001", senderId: STUB_IDS.guestUser, senderType: "CLIENT", body: "Thank you! Is late checkout possible on Friday?", createdAt: minutesAgo(5) },
    { id: "91000000-0000-4000-8000-000000000003", conversationId: "90000000-0000-4000-8000-000000000002", senderId: STUB_IDS.staff, senderType: "STAFF", body: "Your airport transfer is booked for 9:00.", createdAt: minutesAgo(300) },
  ] as StubChatMessage[],
};

// Room assignments of the seeded reservations.
const assignments: [string, string][] = [
  [STUB_IDS.room201, STUB_IDS.reservationGuest],
  [STUB_IDS.room102, STUB_IDS.reservationSara],
  [STUB_IDS.roomA01, STUB_IDS.reservationOmar],
];
assignments.forEach(([roomId, reservationId]) => {
  const seeded = stubDb.rooms.find((candidate) => candidate.id === roomId);
  if (seeded) seeded.reservationId = reservationId;
});

/** Strips the password like the back end's public user. */
export function publicUser({ password: _password, ...rest }: StubUser): User {
  return rest;
}
