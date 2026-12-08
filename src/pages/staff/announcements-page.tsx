import { useState, type FormEvent } from "react";
import PageHeader from "../../common-components/page-header";
import CommonButton from "../../common-components/common-button";
import CommonInputField from "../../common-components/common-input-field";
import DropDownMenu from "../../common-components/drop-down-menu";
import InfoCard from "../../common-components/info-card";
import StatusBadge from "../../common-components/status-badge";
import DataTable, { type DataTableColumn } from "../../data-displays/data-table";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { optionById, useBranchOptions } from "../../Logic/hooks/useOptions";
import { formatDateTime } from "../../Logic/format";
import type { BuffetAnnouncementResult } from "../../Models/Live";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const announcementService = appinjector.resolve("IAnnouncementService");

const columns: DataTableColumn<BuffetAnnouncementResult>[] = [
  { header: strings.sentAt.en, render: (a) => formatDateTime(a.at) },
  { header: strings.audience.en, render: (a) => (a.branch ? <StatusBadge label={a.branch.name} tone="info" /> : <StatusBadge label={strings.allGuests.en} tone="success" />) },
  { header: strings.recipients.en, render: (a) => a.recipients ?? strings.allConnected.en },
  { header: strings.message.en, key: "message" },
];

/** Buffet-open alert to guests (live only; the API does not store announcements). */
function AnnouncementsPage() {
  const branchOptions = useBranchOptions();
  const [branchId, setBranchId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<BuffetAnnouncementResult[]>([]);
  const announce = useAsyncAction();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const result = await announce.run(
      () => announcementService.buffetOpen({ branchId: branchId ?? undefined, message: message.trim() || undefined }),
      { success: strings.announcementSent.en },
    );
    if (result) {
      setSent((list) => [result, ...list]);
      setMessage("");
    }
  };

  return (
    <>
      <PageHeader title={strings.announcements.en} subtitle={strings.announcementsSubtitle.en} />
      <div className="mb-6">
        <InfoCard title={strings.buffetOpen.en} icon="bx bx-bowl-hot">
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <div className="relative w-full sm:w-80">
              <DropDownMenu
                id="announcement-branch"
                label={strings.branchOptionalAll.en}
                fullWidth
                options={branchOptions}
                choice={optionById(branchOptions, branchId)}
                setChoice={(choice) => setBranchId(choice?.id ?? null)}
              />
            </div>
            <CommonInputField
              type="text-box"
              id="announcement-message"
              label={strings.messageOptional.en}
              placeHolder={strings.defaultBuffetMessage.en}
              value={message}
              setValue={setMessage}
            />
            {announce.error && <p className={`text-sm ${colors.form.error}`}>{announce.error}</p>}
            <div>
              <CommonButton type="primary" size="basic" htmlType="submit" disabled={announce.running}>
                <i className="bx bx-broadcast text-lg"></i>
                {announce.running ? strings.pleaseWait.en : strings.announce.en}
              </CommonButton>
            </div>
          </form>
        </InfoCard>
      </div>
      <DataTable
        tableLabel={strings.sentThisSession.en}
        columns={columns}
        data={sent}
        rowKey={(a) => a.at}
        noDataFound={strings.noAnnouncementsYet.en}
      />
    </>
  );
}
export default AnnouncementsPage;
