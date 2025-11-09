import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './payment.reducers';
import { PaymentListItemDataType } from '@/apis/payment';

export type PaymentStateTypedef = {
  tableData: PaymentListItemDataType[];
  loading: boolean;
  pageSize: number;
  pageNo: number;
};

export const initialReducerState: PaymentStateTypedef = {
  tableData: [],
  loading: false,
  pageSize: 3,
  pageNo: 1,
};

const slice = createSlice({
  name: 'dashboard-payment',
  initialState: initialReducerState,
  reducers: reducers,
});

export const paymentReducer = slice.reducer;
export const paymentActions = slice.actions;
