import { PayloadAction } from '@reduxjs/toolkit';
import { PaymodeStateTypedef } from './paymode.slice';
import { ListPaymodeParamsTypedef, PaymodeListItemDataType } from '@/apis/setting/paymode';

export const onChangeLoading = (state: PaymodeStateTypedef, actions: PayloadAction<boolean>) => {
  state.loading = actions.payload;
};

export const onChangeTableData = (
  state: PaymodeStateTypedef,
  actions: PayloadAction<PaginationConvention.DataTypeDef<PaymodeListItemDataType[]>>
) => {
  state.tableData = actions.payload.rows;
  state.fetchTime = Date.now();
  state.tableDataTotalSize = actions.payload.total;
  state.success = true;
};

export const onChangeTableSearchParams = (
  state: PaymodeStateTypedef,
  actions: PayloadAction<ListPaymodeParamsTypedef>
) => {
  state.searchParams = actions.payload;
};

export const onChangeTablePageSize = (state: PaymodeStateTypedef, actions: PayloadAction<number>) => {
  state.pageSize = actions.payload;
};

export const onChangeTablePageNo = (state: PaymodeStateTypedef, actions: PayloadAction<number>) => {
  state.pageNo = actions.payload;
};

export const onReadFailed = (state: PaymodeStateTypedef) => {
  state.success = false;
};

export const onChangeModifyLoading = (state: PaymodeStateTypedef, actions: PayloadAction<boolean>) => {
  state.modifyLoading = actions.payload;
};

export const onReadDefaultRow = (state: PaymodeStateTypedef, actions: PayloadAction<PaymodeListItemDataType>) => {
  state.defaultRow = actions.payload;
};
