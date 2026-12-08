import type { FormEvent, ReactNode } from "react";
import CommonDialouge from "./common-dialouge";
import CommonButton from "./common-button";
import { strings } from "../string";
import { colors } from "../color";

interface FormDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  onSubmit: () => void;
  children: ReactNode;
  saving?: boolean;
  error?: string | null;
  submitLabel?: string;
  submitType?: "primary" | "secondary" | "dark" | "cancel";
  submitDisabled?: boolean;
  sizeType?: "small" | "basic" | "medium" | "large";
}

/**
 * CommonDialouge + a <form> body + Cancel / Submit buttons, with saving and error states.
 * Used for every create / edit form and for confirmations.
 */
function FormDialog({
  open,
  title,
  onClose,
  onSubmit,
  children,
  saving = false,
  error = null,
  submitLabel = strings.save.en,
  submitType = "primary",
  submitDisabled = false,
  sizeType = "medium",
}: FormDialogProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!saving && !submitDisabled) onSubmit();
  };

  return (
    <CommonDialouge
      showDialouge={open}
      closeDialouge={onClose}
      title={title}
      sizeType={sizeType}
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        {children}
        {error && <p className={`text-sm ${colors.form.error}`}>{error}</p>}
        <div className="flex flex-row justify-end gap-3 pt-2">
          <CommonButton type="light" size="basic" onClick={onClose} disabled={saving}>
            {strings.cancel.en}
          </CommonButton>
          <CommonButton
            type={submitType}
            size="basic"
            htmlType="submit"
            disabled={saving || submitDisabled}
          >
            {saving ? strings.pleaseWait.en : submitLabel}
          </CommonButton>
        </div>
      </form>
    </CommonDialouge>
  );
}
export default FormDialog;
