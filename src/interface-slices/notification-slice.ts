import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type NotificationType = "success" | "error" | "info";

export interface AppNotification {
  id: string;
  type: NotificationType;
  message: string;
}

interface notificationState {
  items: AppNotification[];
}

const initialState: notificationState = { items: [] };

let counter = 0;

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    pushNotification: {
      reducer: (state, action: PayloadAction<AppNotification>) => {
        state.items.push(action.payload);
        if (state.items.length > 5) state.items.shift();
      },
      prepare: (type: NotificationType, message: string) => ({
        payload: { id: `n-${Date.now()}-${counter++}`, type, message },
      }),
    },
    dismissNotification: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
});

export const { pushNotification, dismissNotification } = notificationSlice.actions;

export default notificationSlice.reducer;
