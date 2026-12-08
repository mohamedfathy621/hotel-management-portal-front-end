import { useState, type FormEvent } from "react";
import PageHeader from "../../common-components/page-header";
import CommonButton from "../../common-components/common-button";
import CommonInputField from "../../common-components/common-input-field";
import InfoCard from "../../common-components/info-card";
import DataTable, { type DataTableColumn } from "../../data-displays/data-table";
import { RoomServiceStatusBadge } from "../staff/room-service-page";
import { usePaginatedList } from "../../Logic/hooks/usePaginatedList";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useSocketEvent } from "../../Logic/hooks/useSocketEvent";
import { formatDateTime } from "../../Logic/format";
import type { RoomServiceRequest } from "../../Models/Live";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const roomServiceService = appinjector.resolve("IRoomServiceService");

const columns: DataTableColumn<RoomServiceRequest>[] = [
  { header: strings.requestedAt.en, render: (r) => formatDateTime(r.createdAt) },
  { header: strings.message.en, key: "message", className: "max-w-80" },
  { header: strings.status.en, render: (r) => <RoomServiceStatusBadge status={r.status} /> },
  { header: strings.resolution.en, render: (r) => r.resolutionNote ?? (r.resolvedAt ? formatDateTime(r.resolvedAt) : "—") },
];

function GuestRoomServicePage() {
  const list = usePaginatedList((query) => roomServiceService.list(query), {});
  const [message, setMessage] = useState("");
  const request = useAsyncAction();

  useSocketEvent("room_service:resolved", () => list.reload());

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const sent = await request.run(() => roomServiceService.request(message.trim()), {
      success: strings.requestSent.en,
    });
    if (sent) {
      setMessage("");
      list.reload();
    }
  };

  return (
    <>
      <PageHeader title={strings.roomService.en} subtitle={strings.guestRoomServiceSubtitle.en} />
      <div className="mb-6">
        <InfoCard title={strings.newRequest.en} icon="bx bx-bell">
          <form className="flex flex-col gap-3" onSubmit={submit}>
            <CommonInputField
              type="text-box"
              id="room-service-message"
              label={strings.howCanWeHelp.en}
              placeHolder={strings.roomServicePlaceholder.en}
              value={message}
              setValue={setMessage}
            />
            {request.error && <p className={`text-sm ${colors.form.error}`}>{request.error}</p>}
            <div>
              <CommonButton type="primary" size="basic" htmlType="submit" disabled={request.running || !message.trim()}>
                <i className="bx bx-send text-lg"></i>
                {request.running ? strings.pleaseWait.en : strings.sendRequest.en}
              </CommonButton>
            </div>
          </form>
        </InfoCard>
      </div>
      <DataTable
        tableLabel={strings.myRequests.en}
        columns={columns}
        data={list.items}
        rowKey={(r) => r.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
        noDataFound={strings.noRoomServiceRequests.en}
      />
    </>
  );
}
export default GuestRoomServicePage;
