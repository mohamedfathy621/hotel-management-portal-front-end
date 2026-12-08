import { useState } from "react";
import PageHeader from "../../common-components/page-header";
import InfoCard from "../../common-components/info-card";
import CommonButton from "../../common-components/common-button";
import DropDownMenu from "../../common-components/drop-down-menu";
import DynamicForm from "../../common-components/dynamic-form";
import FilterBar from "../../common-components/filter-bar";
import FormDialog from "../../common-components/form-dialog";
import StatusBadge from "../../common-components/status-badge";
import LoadingSpinner from "../../common-components/Loading-Spinner";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useAsyncData } from "../../Logic/hooks/useAsyncData";
import { optionById } from "../../Logic/hooks/useOptions";
import { formatDate } from "../../Logic/format";
import type { AnswerValue, ClientForm } from "../../Models/Forms";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const clientFormService = appinjector.resolve("IClientFormService");

function GuestFormsPage() {
  // The stay in progress (else the latest) is the default target; worked out once per load.
  const overview = useAsyncData(() =>
    clientFormService.overview().then((data) => {
      const now = Date.now();
      const reservations = data.reservations ?? [];
      const current =
        reservations.find((r) => new Date(r.dateFrom).getTime() <= now && new Date(r.dateTo).getTime() > now) ??
        reservations[0];
      return { ...data, currentId: current?.id ?? null };
    }),
  );
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [open, setOpen] = useState<ClientForm | null>(null);
  const [values, setValues] = useState<Record<string, AnswerValue>>({});
  const submit = useAsyncAction();

  if (overview.loading) return <LoadingSpinner />;
  if (overview.error || !overview.data) return <p className={`text-sm ${colors.form.error}`}>{overview.error}</p>;

  const { forms, reservations = [], submissions = [], currentId } = overview.data;
  const target = reservationId ?? currentId;
  const reservationOptions = reservations.map((r) => ({
    id: r.id,
    name: `${r.branch.name} · ${formatDate(r.dateFrom)} – ${formatDate(r.dateTo)}`,
  }));
  const submitted = (formId: string) => submissions.some((s) => s.formId === formId && s.targetId === target);

  const send = async () => {
    if (!open || !target) return;
    const answers = Object.entries(values).map(([questionId, value]) => ({ questionId, value }));
    const saved = await submit.run(() => clientFormService.submit(open.key, { reservationId: target, answers }), {
      success: strings.thanksForFeedback.en,
    });
    if (saved) {
      setOpen(null);
      overview.reload();
    }
  };

  return (
    <>
      <PageHeader title={strings.feedback.en} subtitle={strings.guestFormsSubtitle.en} />
      {reservations.length > 1 && (
        <FilterBar>
          <DropDownMenu
            id="guest-form-reservation"
            label={strings.stay.en}
            fullWidth
            options={reservationOptions}
            choice={optionById(reservationOptions, target)}
            setChoice={(choice) => setReservationId(choice?.id ?? null)}
          />
        </FilterBar>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {forms.map((form) => {
          const done = submitted(form.id);
          return (
            <InfoCard key={form.id} title={form.name} icon="bx bx-message-square-edit">
              <div className="flex flex-row items-center gap-3">
                {done ? (
                  <StatusBadge label={strings.submitted.en} tone="success" />
                ) : (
                  <CommonButton
                    type="primary"
                    size="basic"
                    disabled={!target}
                    onClick={() => {
                      setValues({});
                      submit.reset();
                      setOpen(form);
                    }}
                  >
                    {strings.fillIn.en}
                  </CommonButton>
                )}
              </div>
            </InfoCard>
          );
        })}
      </div>

      <FormDialog
        open={open !== null}
        title={open?.name ?? ""}
        onClose={() => setOpen(null)}
        onSubmit={send}
        saving={submit.running}
        error={submit.error}
        submitLabel={strings.submit.en}
        sizeType="large"
      >
        {open && <DynamicForm idPrefix="guest" questions={open.questions ?? []} values={values} onChange={setValues} />}
      </FormDialog>
    </>
  );
}
export default GuestFormsPage;
