import { selectPaymode } from '.';
import { AppDispatch, AppGetState } from '../store';
import { paymodeActions } from './paymode.slice';
import {
  addPaymode,
  AddPaymodeParamsTypedef,
  deletePaymode,
  DeletePaymodeParamsTypedef,
  listPaymode,
  ListPaymodeParamsTypedef,
  updatePaymode,
  UpdatePaymodeParamsTypedef,
} from '@/apis/setting/paymode';

export const readPaymodeAction =
  (pagination?: PaginationConvention.PaginationParams, searchParams?: ListPaymodeParamsTypedef) =>
  async (dispatch: AppDispatch, getState: AppGetState) => {
    if (pagination) {
      dispatch(paymodeActions.onChangeTablePageNo(pagination.pageNo));
      dispatch(paymodeActions.onChangeTablePageSize(pagination.pageSize));
    }
    if (searchParams) {
      dispatch(paymodeActions.onChangeTableSearchParams(searchParams));
    }
    const pageState = selectPaymode(getState());
    dispatch(paymodeActions.onChangeLoading(true));
    try {
      const response = await listPaymode({
        ...pageState.searchParams,
        pageNo: pageState.pageNo || 1,
        pageSize: pageState.pageSize || 10,
      });
      if (!response.data) throw response;
      dispatch(paymodeActions.onChangeTableData(response.data));
      dispatch(paymodeActions.onChangeLoading(false));
      return response.data;
    } catch (e) {
      dispatch(paymodeActions.onReadFailed());
      dispatch(paymodeActions.onChangeLoading(false));
      throw e;
    }
  };

export const readDefaultPaymodeAction = () => async (dispatch: AppDispatch, getState: AppGetState) => {
  const pageState = selectPaymode(getState());
  if (pageState.defaultRow) return pageState.defaultRow;
  const response = await listPaymode({
    isDefault: true,
  });
  const defaultRow = response.data?.rows[0];
  if (defaultRow) {
    dispatch(paymodeActions.onReadDefaultRow(defaultRow));
    return defaultRow;
  } else {
    throw response;
  }
};

export const addPaymodeAction = (params: AddPaymodeParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(paymodeActions.onChangeModifyLoading(true));
  try {
    const response = await addPaymode(params);
    dispatch(readPaymodeAction());
    dispatch(paymodeActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(paymodeActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const updatePaymodeAction = (params: UpdatePaymodeParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(paymodeActions.onChangeModifyLoading(true));
  try {
    const response = await updatePaymode(params);
    dispatch(readPaymodeAction());
    dispatch(paymodeActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(paymodeActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const deletePaymodeAction = (params: DeletePaymodeParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(paymodeActions.onChangeModifyLoading(true));
  try {
    const response = await deletePaymode(params);
    dispatch(readPaymodeAction());
    dispatch(paymodeActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(paymodeActions.onChangeModifyLoading(false));
    throw e;
  }
};
