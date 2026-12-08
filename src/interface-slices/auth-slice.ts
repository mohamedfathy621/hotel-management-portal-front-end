import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../Models/Auth";

/** unknown = session restore in progress (show a spinner, don't redirect yet). */
export type AuthStatus = "unknown" | "authenticated" | "anonymous";

interface authState {
  user: User | null;
  status: AuthStatus;
}

const initialState: authState = {
  user: null,
  status: "unknown",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.status = "authenticated";
    },
    clearUser: (state) => {
      state.user = null;
      state.status = "anonymous";
    },
  },
});

export const { setUser, clearUser } = authSlice.actions;

export default authSlice.reducer;
