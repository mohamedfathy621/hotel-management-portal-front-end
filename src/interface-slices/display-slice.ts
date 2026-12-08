import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface displayState {
  showDialouge: boolean;
}

const initialState: displayState = {
  showDialouge: false,
};

const displaySlice = createSlice({
  name: "display",
  initialState,
  reducers: {
    setShowDialouge: (state, action: PayloadAction<boolean>) => {
      state.showDialouge = action.payload;
    },
  },
});

export const { setShowDialouge } = displaySlice.actions;

export default displaySlice.reducer;
