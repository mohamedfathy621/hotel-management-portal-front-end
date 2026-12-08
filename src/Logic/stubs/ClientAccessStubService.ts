import type { IClientAccessService } from "../interfaces/IClientAccessService";
import type { ActivateClientRequest, AuthSession, ClientInvitation } from "../../Models/Auth";
import { ApiError } from "../../Models/Api";
import { publicUser, stubDb, STUB_IDS } from "./stubDb";
import { stubTokensFor } from "./stubSession";
import { daysFromNow, delay, uuid } from "./stubUtils";

/** In stub mode every invitation's code is 123456. */
export const STUB_OTP = "123456";

export class ClientAccessStubService implements IClientAccessService {
  private invites = new Map<string, ClientInvitation>();

  async sendInvitation(reservationId: string): Promise<ClientInvitation> {
    const invitation: ClientInvitation = {
      inviteId: uuid(),
      reservationId,
      clientId: STUB_IDS.clientGuest,
      email: "guest@hotel.local",
      expiresAt: daysFromNow(2),
    };
    this.invites.set(invitation.inviteId, invitation);
    return delay(invitation);
  }

  async activate({ inviteId, otp, password }: ActivateClientRequest): Promise<AuthSession> {
    if (otp !== STUB_OTP) throw new ApiError(400, "Invalid code", { attemptsLeft: 4 });
    const invitation = this.invites.get(inviteId);
    const clientId = invitation?.clientId ?? STUB_IDS.clientGuest;
    const user = stubDb.users.find((candidate) => candidate.clientId === clientId);
    if (!user) throw new ApiError(404, "Invitation not found");
    user.password = password;
    user.isActive = true;
    return delay({ user: publicUser(user), ...stubTokensFor(user.id) });
  }
}
