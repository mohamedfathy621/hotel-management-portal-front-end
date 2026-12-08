import { useState } from "react";
import PageHeader from "../../common-components/page-header";
import CommonButton from "../../common-components/common-button";
import CommonInputField from "../../common-components/common-input-field";
import DropDownMenu from "../../common-components/drop-down-menu";
import FilterBar from "../../common-components/filter-bar";
import FormDialog from "../../common-components/form-dialog";
import ConfirmDialog from "../../common-components/confirm-dialog";
import IconButton from "../../common-components/icon-button";
import QuantitySelector from "../../common-components/quantity-selector";
import DataTable, { type DataTableColumn } from "../../data-displays/data-table";
import { usePaginatedList } from "../../Logic/hooks/usePaginatedList";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useFormState } from "../../Logic/hooks/useFormState";
import { useCrudDialogs } from "../../Logic/hooks/useCrudDialogs";
import { optionById, useRestaurantMenu, useRestaurantOptions } from "../../Logic/hooks/useOptions";
import { formatDateTime, formatMoney, fromIso, summarizeOrderItems } from "../../Logic/format";
import type { Order, OrderInput } from "../../Models/Dining";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const orderService = appinjector.resolve("IOrderService");

interface OrderForm {
  restaurantId: string;
  quantities: Record<string, number>;
  /** 0 = sum of item prices. */
  totalPrice: number;
  date: Date | null;
}

const emptyForm: OrderForm = { restaurantId: "", quantities: {}, totalPrice: 0, date: null };

function countItems(items: string[]): Record<string, number> {
  return items.reduce<Record<string, number>>((acc, id) => ({ ...acc, [id]: (acc[id] ?? 0) + 1 }), {});
}

function OrdersPage() {
  const restaurantOptions = useRestaurantOptions();
  const [restaurantFilter, setRestaurantFilter] = useState<string | null>(null);
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const list = usePaginatedList((query) => orderService.list(query), {
    restaurantId: restaurantFilter ?? undefined,
    from: from?.toISOString(),
    to: to?.toISOString(),
  });
  const { form, field, reset } = useFormState(emptyForm);
  const dialogs = useCrudDialogs<Order>((row) =>
    reset(
      row
        ? { restaurantId: row.restaurantId, quantities: countItems(row.items), totalPrice: row.totalPrice, date: fromIso(row.date) }
        : { ...emptyForm, restaurantId: restaurantFilter ?? "" },
    ),
  );
  const menu = useRestaurantMenu(form.restaurantId);
  const save = useAsyncAction();
  const remove = useAsyncAction();

  const items = Object.entries(form.quantities).flatMap(([id, count]) => Array<string>(count).fill(id));
  const itemsSum = items.reduce((sum, id) => sum + Number(menu.items.find((i) => i.id === id)?.price ?? 0), 0);

  const submit = async () => {
    const editing = dialogs.editing;
    const input: OrderInput = { restaurantId: form.restaurantId, items, date: form.date?.toISOString() };
    if (form.totalPrice > 0 && (!editing || form.totalPrice !== editing.totalPrice)) input.totalPrice = form.totalPrice;
    const saved = await save.run(
      () => (editing ? orderService.update(editing.id, input) : orderService.create(input)),
      { success: strings.orderSaved.en },
    );
    if (saved) {
      dialogs.closeForm();
      list.reload();
    }
  };

  const confirmDelete = async () => {
    if (!dialogs.deleting) return;
    const id = dialogs.deleting.id;
    const done = await remove.run(() => orderService.remove(id).then(() => true), { success: strings.orderDeleted.en });
    if (done) {
      dialogs.cancelDelete();
      list.reload();
    }
  };

  const columns: DataTableColumn<Order>[] = [
    { header: strings.date.en, render: (o) => formatDateTime(o.date) },
    { header: strings.restaurant.en, render: (o) => o.restaurant?.name ?? "—" },
    { header: strings.items.en, render: (o) => summarizeOrderItems(o.itemDetails), className: "max-w-96" },
    { header: strings.total.en, render: (o) => formatMoney(o.totalPrice) },
    {
      header: strings.actions.en,
      render: (o) => (
        <div className="flex flex-row gap-1">
          <IconButton icon="bx bx-edit" label={strings.edit.en} tone="primary" onClick={() => dialogs.openEdit(o)} />
          <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => dialogs.askDelete(o)} />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.orders.en}
        subtitle={strings.ordersSubtitle.en}
        actions={
          <CommonButton type="primary" size="basic" onClick={dialogs.openCreate}>
            <i className="bx bx-plus text-lg"></i>
            {strings.newOrder.en}
          </CommonButton>
        }
      />
      <FilterBar>
        <DropDownMenu
          id="order-restaurant-filter"
          label={strings.restaurant.en}
          fullWidth
          options={restaurantOptions}
          choice={optionById(restaurantOptions, restaurantFilter)}
          setChoice={(choice) => setRestaurantFilter(choice?.id ?? null)}
        />
        <CommonInputField type="date" id="order-from" label={strings.from.en} value={from} setValue={setFrom} />
        <CommonInputField type="date" id="order-to" label={strings.to.en} value={to} setValue={setTo} />
      </FilterBar>
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(o) => o.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
      />

      <FormDialog
        open={dialogs.formOpen}
        title={dialogs.editing ? strings.editOrder.en : strings.newOrder.en}
        onClose={dialogs.closeForm}
        onSubmit={submit}
        saving={save.running}
        error={save.error}
        submitDisabled={!form.restaurantId || items.length === 0}
      >
        <div className="relative">
          <DropDownMenu
            id="order-restaurant"
            label={strings.restaurant.en}
            fullWidth
            options={restaurantOptions}
            choice={optionById(restaurantOptions, form.restaurantId)}
            setChoice={(choice) => {
              field("restaurantId")(choice?.id ?? "");
              field("quantities")({});
            }}
          />
        </div>
        {form.restaurantId && (
          <div className="flex flex-col gap-2">
            <h2 className={`text-sm font-semibold ${colors.form.sectionTitle}`}>{strings.items.en}</h2>
            <QuantitySelector
              options={menu.items.map((i) => ({ id: i.id, name: i.name, hint: formatMoney(i.price) }))}
              quantities={form.quantities}
              onChange={field("quantities")}
              emptyText={menu.loading ? strings.pleaseWait.en : strings.emptyMenu.en}
            />
            <p className={`text-sm ${colors.form.hint}`}>
              {strings.itemsSum.en}: <strong>{formatMoney(itemsSum)}</strong>
            </p>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CommonInputField type="number" id="order-total" label={strings.totalPriceAuto.en} value={form.totalPrice} setValue={field("totalPrice")} />
          <CommonInputField type="date" withTime id="order-date" label={strings.dateOptional.en} value={form.date} setValue={field("date")} />
        </div>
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
export default OrdersPage;
