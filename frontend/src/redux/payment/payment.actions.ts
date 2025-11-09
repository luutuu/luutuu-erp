import { AppDispatch, AppGetState } from '../store';
import {
  addPayment,
  AddPaymentParamsTypedef,
  deletePayment,
  DeletePaymentParamsTypedef,
  listPayment,
  ListPaymentParamsTypedef,
  updatePayment,
  UpdatePaymentParamsTypedef,
} from '@/apis/payment';
import { paymentActions } from './payment.slice';
import { selectPayment } from '.';

export const readPaymentAction =
  (pagination?: PaginationConvention.PaginationParams, searchParams?: ListPaymentParamsTypedef) =>
  async (dispatch: AppDispatch, getState: AppGetState) => {
    if (pagination) {
      dispatch(paymentActions.onChangeTablePageNo(pagination.pageNo));
      dispatch(paymentActions.onChangeTablePageSize(pagination.pageSize));
    }
    if (searchParams) {
      dispatch(paymentActions.onChangeTableSearchParams(searchParams));
    }
    const pageState = selectPayment(getState());
    dispatch(paymentActions.onChangeLoading(true));
    try {
      const response = await listPayment({
        ...pageState.searchParams,
        pageNo: pageState.pageNo || 1,
        pageSize: pageState.pageSize || 10,
      });
      if (!response.data) throw response;
      dispatch(paymentActions.onChangeTableData(response.data));
      dispatch(paymentActions.onChangeLoading(false));
      return response.data;
    } catch (e) {
      dispatch(paymentActions.onReadFailed());
      dispatch(paymentActions.onChangeLoading(false));
      throw e;
    }
  };

export const addPaymentAction = (params: AddPaymentParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(paymentActions.onChangeModifyLoading(true));
  try {
    const response = await addPayment(params);
    dispatch(readPaymentAction());
    dispatch(paymentActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(paymentActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const updatePaymentAction = (params: UpdatePaymentParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(paymentActions.onChangeModifyLoading(true));
  try {
    const response = await updatePayment(params);
    dispatch(readPaymentAction());
    dispatch(paymentActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(paymentActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const deletePaymentAction = (params: DeletePaymentParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(paymentActions.onChangeModifyLoading(true));
  try {
    const response = await deletePayment(params);
    dispatch(readPaymentAction());
    dispatch(paymentActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(paymentActions.onChangeModifyLoading(false));
    throw e;
  }
};
