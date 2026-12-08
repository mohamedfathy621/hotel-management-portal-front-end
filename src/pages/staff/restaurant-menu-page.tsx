import { useState } from "react";
import { useNavigate, useParams } from "react-router";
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
import { useAsyncData } from "../../Logic/hooks/useAsyncData";
import { useFormState } from "../../Logic/hooks/useFormState";
import { useCrudDialogs } from "../../Logic/hooks/useCrudDialogs";
import { useRole } from "../../Logic/hooks/useRole";
import { formatMoney } from "../../Logic/format";
import type { MenuItem } from "../../Models/Dining";
import appinjector from "../../DI";
import { strings } from "../../string";

const restaurantService = appinjector.resolve("IRestaurantService");
const menuItemService = appinjector.resolve("IMenuItemService");
const emptyForm = { name: "", description: "", price: "" };
const noSearch = async () => [];
const PRICE_PATTERN = /^\d{1,10}(\.\d{1,2})?$/;

/** /restaurants/:id — the restaurant's menu items. */
function RestaurantMenuPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { canManage } = useRole();
  const restaurant = useAsyncData(() => restaurantService.getById(id), id);
  const [search, setSearch] = useState("");
  const list = usePaginatedList((query) => menuItemService.list(query), { restaurantId: id, search });
  const { form, field, reset } = useFormState(emptyForm);
  const dialogs = useCrudDialogs<MenuItem>((row) =>
    reset(row ? { name: row.name, description: row.description, price: row.price } : emptyForm),
  );
  const save = useAsyncAction();
  const remove = useAsyncAction();

  const submit = async () => {
    const input = { ...form, price: form.price.trim(), restaurantId: id };
    const saved = await save.run(
      () => (dialogs.editing ? menuItemService.update(dialogs.editing.id, input) : menuItemService.create(input)),
      { success: strings.menuItemSaved.en },
    );
    if (saved) {
      dialogs.closeForm();
      list.reload();
    }
  };

  const confirmDelete = async () => {
    if (!dialogs.deleting) return;
    const itemId = dialogs.deleting.id;
    const done = await remove.run(() => menuItemService.remove(itemId).then(() => true), {
      success: strings.menuItemDeleted.en,
    });
    if (done) {
      dialogs.cancelDelete();
      list.reload();
    }
  };

  const columns: DataTableColumn<MenuItem>[] = [
    { header: strings.name.en, key: "name" },
    { header: strings.description.en, key: "description", className: "max-w-96" },
    { header: strings.price.en, render: (i) => formatMoney(i.price) },
    ...(canManage
      ? [
          {
            header: strings.actions.en,
            render: (i: MenuItem) => (
              <div className="flex flex-row gap-1">
                <IconButton icon="bx bx-edit" label={strings.edit.en} tone="primary" onClick={() => dialogs.openEdit(i)} />
                <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => dialogs.askDelete(i)} />
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <PageHeader
        title={`${strings.menu.en} · ${restaurant.data?.name ?? ""}`}
        subtitle={restaurant.error ?? restaurant.data?.branch?.name}
        actions={
          <>
            <CommonButton type="light" size="basic" onClick={() => navigate("/restaurants")}>
              <i className="bx bx-arrow-back text-lg"></i>
              {strings.back.en}
            </CommonButton>
            {canManage && (
              <CommonButton type="primary" size="basic" onClick={dialogs.openCreate}>
                <i className="bx bx-plus text-lg"></i>
                {strings.newMenuItem.en}
              </CommonButton>
            )}
          </>
        }
      />
      <FilterBar>
        <SearchBar type="Auto" id="menu-search" label={strings.search.en} minimumSearchLength={1} searchFunction={noSearch} choice={search} setChoice={setSearch} />
      </FilterBar>
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(i) => i.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
      />

      <FormDialog
        open={dialogs.formOpen}
        title={dialogs.editing ? strings.editMenuItem.en : strings.newMenuItem.en}
        onClose={dialogs.closeForm}
        onSubmit={submit}
        saving={save.running}
        error={save.error}
        submitDisabled={!form.name.trim() || !form.description.trim() || !PRICE_PATTERN.test(form.price.trim())}
      >
        <CommonInputField type="text" id="item-name" label={strings.name.en} value={form.name} setValue={field("name")} />
        <CommonInputField type="text-box" id="item-description" label={strings.description.en} value={form.description} setValue={field("description")} />
        <CommonInputField type="text" id="item-price" label={strings.price.en} placeHolder="85.00" value={form.price} setValue={field("price")} />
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
export default RestaurantMenuPage;
