import {
  addProduct,
  AddProductParamsTypedef,
  deleteProduct,
  DeleteProductParamsTypedef,
  listProduct,
  updateProduct,
  UpdateProductParamsTypedef,
} from '@/apis/product/product';
import { selectProduct } from '.';
import { AppDispatch, AppGetState } from '../store';
import { ListProductParamsTypedef, productActions } from './product.slice';

export const readProductAction =
  (pagination?: PaginationConvention.PaginationParams, searchParams?: ListProductParamsTypedef) =>
  async (dispatch: AppDispatch, getState: AppGetState) => {
    if (pagination) {
      dispatch(productActions.onChangeTablePageNo(pagination.pageNo));
      dispatch(productActions.onChangeTablePageSize(pagination.pageSize));
    }
    if (searchParams) {
      dispatch(productActions.onChangeTableSearchParams(searchParams));
    }
    const productPageState = selectProduct(getState());
    dispatch(productActions.onChangeLoading(true));
    try {
      const response = await listProduct({
        ...productPageState.searchParams,
        pageNo: productPageState.pageNo || 1,
        pageSize: productPageState.pageSize || 10,
      });
      if (!response.data) throw response;
      dispatch(productActions.onChangeTableData(response.data));
      dispatch(productActions.onChangeLoading(false));
      return response.data;
    } catch (e) {
      dispatch(productActions.onReadFailed());
      dispatch(productActions.onChangeLoading(false));
      throw e;
    }
  };

export const addProductAction = (params: AddProductParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(productActions.onChangeModifyLoading(true));
  try {
    const response = await addProduct(params);
    dispatch(readProductAction());
    dispatch(productActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(productActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const updateProductAction = (params: UpdateProductParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(productActions.onChangeModifyLoading(true));
  try {
    const response = await updateProduct(params);
    dispatch(readProductAction());
    dispatch(productActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(productActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const deleteProductAction = (params: DeleteProductParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(productActions.onChangeModifyLoading(true));
  try {
    const response = await deleteProduct(params);
    dispatch(readProductAction());
    dispatch(productActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(productActions.onChangeModifyLoading(false));
    throw e;
  }
};
