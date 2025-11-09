import { createSlice } from "@reduxjs/toolkit";
import * as reducers from "./product.reducers";
import { ProductItemDataTypedef } from "@/apis/product/product";

export type ListProductParamsTypedef = {};
export type ProductStateTypedef = StoreCommonTypedef.DefaultTablePageData<
  ProductItemDataTypedef,
  ListProductParamsTypedef
>;

export const initialGeneralReducerState: ProductStateTypedef = {
  tableData: [],
  tableDataTotalSize: 0,
  loading: false,
  success: false,
  searchParams: {},
  fetchTime: 0,
  pageSize: 10,
  pageNo: 1,
  modifyLoading: false,
};

const slice = createSlice({
  name: "product",
  initialState: initialGeneralReducerState,
  reducers: reducers,
});

export const productReducer = slice.reducer;
export const productActions = slice.actions;
