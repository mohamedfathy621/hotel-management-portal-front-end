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
import { usePaginatedList } from "../../Logic/hooks/usePaginatedList";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useFormState } from "../../Logic/hooks/useFormState";
import { useCrudDialogs } from "../../Logic/hooks/useCrudDialogs";
import { useRole } from "../../Logic/hooks/useRole";
import type { Branch, BranchInput } from "../../Models/Portal";
import appinjector from "../../DI";
import { strings } from "../../string";

const branchService = appinjector.resolve("IBranchService");
const emptyForm: BranchInput = { name: "", location: "" };
const noSearch = async () => [];

function BranchesPage() {
  const navigate = useNavigate();
  const { canManage } = useRole();
  const [search, setSearch] = useState("");
  const list = usePaginatedList((query) => branchService.list(query), { search });
  const { form, field, reset } = useFormState(emptyForm);
  const dialogs = useCrudDialogs<Branch>((row) =>
    reset(row ? { name: row.name, location: row.location } : emptyForm),
  );
  const save = useAsyncAction();
  const remove = useAsyncAction();

  const submit = async () => {
    const saved = await save.run(
      () => (dialogs.editing ? branchService.update(dialogs.editing.id, form) : branchService.create(form)),
      { success: strings.branchSaved.en },
    );
    if (saved) {
      dialogs.closeForm();
      list.reload();
    }
  };

  const confirmDelete = async () => {
    if (!dialogs.deleting) return;
    const id = dialogs.deleting.id;
    const done = await remove.run(() => branchService.remove(id).then(() => true), {
      success: strings.branchDeleted.en,
    });
    if (done) {
      dialogs.cancelDelete();
      list.reload();
    }
  };

  const columns: DataTableColumn<Branch>[] = [
    { header: strings.name.en, key: "name" },
    { header: strings.location.en, key: "location" },
    { header: strings.rooms.en, render: (branch) => branch._count?.rooms ?? 0 },
    { header: strings.reservations.en, render: (branch) => branch._count?.reservations ?? 0 },
    { header: strings.restaurants.en, render: (branch) => branch._count?.restaurants ?? 0 },
    {
      header: strings.actions.en,
      render: (branch) => (
        <div className="flex flex-row gap-1">
          <IconButton icon="bx bx-bed" label={strings.viewRooms.en} onClick={() => navigate(`/rooms?branchId=${branch.id}`)} />
          {canManage && (
            <>
              <IconButton icon="bx bx-edit" label={strings.edit.en} tone="primary" onClick={() => dialogs.openEdit(branch)} />
              <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => dialogs.askDelete(branch)} />
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.branches.en}
        subtitle={strings.branchesSubtitle.en}
        actions={
          canManage && (
            <CommonButton type="primary" size="basic" onClick={dialogs.openCreate}>
              <i className="bx bx-plus text-lg"></i>
              {strings.newBranch.en}
            </CommonButton>
          )
        }
      />
      <FilterBar>
        <SearchBar
          type="Auto"
          id="branch-search"
          label={strings.search.en}
          minimumSearchLength={1}
          searchFunction={noSearch}
          choice={search}
          setChoice={setSearch}
        />
      </FilterBar>
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(branch) => branch.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
      />

      <FormDialog
        open={dialogs.formOpen}
        title={dialogs.editing ? strings.editBranch.en : strings.newBranch.en}
        onClose={dialogs.closeForm}
        onSubmit={submit}
        saving={save.running}
        error={save.error}
        submitDisabled={!form.name.trim() || !form.location.trim()}
      >
        <CommonInputField type="text" id="branch-name" label={strings.name.en} value={form.name} setValue={field("name")} />
        <CommonInputField
          type="text"
          id="branch-location"
          label={strings.location.en}
          value={form.location}
          setValue={field("location")}
        />
      </FormDialog>

      <ConfirmDialog
        open={dialogs.deleting !== null}
        message={`${strings.deleteBranchMessage.en} ${dialogs.deleting?.name ?? ""}`}
        onCancel={dialogs.cancelDelete}
        onConfirm={confirmDelete}
        loading={remove.running}
        error={remove.error}
      />
    </>
  );
}
export default BranchesPage;
