import type { BuffetAnnouncementInput, BuffetAnnouncementResult } from "../../Models/Live";

/** Live announcements to guests (not stored; offline guests miss them). */
export interface IAnnouncementService {
  /** No branchId = every connected guest; with branchId = guests staying at that branch. */
  buffetOpen(input: BuffetAnnouncementInput): Promise<BuffetAnnouncementResult>;
}
