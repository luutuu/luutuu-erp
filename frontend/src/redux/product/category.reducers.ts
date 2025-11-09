import { PayloadAction } from '@reduxjs/toolkit';
import { ProductCategoriesItemDataType, ProductCategoriesStateTypedef } from './category.slice';
import { ListCategoryParamsTypedef } from '@/apis/category';

export const onChangeProductCategoryLoading = (
  state: ProductCategoriesStateTypedef,
  actions: PayloadAction<boolean>
) => {
  state.loading = actions.payload;
};

export const onChangeCategoryTableData = (
  state: ProductCategoriesStateTypedef,
  actions: PayloadAction<PaginationConvention.DataTypeDef<ProductCategoriesItemDataType[]>>
) => {
  state.tableData = actions.payload.rows;
  state.fetchTime = Date.now();
  state.tableDataTotalSize = actions.payload.total;
  state.success = true;
};

export const onChangeCategoryTableSearchParams = (
  state: ProductCategoriesStateTypedef,
  actions: PayloadAction<ListCategoryParamsTypedef>
) => {
  state.searchParams = actions.payload;
};

export const onChangeCategoryTablePageSize = (state: ProductCategoriesStateTypedef, actions: PayloadAction<number>) => {
  state.pageSize = actions.payload;
};

export const onChangeCategoryTablePageNo = (state: ProductCategoriesStateTypedef, actions: PayloadAction<number>) => {
  state.pageNo = actions.payload;
};

export const onReadProductCategoryFailed = (state: ProductCategoriesStateTypedef) => {
  state.success = false;
};

export const onChangeProductCategoryModifyLoading = (
  state: ProductCategoriesStateTypedef,
  actions: PayloadAction<boolean>
) => {
  state.modifyLoading = actions.payload;
};
