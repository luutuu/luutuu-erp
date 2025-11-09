import { PayloadAction } from '@reduxjs/toolkit';
import { CategoryListItemDataType, ListCategoryParamsTypedef } from '@/apis/category';
import { CustomerCategoryStateTypedef } from './category.slice';

export const onChangeCategoryLoading = (state: CustomerCategoryStateTypedef, actions: PayloadAction<boolean>) => {
  state.loading = actions.payload;
};

export const onChangeCategoryTableData = (
  state: CustomerCategoryStateTypedef,
  actions: PayloadAction<PaginationConvention.DataTypeDef<CategoryListItemDataType[]>>
) => {
  state.tableData = actions.payload.rows;
  state.fetchTime = Date.now();
  state.tableDataTotalSize = actions.payload.total;
  state.success = true;
};

export const onChangeCategoryTableSearchParams = (
  state: CustomerCategoryStateTypedef,
  actions: PayloadAction<ListCategoryParamsTypedef>
) => {
  state.searchParams = actions.payload;
};

export const onChangeCategoryTablePageSize = (state: CustomerCategoryStateTypedef, actions: PayloadAction<number>) => {
  state.pageSize = actions.payload;
};

export const onChangeCategoryTablePageNo = (state: CustomerCategoryStateTypedef, actions: PayloadAction<number>) => {
  state.pageNo = actions.payload;
};

export const onReadCategoryFailed = (state: CustomerCategoryStateTypedef) => {
  state.success = false;
};

export const onChangeCategoryModifyLoading = (state: CustomerCategoryStateTypedef, actions: PayloadAction<boolean>) => {
  state.modifyLoading = actions.payload;
};
