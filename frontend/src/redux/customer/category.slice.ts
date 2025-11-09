import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './category.reducers';
import { CategoryListItemDataType, ListCategoryParamsTypedef } from '@/apis/category';

export type CustomerCategoryStateTypedef = StoreCommonTypedef.DefaultTablePageData<
  CategoryListItemDataType,
  ListCategoryParamsTypedef
>;

export const categoryBelongTo = 'customer';

export const initialCategoryReducerState: CustomerCategoryStateTypedef = {
  tableData: [],
  tableDataTotalSize: 0,
  loading: false,
  success: false,
  searchParams: {
    name: '',
    belongTo: categoryBelongTo,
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
