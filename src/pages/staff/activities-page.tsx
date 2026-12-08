import { useState } from "react";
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
import { formatMoney } from "../../Logic/format";
import type { Activity, ActivityInput } from "../../Models/Activities";
import appinjector from "../../DI";
import { strings } from "../../string";

const activityService = appinjector.resolve("IActivityService");
const emptyForm: ActivityInput = { name: "", description: "", price: "" };
const noSearch = async () => [];
const PRICE_PATTERN = /^\d{1,10}(\.\d{1,2})?$/;

function ActivitiesPage() {
  const { canManage } = useRole();
  const [search, setSearch] = useState("");
  const list = usePaginatedList((query) => activityService.list(query), { search });
  const { form, field, reset } = useFormState(emptyForm);
  const dialogs = useCrudDialogs<Activity>((row) =>
    reset(row ? { name: row.name, description: row.description, price: row.price } : emptyForm),
  );
  const save = useAsyncAction();
  const remove = useAsyncAction();

  const submit = async () => {
    const input = { ...form, price: form.price.trim() };
    const saved = await save.run(
      () => (dialogs.editing ? activityService.update(dialogs.editing.id, input) : activityService.create(input)),
      { success: strings.activitySaved.en },
    );
    if (saved) {
      dialogs.closeForm();
      list.reload();
    }
  };

  const confirmDelete = async () => {
    if (!dialogs.deleting) return;
    const id = dialogs.deleting.id;
    const done = await remove.run(() => activityService.remove(id).then(() => true), {
      success: strings.activityDeleted.en,
    });
    if (done) {
      dialogs.cancelDelete();
      list.reload();
    }
  };

  const columns: DataTableColumn<Activity>[] = [
    { header: strings.name.en, key: "name" },
    { header: strings.description.en, key: "description", className: "max-w-96" },
    { header: strings.pricePerPerson.en, render: (a) => formatMoney(a.price) },
    { header: strings.bookings.en, render: (a) => a._count?.reservations ?? "—" },
    ...(canManage
      ? [
          {
            header: strings.actions.en,
            render: (a: Activity) => (
              <div className="flex flex-row gap-1">
                <IconButton icon="bx bx-edit" label={strings.edit.en} tone="primary" onClick={() => dialogs.openEdit(a)} />
                <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => dialogs.askDelete(a)} />
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <PageHeader
        title={strings.activities.en}
        subtitle={strings.activitiesSubtitle.en}
        actions={
          canManage && (
            <CommonButton type="primary" size="basic" onClick={dialogs.openCreate}>
              <i className="bx bx-plus text-lg"></i>
              {strings.newActivity.en}
            </CommonButton>
          )
        }
      />
      <FilterBar>
        <SearchBar
          type="Auto"
          id="activity-search"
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
        rowKey={(a) => a.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
      />

      <FormDialog
        open={dialogs.formOpen}
        title={dialogs.editing ? strings.editActivity.en : strings.newActivity.en}
        onClose={dialogs.closeForm}
        onSubmit={submit}
        saving={save.running}
        error={save.error}
        submitDisabled={!form.name.trim() || !form.description.trim() || !PRICE_PATTERN.test(form.price.trim())}
      >
        <CommonInputField type="text" id="activity-name" label={strings.name.en} value={form.name} setValue={field("name")} />
        <CommonInputField
          type="text-box"
          id="activity-description"
          label={strings.description.en}
          value={form.description}
          setValue={field("description")}
        />
        <CommonInputField
          type="text"
          id="activity-price"
          label={strings.pricePerPerson.en}
          placeHolder="150.00"
          value={form.price}
          setValue={field("price")}
        />
      </FormDialog>

      <ConfirmDialog
        open={dialogs.deleting !== null}
        message={`${strings.deleteActivityMessage.en} ${dialogs.deleting?.name ?? ""}`}
        onCancel={dialogs.cancelDelete}
        onConfirm={confirmDelete}
        loading={remove.running}
        error={remove.error}
      />
    </>
  );
}
export default ActivitiesPage;
