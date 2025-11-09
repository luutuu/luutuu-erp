import { combineReducers, createSelector } from '@reduxjs/toolkit';
import { customerQutationReducer } from './customer.slice';
import { customerPotentialQutationReducer } from './customer.potential.slice';

export const quotationCombineReducer = combineReducers({
  customer: customerQutationReducer,
  customerPotential: customerPotentialQutationReducer,
});
