import { PayloadAction } from '@reduxjs/toolkit';
import { CustomerStateTypedef, ListCustomerParamsTypedef } from './customer.slice';
import { CustomerListItemDataType } from '@/apis/customer';

export const onChangeLoading = (state: CustomerStateTypedef, actions: PayloadAction<boolean>) => {
  state.loading = actions.payload;
};

export const onChangeTableData = (
  state: CustomerStateTypedef,
  actions: PayloadAction<PaginationConvention.DataTypeDef<CustomerListItemDataType[]>>
) => {
  state.tableData = actions.payload.rows;
  state.fetchTime = Date.now();
  state.tableDataTotalSize = actions.payload.total;
  state.success = true;
};

export const onChangeTableSearchParams = (
  state: CustomerStateTypedef,
  actions: PayloadAction<ListCustomerParamsTypedef>
) => {
  state.searchParams = actions.payload;
};

export const onChangeTablePageSize = (state: CustomerStateTypedef, actions: PayloadAction<number>) => {
  state.pageSize = actions.payload;
};

export const onChangeTablePageNo = (state: CustomerStateTypedef, actions: PayloadAction<number>) => {
  state.pageNo = actions.payload;
};

export const onReadFailed = (state: CustomerStateTypedef) => {
  state.success = false;
};

export const onChangeModifyLoading = (state: CustomerStateTypedef, actions: PayloadAction<boolean>) => {
  state.modifyLoading = actions.payload;
};
