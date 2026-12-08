import CommonInputField from "./common-input-field";
import DropDownMenu from "./drop-down-menu";
import type { AnswerValue, QuestionType } from "../Models/Forms";
import { colors } from "../color";

export interface DynamicQuestion {
  id: string;
  label: string;
  type: QuestionType;
  options: string[] | null;
}

interface DynamicFormProps {
  questions: DynamicQuestion[];
  /** questionId → value (text: string, number: number, select: index, multiple_choices: indexes). */
  values: Record<string, AnswerValue>;
  onChange: (values: Record<string, AnswerValue>) => void;
  /** Prefix for input ids when several forms are on a page. */
  idPrefix?: string;
}

/** Renders any list of questions with the standard inputs. Unanswered = null / missing. */
function DynamicForm({ questions, values, onChange, idPrefix = "q" }: DynamicFormProps) {
  const set = (questionId: string, value: AnswerValue) => onChange({ ...values, [questionId]: value });

  return (
    <div className="flex flex-col gap-5">
      {questions.map((question) => {
        const id = `${idPrefix}-${question.id}`;
        const value = values[question.id] ?? null;
        const options = (question.options ?? []).map((name, index) => ({ id: String(index), name }));

        switch (question.type) {
          case "text":
            return (
              <CommonInputField
                key={question.id}
                type="text"
                id={id}
                label={question.label}
                value={typeof value === "string" ? value : ""}
                setValue={(action) => {
                  const text = typeof action === "function" ? action(String(value ?? "")) : action;
                  set(question.id, text === "" ? null : text);
                }}
              />
            );
          case "number":
            return (
              <CommonInputField
                key={question.id}
                type="text"
                id={id}
                label={question.label}
                value={typeof value === "number" ? String(value) : ""}
                setValue={(action) => {
                  const text = typeof action === "function" ? action(String(value ?? "")) : action;
                  const number = Number(text);
                  set(question.id, text.trim() === "" || !Number.isFinite(number) ? null : number);
                }}
              />
            );
          case "select":
            return (
              <div key={question.id} className="relative">
                <DropDownMenu
                  id={id}
                  label={question.label}
                  fullWidth
                  options={options}
                  choice={typeof value === "number" ? options[value] ?? null : null}
                  setChoice={(choice) => set(question.id, choice ? Number(choice.id) : null)}
                />
              </div>
            );
          case "multiple_choices": {
            const selected = Array.isArray(value) ? value : [];
            return (
              <fieldset key={question.id} className="flex flex-col gap-2">
                <legend className="mb-2">{question.label}</legend>
                {options.map((option, index) => (
                  <CommonInputField
                    key={option.id}
                    type="check"
                    id={`${id}-${index}`}
                    label={option.name}
                    value={selected.includes(index)}
                    setValue={(action) => {
                      const checked = typeof action === "function" ? action(selected.includes(index)) : action;
                      const next = checked
                        ? [...selected, index].sort((a, b) => a - b)
                        : selected.filter((i) => i !== index);
                      set(question.id, next.length ? next : null);
                    }}
                  />
                ))}
                {options.length === 0 && <p className={`text-sm ${colors.form.hint}`}>—</p>}
              </fieldset>
            );
          }
        }
      })}
    </div>
  );
}
export default DynamicForm;
