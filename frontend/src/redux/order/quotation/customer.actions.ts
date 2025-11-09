import { selectCustomerQuotation } from '..';
import { AppDispatch, AppGetState } from '../../store';
import { StoreListOrderParamsTypedef, customerQutationActions } from './customer.slice';
import {
  addOrder,
  AddOrderParamsTypedef,
  deleteOrder,
  DeleteOrderParamsTypedef,
  listOrder,
  updateOrder,
  UpdateOrderParamsTypedef,
  OrderTypeEnum,
  QuotationGenerateOrderParamsDto,
  quotationGenerateOrder,
  OrderListItemDataType,
} from '@/apis/order';

export const readCustomerQuotationAction =
  (pagination?: PaginationConvention.PaginationParams, searchParams?: StoreListOrderParamsTypedef) =>
  async (dispatch: AppDispatch, getState: AppGetState) => {
    if (pagination) {
      dispatch(customerQutationActions.onChangeTablePageNo(pagination.pageNo));
      dispatch(customerQutationActions.onChangeTablePageSize(pagination.pageSize));
    }
    if (searchParams) {
      dispatch(customerQutationActions.onChangeTableSearchParams(searchParams));
    }
    const pageState = selectCustomerQuotation(getState());
    dispatch(customerQutationActions.onChangeLoading(true));
    try {
      const response = await listOrder({
        ...pageState.searchParams,
        pageNo: pageState.pageNo || 1,
        pageSize: pageState.pageSize || 10,
        type: OrderTypeEnum.CUSTOMER_QUOTATION,
      });
      if (!response.data) throw response;
      dispatch(customerQutationActions.onChangeTableData(response.data));
      dispatch(customerQutationActions.onChangeLoading(false));
      return response.data;
    } catch (e) {
      dispatch(customerQutationActions.onReadFailed());
      dispatch(customerQutationActions.onChangeLoading(false));
      throw e;
    }
  };

export const addCustomerQuotationAction = (params: AddOrderParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(customerQutationActions.onChangeModifyLoading(true));
  try {
    const response = await addOrder({
      ...params,
      type: OrderTypeEnum.CUSTOMER_QUOTATION,
    });
    dispatch(readCustomerQuotationAction());
    dispatch(customerQutationActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(customerQutationActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const updateCustomerQuotationAction = (params: UpdateOrderParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(customerQutationActions.onChangeModifyLoading(true));
  try {
    const response = await updateOrder(params);
    dispatch(readCustomerQuotationAction());
    dispatch(customerQutationActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(customerQutationActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const deleteCustomerQuotationAction = (params: DeleteOrderParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(customerQutationActions.onChangeModifyLoading(true));
  try {
    const response = await deleteOrder(params);
    dispatch(readCustomerQuotationAction());
    dispatch(customerQutationActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(customerQutationActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const generateCustomerQuotationToOrderAction =
  (params: QuotationGenerateOrderParamsDto) =>
  async (dispatch: AppDispatch): Promise<OrderListItemDataType | undefined> => {
    dispatch(customerQutationActions.onChangeModifyLoading(true));
    try {
      const response = await quotationGenerateOrder(params);
      dispatch(customerQutationActions.onChangeModifyLoading(false));
      return response.data;
    } catch (e) {
      dispatch(customerQutationActions.onChangeModifyLoading(false));
      throw e;
    }
  };
