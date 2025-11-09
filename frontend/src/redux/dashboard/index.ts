import { RootState } from '../store';
import { combineReducers, createSelector } from '@reduxjs/toolkit';
import { orderReducer } from './order.slice';
import { customerReducer } from './customer.slice';
import { paymentReducer } from './payment.slice';

export const dashboardCombineReducer = combineReducers({
  order: orderReducer,
  customer: customerReducer,
  payment: paymentReducer,
});

const selectDashboard = (state: RootState) => state.dashboard;

export const selectDashboardOrder = createSelector([selectDashboard], (state) => state.order);
export const selectDashboardPayment = createSelector([selectDashboard], (state) => state.payment);
export const selectDashboardCustomer = createSelector([selectDashboard], (state) => state.customer);
