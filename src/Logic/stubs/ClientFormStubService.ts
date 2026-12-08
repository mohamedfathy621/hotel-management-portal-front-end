import type { IClientFormService } from "../interfaces/IClientFormService";
import type { ClientForm, ClientFormKey, ClientFormsOverview, SubmitClientFormInput, Submission } from "../../Models/Forms";
import { stubDb } from "./stubDb";
import { currentStubUser } from "./stubSession";
import { stubFormsDb, buildSubmission } from "./stubForms";
import { conflict, delay, notFound } from "./stubUtils";

const KEYS: ClientFormKey[] = ["pr", "staff-review", "branch-review"];

function clientForms(): ClientForm[] {
  return KEYS.map((key) => {
    const form = stubFormsDb.forms.find((f) => f.key === key)!;
    return { ...form, key };
  });
}

function guestReservations(clientId: string) {
  return stubDb.reservations
    .filter((r) => r.clientId === clientId)
    .sort((a, b) => b.dateFrom.localeCompare(a.dateFrom))
    .map((r) => {
      const branch = stubDb.branches.find((b) => b.id === r.branchId);
      return { id: r.id, dateFrom: r.dateFrom, dateTo: r.dateTo, branch: { id: r.branchId, name: branch?.name ?? "" } };
    });
}

export class ClientFormStubService implements IClientFormService {
  async overview(): Promise<ClientFormsOverview> {
    const user = currentStubUser();
    const forms = clientForms();
    if (user.role !== "CLIENT" || !user.clientId) return delay({ forms });
    const reservations = guestReservations(user.clientId);
    const ids = new Set(reservations.map((r) => r.id));
    const formIds = new Set(forms.map((f) => f.id));
    const submissions = stubFormsDb.submissions
      .filter((s) => ids.has(s.targetId) && formIds.has(s.formId))
      .map(({ id, formId, targetId, createdAt }) => ({ id, formId, targetId, createdAt }));
    return delay({ forms, reservations, submissions });
  }

  async submit(key: ClientFormKey, input: SubmitClientFormInput): Promise<Submission> {
    const user = currentStubUser();
    const reservations = guestReservations(user.clientId ?? "");
    const now = new Date();
    const target = input.reservationId
      ? reservations.find((r) => r.id === input.reservationId) ?? notFound("Reservation")
      : reservations.find((r) => new Date(r.dateFrom) <= now && new Date(r.dateTo) > now) ?? reservations[0] ?? notFound("Reservation");
    const form = stubFormsDb.forms.find((f) => f.key === key) ?? notFound("Form");
    if (stubFormsDb.submissions.some((s) => s.formId === form.id && s.targetId === target.id)) {
      conflict("You already submitted this form for this reservation");
    }
    const submission = buildSubmission(form, target.id, input.answers);
    stubFormsDb.submissions.push(submission);
    return delay({ ...submission, form: { id: form.id, name: form.name } });
  }
}
