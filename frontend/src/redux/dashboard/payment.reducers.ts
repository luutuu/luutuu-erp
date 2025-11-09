import { PayloadAction } from '@reduxjs/toolkit';
import { PaymentStateTypedef } from './payment.slice';
import { PaymentListItemDataType } from '@/apis/payment';

export const onChangeLoading = (state: PaymentStateTypedef, actions: PayloadAction<boolean>) => {
  state.loading = actions.payload;
};

export const onChangeTableData = (state: PaymentStateTypedef, actions: PayloadAction<PaymentListItemDataType[]>) => {
  state.tableData = actions.payload;
};
