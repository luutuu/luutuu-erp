import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './router.reducers';
import store, { RootState } from '../store';
import { storePersist } from '@/utils/storePersist';

export type RouterItemTypedef = {
  _id: string;
  name: string;
  path: string;
};

export enum RouterExecuteCommandEnum {
  CLOSE_OTHER,
  CLOSE_RIGHT,
  CLOSE_ALL,
}

export interface RouterStateTypedef {
  activeId: string;
  history: RouterItemTypedef[];
}

export const initialRouterReducerState: RouterStateTypedef = {
  activeId: storePersist.get('historyActive') || '',
  history: storePersist.get('history') || [],
};

const slice = createSlice({
  name: 'router',
  initialState: initialRouterReducerState,
  reducers: reducers,
});

export const routerReducer = slice.reducer;
export const routerActions = slice.actions;

export const selectRouter = (state: RootState) => state.router;
