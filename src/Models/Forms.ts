import type { ListQuery } from "./Api";

export type QuestionType = "text" | "number" | "select" | "multiple_choices";
export const QUESTION_TYPES: QuestionType[] = ["text", "number", "select", "multiple_choices"];
export const CHOICE_QUESTION_TYPES: QuestionType[] = ["select", "multiple_choices"];

export interface Question {
  id: string;
  formId: string;
  label: string;
  type: QuestionType;
  options: string[] | null;
  position: number;
}

export interface QuestionInput {
  label: string;
  type: QuestionType;
  options?: string[] | null;
}

export interface Form {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  _count?: { questions: number; folders: number };
  questions?: Question[];
}

export interface FormInput {
  name: string;
  questions: QuestionInput[];
}

export interface FormUpdateInput {
  name?: string;
  questions?: QuestionInput[];
}

export interface FormQuery extends ListQuery {
  search?: string;
}

/** text → string, number → number, select → option index, multiple_choices → option indexes. */
export type AnswerValue = string | number | number[] | null;

export interface AnswerInput {
  questionId: string;
  value?: AnswerValue;
}

export interface Answer {
  id: string;
  questionId: string;
  folderId: string;
  value: AnswerValue;
  createdAt: string;
  question?: Pick<Question, "id" | "label" | "type" | "options" | "position">;
}

/** A submission ("folder") of a form about a target (e.g. a reservation id). */
export interface Submission {
  id: string;
  formId: string;
  targetId: string;
  createdAt: string;
  form?: { id: string; name: string };
  answers?: Answer[];
}

export interface SubmitFormInput {
  targetId: string;
  answers: AnswerInput[];
}

export interface SubmissionQuery extends ListQuery {
  targetId?: string;
  formId?: string;
}

export type ClientFormKey = "pr" | "staff-review" | "branch-review";

export interface ClientForm extends Form {
  key: ClientFormKey;
}

export interface ClientFormsOverview {
  forms: ClientForm[];
  /** Guests only: their reservations (possible targets). */
  reservations?: { id: string; dateFrom: string; dateTo: string; branch: { id: string; name: string } }[];
  /** Guests only: what they already submitted. */
  submissions?: { id: string; formId: string; targetId: string; createdAt: string }[];
}

export interface SubmitClientFormInput {
  reservationId?: string;
  answers: AnswerInput[];
}
