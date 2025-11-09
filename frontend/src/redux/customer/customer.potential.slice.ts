import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './customer.reducers';
import { CustomerListItemDataType } from '@/apis/customer';

export type ListCustomerParamsTypedef = {};
export type CustomerStateTypedef = StoreCommonTypedef.DefaultTablePageData<
  CustomerListItemDataType,
  ListCustomerParamsTypedef
>;

export const initialReducerState: CustomerStateTypedef = {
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
  name: 'customer',
  initialState: initialReducerState,
  reducers: reducers,
});

export const customerPotentialReducer = slice.reducer;
export const customerPotentialActions = slice.actions;
