import { AppDispatch, AppGetState } from '../store';
import { categoryActions, productCategoryBelongTo } from './category.slice';
import { selectProductCategory } from '.';
import {
  addCategory,
  AddCategoryParamsTypedef,
  deleteCategory,
  DeleteCategoryParamsTypedef,
  listCategory,
  ListCategoryParamsTypedef,
  updateCategory,
  UpdateCategoryParamsTypedef,
} from '@/apis/category';

export const readProductCategoryAction =
  (pagination?: PaginationConvention.PaginationParams, searchParams?: ListCategoryParamsTypedef) =>
  async (dispatch: AppDispatch, getState: AppGetState) => {
    if (pagination) {
      dispatch(categoryActions.onChangeCategoryTablePageNo(pagination.pageNo));
      dispatch(categoryActions.onChangeCategoryTablePageSize(pagination.pageSize));
    }
    if (searchParams) {
      dispatch(categoryActions.onChangeCategoryTableSearchParams(searchParams));
    }
    const categoriePageState = selectProductCategory(getState());
    dispatch(categoryActions.onChangeProductCategoryLoading(true));
    try {
      const response = await listCategory({
        ...categoriePageState.searchParams,
        pageNo: categoriePageState.pageNo || 1,
        pageSize: categoriePageState.pageSize || 10,
        belongTo: productCategoryBelongTo,
      });
      if (!response.data) throw response;
      dispatch(categoryActions.onChangeCategoryTableData(response.data));
      dispatch(categoryActions.onChangeProductCategoryLoading(false));
      return response.data;
    } catch (e) {
      dispatch(categoryActions.onReadProductCategoryFailed());
      dispatch(categoryActions.onChangeProductCategoryLoading(false));
      throw e;
    }
  };

export const addProductCategoryAction = (params: AddCategoryParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(categoryActions.onChangeProductCategoryModifyLoading(true));
  try {
    const response = await addCategory({
      ...params,
      belongTo: productCategoryBelongTo,
    });
    dispatch(readProductCategoryAction());
    dispatch(categoryActions.onChangeProductCategoryModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(categoryActions.onChangeProductCategoryModifyLoading(false));
    throw e;
  }
};

export const updateProductCategoryAction = (params: UpdateCategoryParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(categoryActions.onChangeProductCategoryModifyLoading(true));
  try {
    const response = await updateCategory(params);
    dispatch(readProductCategoryAction());
    dispatch(categoryActions.onChangeProductCategoryModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(categoryActions.onChangeProductCategoryModifyLoading(false));
    throw e;
  }
};

export const deleteProductCategoryAction = (params: DeleteCategoryParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(categoryActions.onChangeProductCategoryModifyLoading(true));
  try {
    const response = await deleteCategory(params);
    dispatch(readProductCategoryAction());
    dispatch(categoryActions.onChangeProductCategoryModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(categoryActions.onChangeProductCategoryModifyLoading(false));
    throw e;
  }
};
