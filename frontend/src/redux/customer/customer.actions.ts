import { AppDispatch, AppGetState } from '../store';
import { customerActions, ListCustomerParamsTypedef } from './customer.slice';
import { selectCustomer } from '.';
import {
  addCustomer,
  AddCustomerParamsTypedef,
  CustomerStatusEnum,
  deleteCustomer,
  DeleteCustomerParamsTypedef,
  listCustomer,
  updateCustomer,
  UpdateCustomerParamsTypedef,
} from '@/apis/customer';

export const readCustomerAction =
  (pagination?: PaginationConvention.PaginationParams, searchParams?: ListCustomerParamsTypedef) =>
  async (dispatch: AppDispatch, getState: AppGetState) => {
    if (pagination) {
      dispatch(customerActions.onChangeTablePageNo(pagination.pageNo));
      dispatch(customerActions.onChangeTablePageSize(pagination.pageSize));
    }
    if (searchParams) {
      dispatch(customerActions.onChangeTableSearchParams(searchParams));
    }
    const pageState = selectCustomer(getState());
    dispatch(customerActions.onChangeLoading(true));
    try {
      const response = await listCustomer({
        ...pageState.searchParams,
        pageNo: pageState.pageNo || 1,
        pageSize: pageState.pageSize || 10,
        status: CustomerStatusEnum.FORMAL,
      });
      if (!response.data) throw response;
      dispatch(customerActions.onChangeTableData(response.data));
      dispatch(customerActions.onChangeLoading(false));
      return response.data;
    } catch (e) {
      dispatch(customerActions.onReadFailed());
      dispatch(customerActions.onChangeLoading(false));
      throw e;
    }
  };

export const addCustomerAction = (params: AddCustomerParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(customerActions.onChangeModifyLoading(true));
  try {
    const response = await addCustomer({
      ...params,
      status: CustomerStatusEnum.FORMAL,
    });
    dispatch(readCustomerAction());
    dispatch(customerActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(customerActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const updateCustomerAction = (params: UpdateCustomerParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(customerActions.onChangeModifyLoading(true));
  try {
    const response = await updateCustomer(params);
    dispatch(readCustomerAction());
    dispatch(customerActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(customerActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const deleteCustomerAction = (params: DeleteCustomerParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(customerActions.onChangeModifyLoading(true));
  try {
    const response = await deleteCustomer(params);
    dispatch(readCustomerAction());
    dispatch(customerActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(customerActions.onChangeModifyLoading(false));
    throw e;
  }
};
