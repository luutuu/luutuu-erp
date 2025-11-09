import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './order.reducers';
import { DashboardTenderRangeResponseTypedef, OrderListItemDataType, OrderTypeEnum } from '@/apis/order';

export type ListOrderParamsTypedef = {};
export type OrderStateTypedef = {
  loading: boolean;
  days: string[];
  totals: number[];
  orders: number[];
  todayOrders: number;
  todayTotals: number;
  trendRange: 'week' | 'month' | 'year';
  trendViewType: 'order' | 'total';
  trendLoading: boolean;
  unpaidCount: number;
  unpaidTotal: number;
  trendWeekData: DashboardTenderRangeResponseTypedef;
  trendMonthData: DashboardTenderRangeResponseTypedef;
  trendYearData: DashboardTenderRangeResponseTypedef;
  tableCardLoading: boolean;
  tableCardData: OrderListItemDataType[];
  tableCardParams: ListOrderParamsTypedef;
};

export const initialReducerState: OrderStateTypedef = {
  loading: false,
  days: [],
  totals: [],
  orders: [],
  todayOrders: 0,
  todayTotals: 0,
  trendRange: 'week',
  trendLoading: false,
  trendViewType: 'order',
  trendWeekData: {
    last: {},
    this: {},
  },
  trendMonthData: {
    last: {},
    this: {},
  },
  trendYearData: {
    last: {},
    this: {},
  },
  unpaidCount: 0,
  unpaidTotal: 0,
  tableCardLoading: false,
  tableCardData: [],
  tableCardParams: {
    pageNo: 1,
    pageSize: 3,
    type: OrderTypeEnum.FORMAL,
  },
};

const slice = createSlice({
  name: 'dashboard-order',
  initialState: initialReducerState,
  reducers: reducers,
});

export const orderReducer = slice.reducer;
export const orderActions = slice.actions;
