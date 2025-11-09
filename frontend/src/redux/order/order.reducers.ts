import { PayloadAction } from '@reduxjs/toolkit';
import { OrderStateTypedef, ListOrderParamsTypedef } from './order.slice';
import { OrderListItemDataType } from '@/apis/order';

export const onChangeLoading = (state: OrderStateTypedef, actions: PayloadAction<boolean>) => {
  state.loading = actions.payload;
};

export const onChangeTableData = (
  state: OrderStateTypedef,
  actions: PayloadAction<PaginationConvention.DataTypeDef<OrderListItemDataType[]>>
) => {
  state.tableData = actions.payload.rows;
  state.fetchTime = Date.now();
  state.tableDataTotalSize = actions.payload.total;
  state.success = true;
};

export const onChangeTableSearchParams = (state: OrderStateTypedef, actions: PayloadAction<ListOrderParamsTypedef>) => {
  state.searchParams = actions.payload;
};

export const onChangeTablePageSize = (state: OrderStateTypedef, actions: PayloadAction<number>) => {
  state.pageSize = actions.payload;
};

export const onChangeTablePageNo = (state: OrderStateTypedef, actions: PayloadAction<number>) => {
  state.pageNo = actions.payload;
};

export const onReadFailed = (state: OrderStateTypedef) => {
  state.success = false;
};

export const onChangeModifyLoading = (state: OrderStateTypedef, actions: PayloadAction<boolean>) => {
  state.modifyLoading = actions.payload;
};
