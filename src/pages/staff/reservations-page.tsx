import { useState } from "react";
import { useNavigate } from "react-router";
import PageHeader from "../../common-components/page-header";
import CommonButton from "../../common-components/common-button";
import CommonInputField from "../../common-components/common-input-field";
import DropDownMenu from "../../common-components/drop-down-menu";
import SearchBar, { type SearchResult } from "../../common-components/search-bar";
import FilterBar from "../../common-components/filter-bar";
import FormDialog from "../../common-components/form-dialog";
import ConfirmDialog from "../../common-components/confirm-dialog";
import IconButton from "../../common-components/icon-button";
import StatusBadge from "../../common-components/status-badge";
import DataTable, { type DataTableColumn } from "../../data-displays/data-table";
import { usePaginatedList } from "../../Logic/hooks/usePaginatedList";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useFormState } from "../../Logic/hooks/useFormState";
import { useCrudDialogs } from "../../Logic/hooks/useCrudDialogs";
import { optionById, searchClients, useBranchOptions, useRoomOptions } from "../../Logic/hooks/useOptions";
import { formatDate, fromIso, nightsBetween, toDateInput } from "../../Logic/format";
import { USE_STUBS } from "../../Logic/config";
import type { Reservation, ReservationCreateInput, ReservationUpdateInput } from "../../Models/Portal";
import { useAppDispatch } from "../../hooks";
import { pushNotification } from "../../interface-slices/notification-slice";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const reservationService = appinjector.resolve("IReservationService");
const clientAccessService = appinjector.resolve("IClientAccessService");

interface ReservationForm {
  dateFrom: Date | null;
  dateTo: Date | null;
  branchId: string;
  roomId: string | null;
  discount: number;
  newClient: boolean;
  client: SearchResult | null;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
}

const emptyForm: ReservationForm = {
  dateFrom: null,
  dateTo: null,
  branchId: "",
  roomId: null,
  discount: 0,
  newClient: false,
  client: null,
  clientName: "",
  clientPhone: "",
  clientEmail: "",
};

function stayStatus(reservation: Reservation) {
  const now = Date.now();
  if (new Date(reservation.dateTo).getTime() <= now) return <StatusBadge label={strings.stayEnded.en} />;
  if (new Date(reservation.dateFrom).getTime() <= now) return <StatusBadge label={strings.stayInProgress.en} tone="success" />;
  return <StatusBadge label={strings.stayUpcoming.en} tone="info" />;
}

function ReservationsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const branchOptions = useBranchOptions();
  const [branchFilter, setBranchFilter] = useState<string | null>(null);
  const [clientFilter, setClientFilter] = useState<SearchResult | null>(null);
  const list = usePaginatedList((query) => reservationService.list(query), {
    branchId: branchFilter ?? undefined,
    clientId: clientFilter?.id,
  });

  const { form, field, reset } = useFormState(emptyForm);
  const dialogs = useCrudDialogs<Reservation>((row) =>
    reset(
      row
        ? {
            ...emptyForm,
            dateFrom: fromIso(row.dateFrom),
            dateTo: fromIso(row.dateTo),
            branchId: row.branchId,
            roomId: row.room?.id ?? null,
            discount: row.discount ?? 0,
          }
        : { ...emptyForm, branchId: branchFilter ?? "" },
    ),
  );
  const roomOptions = useRoomOptions(form.branchId, true, dialogs.editing?.room?.id);
  const save = useAsyncAction();
  const remove = useAsyncAction();
  const invite = useAsyncAction();
  const [inviting, setInviting] = useState<Reservation | null>(null);
  const [inviteLink, setInviteLink] = useState<string | null>(null);

  const clientReady = form.newClient
    ? form.clientName.trim() && form.clientPhone.trim() && form.clientEmail.trim()
    : form.client !== null;
  const formValid =
    form.dateFrom !== null &&
    form.dateTo !== null &&
    form.branchId !== "" &&
    (dialogs.editing !== null || clientReady);

  const submit = async () => {
    const dates = { dateFrom: toDateInput(form.dateFrom)!, dateTo: toDateInput(form.dateTo)! };
    const editing = dialogs.editing;
    const saved = await save.run(
      () => {
        if (editing) {
          const input: ReservationUpdateInput = {
            ...dates,
            discount: form.discount > 0 ? form.discount : null,
          };
          if (form.roomId !== (editing.room?.id ?? null)) input.roomId = form.roomId;
          return reservationService.update(editing.id, input);
        }
        const input: ReservationCreateInput = {
          ...dates,
          branchId: form.branchId,
          roomId: form.roomId ?? undefined,
          discount: form.discount > 0 ? form.discount : undefined,
        };
        if (form.newClient) {
          input.client = { name: form.clientName.trim(), phone: form.clientPhone.trim(), email: form.clientEmail.trim() };
        } else {
          input.clientId = form.client?.id;
        }
        return reservationService.create(input);
      },
      { success: strings.reservationSaved.en },
    );
    if (saved) {
      dialogs.closeForm();
      list.reload();
    }
  };

  const confirmDelete = async () => {
    if (!dialogs.deleting) return;
    const id = dialogs.deleting.id;
    const result = await remove.run(() => reservationService.remove(id));
    if (result) {
      dispatch(
        pushNotification(
          "success",
          result.clientDeleted ? strings.reservationDeletedWithClient.en : strings.reservationDeleted.en,
        ),
      );
      dialogs.cancelDelete();
      list.reload();
    }
  };

  const sendInvite = async () => {
    if (!inviting) return;
    const invitation = await invite.run(() => clientAccessService.sendInvitation(inviting.id), {
      success: `${strings.invitationSent.en} ${inviting.client?.email ?? ""}`,
    });
    if (!invitation) return;
    setInviting(null);
    // Stub mode: no email is sent, so show the activation link (code 123456).
    if (USE_STUBS) setInviteLink(`/activate?invite=${invitation.inviteId}&otp=123456`);
  };

  const columns: DataTableColumn<Reservation>[] = [
    { header: strings.client.en, render: (r) => r.client?.name ?? "—" },
    { header: strings.branch.en, render: (r) => r.branch?.name ?? "—" },
    { header: strings.room.en, render: (r) => r.room?.roomNumber ?? <StatusBadge label={strings.noRoom.en} tone="warning" /> },
    { header: strings.checkIn.en, render: (r) => formatDate(r.dateFrom) },
    { header: strings.checkOut.en, render: (r) => formatDate(r.dateTo) },
    { header: strings.nights.en, render: (r) => nightsBetween(r.dateFrom, r.dateTo) },
    { header: strings.discount.en, render: (r) => (r.discount ? `${r.discount}%` : "—") },
    { header: strings.status.en, render: stayStatus },
    {
      header: strings.actions.en,
      render: (r) => (
        <div className="flex flex-row gap-1">
          {new Date(r.dateTo).getTime() > Date.now() && (
            <IconButton icon="bx bx-envelope" label={strings.sendGuestAccess.en} onClick={() => setInviting(r)} />
          )}
          <IconButton icon="bx bx-message-square-detail" label={strings.guestForms.en} onClick={() => navigate(`/forms/submissions?targetId=${r.id}`)} />
          <IconButton icon="bx bx-edit" label={strings.edit.en} tone="primary" onClick={() => dialogs.openEdit(r)} />
          <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => dialogs.askDelete(r)} />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.reservations.en}
        subtitle={strings.reservationsSubtitle.en}
        actions={
          <CommonButton type="primary" size="basic" onClick={dialogs.openCreate}>
            <i className="bx bx-plus text-lg"></i>
            {strings.newReservation.en}
          </CommonButton>
        }
      />
      <FilterBar>
        <DropDownMenu
          id="reservation-branch-filter"
          label={strings.branch.en}
          fullWidth
          options={branchOptions}
          choice={optionById(branchOptions, branchFilter)}
          setChoice={(choice) => setBranchFilter(choice?.id ?? null)}
        />
        <SearchBar
          type="Select"
          id="reservation-client-filter"
          label={strings.client.en}
          minimumSearchLength={2}
          searchFunction={searchClients}
          choice={clientFilter}
          setChoice={setClientFilter}
        />
      </FilterBar>
      {inviteLink && (
        <p className={`text-sm mb-4 ${colors.form.hint}`}>
          {strings.stubInviteLink.en}{" "}
          <a className="underline" href={inviteLink}>
            {inviteLink}
          </a>
        </p>
      )}
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(r) => r.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
      />

      <FormDialog
        open={dialogs.formOpen}
        title={dialogs.editing ? strings.editReservation.en : strings.newReservation.en}
        onClose={dialogs.closeForm}
        onSubmit={submit}
        saving={save.running}
        error={save.error}
        submitDisabled={!formValid}
        sizeType="large"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CommonInputField type="date" id="res-from" label={strings.checkIn.en} value={form.dateFrom} setValue={field("dateFrom")} />
          <CommonInputField type="date" id="res-to" label={strings.checkOut.en} value={form.dateTo} setValue={field("dateTo")} />
          <div className="relative">
            <DropDownMenu
              id="res-branch"
              label={strings.branch.en}
              fullWidth
              disabled={dialogs.editing !== null}
              options={branchOptions}
              choice={optionById(branchOptions, form.branchId)}
              setChoice={(choice) => {
                field("branchId")(choice?.id ?? "");
                field("roomId")(null);
              }}
            />
          </div>
          <div className="relative">
            <DropDownMenu
              id="res-room"
              label={strings.roomOptional.en}
              fullWidth
              disabled={!form.branchId}
              options={roomOptions}
              choice={optionById(roomOptions, form.roomId)}
              setChoice={(choice) => field("roomId")(choice?.id ?? null)}
            />
          </div>
          <CommonInputField
            type="number"
            id="res-discount"
            label={strings.discountPercent.en}
            value={form.discount}
            setValue={field("discount")}
          />
        </div>

        {!dialogs.editing && (
          <div className="flex flex-col gap-4">
            <h2 className={`text-sm font-semibold ${colors.form.sectionTitle}`}>{strings.client.en}</h2>
            <CommonInputField
              type="check"
              id="res-new-client"
              label={strings.newClient.en}
              value={form.newClient}
              setValue={field("newClient")}
            />
            {form.newClient ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <CommonInputField type="text" id="res-client-name" label={strings.name.en} value={form.clientName} setValue={field("clientName")} />
                <CommonInputField
                  type="text"
                  id="res-client-phone"
                  label={strings.phone.en}
                  placeHolder="+20 1012345678"
                  value={form.clientPhone}
                  setValue={field("clientPhone")}
                />
                <CommonInputField type="text" id="res-client-email" label={strings.email.en} value={form.clientEmail} setValue={field("clientEmail")} />
              </div>
            ) : (
              <div className="relative">
                <SearchBar
                  type="Select"
                  id="res-client"
                  label={strings.existingClient.en}
                  minimumSearchLength={2}
                  searchFunction={searchClients}
                  choice={form.client}
                  setChoice={field("client")}
                />
              </div>
            )}
          </div>
        )}
      </FormDialog>

      <ConfirmDialog
        open={dialogs.deleting !== null}
        message={strings.deleteReservationMessage.en}
        onCancel={dialogs.cancelDelete}
        onConfirm={confirmDelete}
        loading={remove.running}
        error={remove.error}
      />

      <FormDialog
        open={inviting !== null}
        title={strings.sendGuestAccess.en}
        onClose={() => setInviting(null)}
        onSubmit={sendInvite}
        saving={invite.running}
        error={invite.error}
        submitLabel={strings.sendInvitation.en}
        sizeType="basic"
      >
        <p className="text-sm">
          {strings.invitationExplain.en} <strong>{inviting?.client?.email}</strong>
        </p>
      </FormDialog>
    </>
  );
}
export default ReservationsPage;
