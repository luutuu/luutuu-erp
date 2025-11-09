import { PayloadAction } from '@reduxjs/toolkit';
import { PaymentStateTypedef, ListPaymentParamsTypedef } from './payment.slice';
import { PaymentListItemDataType } from '@/apis/payment';

export const onChangeLoading = (state: PaymentStateTypedef, actions: PayloadAction<boolean>) => {
  state.loading = actions.payload;
};

export const onChangeTableData = (
  state: PaymentStateTypedef,
  actions: PayloadAction<PaginationConvention.DataTypeDef<PaymentListItemDataType[]>>
) => {
  state.tableData = actions.payload.rows;
  state.fetchTime = Date.now();
  state.tableDataTotalSize = actions.payload.total;
  state.success = true;
};

export const onChangeTableSearchParams = (
  state: PaymentStateTypedef,
  actions: PayloadAction<ListPaymentParamsTypedef>
) => {
  state.searchParams = actions.payload;
};

export const onChangeTablePageSize = (state: PaymentStateTypedef, actions: PayloadAction<number>) => {
  state.pageSize = actions.payload;
};

export const onChangeTablePageNo = (state: PaymentStateTypedef, actions: PayloadAction<number>) => {
  state.pageNo = actions.payload;
};

export const onReadFailed = (state: PaymentStateTypedef) => {
  state.success = false;
};

export const onChangeModifyLoading = (state: PaymentStateTypedef, actions: PayloadAction<boolean>) => {
  state.modifyLoading = actions.payload;
};
