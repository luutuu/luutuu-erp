import { AppDispatch, AppGetState } from '../store';
import { ListOrderParamsTypedef, orderActions } from './order.slice';
import { selectOrder } from '.';
import {
  addOrder,
  AddOrderParamsTypedef,
  deleteOrder,
  DeleteOrderParamsTypedef,
  listOrder,
  updateOrder,
  UpdateOrderParamsTypedef,
  OrderTypeEnum,
} from '@/apis/order';

export const readOrderAction =
  (pagination?: PaginationConvention.PaginationParams, searchParams?: ListOrderParamsTypedef) =>
  async (dispatch: AppDispatch, getState: AppGetState) => {
    if (pagination) {
      dispatch(orderActions.onChangeTablePageNo(pagination.pageNo));
      dispatch(orderActions.onChangeTablePageSize(pagination.pageSize));
    }
    if (searchParams) {
      dispatch(orderActions.onChangeTableSearchParams(searchParams));
    }
    const pageState = selectOrder(getState());
    dispatch(orderActions.onChangeLoading(true));
    try {
      const response = await listOrder({
        ...pageState.searchParams,
        type: OrderTypeEnum.FORMAL, // 只拉取正式订单
        pageNo: pageState.pageNo || 1,
        pageSize: pageState.pageSize || 10,
      });
      if (!response.data) throw response;
      dispatch(orderActions.onChangeTableData(response.data));
      dispatch(orderActions.onChangeLoading(false));
      return response.data;
    } catch (e) {
      dispatch(orderActions.onReadFailed());
      dispatch(orderActions.onChangeLoading(false));
      throw e;
    }
  };

export const addOrderAction = (params: AddOrderParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(orderActions.onChangeModifyLoading(true));
  try {
    const response = await addOrder({
      ...params,
      type: OrderTypeEnum.FORMAL, // 只创建正式订单
    });
    dispatch(readOrderAction());
    dispatch(orderActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(orderActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const updateOrderAction = (params: UpdateOrderParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(orderActions.onChangeModifyLoading(true));
  try {
    const response = await updateOrder(params);
    dispatch(readOrderAction());
    dispatch(orderActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(orderActions.onChangeModifyLoading(false));
    throw e;
  }
};

export const deleteOrderAction = (params: DeleteOrderParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(orderActions.onChangeModifyLoading(true));
  try {
    const response = await deleteOrder(params);
    dispatch(readOrderAction());
    dispatch(orderActions.onChangeModifyLoading(false));
    return response.data;
  } catch (e) {
    dispatch(orderActions.onChangeModifyLoading(false));
    throw e;
  }
};
