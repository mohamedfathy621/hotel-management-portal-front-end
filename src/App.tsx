import { useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import AppRoutes from "./routes/app-routes";
import NotificationsHost from "./containers/notifications-host";
import LiveConnection from "./containers/live-connection";
import { useAppDispatch } from "./hooks";
import { clearUser, setUser } from "./interface-slices/auth-slice";
import { pushNotification } from "./interface-slices/notification-slice";
import { sessionEvents } from "./Logic/services/sessionEvents";
import appinjector from "./DI";
import { strings } from "./string";

const authService = appinjector.resolve("IAuthService");

function App() {
  const dispatch = useAppDispatch();

  // Restore the session from stored tokens once.
  useEffect(() => {
    if (!authService.hasSession()) {
      dispatch(clearUser());
      return;
    }
    authService
      .me()
      .then((user) => dispatch(setUser(user)))
      .catch(() => {
        void authService.logout();
        dispatch(clearUser());
      });
  }, [dispatch]);

  // Refresh failed / account expired → back to login.
  useEffect(
    () =>
      sessionEvents.onExpired(() => {
        void authService.logout();
        dispatch(clearUser());
        dispatch(pushNotification("info", strings.sessionExpired.en));
      }),
    [dispatch],
  );

  return (
    <>
      <AppRoutes />
      <NotificationsHost />
      <LiveConnection />
    </>
  );
}

export default App;
