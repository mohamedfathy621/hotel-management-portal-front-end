import { useEffect } from "react";
import type { NotificationType } from "../interface-slices/notification-slice";
import { colors } from "../color";
import { strings } from "../string";

interface NotificationBoxProps {
  type: NotificationType;
  message: string;
  onClose: () => void;
  /** Auto-close after this many ms (0 = stay). Default 4000. */
  autoCloseMs?: number;
}

const icons: Record<NotificationType, string> = {
  success: "bx bx-check-circle",
  error: "bx bx-error-circle",
  info: "bx bx-info-circle",
};

/** One toast. Place inside NotificationContainer. */
function NotificationBox({ type, message, onClose, autoCloseMs = 4000 }: NotificationBoxProps) {
  useEffect(() => {
    if (!autoCloseMs) return;
    const timer = setTimeout(onClose, autoCloseMs);
    return () => clearTimeout(timer);
  }, [autoCloseMs, onClose]);

  return (
    <div
      role="status"
      className={`flex flex-row items-start gap-3 w-80 max-w-[90vw] p-4 rounded-xl border-l-4 shadow-md ${colors.notification[type]}`}
    >
      <i className={`${icons[type]} text-xl`}></i>
      <p className="text-sm flex-1 break-words">{message}</p>
      <i
        onClick={onClose}
        aria-label={strings.close.en}
        className="bx bx-x text-xl cursor-pointer"
      ></i>
    </div>
  );
}
export default NotificationBox;
