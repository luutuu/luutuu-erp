import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './payment.reducers';
import { PaymentListItemDataType } from '@/apis/payment';

export type ListPaymentParamsTypedef = {};
export type PaymentStateTypedef = StoreCommonTypedef.DefaultTablePageData<
  PaymentListItemDataType,
  ListPaymentParamsTypedef
>;

export const initialReducerState: PaymentStateTypedef = {
  tableData: [],
  tableDataTotalSize: 0,
  loading: false,
  success: false,
  searchParams: {},
  fetchTime: 0,
  pageSize: 10,
  pageNo: 1,
  modifyLoading: false,
};

const slice = createSlice({
  name: 'payment',
  initialState: initialReducerState,
  reducers: reducers,
});

export const paymentReducer = slice.reducer;
export const paymentActions = slice.actions;
