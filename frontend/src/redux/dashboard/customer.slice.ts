import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './customer.reducers';

export type CustomerStateTypedef = {
  loading: boolean;
  // 正式客户数（未被删除）
  customerTotal: number;
  // 潜在客户数（未被删除）
  potentialTotal: number;
  // 个人正式客户（且未被删除）
  customerPersonal: number;
  // 公司正式客户（且未被删除）
  customerCompany: number;
  // 个人潜在客户（且未被删除）
  potentialPersonal: number;
  // 公司潜在客户（且未被删除）
  potentialCompany: number;
  // 被删除的潜在客户
  potentialDeleted: number;
  // 被删除的正式客户
  customerDeleted: number;
};

export const initialReducerState: CustomerStateTypedef = {
  loading: false,
  // 正式客户数（未被删除）
  customerTotal: 0,
  // 潜在客户数（未被删除）
  potentialTotal: 0,
  // 个人正式客户（且未被删除）
  customerPersonal: 0,
  // 公司正式客户（且未被删除）
  customerCompany: 0,
  // 个人潜在客户（且未被删除）
  potentialPersonal: 0,
  // 公司潜在客户（且未被删除）
  potentialCompany: 0,
  // 被删除的潜在客户
  potentialDeleted: 0,
  // 被删除的正式客户
  customerDeleted: 0,
};

const slice = createSlice({
  name: 'dashboard-customer',
  initialState: initialReducerState,
  reducers: reducers,
});

export const customerReducer = slice.reducer;
export const customerActions = slice.actions;
