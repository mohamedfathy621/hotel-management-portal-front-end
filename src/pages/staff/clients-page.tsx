import { useState } from "react";
import PageHeader from "../../common-components/page-header";
import CommonInputField from "../../common-components/common-input-field";
import CommonDialouge from "../../common-components/common-dialouge";
import SearchBar from "../../common-components/search-bar";
import FilterBar from "../../common-components/filter-bar";
import FormDialog from "../../common-components/form-dialog";
import IconButton from "../../common-components/icon-button";
import LoadingSpinner from "../../common-components/Loading-Spinner";
import DataTable, { type DataTableColumn } from "../../data-displays/data-table";
import { usePaginatedList } from "../../Logic/hooks/usePaginatedList";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useAsyncData } from "../../Logic/hooks/useAsyncData";
import { useFormState } from "../../Logic/hooks/useFormState";
import { useCrudDialogs } from "../../Logic/hooks/useCrudDialogs";
import { formatDate } from "../../Logic/format";
import type { Client, ClientInput, Reservation } from "../../Models/Portal";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const clientService = appinjector.resolve("IClientService");
const emptyForm: ClientInput = { name: "", phone: "", email: "" };
const noSearch = async () => [];

const reservationColumns: DataTableColumn<Reservation>[] = [
  { header: strings.branch.en, render: (r) => r.branch?.name ?? "—" },
  { header: strings.room.en, render: (r) => r.room?.roomNumber ?? "—" },
  { header: strings.checkIn.en, render: (r) => formatDate(r.dateFrom) },
  { header: strings.checkOut.en, render: (r) => formatDate(r.dateTo) },
];

/** A client's reservations (loaded with the client). */
function ClientDetails({ clientId }: { clientId: string }) {
  const details = useAsyncData(() => clientService.getById(clientId), clientId);
  if (details.loading) return <LoadingSpinner />;
  if (details.error || !details.data) return <p className={`text-sm ${colors.form.error}`}>{details.error}</p>;
  return (
    <DataTable
      columns={reservationColumns}
      data={details.data.reservations ?? []}
      rowKey={(r) => r.id}
    />
  );
}

function ClientsPage() {
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<Client | null>(null);
  const list = usePaginatedList((query) => clientService.list(query), { search });
  const { form, field, reset } = useFormState(emptyForm);
  const dialogs = useCrudDialogs<Client>((row) =>
    reset(row ? { name: row.name, phone: row.phone, email: row.email } : emptyForm),
  );
  const save = useAsyncAction();

  const submit = async () => {
    if (!dialogs.editing) return;
    const id = dialogs.editing.id;
    const saved = await save.run(() => clientService.update(id, form), { success: strings.clientSaved.en });
    if (saved) {
      dialogs.closeForm();
      list.reload();
    }
  };

  const columns: DataTableColumn<Client>[] = [
    { header: strings.name.en, key: "name" },
    { header: strings.email.en, key: "email" },
    { header: strings.phone.en, key: "phone" },
    { header: strings.reservations.en, render: (c) => c._count?.reservations ?? 0 },
    {
      header: strings.actions.en,
      render: (c) => (
        <div className="flex flex-row gap-1">
          <IconButton icon="bx bx-show" label={strings.viewReservations.en} onClick={() => setViewing(c)} />
          <IconButton icon="bx bx-edit" label={strings.edit.en} tone="primary" onClick={() => dialogs.openEdit(c)} />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title={strings.clients.en} subtitle={strings.clientsSubtitle.en} />
      <FilterBar>
        <SearchBar
          type="Auto"
          id="client-search"
          label={strings.search.en}
          placeHolder={strings.clientSearchHint.en}
          minimumSearchLength={1}
          searchFunction={noSearch}
          choice={search}
          setChoice={setSearch}
        />
      </FilterBar>
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(c) => c.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
        onRowClick={setViewing}
      />

      <FormDialog
        open={dialogs.formOpen}
        title={strings.editClient.en}
        onClose={dialogs.closeForm}
        onSubmit={submit}
        saving={save.running}
        error={save.error}
        submitDisabled={!form.name.trim() || !form.phone.trim() || !form.email.trim()}
      >
        <CommonInputField type="text" id="client-name" label={strings.name.en} value={form.name} setValue={field("name")} />
        <CommonInputField
          type="text"
          id="client-phone"
          label={strings.phone.en}
          placeHolder="+20 1012345678"
          value={form.phone}
          setValue={field("phone")}
        />
        <CommonInputField type="text" id="client-email" label={strings.email.en} value={form.email} setValue={field("email")} />
      </FormDialog>

      <CommonDialouge
        showDialouge={viewing !== null}
        closeDialouge={() => setViewing(null)}
        title={`${strings.reservations.en} · ${viewing?.name ?? ""}`}
        sizeType="large"
      >
        {viewing && <ClientDetails clientId={viewing.id} />}
      </CommonDialouge>
    </>
  );
}
export default ClientsPage;
