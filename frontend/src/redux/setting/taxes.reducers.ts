import { PayloadAction } from '@reduxjs/toolkit';
import { TaxesStateTypedef } from './taxes.slice';
import { ListTaxesParamsTypedef, TaxesListItemDataType } from '@/apis/setting/taxes';

export const onChangeLoading = (state: TaxesStateTypedef, actions: PayloadAction<boolean>) => {
  state.loading = actions.payload;
};

export const onChangeTableData = (
  state: TaxesStateTypedef,
  actions: PayloadAction<PaginationConvention.DataTypeDef<TaxesListItemDataType[]>>
) => {
  state.tableData = actions.payload.rows;
  state.fetchTime = Date.now();
  state.tableDataTotalSize = actions.payload.total;
  state.success = true;
};

export const onChangeTableSearchParams = (state: TaxesStateTypedef, actions: PayloadAction<ListTaxesParamsTypedef>) => {
  state.searchParams = actions.payload;
};

export const onChangeTablePageSize = (state: TaxesStateTypedef, actions: PayloadAction<number>) => {
  state.pageSize = actions.payload;
};

export const onChangeTablePageNo = (state: TaxesStateTypedef, actions: PayloadAction<number>) => {
  state.pageNo = actions.payload;
};

export const onReadFailed = (state: TaxesStateTypedef) => {
  state.success = false;
};

export const onChangeModifyLoading = (state: TaxesStateTypedef, actions: PayloadAction<boolean>) => {
  state.modifyLoading = actions.payload;
};

export const onReadDefaultRow = (state: TaxesStateTypedef, actions: PayloadAction<TaxesListItemDataType>) => {
  state.defaultRow = actions.payload;
};
