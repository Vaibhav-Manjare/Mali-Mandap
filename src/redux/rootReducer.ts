import { combineReducers } from "@reduxjs/toolkit";
import companyYearReducer from "./companyYearSlice";

const rootReducer = combineReducers({
  companyYear: companyYearReducer,
});

export default rootReducer;
