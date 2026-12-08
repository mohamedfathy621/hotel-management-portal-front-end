import { useState } from "react";
import { useSearchParams } from "react-router";
import PageHeader from "../../common-components/page-header";
import CommonButton from "../../common-components/common-button";
import CommonInputField from "../../common-components/common-input-field";
import DropDownMenu from "../../common-components/drop-down-menu";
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
import { useRole } from "../../Logic/hooks/useRole";
import { optionById, useBranchOptions } from "../../Logic/hooks/useOptions";
import { formatMoney, roomTypeLabel, roomTypeOptions } from "../../Logic/format";
import type { Room, RoomInput, RoomType } from "../../Models/Portal";
import appinjector from "../../DI";
import { strings } from "../../string";

const roomService = appinjector.resolve("IRoomService");

const emptyForm: RoomInput = { roomNumber: "", branchId: "", type: "studio", price: 0 };
const availabilityOptions = [
  { id: "true", name: strings.available.en },
  { id: "false", name: strings.occupied.en },
];

function RoomsPage() {
  const [params] = useSearchParams();
  const { canManage } = useRole();
  const branchOptions = useBranchOptions();
  const [branchId, setBranchId] = useState<string | null>(params.get("branchId"));
  const [type, setType] = useState<RoomType | null>(null);
  const [available, setAvailable] = useState<string | null>(null);

  const list = usePaginatedList((query) => roomService.list(query), {
    branchId: branchId ?? undefined,
    type: type ?? undefined,
    available: available === null ? undefined : available === "true",
  });
  const { form, field, reset } = useFormState(emptyForm);
  const dialogs = useCrudDialogs<Room>((row) =>
    reset(
      row
        ? { roomNumber: row.roomNumber, branchId: row.branchId, type: row.type, price: row.price }
        : { ...emptyForm, branchId: branchId ?? "" },
    ),
  );
  const save = useAsyncAction();
  const remove = useAsyncAction();
  const free = useAsyncAction();

  const submit = async () => {
    const saved = await save.run(
      () => (dialogs.editing ? roomService.update(dialogs.editing.id, form) : roomService.create(form)),
      { success: strings.roomSaved.en },
    );
    if (saved) {
      dialogs.closeForm();
      list.reload();
    }
  };

  const confirmDelete = async () => {
    if (!dialogs.deleting) return;
    const id = dialogs.deleting.id;
    const done = await remove.run(() => roomService.remove(id).then(() => true), {
      success: strings.roomDeleted.en,
    });
    if (done) {
      dialogs.cancelDelete();
      list.reload();
    }
  };

  const freeRoom = async (room: Room) => {
    const done = await free.run(() => roomService.free(room.id), { success: strings.roomFreed.en, toastError: true });
    if (done) list.reload();
  };

  const columns: DataTableColumn<Room>[] = [
    { header: strings.roomNumber.en, key: "roomNumber" },
    { header: strings.branch.en, render: (room) => room.branch?.name ?? "—" },
    { header: strings.type.en, render: (room) => roomTypeLabel(room.type) },
    { header: strings.price.en, render: (room) => formatMoney(room.price) },
    {
      header: strings.status.en,
      render: (room) =>
        room.reservationId ? (
          <StatusBadge label={strings.occupied.en} tone="warning" />
        ) : (
          <StatusBadge label={strings.available.en} tone="success" />
        ),
    },
    {
      header: strings.actions.en,
      render: (room) => (
        <div className="flex flex-row gap-1">
          {room.reservationId && (
            <IconButton icon="bx bx-door-open" label={strings.freeRoom.en} onClick={() => freeRoom(room)} disabled={free.running} />
          )}
          <IconButton icon="bx bx-edit" label={strings.edit.en} tone="primary" onClick={() => dialogs.openEdit(room)} />
          {canManage && (
            <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => dialogs.askDelete(room)} />
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.rooms.en}
        subtitle={strings.roomsSubtitle.en}
        actions={
          canManage && (
            <CommonButton type="primary" size="basic" onClick={dialogs.openCreate}>
              <i className="bx bx-plus text-lg"></i>
              {strings.newRoom.en}
            </CommonButton>
          )
        }
      />
      <FilterBar>
        <DropDownMenu
          id="room-branch-filter"
          label={strings.branch.en}
          fullWidth
          options={branchOptions}
          choice={optionById(branchOptions, branchId)}
          setChoice={(choice) => setBranchId(choice?.id ?? null)}
        />
        <DropDownMenu
          id="room-type-filter"
          label={strings.type.en}
          fullWidth
          options={roomTypeOptions}
          choice={optionById(roomTypeOptions, type)}
          setChoice={(choice) => setType((choice?.id as RoomType) ?? null)}
        />
        <DropDownMenu
          id="room-availability-filter"
          label={strings.availability.en}
          fullWidth
          options={availabilityOptions}
          choice={optionById(availabilityOptions, available)}
          setChoice={(choice) => setAvailable(choice?.id ?? null)}
        />
      </FilterBar>
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(room) => room.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
      />

      <FormDialog
        open={dialogs.formOpen}
        title={dialogs.editing ? strings.editRoom.en : strings.newRoom.en}
        onClose={dialogs.closeForm}
        onSubmit={submit}
        saving={save.running}
        error={save.error}
        submitDisabled={!form.roomNumber.trim() || !form.branchId || form.price <= 0}
      >
        <CommonInputField
          type="text"
          id="room-number"
          label={strings.roomNumber.en}
          value={form.roomNumber}
          setValue={field("roomNumber")}
        />
        <div className="relative">
          <DropDownMenu
            id="room-branch"
            label={strings.branch.en}
            fullWidth
            options={branchOptions}
            choice={optionById(branchOptions, form.branchId)}
            setChoice={(choice) => field("branchId")(choice?.id ?? "")}
          />
        </div>
        <div className="relative">
          <DropDownMenu
            id="room-type"
            label={strings.type.en}
            fullWidth
            options={roomTypeOptions}
            choice={optionById(roomTypeOptions, form.type)}
            setChoice={(choice) => field("type")((choice?.id as RoomType) ?? "studio")}
          />
        </div>
        <CommonInputField type="number" id="room-price" label={strings.price.en} value={form.price} setValue={field("price")} />
      </FormDialog>

      <ConfirmDialog
        open={dialogs.deleting !== null}
        message={`${strings.deleteRoomMessage.en} ${dialogs.deleting?.roomNumber ?? ""}`}
        onCancel={dialogs.cancelDelete}
        onConfirm={confirmDelete}
        loading={remove.running}
        error={remove.error}
      />
    </>
  );
}
export default RoomsPage;
