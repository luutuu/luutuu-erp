import { PayloadAction } from '@reduxjs/toolkit';
import { CustomerQutationStateTypedef, StoreListOrderParamsTypedef } from './customer.slice';
import { OrderListItemDataType } from '@/apis/order';

export const onChangeLoading = (state: CustomerQutationStateTypedef, actions: PayloadAction<boolean>) => {
  state.loading = actions.payload;
};

export const onChangeTableData = (
  state: CustomerQutationStateTypedef,
  actions: PayloadAction<PaginationConvention.DataTypeDef<OrderListItemDataType[]>>
) => {
  state.tableData = actions.payload.rows;
  state.fetchTime = Date.now();
  state.tableDataTotalSize = actions.payload.total;
  state.success = true;
};

export const onChangeTableSearchParams = (
  state: CustomerQutationStateTypedef,
  actions: PayloadAction<StoreListOrderParamsTypedef>
) => {
  state.searchParams = actions.payload;
};

export const onChangeTablePageSize = (state: CustomerQutationStateTypedef, actions: PayloadAction<number>) => {
  state.pageSize = actions.payload;
};

export const onChangeTablePageNo = (state: CustomerQutationStateTypedef, actions: PayloadAction<number>) => {
  state.pageNo = actions.payload;
};

export const onReadFailed = (state: CustomerQutationStateTypedef) => {
  state.success = false;
};

export const onChangeModifyLoading = (state: CustomerQutationStateTypedef, actions: PayloadAction<boolean>) => {
  state.modifyLoading = actions.payload;
};
