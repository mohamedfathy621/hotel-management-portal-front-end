import { useState, type FormEvent, type ReactNode } from "react";
import CommonButton from "./common-button";
import CommonInputField from "./common-input-field";
import { strings } from "../string";
import { colors } from "../color";

interface LoginFormProps {
  onSubmit: (email: string, password: string) => void;
  loading?: boolean;
  /** Error message shown above the button. */
  error?: string | null;
  title?: string;
  /** Extra content under the button (hints, links). */
  footer?: ReactNode;
}

/** Full-page login card (logo, email, password, submit). Enter submits. */
function LoginForm({
  onSubmit,
  loading = false,
  error = null,
  title = strings.loginTitle.en,
  footer,
}: LoginFormProps) {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!loading) onSubmit(email.trim(), password);
  };

  return (
    <div className="min-h-screen w-full flex justify-center px-4">
      <form className="flex flex-col gap-4 mt-20 w-full max-w-80" onSubmit={handleSubmit}>
        <img
          src="/horizontalNoBG.png"
          className="scale-y-80 w-80 "
          alt={strings.logo.en}
        />
        <h1 className={`text-4xl ${colors.loginForm.title} font-semibold mx-auto`}>
          {title}
        </h1>
        <CommonInputField
          label={strings.email.en}
          type="text"
          id="email"
          value={email}
          setValue={setEmail}
        ></CommonInputField>
        <CommonInputField
          label={strings.password.en}
          type="password"
          id="password"
          value={password}
          setValue={setPassword}
        ></CommonInputField>
        {error && <p className={`text-sm ${colors.form.error}`}>{error}</p>}
        <CommonButton
          type="primary"
          htmlType="submit"
          size="full"
          disabled={loading || !email || !password}
        >
          {loading ? strings.pleaseWait.en : strings.login.en}
        </CommonButton>
        {footer}
      </form>
    </div>
  );
}
export default LoginForm;
