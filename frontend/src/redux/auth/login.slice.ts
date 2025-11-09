import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { storePersist } from '@/utils/storePersist';
import * as reducers from './login.reducers';
import { LoginResponseData } from '@/apis/auth/login';

export type LoginUserTypedef = LoginResponseData;
export type LoginActionPayload = PayloadAction<{
  value: LoginUserTypedef;
}>;
export interface LoginStateTypedef {
  user?: LoginResponseData;
  isLoggedIn: boolean;
  isLoading: boolean;
  isSuccess: boolean;
}
const localAuth = storePersist.get('auth');
export const initialOrgReducerState: LoginStateTypedef = localAuth || {
  user: undefined,
  isLoggedIn: false,
  isLoading: false,
  isSuccess: false,
};

const slice = createSlice({
  name: 'auth_login',
  initialState: initialOrgReducerState,
  reducers: reducers,
});

export const loginReducer = slice.reducer;
export const loginActions = slice.actions;
export const loginSelectors = slice.selectors;
