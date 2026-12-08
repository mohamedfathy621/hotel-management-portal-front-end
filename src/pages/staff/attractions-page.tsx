import { useState } from "react";
import PageHeader from "../../common-components/page-header";
import CommonButton from "../../common-components/common-button";
import CommonInputField from "../../common-components/common-input-field";
import DropDownMenu from "../../common-components/drop-down-menu";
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
import { optionById, useBranchOptions } from "../../Logic/hooks/useOptions";
import type { Attraction, AttractionInput } from "../../Models/Dining";
import appinjector from "../../DI";
import { strings } from "../../string";

const attractionService = appinjector.resolve("IAttractionService");
const emptyForm: AttractionInput = { name: "", description: "", location: "", distance: "", branchId: "" };
const noSearch = async () => [];

function AttractionsPage() {
  const { canManage } = useRole();
  const branchOptions = useBranchOptions();
  const [branchId, setBranchId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const list = usePaginatedList((query) => attractionService.list(query), { branchId: branchId ?? undefined, search });
  const { form, field, reset } = useFormState(emptyForm);
  const dialogs = useCrudDialogs<Attraction>((row) =>
    reset(
      row
        ? { name: row.name, description: row.description, location: row.location, distance: row.distance, branchId: row.branchId }
        : { ...emptyForm, branchId: branchId ?? "" },
    ),
  );
  const save = useAsyncAction();
  const remove = useAsyncAction();

  const submit = async () => {
    const saved = await save.run(
      () => (dialogs.editing ? attractionService.update(dialogs.editing.id, form) : attractionService.create(form)),
      { success: strings.attractionSaved.en },
    );
    if (saved) {
      dialogs.closeForm();
      list.reload();
    }
  };

  const confirmDelete = async () => {
    if (!dialogs.deleting) return;
    const id = dialogs.deleting.id;
    const done = await remove.run(() => attractionService.remove(id).then(() => true), {
      success: strings.attractionDeleted.en,
    });
    if (done) {
      dialogs.cancelDelete();
      list.reload();
    }
  };

  const columns: DataTableColumn<Attraction>[] = [
    { header: strings.name.en, key: "name" },
    { header: strings.branch.en, render: (a) => a.branch?.name ?? "—" },
    { header: strings.location.en, key: "location" },
    { header: strings.distance.en, key: "distance" },
    { header: strings.description.en, key: "description", className: "max-w-80" },
    ...(canManage
      ? [
          {
            header: strings.actions.en,
            render: (a: Attraction) => (
              <div className="flex flex-row gap-1">
                <IconButton icon="bx bx-edit" label={strings.edit.en} tone="primary" onClick={() => dialogs.openEdit(a)} />
                <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => dialogs.askDelete(a)} />
              </div>
            ),
          },
        ]
      : []),
  ];

  const valid = form.name.trim() && form.description.trim() && form.location.trim() && form.distance.trim() && form.branchId;

  return (
    <>
      <PageHeader
        title={strings.attractions.en}
        subtitle={strings.attractionsSubtitle.en}
        actions={
          canManage && (
            <CommonButton type="primary" size="basic" onClick={dialogs.openCreate}>
              <i className="bx bx-plus text-lg"></i>
              {strings.newAttraction.en}
            </CommonButton>
          )
        }
      />
      <FilterBar>
        <DropDownMenu
          id="attraction-branch-filter"
          label={strings.branch.en}
          fullWidth
          options={branchOptions}
          choice={optionById(branchOptions, branchId)}
          setChoice={(choice) => setBranchId(choice?.id ?? null)}
        />
        <SearchBar type="Auto" id="attraction-search" label={strings.search.en} minimumSearchLength={1} searchFunction={noSearch} choice={search} setChoice={setSearch} />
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
        title={dialogs.editing ? strings.editAttraction.en : strings.newAttraction.en}
        onClose={dialogs.closeForm}
        onSubmit={submit}
        saving={save.running}
        error={save.error}
        submitDisabled={!valid}
      >
        <CommonInputField type="text" id="attraction-name" label={strings.name.en} value={form.name} setValue={field("name")} />
        <div className="relative">
          <DropDownMenu
            id="attraction-branch"
            label={strings.branch.en}
            fullWidth
            options={branchOptions}
            choice={optionById(branchOptions, form.branchId)}
            setChoice={(choice) => field("branchId")(choice?.id ?? "")}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CommonInputField type="text" id="attraction-location" label={strings.location.en} value={form.location} setValue={field("location")} />
          <CommonInputField type="text" id="attraction-distance" label={strings.distance.en} placeHolder="2 km" value={form.distance} setValue={field("distance")} />
        </div>
        <CommonInputField type="text-box" id="attraction-description" label={strings.description.en} value={form.description} setValue={field("description")} />
      </FormDialog>

      <ConfirmDialog
        open={dialogs.deleting !== null}
        onCancel={dialogs.cancelDelete}
        onConfirm={confirmDelete}
        loading={remove.running}
        error={remove.error}
      />
    </>
  );
}
export default AttractionsPage;
