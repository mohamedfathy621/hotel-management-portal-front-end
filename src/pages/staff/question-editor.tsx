import CommonInputField from "../../common-components/common-input-field";
import DropDownMenu from "../../common-components/drop-down-menu";
import IconButton from "../../common-components/icon-button";
import CommonButton from "../../common-components/common-button";
import { CHOICE_QUESTION_TYPES, QUESTION_TYPES, type QuestionType } from "../../Models/Forms";
import { newDraft, type QuestionDraft } from "./question-drafts";
import { optionById } from "../../Logic/hooks/useOptions";
import { strings } from "../../string";
import { colors } from "../../color";

const typeLabels: Record<QuestionType, string> = {
  text: strings.questionTypeText.en,
  number: strings.questionTypeNumber.en,
  select: strings.questionTypeSelect.en,
  multiple_choices: strings.questionTypeMultiple.en,
};
const typeOptions = QUESTION_TYPES.map((type) => ({ id: type, name: typeLabels[type] }));

interface QuestionEditorProps {
  drafts: QuestionDraft[];
  onChange: (drafts: QuestionDraft[]) => void;
  disabled?: boolean;
}

/** Ordered list of question drafts: label, type, options; add / remove / reorder. */
function QuestionEditor({ drafts, onChange, disabled = false }: QuestionEditorProps) {
  const update = (index: number, patch: Partial<QuestionDraft>) =>
    onChange(drafts.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  const move = (index: number, by: number) => {
    const next = [...drafts];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-4">
      {drafts.map((draft, index) => (
        <div key={draft.key} className={`flex flex-col gap-3 p-4 rounded-xl border ${colors.card.container}`}>
          <div className="flex flex-row items-center gap-1">
            <span className={`text-sm font-semibold mr-auto ${colors.form.sectionTitle}`}>
              {strings.question.en} {index + 1}
            </span>
            <IconButton icon="bx bx-up-arrow-alt" label={strings.moveUp.en} onClick={() => move(index, -1)} disabled={disabled || index === 0} />
            <IconButton icon="bx bx-down-arrow-alt" label={strings.moveDown.en} onClick={() => move(index, 1)} disabled={disabled || index === drafts.length - 1} />
            <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => onChange(drafts.filter((_, i) => i !== index))} disabled={disabled} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <CommonInputField type="text" id={`${draft.key}-label`} label={strings.questionLabel.en} value={draft.label} disabled={disabled} setValue={(a) => update(index, { label: typeof a === "function" ? a(draft.label) : a })} />
            </div>
            <div className="relative">
              <DropDownMenu
                id={`${draft.key}-type`}
                label={strings.type.en}
                fullWidth
                disabled={disabled}
                options={typeOptions}
                choice={optionById(typeOptions, draft.type)}
                setChoice={(choice) => update(index, { type: (choice?.id as QuestionType) ?? "text" })}
              />
            </div>
          </div>
          {CHOICE_QUESTION_TYPES.includes(draft.type) && (
            <CommonInputField
              type="text-box"
              id={`${draft.key}-options`}
              label={strings.optionsOnePerLine.en}
              value={draft.optionsText}
              disabled={disabled}
              setValue={(a) => update(index, { optionsText: typeof a === "function" ? a(draft.optionsText) : a })}
            />
          )}
        </div>
      ))}
      {!disabled && (
        <div>
          <CommonButton type="light" size="basic" onClick={() => onChange([...drafts, newDraft()])}>
            <i className="bx bx-plus text-lg"></i>
            {strings.addQuestion.en}
          </CommonButton>
        </div>
      )}
    </div>
  );
}
export default QuestionEditor;
