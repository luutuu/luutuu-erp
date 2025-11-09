import { RootState } from '../store';
import { combineReducers, createSelector } from '@reduxjs/toolkit';
import { categoryReducer } from './category.slice';
import { customerReducer } from './customer.slice';
import { customerPotentialReducer } from './customer.potential.slice';

export const customerCombineReducer = combineReducers({
  category: categoryReducer,
  customer: customerReducer,
  customerPotential: customerPotentialReducer,
});

export const selectCombineCustomer = (state: RootState) => state.customer;

export const selectCustomerCategory = createSelector([selectCombineCustomer], (state) => state.category);
export const selectCustomer = createSelector([selectCombineCustomer], (state) => state.customer);
export const selectCustomerPotential = createSelector([selectCombineCustomer], (state) => state.customerPotential);
