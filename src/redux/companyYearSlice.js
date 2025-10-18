import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  cpId: "",
  yrId: "",
  cpName: "",
  yrShortName: "",
};

const companyYearSlice = createSlice({
  name: "companyYear",
  initialState,
  reducers: {
    setCompany: (state, action) => {
      state.cpId = action.payload.cpId;
      state.cpName = action.payload.cpName;
    },
    setYear: (state, action) => {
      state.yrId = action.payload.yrId;
      state.yrShortName = action.payload.yrShortName;
    },
    clearCompanyYear: (state) => {
      state.cpId = "";
      state.yrId = "";
      state.cpName = "";
      state.yrShortName = "";
    },
    setInitialState: (state, action) => {
      state.cpId = action.payload.cpId || "";
      state.yrId = action.payload.yrId || "";
      state.cpName = action.payload.cpName || "";
      state.yrShortName = action.payload.yrShortName || "";
    },
  },
});

export const { setCompany, setYear, clearCompanyYear, setInitialState } =
  companyYearSlice.actions;

export default companyYearSlice.reducer;
