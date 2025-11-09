import { AppDispatch, AppGetState } from '../store';
import {
  addTaxes,
  AddTaxesParamsTypedef,
  deleteTaxes,
  DeleteTaxesParamsTypedef,
  listTaxes,
  ListTaxesParamsTypedef,
  updateTaxes,
  UpdateTaxesParamsTypedef,
} from '@/apis/setting/taxes';
import { taxesActions } from './taxes.slice';
import { selectTaxes } from '.';

export const readTaxesAction =
  (pagination?: PaginationConvention.PaginationParams, searchParams?: ListTaxesParamsTypedef) =>
  async (dispatch: AppDispatch, getState: AppGetState) => {
    if (pagination) {
      dispatch(taxesActions.onChangeTablePageNo(pagination.pageNo));
      dispatch(taxesActions.onChangeTablePageSize(pagination.pageSize));
    }
    if (searchParams) {
      dispatch(taxesActions.onChangeTableSearchParams(searchParams));
    }
    const pageState = selectTaxes(getState());
    dispatch(taxesActions.onChangeLoading(true));
    try {
      const response = await listTaxes({
        ...pageState.searchParams,
        pageNo: pageState.pageNo || 1,
        pageSize: pageState.pageSize || 10,
      });
      if (!response.data) throw response;
      dispatch(taxesActions.onChangeTableData(response.data));
      dispatch(taxesActions.onChangeLoading(false));
      return response.data;
    } catch (e) {
      dispatch(taxesActions.onReadFailed());
      dispatch(taxesActions.onChangeLoading(false));
      throw e;
    }
  };

export const readDefaultTaxesAction = () => async (dispatch: AppDispatch, getState: AppGetState) => {
  const pageState = selectTaxes(getState());
  if (pageState.defaultRow) return pageState.defaultRow;
  const response = await listTaxes({
    isDefault: true,
  });
  const defaultRow = response.data?.rows[0];
  if (defaultRow) {
    dispatch(taxesActions.onReadDefaultRow(defaultRow));
    return defaultRow;
  } else {
    throw response;
  }
};

export const addTaxesAction = (params: AddTaxesParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(taxesActions.onChangeModifyLoading(true));
  try {
    const response = await addTaxes(params);
    dispatch(readTaxesAction());
    dispatch(taxesActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(taxesActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const updateTaxesAction = (params: UpdateTaxesParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(taxesActions.onChangeModifyLoading(true));
  try {
    const response = await updateTaxes(params);
    dispatch(readTaxesAction());
    dispatch(taxesActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(taxesActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const deleteTaxesAction = (params: DeleteTaxesParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(taxesActions.onChangeModifyLoading(true));
  try {
    const response = await deleteTaxes(params);
    dispatch(readTaxesAction());
    dispatch(taxesActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(taxesActions.onChangeModifyLoading(false));
    throw e;
  }
};
