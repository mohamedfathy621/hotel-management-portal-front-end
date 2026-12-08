/**
 * End-to-end smoke test of the REAL services (Axios transport + DI-free construction) against a
 * running back end at VITE_API_URL (default http://localhost:3000/api).
 * Login: SMOKE_EMAIL / SMOKE_PASSWORD env vars, default the seeded admin.
 * Everything it creates is deleted at the end.
 */
import { afterAll, describe, expect, it } from "vitest";
import { io } from "socket.io-client";
import Axios from "../Logic/services/Axios";
import { tokenStorage } from "../Logic/services/tokenStorage";
import { SOCKET_URL } from "../Logic/config";
import { AuthService } from "../Logic/services/AuthService";
import { BranchService } from "../Logic/services/BranchService";
import { RoomService } from "../Logic/services/RoomService";
import { ReservationService } from "../Logic/services/ReservationService";
import { ClientService } from "../Logic/services/ClientService";
import { ClientAccessService } from "../Logic/services/ClientAccessService";
import { ActivityService } from "../Logic/services/ActivityService";
import { ActivityReservationService } from "../Logic/services/ActivityReservationService";
import { RestaurantService } from "../Logic/services/RestaurantService";
import { MenuItemService } from "../Logic/services/MenuItemService";
import { OrderService } from "../Logic/services/OrderService";
import { AttractionService } from "../Logic/services/AttractionService";
import { FormService } from "../Logic/services/FormService";
import { ClientFormService } from "../Logic/services/ClientFormService";
import { RoomServiceService } from "../Logic/services/RoomServiceService";
import { ChatService } from "../Logic/services/ChatService";
import { AnnouncementService } from "../Logic/services/AnnouncementService";

const transport = new Axios();
const auth = new AuthService(transport);
const branches = new BranchService(transport);
const rooms = new RoomService(transport);
const reservations = new ReservationService(transport);
const clients = new ClientService(transport);
const access = new ClientAccessService(transport);
const activities = new ActivityService(transport);
const bookings = new ActivityReservationService(transport);
const restaurants = new RestaurantService(transport);
const menuItems = new MenuItemService(transport);
const orders = new OrderService(transport);
const attractions = new AttractionService(transport);
const forms = new FormService(transport);
const clientForms = new ClientFormService(transport);
const roomService = new RoomServiceService(transport);
const chats = new ChatService(transport);
const announcements = new AnnouncementService(transport);

const tag = Date.now().toString().slice(-7);
const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const cleanup: (() => Promise<unknown>)[] = [];

afterAll(async () => {
  for (const step of cleanup.reverse()) await step().catch(() => undefined);
  await auth.logout();
});

describe("real services against the running back end", () => {
  let branchId = "";
  let roomId = "";
  let reservationId = "";
  let clientId = "";

  it("logs in and restores the user", async () => {
    const session = await auth.login({
      email: process.env.SMOKE_EMAIL ?? "admin@hotel.local",
      password: process.env.SMOKE_PASSWORD ?? "Admin@12345",
    });
    expect(session.accessToken).toBeTruthy();
    expect((await auth.me()).email).toBe(session.user.email);
  });

  it("silently refreshes an expired access token", async () => {
    const refreshBefore = tokenStorage.getRefreshToken();
    tokenStorage.setTokens({ accessToken: "expired.invalid.token", refreshToken: refreshBefore! });
    expect((await auth.me()).role).toBeTruthy();
    expect(tokenStorage.getRefreshToken()).not.toBe(refreshBefore); // rotated
  });

  it("runs the portal flow: branch → room → reservation with a new client → invitation", async () => {
    const branch = await branches.create({ name: `Smoke ${tag}`, location: "Test street" });
    branchId = branch.id;
    cleanup.push(() => branches.remove(branchId));

    const room = await rooms.create({ roomNumber: `S${tag}`, branchId, type: "double", price: 1000 });
    roomId = room.id;
    cleanup.push(() => rooms.remove(roomId));

    const reservation = await reservations.create({
      dateFrom: day(-1),
      dateTo: day(3),
      roomId,
      discount: 10,
      client: { name: `Smoke Guest ${tag}`, phone: `+20 10${tag}`, email: `smoke${tag}@example.com` },
    });
    reservationId = reservation.id;
    clientId = reservation.clientId;
    cleanup.push(() => reservations.remove(reservationId));
    expect(reservation.room?.id).toBe(roomId);
    expect(reservation.branch?.id).toBe(branchId);

    const listed = await reservations.list({ branchId });
    expect(listed.items.map((r) => r.id)).toContain(reservationId);
    expect(listed.meta.total).toBe(1);

    const occupied = await rooms.list({ branchId, available: false });
    expect(occupied.items[0]?.reservationId).toBe(reservationId);

    const client = await clients.getById(clientId);
    expect(client.reservations?.length).toBe(1);

    const invitation = await access.sendInvitation(reservationId);
    expect(invitation.email).toBe(`smoke${tag}@example.com`);
  });

  it("prices activity bookings and restaurant orders on the server", async () => {
    const activity = await activities.create({ name: `Smoke tour ${tag}`, description: "Test", price: "150.00" });
    cleanup.push(() => activities.remove(activity.id));
    const booking = await bookings.create({ activityId: activity.id, clientId, date: day(1), totalPersons: 3 });
    cleanup.push(() => bookings.remove(booking.id));
    expect(booking.price).toBe(450);

    const restaurant = await restaurants.create({ name: `Smoke diner ${tag}`, branchId });
    cleanup.push(() => restaurants.remove(restaurant.id));
    const a = await menuItems.create({ name: "Tea", description: "Hot", price: "35.00", restaurantId: restaurant.id });
    const b = await menuItems.create({ name: "Cake", description: "Sweet", price: "60.50", restaurantId: restaurant.id });
    const order = await orders.create({ restaurantId: restaurant.id, items: [a.id, a.id, b.id] });
    cleanup.push(() => orders.remove(order.id));
    expect(order.totalPrice).toBe(130.5);
    expect(order.itemDetails?.map((d) => d?.name)).toEqual(["Tea", "Tea", "Cake"]);

    const attraction = await attractions.create({ name: `Smoke museum ${tag}`, description: "Test", location: "Here", distance: "1 km", branchId });
    cleanup.push(() => attractions.remove(attraction.id));
    expect((await attractions.list({ branchId })).items[0]?.branch?.id).toBe(branchId);
  });

  it("reads forms, guest forms, room service and chats; announces the buffet", async () => {
    const formList = await forms.list({ limit: 100 });
    expect(Array.isArray(formList.items)).toBe(true);
    const overview = await clientForms.overview();
    expect(overview.forms.map((f) => f.key).sort()).toEqual(["branch-review", "pr", "staff-review"]);
    expect(Array.isArray((await roomService.list({ status: "PENDING" })).items)).toBe(true);
    expect(Array.isArray((await chats.listConversations()).items)).toBe(true);
    const result = await announcements.buffetOpen({ branchId, message: "Smoke test buffet" });
    expect(result.audience).toBe("branch");
    expect(result.recipients).toBe(0);
  });

  it("connects to the socket with the access token", async () => {
    const socket = io(SOCKET_URL, { path: "/socket.io", auth: { token: tokenStorage.getAccessToken() }, transports: ["websocket"] });
    await new Promise<void>((resolve, reject) => {
      socket.on("connect", () => resolve());
      socket.on("connect_error", reject);
    });
    expect(socket.connected).toBe(true);
    socket.disconnect();
  });
});
