import { ApiError } from "../../Models/Api";
import type { AnswerInput, ClientFormKey, Form, Question, QuestionInput, Submission } from "../../Models/Forms";
import { CHOICE_QUESTION_TYPES } from "../../Models/Forms";
import { STUB_IDS } from "./stubDb";
import { daysFromNow, uuid } from "./stubUtils";

/** Stored form = form + its ordered questions. */
export type StubForm = Form & { questions: Question[]; key?: ClientFormKey };

export function buildQuestions(formId: string, inputs: QuestionInput[]): Question[] {
  return inputs.map((q, position) => {
    const isChoice = CHOICE_QUESTION_TYPES.includes(q.type);
    const options = isChoice ? (q.options ?? []).map((o) => o.trim()).filter(Boolean) : null;
    if (isChoice && (!options || options.length === 0)) {
      throw new ApiError(400, `options must contain at least one option for ${q.type} questions`);
    }
    if (options && new Set(options).size !== options.length) throw new ApiError(400, "options must be unique");
    return { id: uuid(), formId, label: q.label.trim(), type: q.type, options, position };
  });
}

/** Validates answers like the back end; returns one value per question (null = unanswered). */
export function validateAnswers(questions: Question[], answers: AnswerInput[]) {
  const seen = new Set<string>();
  const details: { questionId: string; message: string }[] = [];
  answers.forEach((a) => {
    const q = questions.find((candidate) => candidate.id === a.questionId);
    if (!q) details.push({ questionId: a.questionId, message: "Unknown question" });
    else if (seen.has(a.questionId)) details.push({ questionId: a.questionId, message: "Repeated question" });
    seen.add(a.questionId);
    if (!q || a.value === null || a.value === undefined) return;
    const v = a.value;
    const count = q.options?.length ?? 0;
    const validIndex = (i: unknown) => Number.isInteger(i) && (i as number) >= 0 && (i as number) < count;
    const ok =
      (q.type === "text" && typeof v === "string") ||
      (q.type === "number" && typeof v === "number" && Number.isFinite(v)) ||
      (q.type === "select" && validIndex(v)) ||
      (q.type === "multiple_choices" && Array.isArray(v) && v.length > 0 && new Set(v).size === v.length && v.every(validIndex));
    if (!ok) details.push({ questionId: q.id, message: `Invalid value for a ${q.type} question` });
  });
  if (details.length) throw new ApiError(400, "Some answers are invalid", details);
  return questions.map((q) => answers.find((a) => a.questionId === q.id)?.value ?? null);
}

export function buildSubmission(form: StubForm, targetId: string, answers: AnswerInput[], createdAt?: string): Submission {
  const values = validateAnswers(form.questions, answers);
  const id = uuid();
  const at = createdAt ?? new Date().toISOString();
  return {
    id,
    formId: form.id,
    targetId,
    createdAt: at,
    answers: form.questions.map((q, i) => ({
      id: uuid(),
      questionId: q.id,
      folderId: id,
      value: values[i],
      createdAt: at,
      question: { id: q.id, label: q.label, type: q.type, options: q.options, position: q.position },
    })),
  };
}

const created = daysFromNow(-20);

function clientForm(key: ClientFormKey, name: string, questions: QuestionInput[]): StubForm {
  const id = uuid();
  return { id, key, name, createdAt: created, updatedAt: created, questions: buildQuestions(id, questions) };
}

/** Same stub questions idea as the back end's src/config/clientForms.js (every question type). */
export function seedForms(): StubForm[] {
  const housekeeping: StubForm = {
    id: uuid(),
    name: "Housekeeping checklist",
    createdAt: created,
    updatedAt: created,
    questions: [],
  };
  housekeeping.questions = buildQuestions(housekeeping.id, [
    { label: "Room cleaned", type: "select", options: ["Yes", "No"] },
    { label: "Items replaced", type: "multiple_choices", options: ["Towels", "Sheets", "Toiletries", "Minibar"] },
    { label: "Notes", type: "text" },
  ]);
  return [
    clientForm("pr", "PR form", [
      { label: "How did you hear about us?", type: "select", options: ["Friends", "Social media", "Travel agency", "Other"] },
      { label: "What did you enjoy the most?", type: "multiple_choices", options: ["Rooms", "Food", "Staff", "Location"] },
      { label: "Anything we can share publicly?", type: "text" },
    ]),
    clientForm("staff-review", "Staff review form", [
      { label: "Rate our staff (1-10)", type: "number" },
      { label: "Which team helped you most?", type: "select", options: ["Reception", "Housekeeping", "Restaurant", "Concierge"] },
      { label: "Comments", type: "text" },
    ]),
    clientForm("branch-review", "Branch review form", [
      { label: "Rate the branch (1-10)", type: "number" },
      { label: "What should we improve?", type: "multiple_choices", options: ["Cleanliness", "Food", "Noise", "Wi-Fi"] },
      { label: "Comments", type: "text" },
    ]),
    housekeeping,
  ];
}

export const stubFormsDb: { forms: StubForm[]; submissions: Submission[] } = { forms: seedForms(), submissions: [] };

// One seeded guest submission so the staff viewer has data.
const staffReview = stubFormsDb.forms.find((f) => f.key === "staff-review")!;
stubFormsDb.submissions.push(
  buildSubmission(
    staffReview,
    STUB_IDS.reservationOmar,
    [
      { questionId: staffReview.questions[0].id, value: 9 },
      { questionId: staffReview.questions[1].id, value: 2 },
      { questionId: staffReview.questions[2].id, value: "Lovely dinner, thank you!" },
    ],
    daysFromNow(-5),
  ),
);
