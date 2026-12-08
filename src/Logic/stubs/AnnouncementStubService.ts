import type { IAnnouncementService } from "../interfaces/IAnnouncementService";
import { ApiError } from "../../Models/Api";
import type { BuffetAnnouncementInput, BuffetAnnouncementResult } from "../../Models/Live";
import { stubDb, type StubUser } from "./stubDb";
import { currentStubUser, isStubStaff } from "./stubSession";
import { stubBus } from "./stubBus";
import { delay, findOr404, nowIso } from "./stubUtils";

const DEFAULT_MESSAGE = "The buffet is now open. Enjoy your meal!";

export class AnnouncementStubService implements IAnnouncementService {
  async buffetOpen({ branchId, message }: BuffetAnnouncementInput): Promise<BuffetAnnouncementResult> {
    const user = currentStubUser();
    if (!isStubStaff(user)) throw new ApiError(403, "You do not have permission to perform this action");
    const branch = branchId ? findOr404(stubDb.branches, branchId, "Branch") : null;
    const now = new Date();
    const stayingAtBranch = (guest: StubUser) =>
      stubDb.reservations.some(
        (r) => r.clientId === guest.clientId && r.branchId === branchId && new Date(r.dateFrom) <= now && new Date(r.dateTo) > now,
      );
    const audience = (u: StubUser) => u.role === "CLIENT" && (!branchId || stayingAtBranch(u));

    const notification = {
      message: message?.trim() || DEFAULT_MESSAGE,
      branch: branch ? { id: branch.id, name: branch.name } : null,
      announcedBy: { id: user.id, name: user.name },
      at: nowIso(),
    };
    stubBus.emit("buffet:open", notification, audience);
    return delay({
      ...notification,
      audience: branch ? "branch" : "all",
      recipients: branch ? stubDb.users.filter(audience).length : null,
    });
  }
}
