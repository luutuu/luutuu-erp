import { createSlice } from "@reduxjs/toolkit";
import * as reducers from "./file.reducers";
import { STSTokenObjectTypedef } from "@/apis/setting/oss";

export type ProductStateTypedef = {
  ossConfig?: STSTokenObjectTypedef;
};

const initialReducerState: ProductStateTypedef = {
  ossConfig: undefined,
};

const slice = createSlice({
  name: "file",
  initialState: initialReducerState,
  reducers: reducers,
});

export const fileReducer = slice.reducer;
export const fileActions = slice.actions;
