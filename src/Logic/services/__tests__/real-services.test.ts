import { beforeEach, describe, expect, it } from "vitest";
import { FakeSendRequest } from "../../../test/fakeSendRequest";
import { buildQuery } from "../query";
import { tokenStorage } from "../tokenStorage";
import { AuthService } from "../AuthService";
import { BranchService } from "../BranchService";
import { RoomService } from "../RoomService";
import { ReservationService } from "../ReservationService";
import { ClientAccessService } from "../ClientAccessService";
import { OrderService } from "../OrderService";
import { FormService } from "../FormService";
import { ClientFormService } from "../ClientFormService";
import { RoomServiceService } from "../RoomServiceService";
import { ChatService } from "../ChatService";
import { AnnouncementService } from "../AnnouncementService";
import { UserService } from "../UserService";

const meta = { page: 2, limit: 10, total: 11, totalPages: 2 };

describe("buildQuery", () => {
  it("skips empty values and serialises the rest", () => {
    expect(buildQuery({ page: 1, search: "", branchId: undefined, available: false, x: null })).toBe("?page=1&available=false");
    expect(buildQuery({})).toBe("");
  });
});

describe("real services talk to the API only through ISendRequest", () => {
  let api: FakeSendRequest;
  beforeEach(() => {
    api = new FakeSendRequest();
    tokenStorage.clear();
  });

  it("lists with query params and unwraps { data, meta }", async () => {
    api.respond({ success: true, data: [{ id: "b1" }], meta });
    const result = await new BranchService(api).list({ page: 2, limit: 10, search: "nile" });
    expect(api.last).toEqual({ method: "GET", url: "/branches?page=2&limit=10&search=nile", body: undefined });
    expect(result).toEqual({ items: [{ id: "b1" }], meta });
  });

  it("uses PATCH for updates and DELETE for removals", async () => {
    const rooms = new RoomService(api);
    await rooms.free("r1");
    expect(api.last).toEqual({ method: "PATCH", url: "/rooms/r1", body: { reservationId: null } });
    await rooms.remove("r1");
    expect(api.last.method).toBe("DELETE");
    expect(api.last.url).toBe("/rooms/r1");
  });

  it("creates reservations with a new client and returns the delete result", async () => {
    const reservations = new ReservationService(api);
    const input = {
      dateFrom: "2026-12-10",
      dateTo: "2026-12-12",
      roomNumber: "101",
      client: { name: "Ali", phone: "+20 1012345678", email: "ali@example.com" },
    };
    await reservations.create(input);
    expect(api.last).toEqual({ method: "POST", url: "/reservations", body: input });

    api.respond({ success: true, message: "deleted", data: { clientDeleted: true } });
    expect(await reservations.remove("res1")).toEqual({ clientDeleted: true });
  });

  it("stores the token pair on login and clears it on logout", async () => {
    const auth = new AuthService(api);
    api.respond({ success: true, data: { user: { id: "u1" }, accessToken: "a", refreshToken: "r" } });
    await auth.login({ email: "admin@hotel.local", password: "x" });
    expect(api.last.url).toBe("/auth/login");
    expect(tokenStorage.getAccessToken()).toBe("a");
    expect(auth.hasSession()).toBe(true);

    await auth.logout();
    expect(api.last).toEqual({ method: "POST", url: "/auth/logout", body: { refreshToken: "r" } });
    expect(auth.hasSession()).toBe(false);
  });

  it("hits the right endpoints for users, invitations and orders", async () => {
    await new UserService(api).deactivate("u1");
    expect(api.last).toEqual({ method: "PATCH", url: "/users/u1/deactivate", body: undefined });
    await new ClientAccessService(api).sendInvitation("res1");
    expect(api.last).toEqual({ method: "POST", url: "/client-access/invitations", body: { reservationId: "res1" } });
    await new OrderService(api).list({ restaurantId: "rest1", from: "2026-12-01" });
    expect(api.last.url).toBe("/orders?restaurantId=rest1&from=2026-12-01");
  });

  it("covers form submissions and guest forms", async () => {
    const forms = new FormService(api);
    await forms.submit("f1", { targetId: "res1", answers: [{ questionId: "q1", value: 2 }] });
    expect(api.last).toEqual({ method: "POST", url: "/forms/f1/submissions", body: { targetId: "res1", answers: [{ questionId: "q1", value: 2 }] } });
    await forms.listSubmissions({ targetId: "res1" });
    expect(api.last.url).toBe("/form-submissions?targetId=res1");
    await new ClientFormService(api).submit("staff-review", { answers: [] });
    expect(api.last.url).toBe("/client-forms/staff-review/submissions");
  });

  it("covers the live features' REST side", async () => {
    await new RoomServiceService(api).resolve("rs1", "Done");
    expect(api.last).toEqual({ method: "PATCH", url: "/room-service/rs1/resolve", body: { note: "Done" } });
    await new ChatService(api).listMessages("c1", { page: 1, limit: 50 });
    expect(api.last.url).toBe("/chats/c1/messages?page=1&limit=50");
    await new ChatService(api).send("c1", "hello");
    expect(api.last).toEqual({ method: "POST", url: "/chats/c1/messages", body: { body: "hello" } });
    await new AnnouncementService(api).buffetOpen({});
    expect(api.last).toEqual({ method: "POST", url: "/announcements/buffet-open", body: {} });
  });
});
