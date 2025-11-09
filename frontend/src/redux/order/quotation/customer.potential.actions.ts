import { selectCustomerQuotation } from '..';
import { AppDispatch, AppGetState } from '../../store';
import {
  addOrder,
  AddOrderParamsTypedef,
  deleteOrder,
  DeleteOrderParamsTypedef,
  listOrder,
  updateOrder,
  UpdateOrderParamsTypedef,
  OrderTypeEnum,
  OrderListItemDataType,
  quotationGenerateOrder,
  QuotationGenerateOrderParamsDto,
} from '@/apis/order';
import { StoreListOrderParamsTypedef, customerPotentialQutationActions } from './customer.potential.slice';

export const readCustomerPotentialQuotationAction =
  (pagination?: PaginationConvention.PaginationParams, searchParams?: StoreListOrderParamsTypedef) =>
  async (dispatch: AppDispatch, getState: AppGetState) => {
    if (pagination) {
      dispatch(customerPotentialQutationActions.onChangeTablePageNo(pagination.pageNo));
      dispatch(customerPotentialQutationActions.onChangeTablePageSize(pagination.pageSize));
    }
    if (searchParams) {
      dispatch(customerPotentialQutationActions.onChangeTableSearchParams(searchParams));
    }
    const pageState = selectCustomerQuotation(getState());
    dispatch(customerPotentialQutationActions.onChangeLoading(true));
    try {
      const response = await listOrder({
        ...pageState.searchParams,
        pageNo: pageState.pageNo || 1,
        pageSize: pageState.pageSize || 10,
        type: OrderTypeEnum.CUSTOMER_POTENTIAL_QUTATION,
      });
      if (!response.data) throw response;
      dispatch(customerPotentialQutationActions.onChangeTableData(response.data));
      dispatch(customerPotentialQutationActions.onChangeLoading(false));
      return response.data;
    } catch (e) {
      dispatch(customerPotentialQutationActions.onReadFailed());
      dispatch(customerPotentialQutationActions.onChangeLoading(false));
      throw e;
    }
  };

export const addCustomerPotentialQuotationAction = (params: AddOrderParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(customerPotentialQutationActions.onChangeModifyLoading(true));
  try {
    const response = await addOrder({
      ...params,
      type: OrderTypeEnum.CUSTOMER_POTENTIAL_QUTATION,
    });
    dispatch(readCustomerPotentialQuotationAction());
    dispatch(customerPotentialQutationActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(customerPotentialQutationActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const updateCustomerPotentialQuotationAction =
  (params: UpdateOrderParamsTypedef) => async (dispatch: AppDispatch) => {
    dispatch(customerPotentialQutationActions.onChangeModifyLoading(true));
    try {
      const response = await updateOrder(params);
      dispatch(readCustomerPotentialQuotationAction());
      dispatch(customerPotentialQutationActions.onChangeModifyLoading(false));
      return response.data;
    } catch (e) {
      dispatch(customerPotentialQutationActions.onChangeModifyLoading(false));
      throw e;
    }
  };

export const deleteCustomerPotentialQuotationAction =
  (params: DeleteOrderParamsTypedef) => async (dispatch: AppDispatch) => {
    dispatch(customerPotentialQutationActions.onChangeModifyLoading(true));
    try {
      const response = await deleteOrder(params);
      dispatch(readCustomerPotentialQuotationAction());
      dispatch(customerPotentialQutationActions.onChangeModifyLoading(false));
      return response.data;
    } catch (e) {
      dispatch(customerPotentialQutationActions.onChangeModifyLoading(false));
      throw e;
    }
  };

export const generateCustomerPotentialQuotationToOrderAction =
  (params: QuotationGenerateOrderParamsDto) =>
  async (dispatch: AppDispatch): Promise<OrderListItemDataType | undefined> => {
    dispatch(customerPotentialQutationActions.onChangeModifyLoading(true));
    try {
      const response = await quotationGenerateOrder(params);
      dispatch(customerPotentialQutationActions.onChangeModifyLoading(false));
      return response.data;
    } catch (e) {
      dispatch(customerPotentialQutationActions.onChangeModifyLoading(false));
      throw e;
    }
  };
