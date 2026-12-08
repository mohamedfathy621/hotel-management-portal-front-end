import { useState } from "react";
import PageHeader from "../../common-components/page-header";
import CommonButton from "../../common-components/common-button";
import CommonInputField from "../../common-components/common-input-field";
import DropDownMenu from "../../common-components/drop-down-menu";
import FormDialog from "../../common-components/form-dialog";
import StatusBadge from "../../common-components/status-badge";
import DataTable, { type DataTableColumn } from "../../data-displays/data-table";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useFormState } from "../../Logic/hooks/useFormState";
import { useAppSelector } from "../../hooks";
import { STAFF_ROLES, type StaffRole, type User } from "../../Models/Auth";
import { formatDate, roleLabel } from "../../Logic/format";
import appinjector from "../../DI";
import { strings } from "../../string";

const userService = appinjector.resolve("IUserService");

const emptyForm = { name: "", email: "", password: "", role: "STAFF" as StaffRole };
const roleOptions = STAFF_ROLES.map((role) => ({ id: role, name: roleLabel(role) }));

/**
 * The API has no user list, so this page keeps the users registered or looked up
 * during the session in a table, with activate / deactivate actions.
 */
function UsersPage() {
  const me = useAppSelector((state) => state.auth.user);
  const [users, setUsers] = useState<User[]>([]);
  const [lookupId, setLookupId] = useState("");
  const [registerOpen, setRegisterOpen] = useState(false);
  const { form, field, reset } = useFormState(emptyForm);
  const register = useAsyncAction();
  const lookup = useAsyncAction();
  const toggle = useAsyncAction();

  const upsert = (user: User) =>
    setUsers((list) => [user, ...list.filter((existing) => existing.id !== user.id)]);

  const submitRegister = async () => {
    const user = await register.run(() => userService.register(form), {
      success: strings.userRegistered.en,
    });
    if (!user) return;
    upsert(user);
    setRegisterOpen(false);
    reset(emptyForm);
  };

  const find = async () => {
    const user = await lookup.run(() => userService.getById(lookupId.trim()), { toastError: true });
    if (user) upsert(user);
  };

  const setActive = async (user: User, active: boolean) => {
    const updated = await toggle.run(
      () => (active ? userService.activate(user.id) : userService.deactivate(user.id)),
      { success: strings.userUpdated.en, toastError: true },
    );
    if (updated) upsert(updated);
  };

  const columns: DataTableColumn<User>[] = [
    { header: strings.name.en, key: "name" },
    { header: strings.email.en, key: "email" },
    { header: strings.role.en, render: (user) => <StatusBadge label={roleLabel(user.role)} tone="info" /> },
    {
      header: strings.status.en,
      render: (user) => (
        <StatusBadge
          label={user.isActive ? strings.active.en : strings.inactive.en}
          tone={user.isActive ? "success" : "danger"}
        />
      ),
    },
    { header: strings.createdAt.en, render: (user) => formatDate(user.createdAt) },
    {
      header: strings.actions.en,
      render: (user) =>
        user.id !== me?.id && (
          <CommonButton
            type={user.isActive ? "cancel" : "secondary"}
            size="basic"
            disabled={toggle.running}
            onClick={() => setActive(user, !user.isActive)}
          >
            {user.isActive ? strings.deactivate.en : strings.activate.en}
          </CommonButton>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        title={strings.users.en}
        subtitle={strings.usersSubtitle.en}
        actions={
          <CommonButton type="primary" size="basic" onClick={() => setRegisterOpen(true)}>
            <i className="bx bx-user-plus text-lg"></i>
            {strings.registerUser.en}
          </CommonButton>
        }
      />

      <form
        className="flex flex-row flex-wrap items-end gap-4 mb-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (lookupId.trim()) void find();
        }}
      >
        <div className="w-full sm:w-96">
          <CommonInputField
            type="text"
            id="user-lookup"
            label={strings.findUser.en}
            placeHolder={strings.userId.en}
            value={lookupId}
            setValue={setLookupId}
          />
        </div>
        <CommonButton type="secondary" size="basic" htmlType="submit" disabled={lookup.running || !lookupId.trim()}>
          {strings.find.en}
        </CommonButton>
      </form>

      <DataTable
        tableLabel={strings.usersTableLabel.en}
        columns={columns}
        data={users}
        rowKey={(user) => user.id}
        noDataFound={strings.usersEmptyHint.en}
      />

      <FormDialog
        open={registerOpen}
        title={strings.registerUser.en}
        onClose={() => setRegisterOpen(false)}
        onSubmit={submitRegister}
        saving={register.running}
        error={register.error}
        submitLabel={strings.registerUser.en}
        submitDisabled={!form.name || !form.email || !form.password}
      >
        <CommonInputField type="text" id="user-name" label={strings.name.en} value={form.name} setValue={field("name")} />
        <CommonInputField type="text" id="user-email" label={strings.email.en} value={form.email} setValue={field("email")} />
        <CommonInputField
          type="password"
          id="user-password"
          label={strings.password.en}
          value={form.password}
          setValue={field("password")}
        />
        <div className="relative">
          <DropDownMenu
            id="user-role"
            label={strings.role.en}
            fullWidth
            options={roleOptions}
            choice={roleOptions.find((option) => option.id === form.role) ?? null}
            setChoice={(choice) => field("role")((choice?.id as StaffRole) ?? "STAFF")}
          />
        </div>
      </FormDialog>
    </>
  );
}
export default UsersPage;
