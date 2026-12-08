import { useState } from "react";
import { useSearchParams } from "react-router";
import PageHeader from "../../common-components/page-header";
import CommonButton from "../../common-components/common-button";
import CommonInputField from "../../common-components/common-input-field";
import CommonDialouge from "../../common-components/common-dialouge";
import DropDownMenu, { type DropDownOption } from "../../common-components/drop-down-menu";
import DynamicForm from "../../common-components/dynamic-form";
import FilterBar from "../../common-components/filter-bar";
import FormDialog from "../../common-components/form-dialog";
import ConfirmDialog from "../../common-components/confirm-dialog";
import IconButton from "../../common-components/icon-button";
import DataTable, { type DataTableColumn } from "../../data-displays/data-table";
import AnswerList from "../../data-displays/answer-list";
import { usePaginatedList } from "../../Logic/hooks/usePaginatedList";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useAsyncData } from "../../Logic/hooks/useAsyncData";
import { useRole } from "../../Logic/hooks/useRole";
import { optionById } from "../../Logic/hooks/useOptions";
import { formatDateTime } from "../../Logic/format";
import type { AnswerValue, Submission } from "../../Models/Forms";
import appinjector from "../../DI";
import { strings } from "../../string";

const formService = appinjector.resolve("IFormService");

/** /forms/submissions?formId=&targetId= — what was filled in, per form and per target (e.g. reservation). */
function FormSubmissionsPage() {
  const [params] = useSearchParams();
  const { canManage } = useRole();
  const formsData = useAsyncData(() => formService.list({ limit: 100 }), "forms");
  const formOptions: DropDownOption[] = (formsData.data?.items ?? []).map((f) => ({ id: f.id, name: f.name }));
  const [formId, setFormId] = useState<string | null>(params.get("formId"));
  const [targetId, setTargetId] = useState(params.get("targetId") ?? "");
  const list = usePaginatedList((query) => formService.listSubmissions(query), {
    formId: formId ?? undefined,
    targetId: targetId.trim() || undefined,
  });
  const [viewing, setViewing] = useState<Submission | null>(null);
  const [deleting, setDeleting] = useState<Submission | null>(null);
  const remove = useAsyncAction();

  // New submission (staff fill a form about a target).
  const [filling, setFilling] = useState(false);
  const [fillFormId, setFillFormId] = useState<string | null>(null);
  const [fillTarget, setFillTarget] = useState("");
  const [values, setValues] = useState<Record<string, AnswerValue>>({});
  const fillForm = useAsyncData(
    () => (fillFormId ? formService.getById(fillFormId) : Promise.resolve(null)),
    fillFormId ?? "",
  );
  const submit = useAsyncAction();

  const openFill = () => {
    setFillFormId(formId);
    setFillTarget(targetId);
    setValues({});
    setFilling(true);
  };

  const sendSubmission = async () => {
    if (!fillFormId) return;
    const answers = Object.entries(values).map(([questionId, value]) => ({ questionId, value }));
    const saved = await submit.run(() => formService.submit(fillFormId, { targetId: fillTarget.trim(), answers }), {
      success: strings.submissionSaved.en,
    });
    if (saved) {
      setFilling(false);
      list.reload();
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    const id = deleting.id;
    const done = await remove.run(() => formService.removeSubmission(id).then(() => true), {
      success: strings.submissionDeleted.en,
    });
    if (done) {
      setDeleting(null);
      list.reload();
    }
  };

  const columns: DataTableColumn<Submission>[] = [
    { header: strings.form.en, render: (s) => s.form?.name ?? "—" },
    { header: strings.target.en, key: "targetId", className: "font-mono text-xs" },
    { header: strings.submittedAt.en, render: (s) => formatDateTime(s.createdAt) },
    { header: strings.answered.en, render: (s) => `${(s.answers ?? []).filter((a) => a.value !== null).length}/${s.answers?.length ?? 0}` },
    {
      header: strings.actions.en,
      render: (s) => (
        <div className="flex flex-row gap-1">
          <IconButton icon="bx bx-show" label={strings.view.en} onClick={() => setViewing(s)} />
          {canManage && <IconButton icon="bx bx-trash" label={strings.delete.en} tone="danger" onClick={() => setDeleting(s)} />}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.submissions.en}
        subtitle={strings.submissionsSubtitle.en}
        actions={
          <CommonButton type="primary" size="basic" onClick={openFill}>
            <i className="bx bx-edit-alt text-lg"></i>
            {strings.fillForm.en}
          </CommonButton>
        }
      />
      <FilterBar>
        <DropDownMenu
          id="submission-form-filter"
          label={strings.form.en}
          fullWidth
          options={formOptions}
          choice={optionById(formOptions, formId)}
          setChoice={(choice) => setFormId(choice?.id ?? null)}
        />
        <CommonInputField type="text" id="submission-target-filter" label={strings.targetId.en} value={targetId} setValue={setTargetId} />
      </FilterBar>
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(s) => s.id}
        loading={list.loading}
        error={list.error}
        pagination={list.pagination}
        dispatch={list.dispatch}
        onRowClick={setViewing}
      />

      <CommonDialouge
        showDialouge={viewing !== null}
        closeDialouge={() => setViewing(null)}
        title={viewing?.form?.name ?? strings.submissions.en}
      >
        {viewing && <AnswerList answers={viewing.answers ?? []} />}
      </CommonDialouge>

      <FormDialog
        open={filling}
        title={strings.fillForm.en}
        onClose={() => setFilling(false)}
        onSubmit={sendSubmission}
        saving={submit.running}
        error={submit.error ?? fillForm.error}
        submitLabel={strings.submit.en}
        submitDisabled={!fillFormId || !fillTarget.trim()}
        sizeType="large"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <DropDownMenu
              id="fill-form"
              label={strings.form.en}
              fullWidth
              options={formOptions}
              choice={optionById(formOptions, fillFormId)}
              setChoice={(choice) => {
                setFillFormId(choice?.id ?? null);
                setValues({});
              }}
            />
          </div>
          <CommonInputField type="text" id="fill-target" label={strings.targetId.en} placeHolder={strings.targetHint.en} value={fillTarget} setValue={setFillTarget} />
        </div>
        {fillFormId && fillForm.data && (
          <DynamicForm idPrefix="fill" questions={fillForm.data.questions ?? []} values={values} onChange={setValues} />
        )}
      </FormDialog>

      <ConfirmDialog
        open={deleting !== null}
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={remove.running}
        error={remove.error}
      />
    </>
  );
}
export default FormSubmissionsPage;
