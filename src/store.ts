import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./interface-slices/auth-slice";
import displayReducer from "./interface-slices/display-slice";

export const store = configureStore({
  reducer: { auth: authReducer, display: displayReducer },
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
