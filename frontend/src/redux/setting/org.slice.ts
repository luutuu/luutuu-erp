import { createSlice } from "@reduxjs/toolkit";
import * as reducers from "./org.reducers";
import { ReadOrgResponseData } from "@/apis/setting/org";

export type OrgListDataType = ReadOrgResponseData;
export type OrgActionPayload = {
  value: OrgListDataType[];
};
export interface OrgStateTypedef {
  loading: boolean;
  error: boolean;
  success: boolean;
  data: OrgListDataType[];
  createORUpdateLoading: boolean;
  createORUpdateError: boolean;
  createORUpdateSuccess: boolean;
}
export const initialOrgReducerState: OrgStateTypedef = {
  loading: false,
  error: false,
  success: false,
  data: [],
  createORUpdateLoading: false,
  createORUpdateError: false,
  createORUpdateSuccess: false,
};

const slice = createSlice({
  name: "organization",
  initialState: initialOrgReducerState,
  reducers: reducers,
});

export const orgReducer = slice.reducer;
export const orgActions = slice.actions;
