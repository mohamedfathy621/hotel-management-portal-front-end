import { useState } from "react";
import PageHeader from "../../common-components/page-header";
import CommonButton from "../../common-components/common-button";
import CommonInputField from "../../common-components/common-input-field";
import DropDownMenu from "../../common-components/drop-down-menu";
import SearchBar, { type SearchResult } from "../../common-components/search-bar";
import FilterBar from "../../common-components/filter-bar";
import FormDialog from "../../common-components/form-dialog";
import ConfirmDialog from "../../common-components/confirm-dialog";
import IconButton from "../../common-components/icon-button";
import DataTable, { type DataTableColumn } from "../../data-displays/data-table";
import { usePaginatedList } from "../../Logic/hooks/usePaginatedList";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useFormState } from "../../Logic/hooks/useFormState";
import { useCrudDialogs } from "../../Logic/hooks/useCrudDialogs";
import { optionById, searchClients, useActivityOptions } from "../../Logic/hooks/useOptions";
import { formatDateTime, formatMoney, fromIso } from "../../Logic/format";
import type { ActivityReservation, ActivityReservationInput } from "../../Models/Activities";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const bookingService = appinjector.resolve("IActivityReservationService");

interface BookingForm {
  activityId: string;
  client: SearchResult | null;
  date: Date | null;
  totalPersons: number;
  /** 0 = let the server compute it. */
  price: number;
  discount: number;
}

const emptyForm: BookingForm = { activityId: "", client: null, date: null, totalPersons: 1, price: 0, discount: 0 };

const totalAfterDiscount = (b: ActivityReservation) => b.price * (1 - (b.discount ?? 0) / 100);

function ActivityBookingsPage() {
  const activityOptions = useActivityOptions();
  const [activityFilter, setActivityFilter] = useState<string | null>(null);
  const [clientFilter, setClientFilter] = useState<SearchResult | null>(null);
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const list = usePaginatedList((query) => bookingService.list(query), {
    activityId: activityFilter ?? undefined,
    clientId: clientFilter?.id,
    from: from?.toISOString(),
    to: to?.toISOString(),
  });

  const { form, field, reset } = useFormState(emptyForm);
  const dialogs = useCrudDialogs<ActivityReservation>((row) =>
    reset(
      row
        ? {
            activityId: row.activityId,
            client: row.client ? { id: row.client.id, name: row.client.name } : null,
            date: fromIso(row.date),
            totalPersons: row.totalPersons,
            price: row.price,
            discount: row.discount ?? 0,
          }
        : emptyForm,
    ),
  );
  const save = useAsyncAction();
  const remove = useAsyncAction();

  const submit = async () => {
    const editing = dialogs.editing;
    const base = {
      activityId: form.activityId,
      date: form.date!.toISOString(),
      totalPersons: form.totalPersons,
    };
    const saved = await save.run(
      () => {
        if (editing) {
          const input: Partial<ActivityReservationInput> = {
            ...base,
            discount: form.discount > 0 ? form.discount : null,
          };
          // Send the price only when it was changed by hand; otherwise the server recomputes it.
          if (form.price !== editing.price) input.price = form.price;
          return bookingService.update(editing.id, input);
        }
        return bookingService.create({
          ...base,
          clientId: form.client!.id,
          price: form.price > 0 ? form.price : undefined,
          discount: form.discount > 0 ? form.discount : undefined,
        });
      },
      { success: strings.bookingSaved.en },
    );
    if (saved) {
      dialogs.closeForm();
      list.reload();
    }
  };

  const confirmDelete = async () => {
    if (!dialogs.deleting) return;
    const id = dialogs.deleting.id;
    const done = await remove.run(() => bookingService.remove(id).then(() => true), {
      success: strings.bookingDeleted.en,
    });
    if (done) {
      dialogs.cancelDelete();
      list.reload();
    }
  };

  const columns: DataTableColumn<ActivityReservation>[] = [
    { header: strings.activity.en, render: (b) => b.activity?.name ?? "—" },
    { header: strings.client.en, render: (b) => b.client?.name ?? "—" },
    { header: strings.date.en, render: (b) => formatDateTime(b.date) },
    { header: strings.persons.en, key: "totalPersons" },
    { header: strings.price.en, render: (b) => formatMoney(b.price) },
    { header: strings.discount.en, render: (b) => (b.discount ? `${b.discount}%` : "—") },
    { header: strings.total.en, render: (b) => formatMoney(totalAfterDiscount(b)) },
    {
      header: strings.actions.en,
      render: (b) => (
        <div className="flex flex-row gap-1">
          <IconButton icon="bx bx-edit" label={strings.edit.en} tone="primary" onClick={() => dialogs.openEdit(b)} />
          <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => dialogs.askDelete(b)} />
        </div>
      ),
    },
  ];

  const valid = form.activityId && form.date && form.totalPersons >= 1 && (dialogs.editing || form.client);

  return (
    <>
      <PageHeader
        title={strings.activityBookings.en}
        subtitle={strings.activityBookingsSubtitle.en}
        actions={
          <CommonButton type="primary" size="basic" onClick={dialogs.openCreate}>
            <i className="bx bx-plus text-lg"></i>
            {strings.newBooking.en}
          </CommonButton>
        }
      />
      <FilterBar>
        <DropDownMenu
          id="booking-activity-filter"
          label={strings.activity.en}
          fullWidth
          options={activityOptions}
          choice={optionById(activityOptions, activityFilter)}
          setChoice={(choice) => setActivityFilter(choice?.id ?? null)}
        />
        <SearchBar
          type="Select"
          id="booking-client-filter"
          label={strings.client.en}
          minimumSearchLength={2}
          searchFunction={searchClients}
          choice={clientFilter}
          setChoice={setClientFilter}
        />
        <CommonInputField type="date" id="booking-from" label={strings.from.en} value={from} setValue={setFrom} />
        <CommonInputField type="date" id="booking-to" label={strings.to.en} value={to} setValue={setTo} />
      </FilterBar>
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(b) => b.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
      />

      <FormDialog
        open={dialogs.formOpen}
        title={dialogs.editing ? strings.editBooking.en : strings.newBooking.en}
        onClose={dialogs.closeForm}
        onSubmit={submit}
        saving={save.running}
        error={save.error}
        submitDisabled={!valid}
      >
        <div className="relative">
          <DropDownMenu
            id="booking-activity"
            label={strings.activity.en}
            fullWidth
            options={activityOptions}
            choice={optionById(activityOptions, form.activityId)}
            setChoice={(choice) => field("activityId")(choice?.id ?? "")}
          />
        </div>
        {dialogs.editing ? (
          <CommonInputField type="text" id="booking-client-name" label={strings.client.en} value={form.client?.name ?? ""} setValue={() => {}} disabled />
        ) : (
          <div className="relative">
            <SearchBar
              type="Select"
              id="booking-client"
              label={strings.client.en}
              minimumSearchLength={2}
              searchFunction={searchClients}
              choice={form.client}
              setChoice={field("client")}
            />
          </div>
        )}
        <CommonInputField type="date" withTime id="booking-date" label={strings.date.en} value={form.date} setValue={field("date")} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CommonInputField type="number" id="booking-persons" label={strings.persons.en} value={form.totalPersons} setValue={field("totalPersons")} />
          <CommonInputField type="number" id="booking-price" label={strings.totalPrice.en} value={form.price} setValue={field("price")} />
          <CommonInputField type="number" id="booking-discount" label={strings.discountPercent.en} value={form.discount} setValue={field("discount")} />
        </div>
        <p className={`text-xs ${colors.form.hint}`}>{strings.bookingPriceHint.en}</p>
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
export default ActivityBookingsPage;
