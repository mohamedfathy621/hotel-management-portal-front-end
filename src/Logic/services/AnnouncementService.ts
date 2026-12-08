import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IAnnouncementService } from "../interfaces/IAnnouncementService";
import type { BuffetAnnouncementInput, BuffetAnnouncementResult } from "../../Models/Live";
import { createApi, type Api } from "./apiHelpers";

export class AnnouncementService implements IAnnouncementService {
  public static inject = ["ISendRequest"] as const;
  private api: Api;

  constructor(sendRequest: ISendRequest) {
    this.api = createApi(sendRequest);
  }

  buffetOpen(input: BuffetAnnouncementInput): Promise<BuffetAnnouncementResult> {
    return this.api.post<BuffetAnnouncementResult>("/announcements/buffet-open", input);
  }
}
