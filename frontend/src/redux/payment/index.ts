import { RootState } from '../store';
import { combineReducers, createSelector } from '@reduxjs/toolkit';
import { paymentReducer } from './payment.slice';

export const paymentCombineReducer = combineReducers({
  payment: paymentReducer,
});

const selectCombine = (state: RootState) => state.payment;

export const selectPayment = createSelector([selectCombine], (state) => state.payment);
