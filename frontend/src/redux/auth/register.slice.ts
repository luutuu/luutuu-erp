import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './register.reducers';

export const initialState = {
  loading: false,
  smsCaptchaLoading: false,
  getSmsLoading: false,
};

export type RegisterStateTypedef = typeof initialState;

const slice = createSlice({
  name: 'auth_register',
  initialState: initialState,
  reducers: reducers,
});

export const registerReducer = slice.reducer;
export const registerActions = slice.actions;
export const registerSelectors = slice.selectors;
