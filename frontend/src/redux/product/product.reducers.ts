import { PayloadAction } from "@reduxjs/toolkit";
import { ListProductParamsTypedef, ProductStateTypedef } from "./product.slice";
import { ProductItemDataTypedef } from "@/apis/product/product";


export const onChangeLoading = (state: ProductStateTypedef, actions: PayloadAction<boolean>) => {
  state.loading = actions.payload;
};

export const onChangeTableData = (
  state: ProductStateTypedef,
  actions: PayloadAction<PaginationConvention.DataTypeDef<ProductItemDataTypedef[]>>
) => {
  state.tableData = actions.payload.rows;
  state.fetchTime = Date.now();
  state.tableDataTotalSize = actions.payload.total;
  state.success = true;
};

export const onChangeTableSearchParams = (state: ProductStateTypedef, actions: PayloadAction<ListProductParamsTypedef>) => {
  state.searchParams = actions.payload;
};

export const onChangeTablePageSize = (state: ProductStateTypedef, actions: PayloadAction<number>) => {
  state.pageSize = actions.payload;
};

export const onChangeTablePageNo = (state: ProductStateTypedef, actions: PayloadAction<number>) => {
  state.pageNo = actions.payload;
};

export const onReadFailed = (state: ProductStateTypedef) => {
  state.success = false;
};

export const onChangeModifyLoading = (state: ProductStateTypedef, actions: PayloadAction<boolean>) => {
  state.modifyLoading = actions.payload;
};
