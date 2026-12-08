import type { IClientAccessService } from "../interfaces/IClientAccessService";
import type { ActivateClientRequest, AuthSession, ClientInvitation } from "../../Models/Auth";
import { ApiError } from "../../Models/Api";
import { publicUser, stubDb } from "./stubDb";
import { stubTokensFor } from "./stubSession";
import { badRequest, conflict, daysFromNow, delay, findOr404, notFound, nowIso, uuid } from "./stubUtils";

/** In stub mode every invitation's code is 123456. */
export const STUB_OTP = "123456";

interface StubInvite extends ClientInvitation {
  stayEnds: string;
}

export class ClientAccessStubService implements IClientAccessService {
  private static invites = new Map<string, StubInvite>();

  async sendInvitation(reservationId: string): Promise<ClientInvitation> {
    const reservation = findOr404(stubDb.reservations, reservationId, "Reservation");
    if (new Date(reservation.dateTo) <= new Date()) badRequest("This reservation has already ended");
    const client = findOr404(stubDb.clients, reservation.clientId, "Client");
    if (stubDb.users.some((u) => u.email === client.email && u.role !== "CLIENT")) {
      conflict("The client's email belongs to a staff account");
    }
    const ttl = daysFromNow(2);
    const invite: StubInvite = {
      inviteId: uuid(),
      reservationId,
      clientId: client.id,
      email: client.email,
      expiresAt: ttl < reservation.dateTo ? ttl : reservation.dateTo,
      stayEnds: reservation.dateTo,
    };
    ClientAccessStubService.invites.set(invite.inviteId, invite);
    const { stayEnds: _stayEnds, ...invitation } = invite;
    return delay(invitation);
  }

  async activate({ inviteId, otp, password }: ActivateClientRequest): Promise<AuthSession> {
    const invite = ClientAccessStubService.invites.get(inviteId) ?? notFound("Invitation");
    if (otp !== STUB_OTP) throw new ApiError(400, "Invalid code", { attemptsLeft: 4 });
    ClientAccessStubService.invites.delete(inviteId);
    const client = findOr404(stubDb.clients, invite.clientId, "Client");

    let user = stubDb.users.find((candidate) => candidate.clientId === client.id);
    if (!user) {
      user = {
        id: uuid(),
        name: client.name,
        email: client.email,
        password,
        role: "CLIENT",
        isActive: true,
        clientId: client.id,
        expiresAt: invite.stayEnds,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      stubDb.users.push(user);
    } else {
      user.password = password;
      if (!user.expiresAt || user.expiresAt < invite.stayEnds) user.expiresAt = invite.stayEnds;
    }
    return delay({ user: publicUser(user), ...stubTokensFor(user.id) });
  }
}
