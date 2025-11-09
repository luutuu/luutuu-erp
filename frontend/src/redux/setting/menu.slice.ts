import { createSlice } from "@reduxjs/toolkit";
import * as reducers from "./menu.reducers";
import { SystemMenuResponseData } from "@/apis/setting";
import { storePersist } from "@/utils/storePersist.ts";

export type MenuListDataType = SystemMenuResponseData;
export type MenuActionPayload = {
  value: MenuListDataType[];
}
export interface MenuStateTypedef {
  loading: boolean;
  error: boolean;
  success: boolean;
  data: MenuListDataType[];
  createORUpdateLoading: boolean;
  createORUpdateError: boolean;
  createORUpdateSuccess: boolean;
  readUserMenuLoading: boolean;
  readUserMenuError: boolean;
  readUserMenuSuccess: boolean;
  readUserMenuData: MenuListDataType[];
}

export const initialMenuReducerState: MenuStateTypedef = {
  loading: false,
  error: false,
  success: false,
  data: [],
  createORUpdateLoading: false,
  createORUpdateError: false,
  createORUpdateSuccess: false,
  readUserMenuLoading: false,
  readUserMenuError: false,
  readUserMenuSuccess: false,
  readUserMenuData: storePersist.get('userMenu') || [],
};

const menuSlice = createSlice({
  name: "menus",
  initialState: initialMenuReducerState,
  reducers,
});

export const menuReducer = menuSlice.reducer;
export const menuActions = menuSlice.actions;
export const menuSelectors = menuSlice.selectors;
