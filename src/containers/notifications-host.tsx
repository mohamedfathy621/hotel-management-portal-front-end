import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { dismissNotification } from "../interface-slices/notification-slice";
import NotificationContainer from "./notification-container";
import NotificationBox from "../common-components/notification-box";
import CommonAnimationWrapper from "../common-components/common-animation-wrapper";

/** Renders the redux notification queue as toasts (top-right). Mount once near the root. */
function NotificationsHost() {
  const items = useAppSelector((state) => state.notification.items);
  const dispatch = useAppDispatch();
  const close = useCallback((id: string) => dispatch(dismissNotification(id)), [dispatch]);

  return (
    <NotificationContainer top right>
      {items.map((item) => (
        <CommonAnimationWrapper key={item.id} slideOnX={false} fade>
          <NotificationBox
            type={item.type}
            message={item.message}
            onClose={() => close(item.id)}
          />
        </CommonAnimationWrapper>
      ))}
    </NotificationContainer>
  );
}
export default NotificationsHost;
