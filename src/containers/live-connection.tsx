import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useAppDispatch, useAppSelector } from "../hooks";
import { pushNotification } from "../interface-slices/notification-slice";
import { sessionEvents } from "../Logic/services/sessionEvents";
import { useSocketEvent } from "../Logic/hooks/useSocketEvent";
import appinjector from "../DI";
import { strings } from "../string";

const socketClient = appinjector.resolve("ISocketClient");
const authService = appinjector.resolve("IAuthService");

/**
 * Owns the socket for the logged-in user: connects / disconnects, refreshes the token when the
 * server reports an expired session (any REST call refreshes it), logs out when kicked, and turns
 * live events into toasts. Renders nothing.
 */
function LiveConnection() {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const { pathname } = useLocation();
  const pathRef = useRef(pathname);
  useEffect(() => {
    pathRef.current = pathname;
  });
  const userId = user?.id;
  const isGuest = user?.role === "CLIENT";

  useEffect(() => {
    if (!userId) return;
    let retried = false;
    const refreshAndReconnect = () =>
      authService
        .me()
        .then(() => socketClient.connect())
        .catch(() => undefined); // a failed refresh already emits sessionEvents.expired

    socketClient.connect();
    const offs = [
      socketClient.on("system:session_expired", () => void refreshAndReconnect()),
      socketClient.on("system:force_disconnect", () => sessionEvents.emitExpired()),
      socketClient.onConnectError((status) => {
        if (status === 401 && !retried) {
          retried = true;
          void refreshAndReconnect();
        }
      }),
    ];
    return () => {
      offs.forEach((off) => off());
      socketClient.disconnect();
    };
  }, [userId]);

  const toast = (type: "info" | "success", message: string) => dispatch(pushNotification(type, message));

  useSocketEvent("room_service:requested", (n) => {
    if (!isGuest) toast("info", `${strings.newRoomServiceRequest.en} · ${n.client.name}${n.room ? ` (${n.room.roomNumber})` : ""}: ${n.message}`);
  });
  useSocketEvent("room_service:resolved", (n) => {
    if (isGuest) toast("success", `${strings.roomServiceResolved.en}${n.resolutionNote ? `: ${n.resolutionNote}` : ""}`);
  });
  useSocketEvent("buffet:open", (n) => toast("info", n.message));
  useSocketEvent("chat:started", (c) => toast("info", `${c.staff.name} ${strings.startedChat.en}`));
  useSocketEvent("chat:message", (m) => {
    const mine = m.sender?.id === userId;
    if (!mine && !pathRef.current.includes("/chats")) {
      toast("info", `${strings.newMessageFrom.en} ${m.sender?.name ?? ""}: ${m.body}`);
    }
  });

  return null;
}
export default LiveConnection;
