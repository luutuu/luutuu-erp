import { RootState } from "../store";
import { combineReducers, createSelector } from "@reduxjs/toolkit";
import { productReducer } from "./product.slice";
import { categoryReducer } from "./category.slice";


export const productCombineReducer = combineReducers({
  product: productReducer,
  category: categoryReducer
})

export const selectCombineProduct = (state: RootState) => state.product;

export const selectProduct = createSelector([selectCombineProduct], (state) => state.product);
export const selectProductCategory = createSelector([selectCombineProduct], (state) => state.category);

