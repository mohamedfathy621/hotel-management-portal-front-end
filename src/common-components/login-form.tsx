import { useState } from "react";
import CommonButton from "./common-button";
import CommonInputField from "./common-input-field";
import { strings } from "../string";
import { colors } from "../color";

function LoginForm() {
  const [userName, setUserName] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  return (
    <div className="h-screen w-screen max-h-screen max-w-screen flex  justify-center">
      <div className="flex flex-col gap-4 mt-20">
        <img
          src="/horizontalNoBG.png"
          className="scale-y-80 w-80 "
          alt={strings.logo.en}
        />
        <h1 className={`text-4xl ${colors.loginForm.title} font-semibold mx-auto`}>
          {strings.loginTitle.en}
        </h1>
        <CommonInputField
          label={strings.userName.en}
          type="text"
          id="user-name"
          value={userName}
          setValue={setUserName}
        ></CommonInputField>
        <CommonInputField
          label={strings.password.en}
          type="password"
          id="password"
          value={password}
          setValue={setPassword}
        ></CommonInputField>
        <CommonButton type="primary" onClick={() => {}} size="full">
          {strings.login.en}
        </CommonButton>
      </div>
    </div>
  );
}
export default LoginForm;
