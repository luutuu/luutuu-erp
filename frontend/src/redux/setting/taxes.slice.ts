import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './taxes.reducers';
import { ListTaxesParamsTypedef, TaxesListItemDataType } from '@/apis/setting/taxes';

export type TaxesStateTypedef = StoreCommonTypedef.DefaultTablePageData<
  TaxesListItemDataType,
  ListTaxesParamsTypedef
> & { defaultRow?: TaxesListItemDataType };

export const initialReducerState: TaxesStateTypedef = {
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
  name: 'taxes',
  initialState: initialReducerState,
  reducers: reducers,
});

export const taxesReducer = slice.reducer;
export const taxesActions = slice.actions;
