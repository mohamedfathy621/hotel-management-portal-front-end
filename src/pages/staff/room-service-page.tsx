import { useState } from "react";
import PageHeader from "../../common-components/page-header";
import CommonInputField from "../../common-components/common-input-field";
import DropDownMenu from "../../common-components/drop-down-menu";
import FilterBar from "../../common-components/filter-bar";
import FormDialog from "../../common-components/form-dialog";
import IconButton from "../../common-components/icon-button";
import StatusBadge from "../../common-components/status-badge";
import DataTable, { type DataTableColumn } from "../../data-displays/data-table";
import { usePaginatedList } from "../../Logic/hooks/usePaginatedList";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useSocketEvent } from "../../Logic/hooks/useSocketEvent";
import { optionById } from "../../Logic/hooks/useOptions";
import { formatDateTime } from "../../Logic/format";
import type { RoomServiceRequest, RoomServiceStatus } from "../../Models/Live";
import appinjector from "../../DI";
import { strings } from "../../string";

const roomServiceService = appinjector.resolve("IRoomServiceService");
const statusOptions = [
  { id: "PENDING", name: strings.pending.en },
  { id: "RESOLVED", name: strings.resolved.en },
];

export function RoomServiceStatusBadge({ status }: { status: RoomServiceStatus }) {
  return status === "PENDING" ? (
    <StatusBadge label={strings.pending.en} tone="warning" />
  ) : (
    <StatusBadge label={strings.resolved.en} tone="success" />
  );
}

function RoomServicePage() {
  const [status, setStatus] = useState<string | null>("PENDING");
  const list = usePaginatedList((query) => roomServiceService.list(query), {
    status: (status as RoomServiceStatus | null) ?? undefined,
  });
  const [resolving, setResolving] = useState<RoomServiceRequest | null>(null);
  const [note, setNote] = useState("");
  const resolve = useAsyncAction();

  useSocketEvent("room_service:requested", () => list.reload());
  useSocketEvent("room_service:resolved", () => list.reload());

  const submit = async () => {
    if (!resolving) return;
    const id = resolving.id;
    const done = await resolve.run(() => roomServiceService.resolve(id, note.trim() || undefined), {
      success: strings.requestResolved.en,
    });
    if (done) {
      setResolving(null);
      list.reload();
    }
  };

  const columns: DataTableColumn<RoomServiceRequest>[] = [
    { header: strings.requestedAt.en, render: (r) => formatDateTime(r.createdAt) },
    { header: strings.guest.en, render: (r) => r.client?.name ?? "—" },
    { header: strings.room.en, render: (r) => r.room?.roomNumber ?? "—" },
    { header: strings.branch.en, render: (r) => r.reservation?.branch.name ?? "—" },
    { header: strings.message.en, key: "message", className: "max-w-80" },
    { header: strings.status.en, render: (r) => <RoomServiceStatusBadge status={r.status} /> },
    {
      header: strings.resolution.en,
      render: (r) => (r.status === "RESOLVED" ? `${r.resolvedBy?.name ?? ""}${r.resolutionNote ? ` · ${r.resolutionNote}` : ""}` : "—"),
    },
    {
      header: strings.actions.en,
      render: (r) =>
        r.status === "PENDING" && (
          <IconButton
            icon="bx bx-check-circle"
            label={strings.resolve.en}
            tone="primary"
            onClick={() => {
              setNote("");
              resolve.reset();
              setResolving(r);
            }}
          />
        ),
    },
  ];

  return (
    <>
      <PageHeader title={strings.roomService.en} subtitle={strings.roomServiceSubtitle.en} />
      <FilterBar>
        <DropDownMenu
          id="room-service-status"
          label={strings.status.en}
          fullWidth
          options={statusOptions}
          choice={optionById(statusOptions, status)}
          setChoice={(choice) => setStatus(choice?.id ?? null)}
        />
      </FilterBar>
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(r) => r.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
        noDataFound={strings.noRoomServiceRequests.en}
      />
      <FormDialog
        open={resolving !== null}
        title={strings.resolveRequest.en}
        onClose={() => setResolving(null)}
        onSubmit={submit}
        saving={resolve.running}
        error={resolve.error}
        submitLabel={strings.resolve.en}
        sizeType="basic"
      >
        <p className="text-sm">
          <strong>{resolving?.client?.name}</strong>: {resolving?.message}
        </p>
        <CommonInputField type="text-box" id="resolution-note" label={strings.noteOptional.en} value={note} setValue={setNote} />
      </FormDialog>
    </>
  );
}
export default RoomServicePage;
