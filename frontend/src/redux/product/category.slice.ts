import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './category.reducers';
import { CategoryListItemDataType, ListCategoryParamsTypedef } from '@/apis/category';

export type ProductCategoriesSearchParams = ListCategoryParamsTypedef;
export type ProductCategoriesItemDataType = CategoryListItemDataType;
export type ProductCategoriesStateTypedef = StoreCommonTypedef.DefaultTablePageData<
  ProductCategoriesItemDataType,
  ProductCategoriesSearchParams
>;

export const productCategoryBelongTo = 'product';

export const initialCategoryReducerState: ProductCategoriesStateTypedef = {
  tableData: [],
  tableDataTotalSize: 0,
  loading: false,
  success: false,
  searchParams: {
    name: '',
    belongTo: productCategoryBelongTo,
  },
  pageSize: 10,
  pageNo: 1,
  modifyLoading: false,
  fetchTime: 0,
};

const slice = createSlice({
  name: 'category',
  initialState: initialCategoryReducerState,
  reducers: reducers,
});

export const categoryReducer = slice.reducer;
export const categoryActions = slice.actions;
