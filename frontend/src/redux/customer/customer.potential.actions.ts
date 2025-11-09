import { AppDispatch, AppGetState } from '../store';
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
import { customerPotentialActions, ListCustomerParamsTypedef } from './customer.potential.slice';

export const readCustomerPotentialAction =
  (pagination?: PaginationConvention.PaginationParams, searchParams?: ListCustomerParamsTypedef) =>
  async (dispatch: AppDispatch, getState: AppGetState) => {
    if (pagination) {
      dispatch(customerPotentialActions.onChangeTablePageNo(pagination.pageNo));
      dispatch(customerPotentialActions.onChangeTablePageSize(pagination.pageSize));
    }
    if (searchParams) {
      dispatch(customerPotentialActions.onChangeTableSearchParams(searchParams));
    }
    const pageState = selectCustomer(getState());
    dispatch(customerPotentialActions.onChangeLoading(true));
    try {
      const response = await listCustomer({
        ...pageState.searchParams,
        pageNo: pageState.pageNo || 1,
        pageSize: pageState.pageSize || 10,
        status: CustomerStatusEnum.INFORMAL,
      });
      if (!response.data) throw response;
      dispatch(customerPotentialActions.onChangeTableData(response.data));
      dispatch(customerPotentialActions.onChangeLoading(false));
      return response.data;
    } catch (e) {
      dispatch(customerPotentialActions.onReadFailed());
      dispatch(customerPotentialActions.onChangeLoading(false));
      throw e;
    }
  };

export const addCustomerPotentialAction = (params: AddCustomerParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(customerPotentialActions.onChangeModifyLoading(true));
  try {
    const response = await addCustomer({
      ...params,
      status: CustomerStatusEnum.INFORMAL,
    });
    dispatch(readCustomerPotentialAction());
    dispatch(customerPotentialActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(customerPotentialActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const updateCustomerPotentialAction = (params: UpdateCustomerParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(customerPotentialActions.onChangeModifyLoading(true));
  try {
    const response = await updateCustomer(params);
    dispatch(readCustomerPotentialAction());
    dispatch(customerPotentialActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(customerPotentialActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const deleteCustomerPotentialAction = (params: DeleteCustomerParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(customerPotentialActions.onChangeModifyLoading(true));
  try {
    const response = await deleteCustomer(params);
    dispatch(readCustomerPotentialAction());
    dispatch(customerPotentialActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(customerPotentialActions.onChangeModifyLoading(false));
    throw e;
  }
};
