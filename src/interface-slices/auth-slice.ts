import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface authState {
  loggedIn: boolean;
}

const initialState: authState = {
  loggedIn: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setLoggedInState: (state, action: PayloadAction<boolean>) => {
      state.loggedIn = action.payload;
    },
  },
});

export const { setLoggedInState } = authSlice.actions;

export default authSlice.reducer;
