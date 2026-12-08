import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IFormService } from "../interfaces/IFormService";
import type { Paginated } from "../../Models/Api";
import type {
  Form,
  FormInput,
  FormQuery,
  FormUpdateInput,
  Submission,
  SubmissionQuery,
  SubmitFormInput,
} from "../../Models/Forms";
import { CrudService } from "./CrudService";

export class FormService
  extends CrudService<Form, FormInput, FormUpdateInput, FormQuery>
  implements IFormService
{
  public static inject = ["ISendRequest"] as const;
  constructor(sendRequest: ISendRequest) {
    super(sendRequest, "/forms");
  }

  submit(formId: string, input: SubmitFormInput): Promise<Submission> {
    return this.api.post<Submission>(`/forms/${formId}/submissions`, input);
  }

  listSubmissions(query?: SubmissionQuery): Promise<Paginated<Submission>> {
    return this.api.list<Submission>("/form-submissions", query);
  }

  getSubmission(id: string): Promise<Submission> {
    return this.api.get<Submission>(`/form-submissions/${id}`);
  }

  async removeSubmission(id: string): Promise<void> {
    await this.api.delete(`/form-submissions/${id}`);
  }
}
