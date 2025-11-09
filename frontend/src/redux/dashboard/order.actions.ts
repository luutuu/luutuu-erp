import { selectDashboardOrder } from '.';
import { AppDispatch, AppGetState } from '../store';
import { orderActions } from './order.slice';
import { listOrder, orderCollect, orderTrend, orderUnpaid } from '@/apis/order';
import dayjs from 'dayjs';

export const readOrderCollectAction = () => async (dispatch: AppDispatch) => {
  dispatch(orderActions.onChangeLoading(true));
  try {
    const response = await orderCollect();
    if (!response.data) throw response;
    const orders = Object.values(response.data).map((item) => item.order);
    const totals = Object.values(response.data).map((item) => item.total);
    Object.keys(response.data).forEach((key) => {
      if (!response.data) return;
      if (dayjs(key).isSame(dayjs(), 'day')) {
        dispatch(orderActions.onChangeTodayOrdersData(response.data[key].order));
        dispatch(orderActions.onChangeTodayTotalsData(response.data[key].total));
      }
    });
    dispatch(orderActions.onChangeOrdersData(orders));
    dispatch(orderActions.onChangeTotalsData(totals));
    dispatch(orderActions.onChangeLoading(false));
    return response.data;
  } catch (e) {
    dispatch(orderActions.onReadFailed());
    dispatch(orderActions.onChangeLoading(false));
    throw e;
  }
};

export const readOrderTrendAction =
  (range?: 'week' | 'month' | 'year') => async (dispatch: AppDispatch, getState: AppGetState) => {
    dispatch(orderActions.onChangeTrendLoading(true));
    if (range) dispatch(orderActions.onChangeTrendRange(range));
    const { trendRange } = selectDashboardOrder(getState());
    try {
      const response = await orderTrend(trendRange);
      if (!response.data) throw response;
      if (trendRange === 'week') {
        dispatch(orderActions.onChangeTrendWeekData(response.data));
      } else if (trendRange === 'month') {
        dispatch(orderActions.onChangeTrendMonthData(response.data));
      } else {
        dispatch(orderActions.onChangeTrendYearData(response.data));
      }
      dispatch(orderActions.onChangeTrendLoading(false));
      return response.data;
    } catch (e) {
      dispatch(orderActions.onChangeTrendLoading(false));
      throw e;
    }
  };

export const readOrderUnpaidAction = () => async (dispatch: AppDispatch) => {
  try {
    const response = await orderUnpaid();
    if (!response.data) throw response;
    dispatch(orderActions.onChangeUnpaidCountData(response.data.unpaidCount));
    dispatch(orderActions.onChangeUnpaidTotalData(response.data.unpaidTotal));
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const readOrderTableCardDataAction = () => async (dispatch: AppDispatch, getState: AppGetState) => {
  dispatch(orderActions.onChangeTableCardLoading(true));
  const { tableCardParams } = selectDashboardOrder(getState());
  try {
    const response = await listOrder(tableCardParams);
    if (!response.data) throw response;
    dispatch(orderActions.onChangeTableCardData(response.data.rows || []));
    dispatch(orderActions.onChangeTableCardLoading(false));
    return response.data;
  } catch (e) {
    dispatch(orderActions.onChangeTableCardLoading(false));
    throw e;
  }
};
