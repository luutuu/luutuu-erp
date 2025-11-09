import client from '../app.client';

export interface PaymentListItemDataType {
  _id: string;

  order: string; // 订单
  orderIndex: number;
  customer: string; // 客户
  customerName: string;
  manager: string;
  managerName: string;
  paymode: string;
  paymodeName: string;
  payDate: number;
  value: string; // 付款金额
  desc: string; // 描述

  projectId: string;
  tenantId: string;
  createUser: string;
  updateUser: string;
  enable: boolean; // 是否可用
  createtime: number; // 创建时间
  updatetime: number; // 更新时间
  deleteFlag: boolean; // 删除时间
  deletetime?: number; // 删除时间
}

export type ListPaymentParamsTypedef = {
  orderIndex?: number; // 订单索引
  customerName?: string; // 客户名称
};
export const listPayment = async (
  params?: Partial<PaginationConvention.SearchParams<ListPaymentParamsTypedef>>
): Promise<PaginationConvention.PaginationResponseTypedef<PaymentListItemDataType[]>> => {
  return client.get('/business/payment/list', { params: params }).then((response) => response.data);
};

export interface AddPaymentParamsTypedef {
  name: string;
  manager: string; // 负责人
  contact: string; // 联系方式
  desc: string; // 产品描述
  tags: string[];
}
export const addPayment = async (
  params: AddPaymentParamsTypedef
): Promise<ApisResponseConvention<PaymentListItemDataType>> => {
  return client
    .post('/business/payment/add', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface UpdatePaymentParamsTypedef extends Partial<AddPaymentParamsTypedef> {
  _id: string;
}
export const updatePayment = async (
  params: UpdatePaymentParamsTypedef
): Promise<ApisResponseConvention<PaymentListItemDataType>> => {
  return client
    .put('/business/payment/update', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface DeletePaymentParamsTypedef {
  _id: string;
}
export const deletePayment = async (
  params: DeletePaymentParamsTypedef
): Promise<ApisResponseConvention<PaymentListItemDataType>> => {
  return client
    .delete('/business/payment/delete', { params, customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};
