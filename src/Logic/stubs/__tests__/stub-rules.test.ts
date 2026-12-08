import { beforeEach, describe, expect, it } from "vitest";
import { ApiError } from "../../../Models/Api";
import { tokenStorage } from "../../services/tokenStorage";
import { STUB_IDS, stubDb } from "../stubDb";
import { stubTokensFor } from "../stubSession";
import { stubBus } from "../stubBus";
import { AuthStubService } from "../AuthStubService";
import { ReservationStubService } from "../ReservationStubService";
import { RoomStubService } from "../RoomStubService";
import { BranchStubService } from "../BranchStubService";
import { OrderStubService } from "../OrderStubService";
import { FormStubService } from "../FormStubService";
import { RoomServiceStubService } from "../RoomServiceStubService";
import { ClientAccessStubService, STUB_OTP } from "../ClientAccessStubService";

const loginAs = (userId: string) => tokenStorage.setTokens(stubTokensFor(userId));

async function rejection(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof ApiError) return error;
    throw error;
  }
  throw new Error("expected the call to fail");
}

describe("auth stub", () => {
  it("accepts the demo login and rejects a wrong password", async () => {
    const auth = new AuthStubService();
    const session = await auth.login({ email: "admin@hotel.local", password: "Admin@12345" });
    expect(session.user.role).toBe("ADMIN");
    expect((await auth.me()).id).toBe(STUB_IDS.admin);
    expect((await rejection(auth.login({ email: "admin@hotel.local", password: "nope" }))).status).toBe(401);
  });
});

describe("portal stubs follow the back-end rules", () => {
  beforeEach(() => loginAs(STUB_IDS.admin));

  it("creates a reservation with a new client and assigns the room", async () => {
    const reservations = new ReservationStubService();
    const created = await reservations.create({
      dateFrom: "2030-01-10",
      dateTo: "2030-01-12",
      roomNumber: "103",
      client: { name: "New Guest", phone: "+20 1111111111", email: "new@example.com" },
    });
    expect(created.room?.roomNumber).toBe("103");
    expect(created.branch?.id).toBe(STUB_IDS.branchCairo);
    expect(stubDb.clients.some((c) => c.email === "new@example.com")).toBe(true);

    // The room is now taken.
    const clash = await rejection(
      reservations.create({ dateFrom: "2030-02-01", dateTo: "2030-02-03", roomNumber: "103", clientId: STUB_IDS.clientSara }),
    );
    expect(clash.status).toBe(409);

    // Deleting the client's only reservation frees the room and deletes the client.
    const result = await reservations.remove(created.id);
    expect(result.clientDeleted).toBe(true);
    expect(stubDb.clients.some((c) => c.email === "new@example.com")).toBe(false);
    expect(stubDb.rooms.find((r) => r.roomNumber === "103")?.reservationId).toBeNull();
  });

  it("rejects bad dates, duplicate room numbers and deleting a busy branch", async () => {
    const reservations = new ReservationStubService();
    const badDates = await rejection(
      reservations.create({ dateFrom: "2030-01-12", dateTo: "2030-01-10", branchId: STUB_IDS.branchCairo, clientId: STUB_IDS.clientSara }),
    );
    expect(badDates.status).toBe(400);

    const duplicate = await rejection(
      new RoomStubService().create({ roomNumber: "101", branchId: STUB_IDS.branchCairo, type: "studio", price: 100 }),
    );
    expect(duplicate.status).toBe(409);

    expect((await rejection(new BranchStubService().remove(STUB_IDS.branchCairo))).status).toBe(409);
  });

  it("prices orders from the menu and refuses items from another menu", async () => {
    const orders = new OrderStubService();
    const order = await orders.create({ restaurantId: STUB_IDS.restaurantNile, items: [STUB_IDS.itemKoshary, STUB_IDS.itemTea] });
    expect(order.totalPrice).toBe(120);
    expect(order.itemDetails?.map((d) => d?.name)).toEqual(["Koshary", "Mint tea"]);

    const wrongMenu = await rejection(orders.create({ restaurantId: STUB_IDS.restaurantNile, items: [STUB_IDS.itemFish] }));
    expect(wrongMenu.status).toBe(400);
    expect(wrongMenu.details).toEqual({ items: [STUB_IDS.itemFish] });
  });

  it("validates answers and locks questions once a form has submissions", async () => {
    const forms = new FormStubService();
    const form = await forms.create({
      name: "Test form",
      questions: [
        { label: "Pick one", type: "select", options: ["A", "B"] },
        { label: "Count", type: "number" },
      ],
    });
    const [pick, count] = form.questions!;

    const invalid = await rejection(forms.submit(form.id, { targetId: "t1", answers: [{ questionId: pick.id, value: 5 }] }));
    expect(invalid.status).toBe(400);

    const submission = await forms.submit(form.id, { targetId: "t1", answers: [{ questionId: pick.id, value: 1 }] });
    expect(submission.answers?.map((a) => a.value)).toEqual([1, null]);
    expect(count.type).toBe("number");

    const locked = await rejection(forms.update(form.id, { questions: [{ label: "x", type: "text" }] }));
    expect(locked.status).toBe(409);
  });

  it("invites a guest and activates the account with the demo code", async () => {
    const access = new ClientAccessStubService();
    const invitation = await access.sendInvitation(STUB_IDS.reservationSara);
    expect(invitation.email).toBe("sara@example.com");
    expect((await rejection(access.activate({ inviteId: invitation.inviteId, otp: "000000", password: "Secret123" }))).status).toBe(400);
    const session = await access.activate({ inviteId: invitation.inviteId, otp: STUB_OTP, password: "Secret123" });
    expect(session.user.role).toBe("CLIENT");
    expect(session.user.clientId).toBe(STUB_IDS.clientSara);
  });
});

describe("room service stub", () => {
  it("notifies staff of a guest request and refuses resolving twice", async () => {
    const events: string[] = [];
    const unsubscribe = stubBus.subscribe((event) => events.push(event));
    const service = new RoomServiceStubService();

    loginAs(STUB_IDS.guestUser);
    const request = await service.request("Extra pillows please");
    expect(request.status).toBe("PENDING");
    expect(request.room?.roomNumber).toBe("201");
    expect((await rejection(service.resolve(request.id))).status).toBe(403);

    loginAs(STUB_IDS.staff);
    const resolved = await service.resolve(request.id, "On the way");
    expect(resolved.resolvedBy?.id).toBe(STUB_IDS.staff);
    expect((await rejection(service.resolve(request.id))).status).toBe(409);

    await new Promise((r) => setTimeout(r, 80));
    expect(events).toEqual(["room_service:requested", "room_service:resolved"]);
    unsubscribe();
  });
});
