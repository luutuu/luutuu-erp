import { PayloadAction } from '@reduxjs/toolkit';
import { OrderStateTypedef, ListOrderParamsTypedef } from './order.slice';
import { DashboardTenderRangeResponseTypedef, OrderCollectResponseTypedef, OrderListItemDataType } from '@/apis/order';

export const onChangeLoading = (state: OrderStateTypedef, actions: PayloadAction<boolean>) => {
  state.loading = actions.payload;
};
export const onChangeTrendRange = (state: OrderStateTypedef, actions: PayloadAction<'week' | 'month' | 'year'>) => {
  state.trendRange = actions.payload;
};
export const onChangeTrendLoading = (state: OrderStateTypedef, actions: PayloadAction<boolean>) => {
  state.trendLoading = actions.payload;
};

export const onChangeTotalsData = (state: OrderStateTypedef, actions: PayloadAction<number[]>) => {
  state.totals = actions.payload;
};
export const onChangeOrdersData = (state: OrderStateTypedef, actions: PayloadAction<number[]>) => {
  state.orders = actions.payload;
};

export const onChangeTodayTotalsData = (state: OrderStateTypedef, actions: PayloadAction<number>) => {
  state.todayTotals = actions.payload;
};
export const onChangeTodayOrdersData = (state: OrderStateTypedef, actions: PayloadAction<number>) => {
  state.todayOrders = actions.payload;
};

export const onChangeUnpaidCountData = (state: OrderStateTypedef, actions: PayloadAction<number>) => {
  state.unpaidCount = actions.payload;
};
export const onChangeUnpaidTotalData = (state: OrderStateTypedef, actions: PayloadAction<number>) => {
  state.unpaidTotal = actions.payload;
};

export const onChangeTrendWeekData = (
  state: OrderStateTypedef,
  actions: PayloadAction<DashboardTenderRangeResponseTypedef>
) => {
  state.trendWeekData = actions.payload;
};
export const onChangeTrendMonthData = (
  state: OrderStateTypedef,
  actions: PayloadAction<DashboardTenderRangeResponseTypedef>
) => {
  state.trendMonthData = actions.payload;
};
export const onChangeTrendYearData = (
  state: OrderStateTypedef,
  actions: PayloadAction<DashboardTenderRangeResponseTypedef>
) => {
  state.trendYearData = actions.payload;
};

export const onChangeTrendViewType = (state: OrderStateTypedef, actions: PayloadAction<'order' | 'total'>) => {
  state.trendViewType = actions.payload;
};

export const onReadFailed = (state: OrderStateTypedef) => {
  // state.loading = false;
};

export const onChangeTableCardLoading = (state: OrderStateTypedef, actions: PayloadAction<boolean>) => {
  state.tableCardLoading = actions.payload;
};

export const onChangeTableCardData = (state: OrderStateTypedef, actions: PayloadAction<OrderListItemDataType[]>) => {
  state.tableCardData = actions.payload;
};

export const onChangeTableCardParams = (state: OrderStateTypedef, actions: PayloadAction<ListOrderParamsTypedef>) => {
  state.tableCardParams = actions.payload;
};
