import FormDialog from "./form-dialog";
import { strings } from "../string";

interface ConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  message?: string;
  confirmLabel?: string;
  loading?: boolean;
  error?: string | null;
}

/** "Are you sure?" dialog. Defaults are worded for deletions. */
function ConfirmDialog({
  open,
  onConfirm,
  onCancel,
  title = strings.areYouSure.en,
  message = strings.deleteConfirmMessage.en,
  confirmLabel = strings.delete.en,
  loading = false,
  error = null,
}: ConfirmDialogProps) {
  return (
    <FormDialog
      open={open}
      title={title}
      onClose={onCancel}
      onSubmit={onConfirm}
      saving={loading}
      error={error}
      submitLabel={confirmLabel}
      submitType="cancel"
      sizeType="basic"
    >
      <p className="text-sm">{message}</p>
    </FormDialog>
  );
}
export default ConfirmDialog;
