import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import CommonInputField from "../../common-components/common-input-field";
import CommonButton from "../../common-components/common-button";
import CommonSuccessScreen from "../../common-components/common-success-screen";
import { useAppDispatch } from "../../hooks";
import { setUser } from "../../interface-slices/auth-slice";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useFormState } from "../../Logic/hooks/useFormState";
import { USE_STUBS } from "../../Logic/config";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const clientAccessService = appinjector.resolve("IClientAccessService");
const authService = appinjector.resolve("IAuthService");

/** Guest portal link from the invitation email: /activate?invite=<id>&otp=<code>. */
function ActivatePage() {
  const [params] = useSearchParams();
  const dispatch = useAppDispatch();
  const activation = useAsyncAction();
  const [done, setDone] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const { form, field } = useFormState({
    inviteId: params.get("invite") ?? "",
    otp: params.get("otp") ?? "",
    password: "",
    confirm: "",
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (form.password !== form.confirm) {
      setLocalError(strings.passwordsDontMatch.en);
      return;
    }
    const session = await activation.run(() =>
      clientAccessService.activate({
        inviteId: form.inviteId.trim(),
        otp: form.otp.trim(),
        password: form.password,
      }),
    );
    if (!session) return;
    authService.storeSession(session);
    dispatch(setUser(session.user));
    setDone(true);
  };

  if (done) {
    return (
      <div className="grid min-h-screen">
        <CommonSuccessScreen
          successText={strings.accountReady.en}
          redirectText={strings.goToPortal.en}
          redirectUrl="/guest/home"
        />
      </div>
    );
  }

  const error = localError ?? activation.error;
  return (
    <div className="min-h-screen w-full flex justify-center px-4">
      <form className="flex flex-col gap-4 mt-16 w-full max-w-96" onSubmit={submit}>
        <img src="/horizontalNoBG.png" className="scale-y-80 w-80 mx-auto" alt={strings.logo.en} />
        <h1 className={`text-2xl ${colors.loginForm.title} font-semibold text-center`}>
          {strings.activateTitle.en}
        </h1>
        <p className={`text-sm text-center ${colors.form.hint}`}>{strings.activateHint.en}</p>
        {!params.get("invite") && (
          <CommonInputField
            type="text"
            id="invite-id"
            label={strings.inviteId.en}
            value={form.inviteId}
            setValue={field("inviteId")}
          />
        )}
        <CommonInputField type="text" id="otp" label={strings.otpCode.en} value={form.otp} setValue={field("otp")} />
        <CommonInputField
          type="password"
          id="new-password"
          label={strings.password.en}
          value={form.password}
          setValue={field("password")}
        />
        <CommonInputField
          type="password"
          id="confirm-password"
          label={strings.confirmPassword.en}
          value={form.confirm}
          setValue={field("confirm")}
        />
        <p className={`text-xs ${colors.form.hint}`}>
          {strings.passwordRules.en}
          {USE_STUBS && ` ${strings.stubOtpHint.en}`}
        </p>
        {error && <p className={`text-sm ${colors.form.error}`}>{error}</p>}
        <CommonButton
          type="primary"
          htmlType="submit"
          size="full"
          disabled={activation.running || !form.inviteId || !form.otp || !form.password}
        >
          {activation.running ? strings.pleaseWait.en : strings.activate.en}
        </CommonButton>
      </form>
    </div>
  );
}
export default ActivatePage;
