import { RootState } from '../store';
import { createSelector } from 'reselect';
import { combineReducers } from '@reduxjs/toolkit';
import { loginReducer } from './login.slice';
import { registerReducer } from './register.slice';

export const authReducer = combineReducers({
  login: loginReducer,
  register: registerReducer,
});

export const selectAuth = (state: RootState) => state.auth;
export const selectLogin = createSelector([selectAuth], (state) => state.login);
export const selectRegister = createSelector([selectAuth], (state) => state.register);
