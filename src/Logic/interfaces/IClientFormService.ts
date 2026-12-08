import type { ClientFormKey, ClientFormsOverview, SubmitClientFormInput, Submission } from "../../Models/Forms";

/**
 * Guest forms (PR, staff review, branch review). Guests also get their reservations and what
 * they already submitted. Each form can be submitted once per reservation (409).
 */
export interface IClientFormService {
  overview(): Promise<ClientFormsOverview>;
  submit(key: ClientFormKey, input: SubmitClientFormInput): Promise<Submission>;
}
