import { RootState } from '../store';
import { combineReducers, createSelector } from '@reduxjs/toolkit';
import { orderReducer } from './order.slice';
import { quotationCombineReducer } from './quotation';

export const orderCombineReducer = combineReducers({
  order: orderReducer,
  quotation: quotationCombineReducer,
});

export const selectOrderCombine = (state: RootState) => state.order;

export const selectOrder = createSelector([selectOrderCombine], (state) => state.order);

// 报价单
export const selectQuotation = createSelector([selectOrderCombine], (state) => state.quotation);
export const selectCustomerQuotation = createSelector([selectQuotation], (state) => state.customer);
export const selectCustomerPotentialQuotation = createSelector([selectQuotation], (state) => state.customerPotential);
