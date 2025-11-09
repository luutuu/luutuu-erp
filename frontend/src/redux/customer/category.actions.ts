import { selectCustomerCategory } from '.';
import { AppDispatch, AppGetState } from '../store';
import { categoryActions, categoryBelongTo } from './category.slice';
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

export const readCustomerCategoryAction =
  (pagination?: PaginationConvention.PaginationParams, searchParams?: ListCategoryParamsTypedef) =>
  async (dispatch: AppDispatch, getState: AppGetState) => {
    if (pagination) {
      dispatch(categoryActions.onChangeCategoryTablePageNo(pagination.pageNo));
      dispatch(categoryActions.onChangeCategoryTablePageSize(pagination.pageSize));
    }
    if (searchParams) {
      dispatch(categoryActions.onChangeCategoryTableSearchParams(searchParams));
    }
    const categoriePageState = selectCustomerCategory(getState());
    dispatch(categoryActions.onChangeCategoryLoading(true));
    try {
      const response = await listCategory({
        ...categoriePageState.searchParams,
        pageNo: categoriePageState.pageNo || 1,
        pageSize: categoriePageState.pageSize || 10,
        belongTo: categoryBelongTo,
      });
      if (!response.data) throw response;
      dispatch(categoryActions.onChangeCategoryTableData(response.data));
      dispatch(categoryActions.onChangeCategoryLoading(false));
      return response.data;
    } catch (e) {
      dispatch(categoryActions.onReadCategoryFailed());
      dispatch(categoryActions.onChangeCategoryLoading(false));
      throw e;
    }
  };

export const addCustomerCategoryAction = (params: AddCategoryParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(categoryActions.onChangeCategoryModifyLoading(true));
  try {
    const response = await addCategory({
      ...params,
      belongTo: categoryBelongTo,
    });
    dispatch(readCustomerCategoryAction());
    dispatch(categoryActions.onChangeCategoryModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(categoryActions.onChangeCategoryModifyLoading(false));
    throw e;
  }
};

export const updateCustomerCategoryAction = (params: UpdateCategoryParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(categoryActions.onChangeCategoryModifyLoading(true));
  try {
    const response = await updateCategory(params);
    dispatch(readCustomerCategoryAction());
    dispatch(categoryActions.onChangeCategoryModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(categoryActions.onChangeCategoryModifyLoading(false));
    throw e;
  }
};

export const deleteCustomerCategoryAction = (params: DeleteCategoryParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(categoryActions.onChangeCategoryModifyLoading(true));
  try {
    const response = await deleteCategory(params);
    dispatch(readCustomerCategoryAction());
    dispatch(categoryActions.onChangeCategoryModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(categoryActions.onChangeCategoryModifyLoading(false));
    throw e;
  }
};
