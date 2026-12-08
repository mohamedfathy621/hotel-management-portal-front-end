import { useState } from "react";
import { useNavigate } from "react-router";
import PageHeader from "../../common-components/page-header";
import CommonButton from "../../common-components/common-button";
import CommonInputField from "../../common-components/common-input-field";
import SearchBar from "../../common-components/search-bar";
import FilterBar from "../../common-components/filter-bar";
import FormDialog from "../../common-components/form-dialog";
import ConfirmDialog from "../../common-components/confirm-dialog";
import IconButton from "../../common-components/icon-button";
import DataTable, { type DataTableColumn } from "../../data-displays/data-table";
import QuestionEditor from "./question-editor";
import { draftsToInput, draftsValid, newDraft, type QuestionDraft } from "./question-drafts";
import { usePaginatedList } from "../../Logic/hooks/usePaginatedList";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useCrudDialogs } from "../../Logic/hooks/useCrudDialogs";
import { useRole } from "../../Logic/hooks/useRole";
import { formatDate } from "../../Logic/format";
import type { Form } from "../../Models/Forms";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const formService = appinjector.resolve("IFormService");
const noSearch = async () => [];

function FormsPage() {
  const navigate = useNavigate();
  const { canManage } = useRole();
  const [search, setSearch] = useState("");
  const list = usePaginatedList((query) => formService.list(query), { search });
  const [name, setName] = useState("");
  const [drafts, setDrafts] = useState<QuestionDraft[]>([]);
  const [locked, setLocked] = useState(false);
  const load = useAsyncAction();
  const save = useAsyncAction();
  const remove = useAsyncAction();

  const dialogs = useCrudDialogs<Form>((row) => {
    setLocked(false);
    if (!row) {
      setName("");
      setDrafts([newDraft()]);
      return;
    }
    setName(row.name);
    setDrafts([]);
    void load.run(() => formService.getById(row.id)).then((form) => {
      if (!form) return;
      setLocked((form._count?.folders ?? 0) > 0);
      setDrafts(
        (form.questions ?? []).map((q) => newDraft({ label: q.label, type: q.type, optionsText: (q.options ?? []).join("\n") })),
      );
    });
  });

  const submit = async () => {
    const editing = dialogs.editing;
    const saved = await save.run(
      () =>
        editing
          ? formService.update(editing.id, locked ? { name } : { name, questions: draftsToInput(drafts) })
          : formService.create({ name, questions: draftsToInput(drafts) }),
      { success: strings.formSaved.en },
    );
    if (saved) {
      dialogs.closeForm();
      list.reload();
    }
  };

  const confirmDelete = async () => {
    if (!dialogs.deleting) return;
    const id = dialogs.deleting.id;
    const done = await remove.run(() => formService.remove(id).then(() => true), { success: strings.formDeleted.en });
    if (done) {
      dialogs.cancelDelete();
      list.reload();
    }
  };

  const columns: DataTableColumn<Form>[] = [
    { header: strings.name.en, key: "name" },
    { header: strings.questions.en, render: (f) => f._count?.questions ?? 0 },
    { header: strings.submissions.en, render: (f) => f._count?.folders ?? 0 },
    { header: strings.createdAt.en, render: (f) => formatDate(f.createdAt) },
    {
      header: strings.actions.en,
      render: (f) => (
        <div className="flex flex-row gap-1">
          <IconButton icon="bx bx-list-check" label={strings.viewSubmissions.en} onClick={() => navigate(`/forms/submissions?formId=${f.id}`)} />
          {canManage && (
            <>
              <IconButton icon="bx bx-edit" label={strings.edit.en} tone="primary" onClick={() => dialogs.openEdit(f)} />
              <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => dialogs.askDelete(f)} />
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.forms.en}
        subtitle={strings.formsSubtitle.en}
        actions={
          canManage && (
            <CommonButton type="primary" size="basic" onClick={dialogs.openCreate}>
              <i className="bx bx-plus text-lg"></i>
              {strings.newForm.en}
            </CommonButton>
          )
        }
      />
      <FilterBar>
        <SearchBar type="Auto" id="form-search" label={strings.search.en} minimumSearchLength={1} searchFunction={noSearch} choice={search} setChoice={setSearch} />
      </FilterBar>
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(f) => f.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
      />

      <FormDialog
        open={dialogs.formOpen}
        title={dialogs.editing ? strings.editForm.en : strings.newForm.en}
        onClose={dialogs.closeForm}
        onSubmit={submit}
        saving={save.running || load.running}
        error={save.error ?? load.error}
        submitDisabled={!name.trim() || (!locked && !draftsValid(drafts))}
        sizeType="large"
      >
        <CommonInputField type="text" id="form-name" label={strings.name.en} value={name} setValue={setName} />
        {locked && <p className={`text-sm ${colors.form.hint}`}>{strings.formLockedHint.en}</p>}
        <QuestionEditor drafts={drafts} onChange={setDrafts} disabled={locked} />
      </FormDialog>

      <ConfirmDialog
        open={dialogs.deleting !== null}
        message={strings.deleteFormMessage.en}
        onCancel={dialogs.cancelDelete}
        onConfirm={confirmDelete}
        loading={remove.running}
        error={remove.error}
      />
    </>
  );
}
export default FormsPage;
