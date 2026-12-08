import type { ActivateClientRequest, AuthSession, ClientInvitation } from "../../Models/Auth";

/** Temporary guest logins: staff send an emailed OTP, the guest activates with a password. */
export interface IClientAccessService {
  sendInvitation(reservationId: string): Promise<ClientInvitation>;
  activate(request: ActivateClientRequest): Promise<AuthSession>;
}
