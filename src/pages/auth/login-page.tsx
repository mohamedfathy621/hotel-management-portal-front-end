import { Navigate, useLocation, useNavigate } from "react-router";
import LoginForm from "../../common-components/login-form";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { setUser } from "../../interface-slices/auth-slice";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { homeForRole } from "../../routes/navigation";
import { USE_STUBS } from "../../Logic/config";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const authService = appinjector.resolve("IAuthService");

function LoginPage() {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAsyncAction();
  const from = (location.state as { from?: string } | null)?.from;

  if (user) return <Navigate to={homeForRole(user.role)} replace />;

  const submit = async (email: string, password: string) => {
    const session = await login.run(() => authService.login({ email, password }));
    if (!session) return;
    dispatch(setUser(session.user));
    const home = homeForRole(session.user.role);
    navigate(from && from !== "/" && from.startsWith(home) ? from : home, { replace: true });
  };

  return (
    <LoginForm
      onSubmit={submit}
      loading={login.running}
      error={login.error}
      footer={
        USE_STUBS && (
          <p className={`text-xs text-center ${colors.form.hint}`}>{strings.stubLoginHint.en}</p>
        )
      }
    />
  );
}
export default LoginPage;
