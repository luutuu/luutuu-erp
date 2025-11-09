import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './customer.reducers';
import { ListOrderParamsTypedef, OrderListItemDataType, OrderTypeEnum } from '@/apis/order';

export type StoreListOrderParamsTypedef = PaginationConvention.SearchParams<ListOrderParamsTypedef>;
export type CustomerPotentialQutationStateTypedef = StoreCommonTypedef.DefaultTablePageData<
  OrderListItemDataType,
  StoreListOrderParamsTypedef
>;

export const initialReducerState: CustomerPotentialQutationStateTypedef = {
  tableData: [],
  tableDataTotalSize: 0,
  loading: false,
  success: false,
  searchParams: {
    pageNo: 1,
    pageSize: 10,
    type: OrderTypeEnum.CUSTOMER_POTENTIAL_QUTATION, // 默认查询正式订单
  },
  fetchTime: 0,
  pageSize: 10,
  pageNo: 1,
  modifyLoading: false,
};

const slice = createSlice({
  name: 'quotation-potential-customer',
  initialState: initialReducerState,
  reducers: reducers,
});

export const customerPotentialQutationReducer = slice.reducer;
export const customerPotentialQutationActions = slice.actions;
