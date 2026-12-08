import { CHOICE_QUESTION_TYPES, type QuestionInput, type QuestionType } from "../../Models/Forms";

export interface QuestionDraft {
  key: string;
  label: string;
  type: QuestionType;
  /** One option per line (select / multiple choices). */
  optionsText: string;
}

let draftCounter = 0;
export function newDraft(input?: Partial<QuestionDraft>): QuestionDraft {
  return { key: `draft-${draftCounter++}`, label: "", type: "text", optionsText: "", ...input };
}

export function draftsToInput(drafts: QuestionDraft[]): QuestionInput[] {
  return drafts.map((d) => ({
    label: d.label.trim(),
    type: d.type,
    options: CHOICE_QUESTION_TYPES.includes(d.type)
      ? d.optionsText.split("\n").map((o) => o.trim()).filter(Boolean)
      : null,
  }));
}

export function draftsValid(drafts: QuestionDraft[]): boolean {
  return (
    drafts.length > 0 &&
    draftsToInput(drafts).every((q) => q.label && (!CHOICE_QUESTION_TYPES.includes(q.type) || (q.options?.length ?? 0) > 0))
  );
}
