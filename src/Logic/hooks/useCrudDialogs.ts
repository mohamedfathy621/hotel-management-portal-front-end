import { useCallback, useState } from "react";

/**
 * Open / close state for a page's create-edit dialog and delete confirmation.
 *
 *   const dialogs = useCrudDialogs<Branch>((row) => reset(row ? toForm(row) : emptyForm));
 *   dialogs.openCreate(); dialogs.openEdit(row); dialogs.editing (null = creating)
 *   dialogs.askDelete(row); dialogs.deleting
 */
export function useCrudDialogs<T>(onOpenForm?: (row: T | null) => void) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);

  const openCreate = useCallback(() => {
    onOpenForm?.(null);
    setEditing(null);
    setFormOpen(true);
  }, [onOpenForm]);

  const openEdit = useCallback(
    (row: T) => {
      onOpenForm?.(row);
      setEditing(row);
      setFormOpen(true);
    },
    [onOpenForm],
  );

  return {
    formOpen,
    editing,
    openCreate,
    openEdit,
    closeForm: useCallback(() => setFormOpen(false), []),
    deleting,
    askDelete: useCallback((row: T) => setDeleting(row), []),
    cancelDelete: useCallback(() => setDeleting(null), []),
  };
}
