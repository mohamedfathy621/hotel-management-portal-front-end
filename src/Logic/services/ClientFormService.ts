import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IClientFormService } from "../interfaces/IClientFormService";
import type { ClientFormKey, ClientFormsOverview, SubmitClientFormInput, Submission } from "../../Models/Forms";
import { createApi, type Api } from "./apiHelpers";

export class ClientFormService implements IClientFormService {
  public static inject = ["ISendRequest"] as const;
  private api: Api;

  constructor(sendRequest: ISendRequest) {
    this.api = createApi(sendRequest);
  }

  overview(): Promise<ClientFormsOverview> {
    return this.api.get<ClientFormsOverview>("/client-forms");
  }

  submit(key: ClientFormKey, input: SubmitClientFormInput): Promise<Submission> {
    return this.api.post<Submission>(`/client-forms/${key}/submissions`, input);
  }
}
