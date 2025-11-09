import { PayloadAction } from '@reduxjs/toolkit';
import { CustomerStateTypedef } from './customer.slice';

export const onChangeLoading = (state: CustomerStateTypedef, actions: PayloadAction<boolean>) => {
  state.loading = actions.payload;
};

export const onChangeData = (
  state: CustomerStateTypedef,
  actions: PayloadAction<Omit<CustomerStateTypedef, 'loading'>>
) => {
  state.customerTotal = actions.payload.customerTotal;
  state.potentialTotal = actions.payload.potentialTotal;
  state.customerPersonal = actions.payload.customerPersonal;
  state.customerCompany = actions.payload.customerCompany;
  state.potentialPersonal = actions.payload.potentialPersonal;
  state.potentialCompany = actions.payload.potentialCompany;
  state.potentialDeleted = actions.payload.potentialDeleted;
  state.customerDeleted = actions.payload.customerDeleted;
};
