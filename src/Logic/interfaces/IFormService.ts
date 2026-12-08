import type { ICrudService } from "./ICrudService";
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

/**
 * Dynamic forms (staff). getById includes ordered questions. `update({ questions })` replaces all
 * questions and is refused (409) once the form has submissions; so is delete.
 * A submission ("folder") answers a form about a target id (e.g. a reservation id).
 */
export interface IFormService extends ICrudService<Form, FormInput, FormUpdateInput, FormQuery> {
  submit(formId: string, input: SubmitFormInput): Promise<Submission>;
  listSubmissions(query?: SubmissionQuery): Promise<Paginated<Submission>>;
  getSubmission(id: string): Promise<Submission>;
  removeSubmission(id: string): Promise<void>;
}
