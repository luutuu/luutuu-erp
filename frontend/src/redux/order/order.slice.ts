import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './order.reducers';
import { OrderListItemDataType } from '@/apis/order';

export type ListOrderParamsTypedef = {};
export type OrderStateTypedef = StoreCommonTypedef.DefaultTablePageData<OrderListItemDataType, ListOrderParamsTypedef>;

export const initialReducerState: OrderStateTypedef = {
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
  name: 'order',
  initialState: initialReducerState,
  reducers: reducers,
});

export const orderReducer = slice.reducer;
export const orderActions = slice.actions;
