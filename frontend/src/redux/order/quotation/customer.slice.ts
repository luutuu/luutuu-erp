import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './customer.reducers';
import { ListOrderParamsTypedef, OrderListItemDataType, OrderTypeEnum } from '@/apis/order';

export type StoreListOrderParamsTypedef = PaginationConvention.SearchParams<ListOrderParamsTypedef>;
export type CustomerQutationStateTypedef = StoreCommonTypedef.DefaultTablePageData<
  OrderListItemDataType,
  StoreListOrderParamsTypedef
>;

export const initialReducerState: CustomerQutationStateTypedef = {
  tableData: [],
  tableDataTotalSize: 0,
  loading: false,
  success: false,
  searchParams: {
    pageNo: 1,
    pageSize: 10,
    type: OrderTypeEnum.CUSTOMER_QUOTATION, // 默认查询正式订单
  },
  fetchTime: 0,
  pageSize: 10,
  pageNo: 1,
  modifyLoading: false,
};

const slice = createSlice({
  name: 'quotation-customer',
  initialState: initialReducerState,
  reducers: reducers,
});

export const customerQutationReducer = slice.reducer;
export const customerQutationActions = slice.actions;
