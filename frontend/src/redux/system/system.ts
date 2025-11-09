import { RootState } from "../store";
import { combineReducers, createSelector } from "@reduxjs/toolkit";
import { fileReducer } from "./file/file.slice";


export const systemReducer = combineReducers({
  file: fileReducer
})

export const selectSystem = (state: RootState) => state.system;

export const selectFile = createSelector([selectSystem], (state) => state.file);

