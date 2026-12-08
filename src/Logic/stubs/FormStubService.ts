import type { IFormService } from "../interfaces/IFormService";
import type { Paginated } from "../../Models/Api";
import type { Form, FormInput, FormQuery, FormUpdateInput, Submission, SubmissionQuery, SubmitFormInput } from "../../Models/Forms";
import { stubFormsDb, buildQuestions, buildSubmission, type StubForm } from "./stubForms";
import { conflict, delay, findOr404, matchesSearch, nowIso, paginate, uuid } from "./stubUtils";

const formSummary = (form: StubForm): Form => {
  const { questions, key: _key, ...rest } = form;
  return {
    ...rest,
    _count: { questions: questions.length, folders: stubFormsDb.submissions.filter((s) => s.formId === form.id).length },
  };
};

const hasSubmissions = (formId: string) => stubFormsDb.submissions.some((s) => s.formId === formId);

const withForm = (s: Submission): Submission => {
  const form = stubFormsDb.forms.find((f) => f.id === s.formId);
  return { ...s, form: form && { id: form.id, name: form.name } };
};

export class FormStubService implements IFormService {
  async list(query: FormQuery = {}): Promise<Paginated<Form>> {
    const items = stubFormsDb.forms
      .filter((f) => matchesSearch(query.search, f.name))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(formSummary);
    return paginate(items, query);
  }

  async getById(id: string): Promise<Form> {
    const form = findOr404(stubFormsDb.forms, id, "Form");
    return delay({ ...formSummary(form), questions: form.questions });
  }

  async create(input: FormInput): Promise<Form> {
    const id = uuid();
    const form: StubForm = { id, name: input.name.trim(), createdAt: nowIso(), updatedAt: nowIso(), questions: buildQuestions(id, input.questions) };
    stubFormsDb.forms.push(form);
    return this.getById(id);
  }

  async update(id: string, input: FormUpdateInput): Promise<Form> {
    const form = findOr404(stubFormsDb.forms, id, "Form");
    if (input.name !== undefined && form.key && input.name !== form.name) conflict("Guest forms can't be renamed");
    if (input.questions) {
      if (hasSubmissions(id)) conflict("This form has submissions; its questions can't be changed");
      form.questions = buildQuestions(id, input.questions);
    }
    if (input.name !== undefined) form.name = input.name.trim();
    form.updatedAt = nowIso();
    return this.getById(id);
  }

  async remove(id: string): Promise<void> {
    const form = findOr404(stubFormsDb.forms, id, "Form");
    if (form.key) conflict("Guest forms can't be deleted");
    if (hasSubmissions(id)) conflict("This form has submissions and can't be deleted");
    stubFormsDb.forms.splice(stubFormsDb.forms.indexOf(form), 1);
    await delay(undefined);
  }

  async submit(formId: string, input: SubmitFormInput): Promise<Submission> {
    const form = findOr404(stubFormsDb.forms, formId, "Form");
    const submission = buildSubmission(form, input.targetId.trim(), input.answers);
    stubFormsDb.submissions.push(submission);
    return delay(withForm(submission));
  }

  async listSubmissions(query: SubmissionQuery = {}): Promise<Paginated<Submission>> {
    const items = stubFormsDb.submissions
      .filter((s) => (!query.targetId || s.targetId === query.targetId) && (!query.formId || s.formId === query.formId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(withForm);
    return paginate(items, query);
  }

  async getSubmission(id: string): Promise<Submission> {
    return delay(withForm(findOr404(stubFormsDb.submissions, id, "Submission")));
  }

  async removeSubmission(id: string): Promise<void> {
    const submission = findOr404(stubFormsDb.submissions, id, "Submission");
    stubFormsDb.submissions.splice(stubFormsDb.submissions.indexOf(submission), 1);
    await delay(undefined);
  }
}
