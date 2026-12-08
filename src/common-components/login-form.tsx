import { useState } from "react";
import CommonButton from "./common-button";
import CommonInputField from "./common-input-field";

function LoginForm() {
  const [userName, setUserName] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  return (
    <div className="h-screen w-screen max-h-screen max-w-screen flex  justify-center">
      <div className="flex flex-col gap-4 mt-20">
        <img
          src="/horizontalNoBG.png"
          className="scale-y-80 w-80 "
          alt="Logo"
        />
        <h1 className="text-4xl text-slate-700 font-semibold mx-auto">LOGIN</h1>
        <CommonInputField
          label="User Name"
          type="text"
          id="user-name"
          value={userName}
          setValue={setUserName}
        ></CommonInputField>
        <CommonInputField
          label="Password"
          type="password"
          id="password"
          value={password}
          setValue={setPassword}
        ></CommonInputField>
        <CommonButton type="primary" onClick={() => {}} size="full">
          Login
        </CommonButton>
      </div>
    </div>
  );
}
export default LoginForm;
