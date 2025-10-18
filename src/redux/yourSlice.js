import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  value: 0,
};

const yourSlice = createSlice({
  name: "yourSlice",
  initialState,
  reducers: {
    increment: (state) => {
      state.value += 1;
    },
    decrement: (state) => {
      state.value -= 1;
    },
    reset: (state) => {
      state.value = 0;
    },
  },
});

export const { increment, decrement, reset } = yourSlice.actions;
export default yourSlice.reducer;
