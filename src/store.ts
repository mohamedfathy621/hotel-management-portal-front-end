import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./interface-slices/auth-slice";
import displayReducer from "./interface-slices/display-slice";
import notificationReducer from "./interface-slices/notification-slice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    display: displayReducer,
    notification: notificationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
