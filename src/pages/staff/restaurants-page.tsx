import { useState } from "react";
import { useNavigate } from "react-router";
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
import type { Restaurant, RestaurantInput } from "../../Models/Dining";
import appinjector from "../../DI";
import { strings } from "../../string";

const restaurantService = appinjector.resolve("IRestaurantService");
const emptyForm: RestaurantInput = { name: "", branchId: "" };
const noSearch = async () => [];

function RestaurantsPage() {
  const navigate = useNavigate();
  const { canManage } = useRole();
  const branchOptions = useBranchOptions();
  const [branchId, setBranchId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const list = usePaginatedList((query) => restaurantService.list(query), { branchId: branchId ?? undefined, search });
  const { form, field, reset } = useFormState(emptyForm);
  const dialogs = useCrudDialogs<Restaurant>((row) =>
    reset(row ? { name: row.name, branchId: row.branchId } : { ...emptyForm, branchId: branchId ?? "" }),
  );
  const save = useAsyncAction();
  const remove = useAsyncAction();

  const submit = async () => {
    const saved = await save.run(
      () => (dialogs.editing ? restaurantService.update(dialogs.editing.id, form) : restaurantService.create(form)),
      { success: strings.restaurantSaved.en },
    );
    if (saved) {
      dialogs.closeForm();
      list.reload();
    }
  };

  const confirmDelete = async () => {
    if (!dialogs.deleting) return;
    const id = dialogs.deleting.id;
    const done = await remove.run(() => restaurantService.remove(id).then(() => true), {
      success: strings.restaurantDeleted.en,
    });
    if (done) {
      dialogs.cancelDelete();
      list.reload();
    }
  };

  const columns: DataTableColumn<Restaurant>[] = [
    { header: strings.name.en, key: "name" },
    { header: strings.branch.en, render: (r) => r.branch?.name ?? "—" },
    { header: strings.menuItems.en, render: (r) => r._count?.items ?? 0 },
    { header: strings.orders.en, render: (r) => r._count?.orders ?? 0 },
    {
      header: strings.actions.en,
      render: (r) => (
        <div className="flex flex-row gap-1">
          <IconButton icon="bx bx-food-menu" label={strings.menu.en} onClick={() => navigate(`/restaurants/${r.id}`)} />
          {canManage && (
            <>
              <IconButton icon="bx bx-edit" label={strings.edit.en} tone="primary" onClick={() => dialogs.openEdit(r)} />
              <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => dialogs.askDelete(r)} />
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.restaurants.en}
        subtitle={strings.restaurantsSubtitle.en}
        actions={
          canManage && (
            <CommonButton type="primary" size="basic" onClick={dialogs.openCreate}>
              <i className="bx bx-plus text-lg"></i>
              {strings.newRestaurant.en}
            </CommonButton>
          )
        }
      />
      <FilterBar>
        <DropDownMenu
          id="restaurant-branch-filter"
          label={strings.branch.en}
          fullWidth
          options={branchOptions}
          choice={optionById(branchOptions, branchId)}
          setChoice={(choice) => setBranchId(choice?.id ?? null)}
        />
        <SearchBar type="Auto" id="restaurant-search" label={strings.search.en} minimumSearchLength={1} searchFunction={noSearch} choice={search} setChoice={setSearch} />
      </FilterBar>
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(r) => r.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
        onRowClick={(r) => navigate(`/restaurants/${r.id}`)}
      />

      <FormDialog
        open={dialogs.formOpen}
        title={dialogs.editing ? strings.editRestaurant.en : strings.newRestaurant.en}
        onClose={dialogs.closeForm}
        onSubmit={submit}
        saving={save.running}
        error={save.error}
        submitDisabled={!form.name.trim() || !form.branchId}
      >
        <CommonInputField type="text" id="restaurant-name" label={strings.name.en} value={form.name} setValue={field("name")} />
        <div className="relative">
          <DropDownMenu
            id="restaurant-branch"
            label={strings.branch.en}
            fullWidth
            options={branchOptions}
            choice={optionById(branchOptions, form.branchId)}
            setChoice={(choice) => field("branchId")(choice?.id ?? "")}
          />
        </div>
      </FormDialog>

      <ConfirmDialog
        open={dialogs.deleting !== null}
        message={strings.deleteRestaurantMessage.en}
        onCancel={dialogs.cancelDelete}
        onConfirm={confirmDelete}
        loading={remove.running}
        error={remove.error}
      />
    </>
  );
}
export default RestaurantsPage;
