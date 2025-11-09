import { createSlice } from "@reduxjs/toolkit";
import * as reducers from "./project.reducers";
import { ProjectListItemDataType } from "@/apis/setting/project";
import { storePersist } from "@/utils/storePersist";

export const defaultProjectName = 'Main';

export interface ProjectStateTypedef {
  loading: boolean;
  data: ProjectListItemDataType[];
  selected: string;
}
export const initialProjectReducerState: ProjectStateTypedef = {
  loading: false,
  data: storePersist.get('userProject') || [],
  selected: localStorage.getItem('currentProject') || '',
};

const slice = createSlice({
  name: "general",
  initialState: initialProjectReducerState,
  reducers: reducers,
});

export const projectReducer = slice.reducer;
export const projectActions = slice.actions;
