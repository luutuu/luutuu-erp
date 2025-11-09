import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './paymode.reducers';
import { ListPaymodeParamsTypedef, PaymodeListItemDataType } from '@/apis/setting/paymode';

export type PaymodeStateTypedef = StoreCommonTypedef.DefaultTablePageData<
  PaymodeListItemDataType,
  ListPaymodeParamsTypedef
> & { defaultRow?: PaymodeListItemDataType };

export const initialReducerState: PaymodeStateTypedef = {
  tableData: [],
  tableDataTotalSize: 0,
  loading: false,
  success: false,
  searchParams: {},
  fetchTime: 0,
  pageSize: 10,
  pageNo: 1,
  modifyLoading: false,
  defaultRow: undefined,
};

const slice = createSlice({
  name: 'paymode',
  initialState: initialReducerState,
  reducers: reducers,
});

export const paymodeReducer = slice.reducer;
export const paymodeActions = slice.actions;
